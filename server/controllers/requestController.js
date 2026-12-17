import mongoose from 'mongoose';
import Request from '../models/Request.js';
import User from '../models/User.js';
import { reference } from '../utils/requestReference.js';
import { getOrderUpiPayment } from '../services/upiPayment.js';

export async function createContactRequest(req, res, next) {
    try {
        const { name, email, topic, message, phone, organization, relatedReference, address, preferredContact } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Name, email and message are required.' });
        }
        const created = await Request.create({
            customer: req.customerId, type: 'contact', reference: reference('CT'), status: 'submitted',
            name, email, topic, message, phone, organization, relatedReference, address, preferredContact,
        });
        res.status(201).json({ reference: created.reference, status: created.status, message: 'Contact request received.' });
    } catch (error) {
        next(error);
    }
}

export async function submitFeedback(req, res, next) {
    try {
        const { rating, reviewerRole, message } = req.body ?? {};
        const feedback = typeof message === 'string' ? message.trim() : '';
        if (!Number.isInteger(rating) || rating < 1 || rating > 5 ||
            !['buyer', 'seller'].includes(reviewerRole) || feedback.length < 10 || feedback.length > 600) {
            return res.status(400).json({ message: 'Choose a rating, select buyer or seller, and enter 10 to 600 characters.' });
        }
        const request = await Request.create({ type: 'feedback', reference: reference('FB'), rating, reviewerRole, message: feedback });
        res.status(201).json({ reference: request.reference });
    } catch (error) {
        next(error);
    }
}

export async function publishBusinessReview(req, res, next) {
    const { rating, message, publishConsent } = req.body ?? {};
    const feedback = typeof message === 'string' ? message.trim() : '';
    if (publishConsent !== true || !Number.isInteger(rating) || rating < 1 || rating > 5 ||
        feedback.length < 10 || feedback.length > 600) {
        return res.status(400).json({ message: 'Choose a rating, enter 10 to 600 characters, and confirm publication.' });
    }
    if (!mongoose.isObjectIdOrHexString(req.user?.id)) {
        return res.status(401).json({ message: 'Sign in to publish a business review.' });
    }

    try {
        const account = await User.findOne({ _id: req.user.id, accountType: 'business', localAdmin: { $ne: true } })
            .select('companyName credentialVersion').lean();
        if (!account?.companyName) return res.status(403).json({ message: 'Sign in with a business account to publish a review.' });
        if ((account.credentialVersion ?? 0) !== (req.user.credentialVersion ?? 0)) {
            return res.status(401).json({ message: 'Your credentials changed. Sign in again.' });
        }

        const review = await Request.findOneAndUpdate({ businessReviewer: account._id }, {
            $set: { organization: account.companyName, rating, message: feedback },
            $setOnInsert: { type: 'feedback', reviewerRole: 'business', reference: reference('FB') },
        }, { upsert: true, returnDocument: 'after', runValidators: true }).select('reference').lean();
        res.json({ reference: review.reference });
    } catch (error) {
        next(error);
    }
}

export async function listBusinessReviews(req, res, next) {
    try {
        const reviews = await Request.find({ type: 'feedback', reviewerRole: 'business', businessReviewer: { $exists: true } })
            .sort({ updatedAt: -1, _id: -1 }).limit(6).select('organization rating message').lean();
        res.set('Cache-Control', 'no-cache').json({
            reviews: reviews.map(({ _id, organization, rating, message }) => ({
                id: _id, displayName: organization, stars: rating, body: message,
            })),
        });
    } catch (error) {
        next(error);
    }
}

export async function trackRequest(req, res, next) {
    try {
        const code = req.params.reference.trim().toUpperCase();
        const request = await Request.findOne({ reference: code }).lean();
        if (!request) return res.status(404).json({ message: 'No request was found for that reference.' });

        const { reference, type, status, updatedAt } = request;
        const paidAt = type === 'order' ? request.order?.paidAt || request.order?.upiPaidAt : undefined;
        const paymentMode = type === 'order' ? request.order?.paymentMode : undefined;
        const upiPayment = type === 'order' && !paidAt && request.order?.paymentMethod === 'upi'
            ? await getOrderUpiPayment(request) : undefined;
        res.set('Cache-Control', 'no-store').json({ reference, type, status, updatedAt, paidAt, paymentMode, upiPayment });
    } catch (error) {
        next(error);
    }
}
