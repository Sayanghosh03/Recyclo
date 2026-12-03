import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    unit: { type: String, default: 'kg' },
    image: { type: String, required: true },
    stock: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
