import mongoose from 'mongoose';

const copy = new mongoose.Schema({
    title: { type: String, required: true, maxlength: 120 },
    body: { type: String, required: true, maxlength: 1500 },
}, { _id: false });

const storefrontContent = new mongoose.Schema({
    _id: String,
    draft: { type: copy, default: null },
    published: { type: copy, default: null },
    version: { type: Number, default: 1 },
}, { timestamps: true });

export default mongoose.model('StorefrontContent', storefrontContent);
