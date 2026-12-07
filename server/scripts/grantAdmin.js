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
        const result = await User.updateOne({ email }, { $set: { role: 'admin' } });
        if (!result.matchedCount) {
            console.error('No account matches that email address.');
            process.exitCode = 1;
        } else {
            console.log('Administrator access granted. The user can open /admin.');
        }
    } finally {
        await mongoose.disconnect();
    }
}
