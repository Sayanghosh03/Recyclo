import mongoose from 'mongoose';
import Product from '../models/Product.js';
import ProductMedia from '../models/ProductMedia.js';
import ProductReview from '../models/ProductReview.js';
import { catalogueProduct, catalogueReviewKeys } from '../services/catalogueProducts.js';

export async function listProducts(req, res, next) {
    try {
        const query = { active: true };
        const { category, q } = req.query;
        if (typeof category === 'string' && category) query.$and = [{ $or: [{ type: category }, { category }] }];
        if (typeof q === 'string' && q.trim()) {
            const search = new RegExp(q.trim().slice(0, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
            query.$or = [{ name: search }, { category: search }, { description: search }];
        }
        const products = await Product.find(query).sort({ position: 1, createdAt: 1, _id: 1 }).lean();
        const items = products.map(catalogueProduct);
        const ratings = new Map((await ProductReview.aggregate([
            { $match: { productKey: { $in: items.flatMap(catalogueReviewKeys) }, hidden: { $ne: true } } },
            { $group: { _id: '$productKey', stars: { $sum: '$stars' }, count: { $sum: 1 } } },
        ])).map(({ _id, ...summary }) => [_id, summary]));
        res.json({ products: items.map(item => {
            const reviewTotals = catalogueReviewKeys(item).reduce((totals, key) => {
                const summary = ratings.get(key);
                return summary ? { stars: totals.stars + summary.stars, count: totals.count + summary.count } : totals;
            }, { stars: 0, count: 0 });
            return { ...item, reviewCount: reviewTotals.count, rating: reviewTotals.count ? reviewTotals.stars / reviewTotals.count : 0 };
        }) });
    } catch (error) {
        next(error);
    }
}

export async function getProductMedia(req, res) {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(404);
    const image = await ProductMedia.findById(req.params.id);
    if (!image) return res.sendStatus(404);
    res.set({ 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' })
        .type(image.type).send(image.bytes);
}
