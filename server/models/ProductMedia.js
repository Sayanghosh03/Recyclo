import mongoose from 'mongoose';

export default mongoose.model('ProductMedia', new mongoose.Schema({
    type: { type: String, required: true },
    bytes: { type: Buffer, required: true },
}, { timestamps: true }));
