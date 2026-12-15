import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';
import { hashAdminPassword } from '../services/passwordHash.js';

const currentEmail = process.env.ADMIN_CURRENT_EMAIL?.trim().toLowerCase();
const validEmail = value => value && value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

async function readCredentials() {
    const configuredEmail = process.env.ADMIN_EMAIL?.trim();
    const configuredPassword = process.env.ADMIN_PASSWORD;
    if (configuredEmail && configuredPassword) return { email: configuredEmail, password: configuredPassword };
    if (!stdin.isTTY || !stdout.isTTY) {
        throw new Error('Run in an interactive terminal or supply ADMIN_EMAIL and ADMIN_PASSWORD for this command.');
    }

    let hidden = false;
    const output = new Writable({
        write(chunk, _encoding, done) {
            if (hidden) done();
            else stdout.write(chunk, done);
        },
    });
    const terminal = createInterface({ input: stdin, output, terminal: true, historySize: 0 });
    const cancel = new AbortController();
    const abort = () => cancel.abort();
    terminal.on('SIGINT', abort);
    terminal.once('close', abort);

    async function ask(prompt) {
        stdout.write(prompt);
        try {
            return await terminal.question('', { signal: cancel.signal });
        } finally {
            stdout.write('\n');
        }
    }

    try {
        const email = configuredEmail || (await terminal.question('Admin email: ', { signal: cancel.signal })).trim();
        if (!validEmail(email)) throw new Error('Enter a valid admin email address.');
        if (configuredPassword) return { email, password: configuredPassword };
        hidden = true;
        const password = await ask('New admin password (hidden): ');
        if (!password) throw new Error('Enter a password.');
        const confirmation = await ask('Confirm admin password (hidden): ');
        if (confirmation !== password) throw new Error('The passwords did not match. Run the command again.');
        return { email, password };
    } catch (error) {
        if (cancel.signal.aborted) throw new Error('Administrator setup cancelled.');
        throw error;
    } finally {
        terminal.close();
    }
}

async function setCredentials() {
    if (currentEmail && !validEmail(currentEmail)) {
        throw new Error('Set ADMIN_CURRENT_EMAIL to the existing administrator email address or leave it blank.');
    }
    const { email: address, password } = await readCredentials();
    const email = address.toLowerCase();
    if (!validEmail(email)) throw new Error('Enter a valid admin email address.');

    await connectDatabase();
    const lookup = currentEmail || email;
    const existing = await User.findOne({ email: lookup }).select('role localAdmin').lean();
    if (existing && (existing.role !== 'admin' || existing.localAdmin)) {
        throw new Error('That email belongs to a non-admin account. Use the existing admin grant command first or choose another email.');
    }
    if (currentEmail && !existing) throw new Error('ADMIN_CURRENT_EMAIL did not match an administrator.');

    const passwordHash = await hashAdminPassword(password);
    if (existing) {
        const result = await User.updateOne({ _id: existing._id, email: lookup, role: 'admin', localAdmin: { $ne: true } },
            { $set: { email, passwordHash }, $inc: { credentialVersion: 1 } }, { runValidators: true });
        if (!result.matchedCount) throw new Error('The admin account changed during this operation. Check the email and run the command again.');
    } else {
        await User.create({ name: 'Admin', email, role: 'admin', passwordHash });
    }
}

try {
    await setCredentials();
    console.log('Administrator credentials saved. Sign in at /admin/login.');
} catch (error) {
    const message = error.code === 11000 ? 'That email address is already in use.' : error.message;
    console.error(message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[MongoDB URI]'));
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
