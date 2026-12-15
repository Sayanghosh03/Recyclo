import mongoose from 'mongoose';

const checkoutAttemptSchema = new mongoose.Schema({
    _id: String,
    draft: { type: mongoose.Schema.Types.Mixed, required: true },
    fingerprint: { type: String, required: true },
    channel: { type: String, enum: ['qr', 'hosted'], required: true },
    paymentMode: { type: String, enum: ['test', 'live'] },
    gatewayId: { type: String, unique: true, sparse: true },
    imageUrl: String,
    expiresAt: Date,
    setupUntil: Date,
    checkedAt: Date,
}, { timestamps: true });

export default mongoose.model('CheckoutAttempt', checkoutAttemptSchema);
