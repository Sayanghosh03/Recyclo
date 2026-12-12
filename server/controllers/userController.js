import User from '../models/User.js';
import accountProfile from '../utils/accountProfile.js';
import { isCheckoutAddress } from '../../shared/checkout.mjs';

export async function getProfile(req, res, next) {
    try {
        const user = await User.findById(req.user.id).lean();
        if (!user) return res.status(404).json({ message: 'Account not found.' });
        if ((user.credentialVersion ?? 0) !== (req.user.credentialVersion ?? 0)) {
            return res.status(401).json({ message: 'Your credentials changed. Sign in again.' });
        }
        res.json({ user: accountProfile(user) });
    } catch (error) {
        next(error);
    }
}

export async function updateAddress(req, res, next) {
    try {
        const { address, ...contact } = req.body ?? {};
        if (typeof address !== 'string' || address.trim().length > 500) {
            return res.status(400).json({ message: 'Enter an address of 500 characters or fewer.' });
        }
        const { name, email, phone, pinCode } = contact;
        const fields = { address: address.trim() };
        if ([name, email, phone, pinCode].some(value => value !== undefined)) {
            const deliveryContact = { name, email, phone, pinCode };
            if (!isCheckoutAddress({ ...fields, ...deliveryContact })) {
                return res.status(400).json({ message: 'Enter a valid delivery address, PIN code, email and mobile number.' });
            }
            fields.deliveryContact = deliveryContact;
        }
        const updates = fields.deliveryContact ? { $set: fields } : { $set: fields, $unset: { deliveryContact: '' } };
        const user = await User.findByIdAndUpdate(req.user.id, updates, { returnDocument: 'after', runValidators: true });
        if (!user) return res.status(404).json({ message: 'Account not found.' });
        res.json({ user: accountProfile(user) });
    } catch (error) {
        next(error);
    }
}
