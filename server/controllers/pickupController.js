import Request from '../models/Request.js';
import { reference } from '../utils/requestReference.js';

export async function requestPickup(req, res, next) {
    try {
        const { name, material, quantity, address, preferredDate, phone, organization, email, city, preferredTime, message } = req.body;
        if (!name || !material || !quantity || !address || !preferredDate) {
            return res.status(400).json({ message: 'Name, material, quantity, address and preferred date are required.' });
        }
        if (organization !== undefined && (typeof organization !== 'string' || organization.trim().length > 160)) {
            return res.status(400).json({ message: 'Enter an organization name of up to 160 characters.' });
        }
        const created = await Request.create({
            customer: req.customerId,
            type: 'pickup', reference: reference('PU'), status: 'submitted',
            name, organization, email, material, quantity, address, preferredDate, phone, city, preferredTime, message,
        });
        res.status(201).json({ reference: created.reference, status: created.status, message: 'Pickup request received.' });
    } catch (error) {
        next(error);
    }
}
