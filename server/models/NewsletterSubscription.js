import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, maxlength: 254 },
}, { timestamps: true });

export default mongoose.model('NewsletterSubscription', subscriptionSchema);
