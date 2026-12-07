import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const envFiles = ['../.env', '../../.env'].map(file => fileURLToPath(new URL(file, import.meta.url)));
dotenv.config({ path: envFiles, quiet: true });

export const port = Number(process.env.PORT || 5000);
export const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/recyclo';
export const mongoDnsServers = (process.env.MONGO_DNS_SERVERS || '').split(',').map(server => server.trim()).filter(Boolean);
export const jwtSecret = process.env.JWT_SECRET || 'development-only-change-this-secret';
export const clientOrigin = process.env.CLIENT_ORIGIN?.split(',') || true;
export const firebaseProjectId = process.env.FIREBASE_PROJECT_ID;
