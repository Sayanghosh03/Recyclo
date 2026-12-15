import { createHmac, timingSafeEqual } from 'node:crypto';
import { checkoutError } from './orderCheckout.js';

export const gatewayMethods = { upi: 'upi', card: 'card', 'net-banking': 'netbanking' };

export function paymentMode() {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    return process.env.RAZORPAY_KEY_SECRET?.trim() ? /^rzp_(live|test)_[a-z0-9]+$/i.exec(keyId ?? '')?.[1] ?? null : null;
}

export function razorpayCredentials() {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!paymentMode()) {
        throw checkoutError(503, 'Online payment is currently unavailable. Choose Cash on Delivery or try again later.');
    }
    return { keyId, keySecret };
}

export async function razorpayRequest(path, body) {
    const { keyId, keySecret } = razorpayCredentials();
    let response;
    try {
        response = await fetch('https://api.razorpay.com/v1' + path, {
            method: body ? 'POST' : 'GET',
            headers: { Authorization: 'Basic ' + Buffer.from(keyId + ':' + keySecret).toString('base64'), 'Content-Type': 'application/json' },
            body: body && JSON.stringify(body),
            signal: AbortSignal.timeout(10000),
        });
        if (response.ok) return await response.json();
    } catch {
        // The gateway can be retried without exposing its response or request credentials.
    }
    throw checkoutError(502, 'Could not reach the payment service. Please try again.');
}

export function matchesSignature(body, signature, secret) {
    if (!secret || typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return false;
    const expected = createHmac('sha256', secret).update(body).digest();
    return timingSafeEqual(expected, Buffer.from(signature, 'hex'));
}

export function isPaymentId(value) {
    return typeof value === 'string' && /^pay_[a-zA-Z0-9]+$/.test(value);
}

export async function createGatewayPayment({ _id, channel, draft }) {
    const amount = draft.order.totalPaise;
    const notes = { order_reference: _id };
    if (channel === 'qr') {
        const qr = await razorpayRequest('/payments/qr_codes', {
            name: 'Recyclo', type: 'upi_qr', usage: 'single_use', fixed_amount: true,
            payment_amount: amount, close_by: Math.floor(Date.now() / 1000) + 20 * 60, notes,
        });
        if (!/^qr_[a-zA-Z0-9]+$/.test(qr.id) || qr.payment_amount !== amount ||
            !qr.image_url?.startsWith('https://') || !Number.isSafeInteger(qr.close_by)) {
            throw checkoutError(502, 'The payment service could not issue a UPI QR code.');
        }
        return { gatewayId: qr.id, imageUrl: qr.image_url, expiresAt: new Date(qr.close_by * 1000) };
    }

    const order = await razorpayRequest('/orders', {
        amount, currency: 'INR', receipt: _id, partial_payment: false, notes,
    });
    if (!/^order_[a-zA-Z0-9]+$/.test(order.id) || order.amount !== amount || order.currency !== 'INR') {
        throw checkoutError(502, 'The payment service could not start checkout.');
    }
    return { gatewayId: order.id };
}
