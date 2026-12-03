import { useEffect, useState } from 'react';

function readCart() {
    try {
        const saved = JSON.parse(localStorage.getItem('recyclo-cart') || '[]');
        return Array.isArray(saved) ? saved.filter(entry => entry?.item && Number.isInteger(entry.quantity) && entry.quantity > 0) : [];
    } catch {
        return [];
    }
}

export default function useCartState() {
    const [cart, setCart] = useState(readCart);
    const cartCount = cart.reduce((total, entry) => total + entry.quantity, 0);

    useEffect(() => {
        try { localStorage.setItem('recyclo-cart', JSON.stringify(cart)); } catch { /* The cart still works for this session. */ }
    }, [cart]);

    function changeQuantity(item, delta) {
        const id = item.id ?? item._id;
        setCart(previous => {
            const existing = previous.find(entry => (entry.item.id ?? entry.item._id) === id);
            if (!existing) return delta > 0 ? [...previous, { item, quantity: delta }] : previous;
            return previous.map(entry => entry === existing ? { ...entry, quantity: entry.quantity + delta } : entry)
                .filter(entry => entry.quantity > 0);
        });
    }

    return { cart, cartCount, changeQuantity };
}
