import Request from '../models/Request.js';
import { reference } from '../utils/requestReference.js';
import { pickupDate } from '../../shared/indiaDate.mjs';

export async function requestPickup(req, res, next) {
    try {
        const { name, material, quantity, address, preferredDate, phone, organization, email, city, preferredTime, message } = req.body ?? {};
        if (![name, material, address].every(value => typeof value === 'string' && value.trim()) ||
            !(typeof quantity === 'string' && quantity.trim() || Number.isFinite(quantity) && quantity > 0)) {
            return res.status(400).json({ message: 'Name, material, quantity, address and preferred date are required.' });
        }
        const date = pickupDate(preferredDate);
        if (!date) return res.status(400).json({ message: 'Choose a valid pickup date from today onwards.' });
        if (preferredTime !== undefined && (typeof preferredTime !== 'string' || preferredTime.length > 80)) {
            return res.status(400).json({ message: 'Choose a valid time slot.' });
        }
        if (organization !== undefined && (typeof organization !== 'string' || organization.trim().length > 160)) {
            return res.status(400).json({ message: 'Enter an organization name of up to 160 characters.' });
        }
        const created = await Request.create({
            customer: req.customerId,
            type: 'pickup', reference: reference('PU'), status: req.user?.role === 'admin' ? 'confirmed' : 'submitted',
            name, organization, email, material, quantity, address, preferredDate: date, phone, city, preferredTime, message,
        });
        res.status(201).json({ reference: created.reference, status: created.status, message: 'Pickup request received.' });
    } catch (error) {
        next(error);
    }
}
