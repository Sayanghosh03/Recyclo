import mongoose from 'mongoose';
import User from '../models/User.js';

export default async function requireAdmin(req, res, next) {
    const admin = mongoose.isObjectIdOrHexString(req.user?.id) &&
        await User.findOne({ _id: req.user.id, role: 'admin' }).select('credentialVersion localAdmin').lean();
    if (!admin || Boolean(admin.localAdmin) !== Boolean(req.user.localAdmin)) {
        return res.status(403).json({ message: 'An administrator account is required.' });
    }
    if ((admin.credentialVersion ?? 0) !== (req.user.credentialVersion ?? 0)) {
        return res.status(401).json({ message: 'Administrator credentials changed. Sign in again.' });
    }
    next();
}
