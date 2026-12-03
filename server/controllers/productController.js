import Product from '../models/Product.js';

export async function listProducts(req, res, next) {
    try {
        const query = { active: true };
        const { category, q } = req.query;
        if (category) query.category = category;
        if (q) {
            const search = new RegExp(q, 'i');
            query.$or = [{ name: search }, { category: search }, { description: search }];
        }
        const products = await Product.find(query).sort({ createdAt: -1 }).lean();
        res.json({ products });
    } catch (error) {
        next(error);
    }
}
