import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Pass the email address of an existing Recyclo account.');
    process.exitCode = 1;
} else {
    try {
        await connectDatabase();
        const account = await User.findOne({ email, passwordHash: { $type: 'string' }, localAdmin: { $ne: true } }).select('role').lean();
        if (!account) {
            console.error('No password-backed account matches that email. Use admin:credentials to create a password-backed administrator.');
            process.exitCode = 1;
        } else {
            await User.updateOne({ _id: account._id, role: { $ne: 'admin' } },
                { $set: { role: 'admin' }, $inc: { credentialVersion: 1 } });
            console.log('Administrator access granted. The user can open /admin.');
        }
    } finally {
        await mongoose.disconnect();
    }
}
