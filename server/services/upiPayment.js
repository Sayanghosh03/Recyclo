import QRCode from 'qrcode';
import { paymentMode } from './razorpayCheckout.js';

// A configured gateway owns new online payments, including in Razorpay test mode.
export function directUpiRecipient() {
    if (process.env.UPI_DIRECT_ENABLED !== 'true' || paymentMode()) return null;
    const id = process.env.UPI_MERCHANT_ID?.trim();
    const name = process.env.UPI_MERCHANT_NAME?.trim();
    return name && /^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(id || '') ? { id, name } : null;
}

export async function getOrderUpiPayment({ status, reference, order }) {
    if (order.upiPaidAt) return { state: 'paid' };
    if (status === 'cancelled' || status === 'completed') return { state: 'closed' };
    if (!order.directUpi && status !== 'confirmed') return { state: 'pending' };

    const merchantId = process.env.UPI_MERCHANT_ID?.trim();
    const merchantName = process.env.UPI_MERCHANT_NAME?.trim();
    const merchantCategory = process.env.UPI_MERCHANT_CATEGORY?.trim();
    const totalPaise = order.totalPaise;
    if (order.directUpi && order.upiRecipient !== merchantId) return { state: 'unavailable' };
    if (!merchantName || !/^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(merchantId ?? '') ||
        !Number.isSafeInteger(totalPaise) || totalPaise <= 0) return { state: 'unavailable' };

    const params = new URLSearchParams({
        pa: merchantId, pn: merchantName, tr: reference, tn: `Recyclo order ${reference}`,
        am: (totalPaise / 100).toFixed(2), cu: 'INR',
    });
    if (/^\d{4}$/.test(merchantCategory ?? '')) params.set('mc', merchantCategory);
    const url = 'upi://pay?' + params.toString().replaceAll('+', '%20');
    const qr = await QRCode.toDataURL(url, { width: 400, margin: 4, errorCorrectionLevel: 'M' });
    return { state: 'ready', url, qr, totalPaise, merchantName, merchantId };
}
