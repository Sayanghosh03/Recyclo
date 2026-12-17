import { createHash } from 'node:crypto';
import CheckoutAttempt from '../models/CheckoutAttempt.js';
import { checkoutSettings } from '../models/CheckoutSettings.js';
import { directUpiRecipient } from '../services/upiPayment.js';
import Request from '../models/Request.js';
import { checkoutError, createOrder, isOrderKey, orderReference, priceOrder, readCheckout } from '../services/orderCheckout.js';
import { createGatewayPayment, gatewayMethods, isPaymentId, matchesSignature, paymentMode, razorpayCredentials, razorpayRequest } from '../services/razorpayCheckout.js';

export async function paymentOptions(req, res) {
    const mode = paymentMode();
    const { methods: enabled } = await checkoutSettings();
    const directUpi = enabled.includes('upi') ? directUpiRecipient() : null;
    const methods = mode ? enabled : directUpi ? ['upi'] : [];
    const inlineQr = mode === 'live' && methods.includes('upi') && process.env.RAZORPAY_UPI_QR_ENABLED === 'true';
    res.set('Cache-Control', 'no-store').json({ mode, methods: ['cod', ...methods], inlineQr, directUpi });
}

function paymentReference(key) {
    if (!isOrderKey(key)) throw checkoutError(400, 'The payment session is invalid. Return to checkout.');
    return orderReference('payment:' + key);
}

function placed(order) {
    return { state: 'placed', reference: order.reference, mode: order.order?.paymentMode };
}

function findOrder(reference) {
    return Request.findOne({ reference, type: 'order' }).select('reference order.gatewayPaymentId order.paymentMode').lean();
}

function pending(attempt, state = 'pending') {
    const { channel, draft, gatewayId, imageUrl, expiresAt } = attempt;
    const { totalPaise, paymentMethod } = draft.order;
    const status = { state, channel, totalPaise, paymentMethod, mode: attempt.paymentMode };
    if (channel === 'qr') return { ...status, imageUrl, expiresAt };
    return { ...status, keyId: razorpayCredentials().keyId, gatewayId };
}

function samePayment(attempt, payment) {
    return isPaymentId(payment?.id) && payment.amount === attempt.draft.order.totalPaise &&
        payment.currency === 'INR' && payment.method === gatewayMethods[attempt.draft.order.paymentMethod] &&
        (attempt.channel === 'qr' || payment.order_id === attempt.gatewayId);
}

function captured(attempt, payment) {
    return samePayment(attempt, payment) && payment.status === 'captured' && payment.amount_refunded === 0;
}

async function loadAttempt(key) {
    const attempt = await CheckoutAttempt.findById(paymentReference(key)).lean();
    if (!attempt) throw checkoutError(404, 'This payment session could not be found.');
    return attempt;
}

export async function startPayment(req, res) {
    const { orderKey, ...checkout } = readCheckout(req.body);
    if (checkout.paymentMethod === 'cod') throw checkoutError(400, 'Use Cash on Delivery to place this order.');
    const reference = paymentReference(orderKey);
    if (req.customerId) checkout.customer = req.customerId;
    const fingerprint = createHash('sha256').update(JSON.stringify(checkout)).digest('hex');
    const order = await findOrder(reference);
    if (order) return res.json(placed(order));

    razorpayCredentials();
    const mode = paymentMode();
    let attempt = await CheckoutAttempt.findById(reference).lean();
    if (!attempt) {
        if (!(await checkoutSettings()).methods.includes(checkout.paymentMethod)) {
            throw checkoutError(409, 'This payment method is unavailable. Please select another method.');
        }
        const draft = { ...await priceOrder(checkout, req.user?.accountType), customer: req.customerId };
        const channel = checkout.paymentMethod === 'upi' && mode === 'live' &&
            process.env.RAZORPAY_UPI_QR_ENABLED === 'true' ? 'qr' : 'hosted';
        try {
            attempt = (await CheckoutAttempt.create({ _id: reference, draft, fingerprint, channel, paymentMode: mode })).toObject();
        } catch (error) {
            if (error.code !== 11000) throw error;
            attempt = await CheckoutAttempt.findById(reference).lean();
        }
    }
    if (attempt.fingerprint !== fingerprint || (attempt.paymentMode && attempt.paymentMode !== mode)) {
        throw checkoutError(409, 'This payment session belongs to a different order. Reopen checkout.');
    }
    if (attempt.gatewayId) return res.json(pending(attempt));

    const now = new Date();
    const setupUntil = new Date(now.getTime() + 30000);
    const claim = await CheckoutAttempt.findOneAndUpdate({
        _id: reference, gatewayId: { $exists: false },
        $or: [{ setupUntil: { $exists: false } }, { setupUntil: { $lte: now } }],
    }, { $set: { setupUntil } }).lean();
    if (!claim) return res.status(202).json({ state: 'starting' });

    // Only the request holding the setup lease can publish a payable gateway session.
    const lease = { _id: reference, setupUntil };
    try {
        const gateway = await createGatewayPayment(attempt);
        attempt = await CheckoutAttempt.findOneAndUpdate(lease, { $set: gateway, $unset: { setupUntil: 1 } }, { returnDocument: 'after' }).lean();
        if (!attempt) return res.status(202).json({ state: 'starting' });
        return res.json(pending(attempt));
    } catch (error) {
        await CheckoutAttempt.updateOne(lease, { $unset: { setupUntil: 1 } });
        throw error;
    }
}

export async function paymentStatus(req, res) {
    const attempt = await loadAttempt(req.body?.orderKey);
    const order = await findOrder(attempt._id);
    if (order) return res.json(placed(order));
    const mode = paymentMode();
    if (!mode || (attempt.paymentMode && attempt.paymentMode !== mode)) return res.json({ state: 'expired' });
    if (!attempt.gatewayId) return res.json({ state: 'starting' });

    // The signed webhook can settle at any time. Throttle gateway lookups during browser polling.
    const checkedAt = new Date();
    const check = await CheckoutAttempt.updateOne({
        _id: attempt._id,
        $or: [{ checkedAt: { $exists: false } }, { checkedAt: { $lte: new Date(checkedAt.getTime() - 5000) } }],
    }, { $set: { checkedAt } });
    if (check.modifiedCount) {
        const path = attempt.channel === 'qr' ? '/payments/qr_codes/' : '/orders/';
        const result = await razorpayRequest(path + attempt.gatewayId + '/payments?count=25');
        if (!Array.isArray(result.items)) throw checkoutError(502, 'Could not check payment status. Please try again.');
        const paid = result.items.find(payment => captured(attempt, payment));
        if (paid) return res.json(placed(await createOrder(attempt._id, attempt.draft, paid, attempt.paymentMode ?? mode)));
        if (result.items.some(payment => samePayment(attempt, payment) && payment.status === 'authorized')) {
            return res.json(pending(attempt, 'processing'));
        }
        if (attempt.channel === 'qr' && Date.now() > attempt.expiresAt.getTime() + 15000) {
            return res.json({ state: 'expired' });
        }
        return res.json({ ...pending(attempt), checked: true });
    }
    return res.json(pending(attempt));
}

export async function verifyPayment(req, res) {
    const { orderKey, razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body ?? {};
    const attempt = await loadAttempt(orderKey);
    if (attempt.channel !== 'hosted' || !attempt.gatewayId || attempt.gatewayId !== orderId || !isPaymentId(paymentId) ||
        (attempt.paymentMode && attempt.paymentMode !== paymentMode()) ||
        !matchesSignature(attempt.gatewayId + '|' + paymentId, signature, razorpayCredentials().keySecret)) {
        throw checkoutError(400, 'The payment could not be verified.');
    }
    const order = await findOrder(attempt._id);
    if (order) return res.json(placed(order));

    const payment = await razorpayRequest('/payments/' + paymentId);
    if (!samePayment(attempt, payment)) throw checkoutError(409, 'The payment details did not match this checkout.');
    if (payment.status === 'authorized') return res.json(pending(attempt, 'processing'));
    if (!captured(attempt, payment)) throw checkoutError(409, 'This payment has not been captured.');
    return res.json(placed(await createOrder(attempt._id, attempt.draft, payment, attempt.paymentMode ?? paymentMode())));
}

export async function razorpayWebhook(req, res) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!Buffer.isBuffer(req.body) || !matchesSignature(req.body, req.get('X-Razorpay-Signature'), secret)) {
        return res.sendStatus(400);
    }
    let event;
    try {
        event = JSON.parse(req.body.toString('utf8'));
    } catch {
        return res.sendStatus(400);
    }
    const payment = event?.payload?.payment?.entity;
    const isQr = event?.event === 'qr_code.credited';
    if (!isQr && event?.event !== 'payment.captured') return res.sendStatus(204);
    const gatewayId = isQr ? event.payload?.qr_code?.entity?.id : payment?.order_id;
    if (typeof gatewayId !== 'string' || !isPaymentId(payment?.id)) return res.sendStatus(204);

    const attempt = await CheckoutAttempt.findOne({ gatewayId, channel: isQr ? 'qr' : 'hosted' }).lean();
    if (attempt && captured(attempt, payment)) await createOrder(attempt._id, attempt.draft, payment, attempt.paymentMode ?? paymentMode());
    return res.sendStatus(204);
}
