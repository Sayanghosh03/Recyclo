import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env.js';

export default function requireAuth(req, res, next) {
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
    next();
}
