import mongoose from 'mongoose';
import { mongoUri } from './env.js';

export function connectDatabase() {
    return mongoose.connect(mongoUri);
}
