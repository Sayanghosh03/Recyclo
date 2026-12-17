import mongoose from 'mongoose';
import developmentRecords from './developmentRecords.js';

const requestSchema = new mongoose.Schema({
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    rescheduled: Boolean,
    type: { type: String, enum: ['valuation', 'pickup', 'contact', 'feedback', 'quotation', 'order'], required: true },
    reference: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ['submitted', 'under_review', 'confirmed', 'completed', 'cancelled'], default: 'submitted' },
    name: { type: String, trim: true },
    organization: { type: String, trim: true, maxlength: 160 },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    city: { type: String, trim: true, maxlength: 160 },
    preferredTime: { type: String, trim: true, maxlength: 80 },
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
    operations: {
        route: { type: String, trim: true, maxlength: 120 },
        assignee: { type: String, trim: true, maxlength: 120 },
        priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'] },
        estimatedPaise: { type: Number, min: 0 },
        notes: { type: String, trim: true, maxlength: 1500 },
    },
    topic: { type: String, trim: true },
    rating: { type: Number, min: 1, max: 5 },
    reviewerRole: { type: String, enum: ['buyer', 'seller', 'business'] },
    businessReviewer: { type: mongoose.Schema.Types.ObjectId, unique: true, sparse: true, select: false },
    message: { type: String, trim: true },
    replies: {
        type: [{
            _id: false,
            sender: { type: String, enum: ['customer', 'support'], required: true },
            body: { type: String, trim: true, required: true, maxlength: 1200 },
            sentAt: { type: Date, default: Date.now },
        }],
        default: undefined,
    },
    order: {
        lines: [{ _id: false, productId: String, name: String, unit: String, quantity: Number, unitPricePaise: Number, totalPaise: Number }],
        shippingMethod: String,
        paymentMethod: String,
        paymentMode: { type: String, enum: ['test', 'live'] },
        subtotalPaise: Number,
        discountPaise: Number,
        couponCode: String,
        couponPaise: Number,
        shippingPaise: Number,
        totalPaise: Number,
        upiPaidAt: Date,
        directUpi: Boolean,
        upiRecipient: String,
        upiReceipt: { type: String, unique: true, sparse: true },
        upiVerifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        gatewayPaymentId: { type: String, unique: true, sparse: true },
        paidAt: Date,
    },
}, { timestamps: true });

requestSchema.plugin(developmentRecords);
requestSchema.index({ type: 1, status: 1, createdAt: -1 });
requestSchema.index({ type: 1, preferredDate: 1 });

// Imported personal history is private and never enters fulfilment or public tracking.
export const AccountHistory = mongoose.model('AccountHistory', requestSchema.clone());
requestSchema.index({ relatedReference: 1 }, {
    unique: true, partialFilterExpression: { type: 'pickup', relatedReference: { $type: 'string' } },
});
export default mongoose.model('Request', requestSchema);
