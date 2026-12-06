import mongoose from 'mongoose';
import ProductReview from '../models/ProductReview.js';
import User from '../models/User.js';

const productKeyPattern = /^[a-z0-9][a-z0-9-]{0,95}$/;
const photoPattern = /^data:image\/webp;base64,([A-Za-z0-9+/]+={0,2})$/;
const perPage = 8;

function decodePhoto(value) {
    if (typeof value !== 'string' || value.length > 176000) return null;
    const match = photoPattern.exec(value);
    if (!match) return null;
    const bytes = Buffer.from(match[1], 'base64');
    const chunk = bytes.toString('ascii', 12, 16);
    if (bytes.length < 20 || bytes.length > 130000 || bytes.toString('ascii', 0, 4) !== 'RIFF' ||
        bytes.toString('ascii', 8, 12) !== 'WEBP' || !['VP8 ', 'VP8L', 'VP8X'].includes(chunk) ||
        bytes.readUInt32LE(4) + 8 !== bytes.length) return null;
    return bytes;
}

export async function listProductReviews(req, res, next) {
    const { productKey } = req.params;
    const page = Number(req.query.page ?? 1);
    const stars = Number(req.query.stars ?? 0);
    if (!productKeyPattern.test(productKey) || !Number.isSafeInteger(page) || page < 1 || page > 1000 ||
        !Number.isInteger(stars) || stars < 0 || stars > 5) {
        return res.status(400).json({ message: 'Invalid review filter.' });
    }

    try {
        const filter = stars ? { productKey, stars } : { productKey };
        const [entries, bins] = await Promise.all([
            ProductReview.find(filter).sort({ updatedAt: -1, _id: -1 }).skip((page - 1) * perPage).limit(perPage).lean(),
            ProductReview.aggregate([{ $match: { productKey } }, { $group: { _id: '$stars', count: { $sum: 1 } } }]),
        ]);
        const distribution = [0, 0, 0, 0, 0];
        for (const { _id, count } of bins) distribution[_id - 1] = count;
        const count = distribution.reduce((sum, value) => sum + value, 0);
        const rating = count ? distribution.reduce((sum, value, index) => sum + value * (index + 1), 0) / count : 0;
        const reviews = entries.map(({ _id, displayName, stars, title, body, photoCount, updatedAt }) => ({
            id: _id, displayName, stars, title, body, updatedAt,
            photos: Array.from({ length: photoCount }, (_, index) =>
                `/api/products/${productKey}/reviews/${_id}/photos/${index}?v=${new Date(updatedAt).getTime()}`),
        }));
        res.json({ reviews, count, rating, distribution, page, pages: Math.max(1, Math.ceil((stars ? distribution[stars - 1] : count) / perPage)) });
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
        !headline || headline.length > 100 || message.length < 10 || message.length > 1500 ||
        !Array.isArray(photos) || photos.length > 3) {
        return res.status(400).json({ message: 'Enter a title, a rating, and a review of 10–1,500 characters. You can add up to three photos.' });
    }
    const images = photos.map(decodePhoto);
    if (images.some(image => !image)) return res.status(400).json({ message: 'One of the photos could not be read.' });
    if (!mongoose.isValidObjectId(req.user?.id)) return res.status(401).json({ message: 'Sign in to post a review.' });

    try {
        const account = await User.findById(req.user.id).select('name').lean();
        if (!account) return res.status(401).json({ message: 'Sign in to post a review.' });
        const names = account.name.trim().split(/\s+/);
        const displayName = names.length > 1 ? `${names[0]} ${names.at(-1)[0]}.` : names[0];
        const filter = { productKey, account: account._id };
        const update = { $set: { displayName, stars, title: headline, body: message, photos: images, photoCount: images.length } };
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
        const review = await ProductReview.findOne({ productKey, _id: reviewId }).select('+photos');
        const photo = review?.photos[Number(index)];
        if (!photo) return res.sendStatus(404);
        res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }).type('image/webp').send(photo);
    } catch (error) {
        next(error);
    }
}
