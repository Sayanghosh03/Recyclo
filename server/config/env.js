import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const envFiles = ['../.env', '../../.env'].map(file => fileURLToPath(new URL(file, import.meta.url)));
dotenv.config({ path: envFiles, quiet: true });

export const port = Number(process.env.PORT || 5000);
export const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/recyclo';
export const jwtSecret = process.env.JWT_SECRET || 'development-only-change-this-secret';
export const clientOrigin = process.env.CLIENT_ORIGIN?.split(',') || true;
