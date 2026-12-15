import { lookupPincode } from 'india-post-pincode';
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
        res.set('Cache-Control', 'no-store').json({ user: accountProfile(user) });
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
            if (!isCheckoutAddress({ ...fields, ...deliveryContact }) || !lookupPincode(pinCode)) {
                return res.status(400).json({ message: 'Enter a valid delivery address, PIN code, email and mobile number.' });
            }
            fields.deliveryContact = deliveryContact;
        }
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'Account not found.' });
        if (!user.addresses.length && user.address) {
            user.addresses.push({ ...user.deliveryContact.toObject(), address: user.address, label: 'Home' });
        }
        const entry = user.addresses.find(item => item.address === fields.address && item.pinCode === pinCode);
        if (entry) Object.assign(entry, fields.deliveryContact);
        else if (fields.address && user.addresses.length < 30) user.addresses.unshift({ ...fields.deliveryContact, address: fields.address, label: 'Other' });
        else if (fields.address) return res.status(400).json({ message: 'Remove an address before saving another.' });
        if (entry) user.addresses = [entry, ...user.addresses.filter(item => item !== entry)];
        user.address = fields.address;
        user.deliveryContact = fields.deliveryContact;
        await user.save();
        res.set('Cache-Control', 'no-store').json({ user: accountProfile(user) });
    } catch (error) {
        next(error);
    }
}
