import Product from '../models/Product.js';
import ProductReview from '../models/ProductReview.js';
import { catalogueProduct } from '../services/catalogueProducts.js';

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
            { $match: { productKey: { $in: items.map(item => item.reviewKey) } } },
            { $group: { _id: '$productKey', rating: { $avg: '$stars' }, reviewCount: { $sum: 1 } } },
        ])).map(({ _id, ...summary }) => [_id, summary]));
        res.json({ products: items.map(item => ({ ...item, ...ratings.get(item.reviewKey) })) });
    } catch (error) {
        next(error);
    }
}
