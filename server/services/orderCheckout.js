import { deliveryStatus } from './delivery.js';
import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import { bulkPriceFor } from '../../shared/bulkPricing.mjs';
import { canOrderProduct, checkoutAmounts, isCheckoutAddress, paymentMethods, shippingMethods } from '../../shared/checkout.mjs';
import Product from '../models/Product.js';
import Request from '../models/Request.js';
import { activeCoupon } from '../models/CheckoutSettings.js';

export function checkoutError(status, message) {
    return Object.assign(new Error(message), { status });
}

export function isOrderKey(value) {
    return typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
}

export function orderReference(key) {
    return 'OR-' + createHash('sha256').update(key).digest('hex').slice(0, 24).toUpperCase();
}

export function readCheckout(body = {}) {
    const { items, shippingMethod, paymentMethod, expectedTotalPaise, orderKey } = body ?? {};
    const contact = Object.fromEntries(['name', 'email', 'phone', 'address', 'pinCode'].map(field => [
        field, typeof body?.[field] === 'string' ? body[field].trim() : '',
    ]));
    if (!isCheckoutAddress(contact)) {
        throw checkoutError(400, 'Enter a valid delivery address, PIN code, email and mobile number.');
    }
    if (!shippingMethods.some(option => option.id === shippingMethod) || !paymentMethods.some(option => option.id === paymentMethod) ||
        !Number.isSafeInteger(expectedTotalPaise) || !isOrderKey(orderKey) || !Array.isArray(items) ||
        !items.length || items.length > 100 || items.some(item => !item ||
            typeof item.productId !== 'string' || !item.productId || item.productId.length > 120 ||
            !Number.isSafeInteger(item.quantity) || item.quantity <= 0)) {
        throw checkoutError(400, 'Review your products, shipping and payment method before placing your order.');
    }
    return {
        contact, items: items.map(({ productId, quantity }) => ({ productId, quantity })),
        shippingMethod, paymentMethod, expectedTotalPaise, orderKey,
        ...(body.couponCode && { couponCode: body.couponCode }),
    };
}

export async function priceOrder({ contact, items, shippingMethod, paymentMethod, expectedTotalPaise, couponCode }, accountType) {
    const delivery = await deliveryStatus(contact.pinCode);
    if (!delivery.available) throw checkoutError(400, delivery.message);
    const ids = items.map(item => item.productId);
    const products = await Product.find({ active: true, $or: [
        { slug: { $in: ids } }, { _id: { $in: ids.filter(id => mongoose.isObjectIdOrHexString(id)) } },
    ] }).lean();
    const catalogue = new Map();
    for (const product of products) {
        catalogue.set(String(product._id), product);
        if (product.slug) catalogue.set(product.slug, product);
    }

    const seen = new Set();
    const priced = [];
    for (const { productId, quantity } of items) {
        const item = catalogue.get(productId);
        if (!item || !canOrderProduct(item, accountType) || seen.has(String(item._id))) {
            throw checkoutError(409, 'Your product selection changed. Refresh the cart and try again.');
        }
        if (quantity > (item.stock ?? 0)) {
            throw checkoutError(409, `There is insufficient stock for ${item.name}. Update your cart before paying.`);
        }
        seen.add(String(item._id));
        const unit = item.unit ?? 'kg';
        const department = item.department || (item.category === 'Refurbished' ? 'refurbished' : 'raw-materials');
        const unitPricePaise = unit === 'kg' && department === 'raw-materials'
            ? bulkPriceFor(item, quantity).unitPaise : Math.round(item.price * 100);
        const totalPaise = unitPricePaise * quantity;
        if (!Number.isSafeInteger(totalPaise)) {
            throw checkoutError(400, 'Review your order quantities and try again.');
        }
        priced.push({ item, quantity, total: totalPaise / 100, line: {
            productId: item.slug || String(item._id), name: item.name, unit, quantity, unitPricePaise, totalPaise,
        } });
    }

    const coupon = await activeCoupon(couponCode);
    if (couponCode && !coupon) throw checkoutError(409, 'This coupon is no longer active. Remove it and review your order.');
    const amounts = checkoutAmounts(priced, shippingMethods.find(option => option.id === shippingMethod), coupon);
    if (amounts.totalPaise !== expectedTotalPaise || !Number.isSafeInteger(amounts.subtotalPaise) || amounts.totalPaise <= 0) {
        throw checkoutError(409, 'Your order total changed. Refresh the cart and try again.');
    }
    return { ...contact, order: { ...amounts, shippingMethod, paymentMethod, lines: priced.map(({ line }) => line) } };
}

export async function createOrder(reference, draft, payment, paymentMode) {
    const order = payment ? {
        ...draft.order,
        gatewayPaymentId: payment.id,
        paymentMode,
        paidAt: new Date(),
    } : draft.order;
    try {
        return await Request.create({
            ...draft, order, reference, type: 'order', topic: 'Customer order', status: 'submitted',
        });
    } catch (error) {
        if (error.code !== 11000) throw error;
        const existing = await Request.findOne({ reference, type: 'order' }).lean();
        if (!existing || (payment && existing.order.gatewayPaymentId !== payment.id)) throw error;
        return existing;
    }
}
