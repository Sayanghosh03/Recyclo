import User from '../models/User.js';
import RememberedSession from '../models/RememberedSession.js';
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env.js';

export function optionalCustomer(req, res, next) {
    if (!req.headers.authorization) return next();
    return requireAuth(req, res, () => {
        if (req.user.role === 'user') req.customerId = req.user.id;
        next();
    });
}

export default async function requireAuth(req, res, next) {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/, '');
    if (!token) return res.status(401).json({ message: 'Authentication required.' });

    try {
        req.user = jwt.verify(token, jwtSecret);
    } catch {
        return res.status(401).json({ message: 'Invalid or expired session.' });
    }

    if (req.user?.localAdmin) {
        return res.status(401).json({ message: 'Sign in with an administrator account.' });
    }
    const account = await User.findById(req.user.id).select('role credentialVersion').lean();
    if (!account || account.role !== req.user.role || (account.credentialVersion ?? 0) !== (req.user.credentialVersion ?? 0) ||
        (req.user.sid && !await RememberedSession.exists({ _id: req.user.sid, user: req.user.id, expiresAt: { $gt: new Date() } }))) {
        return res.status(401).json({ message: 'Your session has ended. Sign in again.' });
    }
    next();
}
