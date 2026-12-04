import useStoredList from '../../hooks/useStoredList';

function isCartEntry(entry) {
    return entry?.item && Number.isInteger(entry.quantity) && entry.quantity > 0;
}

export default function useCartState() {
    const [cart, setCart] = useStoredList('recyclo-cart', isCartEntry);
    const cartCount = cart.reduce((total, entry) => total + entry.quantity, 0);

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
