export const shippingMethods = [
    { id: 'express', label: 'Express Delivery', days: '2–3 business days', feePaise: 7900, icon: 'bolt' },
    { id: 'standard', label: 'Standard Shipping', days: '4–6 business days', feePaise: 4900, icon: 'truck' },
    { id: 'eco', label: 'Eco Delivery', days: '6–8 business days', feePaise: 2900, icon: 'leaf' },
];

export const paymentMethods = [
    { id: 'upi', label: 'UPI', description: 'Pay securely using a UPI app', icon: 'bolt' },
    { id: 'card', label: 'Credit / Debit Card', description: 'Pay with Visa, Mastercard or RuPay', icon: 'paymentCard' },
    { id: 'net-banking', label: 'Net Banking', description: 'Pay through your bank account', icon: 'bank' },
    { id: 'wallet', label: 'Wallets', description: 'Choose an eligible digital wallet', icon: 'wallet' },
    { id: 'emi', label: 'EMI', description: 'Check eligibility and monthly instalments', icon: 'calendar' },
    { id: 'cod', label: 'Cash on Delivery', description: 'Pay in cash when your order is delivered', icon: 'cash' },
];

export const gatewayMethods = { upi: 'upi', card: 'card', 'net-banking': 'netbanking', wallet: 'wallet', emi: 'emi' };

export function canOrderProduct(item, accountType) {
    const department = item.department || (item.category === 'Refurbished' ? 'refurbished' : 'raw-materials');
    return accountType !== 'business' || (department === 'raw-materials' && (item.unit ?? 'kg') === 'kg');
}

export function isCheckoutAddress({ name, email, phone, address, pinCode }) {
    return typeof name === 'string' && name.trim().length > 0 && name.length <= 160 &&
        typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        typeof phone === 'string' && /^\+?[0-9][0-9\s().-]{6,24}$/.test(phone) &&
        typeof address === 'string' && address.trim().length > 0 && address.length <= 500 &&
        typeof pinCode === 'string' && /^[1-9][0-9]{5}$/.test(pinCode);
}

export function checkoutAmounts(entries, shipping, coupon = null) {
    let subtotalPaise = 0;
    let itemsPaise = 0;
    for (const { item, quantity, total } of entries) {
        const reference = item.previousPrice > item.price ? item.previousPrice : item.price;
        subtotalPaise += Math.round(reference * 100) * quantity;
        itemsPaise += Math.round(total * 100);
    }
    const couponPaise = coupon ? Math.round(itemsPaise * coupon.percent / 100) : 0;
    return {
        subtotalPaise, discountPaise: subtotalPaise - itemsPaise + couponPaise,
        ...(coupon && { couponCode: coupon.code, couponPaise }),
        shippingPaise: shipping.feePaise, totalPaise: itemsPaise - couponPaise + shipping.feePaise,
    };
}
