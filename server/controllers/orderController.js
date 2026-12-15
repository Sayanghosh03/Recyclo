import Request from '../models/Request.js';
import { createOrder, orderReference, priceOrder, readCheckout } from '../services/orderCheckout.js';

export async function placeOrder(req, res) {
    if (req.body?.paymentMethod !== 'cod') {
        return res.status(400).json({ message: 'Complete online payment at checkout to place this order.' });
    }

    const { orderKey, ...checkout } = readCheckout(req.body);
    const reference = orderReference(orderKey);
    const existing = await Request.findOne({ reference, type: 'order' }).lean();
    if (existing) return res.json({ reference, status: existing.status });
    const order = await createOrder(reference, { ...await priceOrder(checkout), customer: req.customerId });
    return res.status(201).json({ reference: order.reference, status: order.status });
}
