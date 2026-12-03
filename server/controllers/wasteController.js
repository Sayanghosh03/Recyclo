import Request from '../models/Request.js';
import { reference } from '../utils/requestReference.js';

export async function requestValuation(req, res, next) {
    try {
        const { material, quantity, pinCode, phone } = req.body;
        if (!material || !quantity || !/^[0-9]{6}$/.test(pinCode || '') || !phone) {
            return res.status(400).json({ message: 'Material, quantity, 6-digit PIN code and phone are required.' });
        }
        const created = await Request.create({
            type: 'valuation', reference: reference('VAL'), status: 'submitted', material, quantity, pinCode, phone,
        });
        res.status(201).json({ reference: created.reference, status: created.status, message: 'Valuation request received.' });
    } catch (error) {
        next(error);
    }
}

export async function requestElectronicsValuation(req, res, next) {
    const { material, deviceCondition, quantity, pinCode, phone, message } = req.body ?? {};
    const validDevice = ['Laptop', 'Smartphone', 'Tablet', 'Desktop computer', 'Other electronics'].includes(material);
    const validCondition = ['Working', 'Repairable'].includes(deviceCondition);
    const count = typeof quantity === 'string' || typeof quantity === 'number' ? Number(quantity) : NaN;
    const contactNumber = typeof phone === 'string' ? phone.trim() : '';

    if (!validDevice || !validCondition || !Number.isSafeInteger(count) || count < 1 ||
        typeof pinCode !== 'string' || !/^[0-9]{6}$/.test(pinCode) || !contactNumber ||
        (message !== undefined && (typeof message !== 'string' || message.length > 1200))) {
        return res.status(400).json({ message: 'Choose a device and condition, and enter a quantity, 6-digit PIN code and phone number.' });
    }

    try {
        const valuation = await Request.create({
            type: 'valuation', topic: 'Sell electronics', reference: reference('EL'),
            material, deviceCondition, quantity: String(count), pinCode, phone: contactNumber, message,
        });
        res.status(201).json({ reference: valuation.reference, status: valuation.status });
    } catch (error) {
        next(error);
    }
}
