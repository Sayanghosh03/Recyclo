import mongoose from 'mongoose';

const productReview = new mongoose.Schema({
    productKey: { type: String, required: true },
    account: { type: mongoose.Schema.Types.ObjectId, required: true, select: false },
    displayName: { type: String, required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, maxlength: 100 },
    body: { type: String, required: true, minlength: 10, maxlength: 1500 },
    photos: { type: [Buffer], select: false, default: [] },
    photoCount: { type: Number, default: 0 },
    helpfulBy: { type: [mongoose.Schema.Types.ObjectId], default: [], select: false },
    helpfulCount: { type: Number, default: 0 },
}, { timestamps: true });

productReview.index({ productKey: 1, account: 1 }, { unique: true });
productReview.index({ productKey: 1, updatedAt: -1 });

export default mongoose.model('ProductReview', productReview);
