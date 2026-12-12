export const shippingMethods = [
    { id: 'express', label: 'Express Delivery', days: '2–3 business days', feePaise: 7900, icon: 'bolt' },
    { id: 'standard', label: 'Standard Shipping', days: '4–6 business days', feePaise: 4900, icon: 'truck' },
    { id: 'eco', label: 'Eco Delivery', days: '6–8 business days', feePaise: 2900, icon: 'leaf' },
];

export const paymentMethods = [
    { id: 'upi', label: 'UPI', description: 'Pay using a UPI app', icon: 'bolt' },
    { id: 'card', label: 'Credit / Debit Card', description: 'Pay using a card', icon: 'paymentCard' },
    { id: 'cod', label: 'Cash on Delivery', description: 'Pay at your doorstep', icon: 'boxes' },
    { id: 'net-banking', label: 'Net Banking', description: 'Pay through your bank', icon: 'file' },
];

export function isCheckoutAddress({ name, email, phone, address, pinCode }) {
    return typeof name === 'string' && name.trim().length > 0 && name.length <= 160 &&
        typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        typeof phone === 'string' && /^\+?[0-9][0-9\s().-]{6,24}$/.test(phone) &&
        typeof address === 'string' && address.trim().length > 0 && address.length <= 500 &&
        typeof pinCode === 'string' && /^[1-9][0-9]{5}$/.test(pinCode);
}

export function checkoutAmounts(entries, shipping) {
    let subtotalPaise = 0;
    let itemsPaise = 0;
    for (const { item, quantity, total } of entries) {
        const reference = item.previousPrice > item.price ? item.previousPrice : item.price;
        subtotalPaise += Math.round(reference * 100) * quantity;
        itemsPaise += Math.round(total * 100);
    }
    return {
        subtotalPaise, discountPaise: subtotalPaise - itemsPaise,
        shippingPaise: shipping.feePaise, totalPaise: itemsPaise + shipping.feePaise,
    };
}
