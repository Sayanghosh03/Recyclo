import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
    type: { type: String, enum: ['valuation', 'pickup', 'contact', 'feedback'], required: true },
    reference: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ['submitted', 'under_review', 'confirmed', 'completed', 'cancelled'], default: 'submitted' },
    name: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    material: { type: String, trim: true },
    quantity: { type: String, trim: true },
    pinCode: { type: String, trim: true },
    address: { type: String, trim: true },
    preferredDate: { type: Date },
    topic: { type: String, trim: true },
    rating: { type: Number, min: 1, max: 5 },
    reviewerRole: { type: String, enum: ['buyer', 'seller'] },
    message: { type: String, trim: true }
}, { timestamps: true });

export default mongoose.model('Request', requestSchema);
