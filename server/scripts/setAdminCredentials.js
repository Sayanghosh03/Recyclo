import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';
import { localAdminEmail } from '../utils/localAdmin.js';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const currentEmail = process.env.ADMIN_CURRENT_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const validEmail = value => value && value !== localAdminEmail && value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

async function setCredentials() {
    if (!validEmail(email) || (currentEmail && !validEmail(currentEmail)) || !password ||
        password.length < 12 || Buffer.byteLength(password) > 72 || !/[a-z]/i.test(password) || !/\d/.test(password)) {
        throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env. Use at least 12 characters with a letter and a number.');
    }

    await connectDatabase();
    const lookup = currentEmail || email;
    const existing = await User.findOne({ email: lookup }).select('role localAdmin').lean();
    if (existing && (existing.role !== 'admin' || existing.localAdmin)) {
        throw new Error('That email belongs to a non-admin account. Use the existing admin grant command first or choose another email.');
    }
    if (currentEmail && !existing) throw new Error('ADMIN_CURRENT_EMAIL did not match an administrator.');

    const passwordHash = await bcrypt.hash(password, 12);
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
    console.log('Administrator credentials saved. Sign in at /admin/login and remove ADMIN_PASSWORD from server/.env.');
} catch (error) {
    const message = error.code === 11000 ? 'That email address is already in use.' : error.message;
    console.error(message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[MongoDB URI]'));
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
