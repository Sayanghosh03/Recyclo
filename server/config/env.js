import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const envFiles = ['../.env.local', '../.env', '../../.env'].map(file => fileURLToPath(new URL(file, import.meta.url)));
dotenv.config({ path: envFiles, quiet: true });

const production = process.env.NODE_ENV === 'production';
const configuredMongo = process.env.MONGO_URI?.trim();
const configuredSecret = process.env.JWT_SECRET?.trim();

if (production && !configuredMongo) throw new Error('Set MONGO_URI for the deployed database.');
if (production && (!configuredSecret || configuredSecret.length < 32 || configuredSecret === 'replace-with-a-long-random-secret')) {
    throw new Error('Set a unique JWT_SECRET of at least 32 characters.');
}

export const port = Number(process.env.PORT || 5000);
export const mongoUri = configuredMongo || 'mongodb://127.0.0.1:27017/recyclo';
export const mongoDnsServers = (process.env.MONGO_DNS_SERVERS || '').split(',').map(server => server.trim()).filter(Boolean);
export const jwtSecret = configuredSecret || 'development-only-change-this-secret';
export const clientOrigin = process.env.CLIENT_ORIGIN?.split(',').map(origin => origin.trim()).filter(Boolean) || false;
export const firebaseProjectId = process.env.FIREBASE_PROJECT_ID;
