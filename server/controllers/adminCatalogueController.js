import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import ProductMedia from '../models/ProductMedia.js';
import { catalogueProduct } from '../services/catalogueProducts.js';

const departments = ['raw-materials', 'refurbished', 'recycled-products'];
const limits = { name: 160, description: 800, longDescription: 5000, type: 80, material: 80, brand: 80, badge: 50, sku: 80 };
const imagePath = /^(?:\/api\/product-media\/[a-f0-9]{24}|(?:\/?images\/)?[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.(?:webp|png|jpe?g|avif))$/i;
const clean = value => typeof value === 'string' ? value.trim() : '';
const money = value => Number.isFinite(value) && value >= 0 && value <= 100_000_000 && Math.abs(value * 100 - Math.round(value * 100)) < .00001;

function parseProduct(body = {}) {
    const fields = Object.fromEntries(Object.keys(limits).map(key => [key, clean(body[key])]));
    for (const [key, value] of Object.entries(fields)) {
        if (value.length > limits[key]) return { error: `${key} exceeds ${limits[key]} characters.` };
    }
    const { department, price, previousPrice, stock, unit, active } = body;
    if (!fields.name || !fields.type || !fields.description || !departments.includes(department)) return { error: 'Enter a name, department, category and description.' };
    if (!money(price) || (previousPrice != null && !money(previousPrice))) return { error: 'Enter valid INR prices with up to two decimal places.' };
    if (!Number.isSafeInteger(stock) || stock < 0 || !['kg', 'each'].includes(unit) || typeof active !== 'boolean') {
        return { error: 'Enter a whole stock quantity, a unit and a publication status.' };
    }
    const image = clean(body.image).replace(/^\/?images\//, '');
    const fieldsWithPaths = Object.fromEntries(['listingImage', 'featureImage', 'storyImage'].map(key => [key, clean(body[key])]));
    const gallery = body.gallery;
    if (!imagePath.test(image) || Object.values(fieldsWithPaths).some(path => path && !imagePath.test(path)) ||
        !Array.isArray(gallery) || gallery.length > 12 || gallery.some(path => typeof path !== 'string' || !imagePath.test(path))) {
        return { error: 'Enter valid image paths and up to 12 gallery photos.' };
    }
    const specifications = Array.isArray(body.specifications) ? body.specifications.map(row => ({
        label: clean(row?.label), value: clean(row?.value),
    })) : [];
    if (specifications.length > 24 || specifications.some(row => !row.label || row.label.length > 80 || !row.value || row.value.length > 350)) {
        return { error: 'Enter up to 24 specifications with a label and value.' };
    }
    const bulkTiers = Array.isArray(body.bulkTiers) ? body.bulkTiers.map(tier => ({
        minimum: tier?.minimum, discountPercent: tier?.discountPercent,
    })) : [];
    if (bulkTiers.length > 12 || bulkTiers.some(({ minimum, discountPercent }, index) =>
        !Number.isSafeInteger(minimum) || minimum <= (bulkTiers[index - 1]?.minimum ?? 1) ||
        !Number.isFinite(discountPercent) || discountPercent < (bulkTiers[index - 1]?.discountPercent ?? 0) || discountPercent > 100)) {
        return { error: 'Bulk tiers need increasing quantities starting above 1 and discounts between 0% and 100%.' };
    }
    return { fields: { ...fields, department, category: department === 'refurbished' ? 'Refurbished' : fields.type, price,
        previousPrice: previousPrice ?? null, stock, unit, active, image, ...fieldsWithPaths, gallery, specifications,
        bulkTiers: department === 'raw-materials' && unit === 'kg' ? bulkTiers : [] } };
}

export async function listCatalogue(req, res) {
    const products = await Product.find().sort({ position: 1, createdAt: 1, _id: 1 }).lean();
    res.set('Cache-Control', 'no-store').json({ products: products.map(catalogueProduct) });
}

export async function updateStock(req, res) {
    const { stock, updatedAt } = req.body ?? {};
    if (!mongoose.isObjectIdOrHexString(req.params.id) || !Number.isSafeInteger(stock) || stock < 0 ||
        typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt))) {
        return res.status(400).json({ message: 'Choose a product and enter a whole stock quantity of zero or more.' });
    }
    const product = await Product.findOneAndUpdate({ _id: req.params.id, updatedAt: new Date(updatedAt) },
        { $set: { stock } }, { returnDocument: 'after', runValidators: true }).lean();
    if (!product) return res.status(409).json({ message: 'Stock changed. Refresh the inventory and check the quantity.' });
    res.set('Cache-Control', 'no-store').json({ product: catalogueProduct(product) });
}

export async function readProduct(req, res) {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: 'Product not found.' });
    const product = await Product.findById(req.params.id).lean();
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    return res.set('Cache-Control', 'no-store').json({ product: catalogueProduct(product) });
}

export async function updatePromotion(req, res) {
    const { price, previousPrice, updatedAt } = req.body ?? {};
    if (!mongoose.isObjectIdOrHexString(req.params.id) || typeof updatedAt !== 'string' ||
        !Number.isFinite(Date.parse(updatedAt)) || !money(price) || (previousPrice !== null && (!money(previousPrice) || previousPrice <= price))) {
        return res.status(400).json({ message: 'Enter a valid price and a regular price higher than the promotional price.' });
    }
    const product = await Product.findOneAndUpdate({ _id: req.params.id, updatedAt: new Date(updatedAt) },
        { $set: { price, previousPrice } }, { returnDocument: 'after', runValidators: true }).lean();
    if (!product) return res.status(409).json({ message: 'This product changed. Reload it before saving.' });
    return res.json({ product: catalogueProduct(product) });
}
export async function createProduct(req, res) {
    const { fields, error } = parseProduct(req.body ?? {});
    if (error) return res.status(400).json({ message: error });
    const slug = randomUUID();
    const product = await Product.create({ ...fields, slug, reviewKey: slug });
    res.status(201).json({ product: catalogueProduct(product.toObject()) });
}

export async function uploadProductPhoto(req, res) {
    const data = clean(req.body?.image);
    const encoded = /^data:image\/webp;base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
    const bytes = encoded && Buffer.from(encoded[1], 'base64');
    if (!bytes || bytes.length < 24 || bytes.length > 580_000 || bytes.toString('ascii', 0, 4) !== 'RIFF' ||
        bytes.toString('ascii', 8, 12) !== 'WEBP' || bytes.readUInt32LE(4) + 8 !== bytes.length) {
        return res.status(400).json({ message: 'Upload a WebP product image under 580 KB.' });
    }
    const media = await ProductMedia.create({ type: 'image/webp', bytes });
    res.status(201).json({ path: '/api/product-media/' + media.id });
}
export async function updateProduct(req, res) {
    const { fields, error } = parseProduct(req.body ?? {});
    const version = new Date(req.body?.updatedAt);
    if (error || !mongoose.isObjectIdOrHexString(req.params.id) ||
        typeof req.body?.updatedAt !== 'string' || Number.isNaN(+version)) {
        return res.status(400).json({ message: error || 'Select a current catalogue record.' });
    }
    const product = await Product.findOneAndUpdate({ _id: req.params.id, updatedAt: version }, { $set: fields },
        { returnDocument: 'after', runValidators: true }).lean();
    if (!product) return res.status(409).json({ message: 'This product changed. Refresh the catalogue and try again.' });
    res.json({ product: catalogueProduct(product) });
}
