import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
    type: { type: String, enum: ['valuation', 'pickup', 'contact', 'feedback', 'quotation'], required: true },
    reference: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ['submitted', 'under_review', 'confirmed', 'completed', 'cancelled'], default: 'submitted' },
    name: { type: String, trim: true },
    organization: { type: String, trim: true, maxlength: 160 },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    relatedReference: { type: String, trim: true, maxlength: 80 },
    preferredContact: { type: String, enum: ['', 'email', 'phone', 'whatsapp'], trim: true },
    material: { type: String, trim: true },
    productName: { type: String, trim: true, maxlength: 160 },
    brandModel: { type: String, trim: true, maxlength: 160 },
    deviceCondition: { type: String, enum: ['Working', 'Repairable', 'Damaged', 'Not Working'] },
    quantity: { type: String, trim: true },
    pinCode: { type: String, trim: true },
    address: { type: String, trim: true },
    photos: { type: [Buffer], select: false, default: [] },
    preferredDate: { type: Date },
    topic: { type: String, trim: true },
    rating: { type: Number, min: 1, max: 5 },
    reviewerRole: { type: String, enum: ['buyer', 'seller'] },
    message: { type: String, trim: true }
}, { timestamps: true });

export default mongoose.model('Request', requestSchema);
