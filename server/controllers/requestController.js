import Request from '../models/Request.js';
import { reference } from '../utils/requestReference.js';
import { getOrderUpiPayment } from '../services/upiPayment.js';

export async function createContactRequest(req, res, next) {
    try {
        const { name, email, topic, message, phone, organization, relatedReference, address, preferredContact } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Name, email and message are required.' });
        }
        const created = await Request.create({
            type: 'contact', reference: reference('CT'), status: 'submitted',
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

export async function trackRequest(req, res, next) {
    try {
        const code = req.params.reference.trim().toUpperCase();
        const request = await Request.findOne({ reference: code }).lean();
        if (!request) return res.status(404).json({ message: 'No request was found for that reference.' });

        const { reference, type, status, updatedAt } = request;
        const paidAt = type === 'order' ? request.order?.paidAt : undefined;
        const paymentMode = type === 'order' ? request.order?.paymentMode : undefined;
        const upiPayment = type === 'order' && !paidAt && request.order?.paymentMethod === 'upi'
            ? await getOrderUpiPayment(request) : undefined;
        res.set('Cache-Control', 'no-store').json({ reference, type, status, updatedAt, paidAt, paymentMode, upiPayment });
    } catch (error) {
        next(error);
    }
}
