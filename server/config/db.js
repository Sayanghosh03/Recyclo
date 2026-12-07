import { setServers } from 'node:dns/promises';
import mongoose from 'mongoose';
import { mongoDnsServers, mongoUri } from './env.js';

export function connectDatabase() {
    if (mongoUri.startsWith('mongodb+srv://') && mongoDnsServers.length) setServers(mongoDnsServers);
    return mongoose.connect(mongoUri);
}

export async function pingDatabase() {
    if (mongoose.connection.readyState !== 1) return false;

    try {
        await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 2000 });
        return true;
    } catch {
        return false;
    }
}
