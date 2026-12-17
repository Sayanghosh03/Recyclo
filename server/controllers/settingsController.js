import User from '../models/User.js';
import CheckoutSettings, { activeCoupon, checkoutSettings } from '../models/CheckoutSettings.js';
import { gatewayMethods } from '../../shared/checkout.mjs';

export async function getPreferences(req, res) {
    const user = await User.findById(req.user.id).select('workspace').lean();
    res.set('Cache-Control', 'no-store').json({ settings: user?.workspace || {} });
}

export async function savePreferences(req, res) {
    const { name, email, phone, compact, stock, impact, orders, tickets, pickups } = req.body ?? {};
    if (typeof name !== 'string' || !name.trim() || name.length > 32 ||
        typeof email !== 'string' || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
        typeof phone !== 'string' || (phone && !/^\+?[0-9][0-9 ().-]{6,24}$/.test(phone)) ||
        ![compact, stock, impact, orders, tickets, pickups].every(value => typeof value === 'boolean')) {
        return res.status(400).json({ message: 'Check your workspace name, email address and phone number.' });
    }
    const settings = { name: name.trim(), email, phone, compact, stock, impact, orders, tickets, pickups };
    await User.updateOne({ _id: req.user.id, role: 'admin' }, { $set: { workspace: settings } });
    res.set('Cache-Control', 'no-store').json({ settings });
}

export async function readCheckoutSettings(req, res) {
    res.set('Cache-Control', 'no-store').json(await checkoutSettings());
}

export async function updateCheckoutSettings(req, res) {
    const { methods, coupon, version } = req.body ?? {};
    const code = typeof coupon?.code === 'string' ? coupon.code.trim().toUpperCase() : '';
    if (!Number.isSafeInteger(version) || version < 0 || !Array.isArray(methods) ||
        !methods.every(method => typeof method === 'string' && Object.hasOwn(gatewayMethods, method)) ||
        typeof coupon?.enabled !== 'boolean' || !Number.isInteger(coupon.percent) || coupon.percent < 1 || coupon.percent > 99 ||
        ((coupon.enabled || code) && !/^[A-Z0-9-]{3,24}$/.test(code))) {
        return res.status(400).json({ message: 'Use a 3–24 character coupon code with letters, numbers or hyphens and a discount of 1–99%.' });
    }
    const fields = { methods: [...new Set(methods)], coupon: { enabled: coupon.enabled, code, percent: coupon.percent } };
    try {
        const saved = version === 0 ? await CheckoutSettings.create({ _id: 'store', ...fields }) :
            await CheckoutSettings.findOneAndUpdate({ _id: 'store', version }, { $set: fields, $inc: { version: 1 } },
                { runValidators: true, returnDocument: 'after' });
        if (saved) return res.set('Cache-Control', 'no-store').json(saved);
    } catch (error) {
        if (error.code !== 11000) throw error;
    }
    res.status(409).json({ message: 'Checkout settings changed. Reload this page before saving.' });
}

export async function checkCoupon(req, res) {
    const coupon = await activeCoupon(req.body?.code);
    if (!coupon) return res.status(400).json({ message: 'This code is invalid or no longer active.' });
    res.set('Cache-Control', 'no-store').json({ coupon });
}
