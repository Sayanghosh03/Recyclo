import mongoose from 'mongoose';
import User from '../models/User.js';

export default async function requireAdmin(req, res, next) {
    const admin = mongoose.isObjectIdOrHexString(req.user?.id) &&
        await User.findOne({ _id: req.user.id, role: 'admin', localAdmin: { $ne: true } }).select('credentialVersion').lean();
    if (!admin) {
        return res.status(403).json({ message: 'An administrator account is required.' });
    }
    if ((admin.credentialVersion ?? 0) !== (req.user.credentialVersion ?? 0)) {
        return res.status(401).json({ message: 'Administrator credentials changed. Sign in again.' });
    }
    next();
}
