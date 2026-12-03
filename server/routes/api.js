import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Product from '../models/Product.js';
import Request from '../models/Request.js';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'development-only-change-this-secret';
const reference = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')}`;

router.get('/health', (req, res) => res.json({ ok: true, service: 'recyclo-api' }));

router.get('/products', async (req, res, next) => {
    try { const query = { active: true }; if (req.query.category) query.category = req.query.category; const { q } = req.query; if (q) query.$or = [{ name: new RegExp(q, 'i') }, { category: new RegExp(q, 'i') }, { description: new RegExp(q, 'i') }]; const products = await Product.find(query).sort({ createdAt: -1 }).lean(); res.json({ products }); }
    catch (error) { next(error) }
});

router.post('/requests/valuation', async (req, res, next) => {
    try { const { material, quantity, pinCode, phone } = req.body; if (!material || !quantity || !/^[0-9]{6}$/.test(pinCode || '') || !phone) return res.status(400).json({ message: 'Material, quantity, 6-digit PIN code and phone are required.' }); const created = await Request.create({ type: 'valuation', reference: reference('VAL'), status: 'submitted', material, quantity, pinCode, phone }); res.status(201).json({ reference: created.reference, status: created.status, message: 'Valuation request received.' }); }
    catch (error) { next(error) }
});

router.post('/requests/pickup', async (req, res, next) => {
    try { const { name, material, quantity, address, preferredDate, phone } = req.body; if (!name || !material || !quantity || !address || !preferredDate) return res.status(400).json({ message: 'Name, material, quantity, address and preferred date are required.' }); const created = await Request.create({ type: 'pickup', reference: reference('PU'), status: 'submitted', name, material, quantity, address, preferredDate, phone }); res.status(201).json({ reference: created.reference, status: created.status, message: 'Pickup request received.' }); }
    catch (error) { next(error) }
});

router.post('/requests/contact', async (req, res, next) => {
    try { const { name, email, topic, message } = req.body; if (!name || !email || !message) return res.status(400).json({ message: 'Name, email and message are required.' }); const created = await Request.create({ type: 'contact', reference: reference('CT'), status: 'submitted', name, email, topic, message }); res.status(201).json({ reference: created.reference, status: created.status, message: 'Contact request received.' }); }
    catch (error) { next(error) }
});

router.post('/requests/feedback', async (req, res, next) => {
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
});

router.get('/tracking/:reference', async (req, res, next) => {
    try { const request = await Request.findOne({ reference: req.params.reference.trim().toUpperCase() }).lean(); if (!request) return res.status(404).json({ message: 'No request was found for that reference.' }); res.json({ reference: request.reference, type: request.type, status: request.status, updatedAt: request.updatedAt }); }
    catch (error) { next(error) }
});

function auth(req, res, next) { const token = (req.headers.authorization || '').replace(/^Bearer\s+/, ''); if (!token) return res.status(401).json({ message: 'Authentication required.' }); try { req.user = jwt.verify(token, JWT_SECRET); next() } catch { return res.status(401).json({ message: 'Invalid or expired session.' }) } }

function accountProfile(user) {
    return { id: user._id, name: user.name, email: user.email, role: user.role, address: user.address ?? '' };
}

router.post('/auth/register', async (req, res, next) => {
    try { const { name, email, password } = req.body; if (!name || !email || !password || password.length < 8) return res.status(400).json({ message: 'Name, email and a password of at least 8 characters are required.' }); const exists = await User.findOne({ email: email.toLowerCase().trim() }); if (exists) return res.status(409).json({ message: 'An account already exists with this email.' }); const passwordHash = await bcrypt.hash(password, 12); const user = await User.create({ name, email, passwordHash }); const token = jwt.sign({ id: user._id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' }); res.status(201).json({ token, user: accountProfile(user) }); }
    catch (error) { next(error) }
});

router.post('/auth/login', async (req, res, next) => {
    try { const { email, password } = req.body; const user = await User.findOne({ email: (email || '').toLowerCase().trim() }); if (!user || !await bcrypt.compare(password || '', user.passwordHash)) return res.status(401).json({ message: 'Invalid email or password.' }); const token = jwt.sign({ id: user._id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' }); res.json({ token, user: accountProfile(user) }); }
    catch (error) { next(error) }
});

router.get('/auth/me', auth, async (req, res, next) => { try { const user = await User.findById(req.user.id).lean(); if (!user) return res.status(404).json({ message: 'Account not found.' }); res.json({ user: accountProfile(user) }); } catch (error) { next(error); } });

router.put('/auth/address', auth, async (req, res, next) => {
    try {
        const { address } = req.body ?? {};
        if (typeof address !== 'string' || address.trim().length > 500) {
            return res.status(400).json({ message: 'Enter an address of 500 characters or fewer.' });
        }
        const user = await User.findByIdAndUpdate(req.user.id, { address: address.trim() }, { returnDocument: 'after', runValidators: true });
        if (!user) return res.status(404).json({ message: 'Account not found.' });
        res.json({ user: accountProfile(user) });
    } catch (error) {
        next(error);
    }
});

export default router;
