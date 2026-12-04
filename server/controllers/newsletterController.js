import NewsletterSubscription from '../models/NewsletterSubscription.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function subscribe(req, res, next) {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (email.length > 254 || !emailPattern.test(email)) {
        return res.status(400).json({ message: 'Enter a valid email address.' });
    }

    try {
        await NewsletterSubscription.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
    } catch (error) {
        if (error.code !== 11000) return next(error);
    }
    res.json({ message: 'You’re subscribed to Recyclo updates.' });
}
