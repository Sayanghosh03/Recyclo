import User from '../models/User.js';
import accountProfile from '../utils/accountProfile.js';

export async function getProfile(req, res, next) {
    try {
        const user = await User.findById(req.user.id).lean();
        if (!user) return res.status(404).json({ message: 'Account not found.' });
        res.json({ user: accountProfile(user) });
    } catch (error) {
        next(error);
    }
}

export async function updateAddress(req, res, next) {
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
}
