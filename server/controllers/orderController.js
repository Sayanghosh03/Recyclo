import Request from '../models/Request.js';
import { checkoutSettings } from '../models/CheckoutSettings.js';
import { directUpiRecipient } from '../services/upiPayment.js';
import { createOrder, orderReference, priceOrder, readCheckout } from '../services/orderCheckout.js';

export async function placeOrder(req, res) {
    const direct = req.body?.paymentMethod === 'upi' && req.body?.directUpi === true;
    if (!direct && req.body?.paymentMethod !== 'cod') {
        return res.status(400).json({ message: 'Complete online payment at checkout to place this order.' });
    }

    const { orderKey, ...checkout } = readCheckout(req.body);
    const reference = orderReference(orderKey);
    const existing = await Request.findOne({ reference, type: 'order' }).lean();
    if (existing) {
        if (existing.order.paymentMethod !== checkout.paymentMethod) return res.status(409).json({ message: 'This checkout already has an order.' });
        return res.json({ reference, status: existing.status });
    }
    const recipient = direct && directUpiRecipient();
    if (direct && (!recipient || recipient.id !== req.body.upiRecipient || !(await checkoutSettings()).methods.includes('upi'))) {
        return res.status(409).json({ message: 'UPI settings changed. Refresh checkout before placing your order.' });
    }
    const draft = await priceOrder(checkout, req.customerAccountType ?? req.user?.accountType);
    if (direct) Object.assign(draft.order, { directUpi: true, upiRecipient: recipient.id });
    const order = await createOrder(reference, { ...draft, customer: req.customerId });
    return res.status(201).json({ reference: order.reference, status: order.status });
}
