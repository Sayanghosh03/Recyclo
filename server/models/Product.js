import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    slug: { type: String, unique: true, sparse: true, immutable: true },
    reviewKey: { type: String, immutable: true },
    position: { type: Number, default: 1000 },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    type: String,
    department: { type: String, enum: ['raw-materials', 'refurbished', 'recycled-products'] },
    description: { type: String, required: true, trim: true },
    longDescription: String,
    material: String,
    brand: String,
    badge: String,
    sku: String,
    price: { type: Number, required: true, min: 0 },
    previousPrice: { type: Number, min: 0 },
    unit: { type: String, enum: ['kg', 'each'], default: 'kg' },
    image: { type: String, required: true },
    listingImage: String,
    featureImage: String,
    gallery: [String],
    storyImage: String,
    specifications: [{ _id: false, label: String, value: String }],
    bulkTiers: [{ _id: false, minimum: Number, discountPercent: Number }],
    stock: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
