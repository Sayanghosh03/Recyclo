import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env.js';
import Product from '../models/Product.js';
import ProductReview from '../models/ProductReview.js';
import User from '../models/User.js';
import { catalogueReviewKeys } from '../services/catalogueProducts.js';
import decodeWebpPhoto from '../utils/decodeWebpPhoto.js';

const productKeyPattern = /^[a-z0-9][a-z0-9-]{0,95}$/;
const perPage = 8;
const reviewSorts = {
    latest: { updatedAt: -1, _id: -1 },
    highest: { stars: -1, updatedAt: -1, _id: -1 },
    lowest: { stars: 1, updatedAt: -1, _id: -1 },
    helpful: { helpfulCount: -1, updatedAt: -1, _id: -1 },
};

function photoUrls(productKey, { _id, photoCount = 0, updatedAt }) {
    return Array.from({ length: photoCount }, (_, index) =>
        `/api/products/${productKey}/reviews/${_id}/photos/${index}?v=${new Date(updatedAt).getTime()}`);
}

function reviewViewer(req) {
    const match = /^Bearer (.+)$/.exec(req.headers.authorization || '');
    if (!match) return null;
    try {
        const { id } = jwt.verify(match[1], jwtSecret);
        return mongoose.isValidObjectId(id) ? id : null;
    } catch {
        return null;
    }
}

function findReviewProduct(key) {
    const identifiers = [{ reviewKey: key }, { slug: key }];
    if (mongoose.isObjectIdOrHexString(key)) identifiers.push({ _id: key });
    return Product.findOne({ active: true, $or: identifiers }).select('reviewKey slug').lean();
}

export async function listReviewHighlights(req, res, next) {
    try {
        const products = await Product.find({ active: true }).select('name slug reviewKey').lean();
        const byKey = new Map(products.flatMap(product => catalogueReviewKeys(product).map(key => [key, product])));
        const reviews = await ProductReview.find({ productKey: { $in: [...byKey.keys()] }, hidden: { $ne: true } }).sort(reviewSorts.latest)
            .limit(6).select('productKey displayName stars title body photoCount updatedAt').lean();
        res.json({ reviews: reviews.map(({ _id, productKey, photoCount, updatedAt, ...review }) => {
            const product = byKey.get(productKey);
            const photo = photoCount > 0 ? photoUrls(productKey, { _id, photoCount: 1, updatedAt })[0] : undefined;
            return { ...review, id: _id, productName: product.name, productId: product.slug || String(product._id), photo };
        }) });
    } catch (error) {
        next(error);
    }
}

export async function listProductReviews(req, res, next) {
    const { productKey } = req.params;
    const page = Number(req.query.page ?? 1);
    const stars = Number(req.query.stars ?? 0);
    const sort = req.query.sort ?? 'latest';
    const photos = req.query.photos ?? '0';
    if (!productKeyPattern.test(productKey) || !Number.isSafeInteger(page) || page < 1 || page > 1000 ||
        !Number.isInteger(stars) || stars < 0 || stars > 5 || !Object.hasOwn(reviewSorts, sort) ||
        !['0', '1'].includes(photos)) {
        return res.status(400).json({ message: 'Invalid review filter.' });
    }

    try {
        const product = await findReviewProduct(productKey);
        if (!product) return res.status(404).json({ message: 'That product could not be found.' });
        const productFilter = { productKey: { $in: catalogueReviewKeys(product) }, hidden: { $ne: true } };
        const photoFilter = { ...productFilter, photoCount: { $gt: 0 } };
        const filter = { ...(photos === '1' ? photoFilter : productFilter), ...(stars && { stars }) };
        const [entries, bins, galleryEntries] = await Promise.all([
            ProductReview.find(filter).sort(reviewSorts[sort]).skip((page - 1) * perPage).limit(perPage).lean(),
            ProductReview.aggregate([{ $match: productFilter }, { $group: {
                _id: '$stars', count: { $sum: 1 }, withPhotos: { $sum: { $cond: [{ $gt: ['$photoCount', 0] }, 1, 0] } },
            } }]),
            ProductReview.find(photoFilter).sort(reviewSorts.latest).limit(10).select('photoCount updatedAt').lean(),
        ]);
        const distribution = [0, 0, 0, 0, 0];
        for (const { _id, count } of bins) distribution[_id - 1] = count;
        const count = distribution.reduce((sum, value) => sum + value, 0);
        const rating = count ? distribution.reduce((sum, value, index) => sum + value * (index + 1), 0) / count : 0;
        const photoReviewCount = bins.reduce((sum, bin) => sum + bin.withPhotos, 0);
        const matchingCount = bins.filter(bin => !stars || bin._id === stars)
            .reduce((sum, bin) => sum + (photos === '1' ? bin.withPhotos : bin.count), 0);
        const viewer = reviewViewer(req);
        const voted = new Set(viewer && entries.length ? (await ProductReview.find({
            _id: { $in: entries.map(entry => entry._id) }, helpfulBy: viewer,
        }).select('_id').lean()).map(entry => String(entry._id)) : []);
        const reviews = entries.map(entry => {
            const { _id, displayName, stars, title, body, helpfulCount = 0, createdAt, updatedAt } = entry;
            return { id: _id, displayName, stars, title, body, createdAt, updatedAt,
                helpfulCount, helpful: voted.has(String(_id)), photos: photoUrls(productKey, entry) };
        });
        res.vary('Authorization').json({ reviews, count, rating, distribution, photoReviewCount,
            gallery: galleryEntries.flatMap(entry => photoUrls(productKey, entry)), page,
            pages: Math.max(1, Math.ceil(matchingCount / perPage)) });
    } catch (error) {
        next(error);
    }
}

export async function setReviewHelpful(req, res, next) {
    const { productKey, reviewId } = req.params;
    const { helpful } = req.body ?? {};
    if (!productKeyPattern.test(productKey) || !mongoose.isValidObjectId(reviewId) ||
        !mongoose.isValidObjectId(req.user?.id) || typeof helpful !== 'boolean') {
        return res.status(400).json({ message: 'Invalid helpful vote.' });
    }
    try {
        const product = await findReviewProduct(productKey);
        if (!product) return res.status(404).json({ message: 'That product could not be found.' });
        const match = { productKey: { $in: catalogueReviewKeys(product) }, _id: reviewId, hidden: { $ne: true } };
        const viewer = new mongoose.Types.ObjectId(req.user.id);
        const members = { $ifNull: ['$helpfulBy', []] };
        const update = [
            { $set: { helpfulBy: helpful ? { $setUnion: [members, [viewer]] } : { $setDifference: [members, [viewer]] } } },
            { $set: { helpfulCount: { $size: '$helpfulBy' } } },
        ];
        const review = await ProductReview.findOneAndUpdate(match, update,
            { updatePipeline: true, returnDocument: 'after', timestamps: false }).select('helpfulCount').lean();
        if (!review) return res.status(404).json({ message: 'That review could not be found.' });
        res.json({ helpful, helpfulCount: review.helpfulCount });
    } catch (error) {
        next(error);
    }
}

export async function saveProductReview(req, res, next) {
    const { productKey } = req.params;
    const { stars, title, body, photos = [] } = req.body ?? {};
    const headline = typeof title === 'string' ? title.trim() : '';
    const message = typeof body === 'string' ? body.trim() : '';
    if (!productKeyPattern.test(productKey) || !Number.isInteger(stars) || stars < 1 || stars > 5 ||
        (title != null && typeof title !== 'string') || headline.length > 100 || message.length < 10 || message.length > 1500 ||
        !Array.isArray(photos) || photos.length > 3) {
        return res.status(400).json({ message: 'Enter a rating and a review of 10–1,500 characters. Titles can be up to 100 characters. You can add up to three photos.' });
    }
    const images = photos.map(decodeWebpPhoto);
    if (images.some(image => !image)) return res.status(400).json({ message: 'One of the photos could not be read.' });
    if (!mongoose.isValidObjectId(req.user?.id)) return res.status(401).json({ message: 'Sign in to post a review.' });

    try {
        const [account, product] = await Promise.all([
            User.findById(req.user.id).select('name').lean(),
            findReviewProduct(productKey),
        ]);
        if (!account) return res.status(401).json({ message: 'Sign in to post a review.' });
        if (!product) return res.status(404).json({ message: 'That product could not be found.' });
        const names = account.name.trim().split(/\s+/);
        const displayName = names.length > 1 ? `${names[0]} ${names.at(-1)[0]}.` : names[0];
        const keys = catalogueReviewKeys(product);
        const existing = await ProductReview.findOne({ productKey: { $in: keys }, account: account._id })
            .sort(reviewSorts.latest).select('productKey').lean();
        const filter = { productKey: existing?.productKey || product.reviewKey || String(product._id), account: account._id };
        const update = { $set: { displayName, stars, body: message, photos: images, photoCount: images.length } };
        if (headline) update.$set.title = headline;
        else update.$unset = { title: 1 };
        try {
            await ProductReview.updateOne(filter, update, { upsert: true, runValidators: true });
        } catch (error) {
            if (error.code !== 11000) throw error;
            await ProductReview.updateOne(filter, update, { runValidators: true });
        }
        res.json({ ok: true });
    } catch (error) {
        next(error);
    }
}

export async function getReviewPhoto(req, res, next) {
    const { productKey, reviewId, index } = req.params;
    if (!productKeyPattern.test(productKey) || !mongoose.isValidObjectId(reviewId) || !/^[0-2]$/.test(index)) return res.sendStatus(404);
    try {
        const product = await findReviewProduct(productKey);
        if (!product) return res.sendStatus(404);
        const review = await ProductReview.findOne({ productKey: { $in: catalogueReviewKeys(product) }, _id: reviewId, hidden: { $ne: true } }).select('+photos');
        const photo = review?.photos[Number(index)];
        if (!photo) return res.sendStatus(404);
        res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }).type('image/webp').send(photo);
    } catch (error) {
        next(error);
    }
}
