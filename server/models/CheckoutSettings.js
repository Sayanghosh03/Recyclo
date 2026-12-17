import mongoose from 'mongoose';
import { gatewayMethods } from '../../shared/checkout.mjs';

const schema = new mongoose.Schema({
    _id: String,
    methods: [{ type: String, enum: Object.keys(gatewayMethods) }],
    coupon: { code: String, percent: Number, enabled: Boolean },
    version: { type: Number, default: 1 },
}, { timestamps: true });

const CheckoutSettings = mongoose.model('CheckoutSettings', schema);
export const defaultCheckout = {
    version: 0, methods: Object.keys(gatewayMethods), coupon: { code: '', percent: 5, enabled: false },
};
export async function checkoutSettings() {
    return await CheckoutSettings.findById('store').select('methods coupon version').lean() || defaultCheckout;
}
export async function activeCoupon(code) {
    if (typeof code !== 'string' || !code.trim()) return null;
    const { coupon } = await checkoutSettings();
    return coupon.enabled && code.trim().toUpperCase() === coupon.code ? { code: coupon.code, percent: coupon.percent } : null;
}
export default CheckoutSettings;
