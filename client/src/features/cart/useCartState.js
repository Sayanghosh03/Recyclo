import useStoredList from '../../hooks/useStoredList';

function isCartEntry(entry) {
    return entry?.item && Number.isInteger(entry.quantity) && entry.quantity > 0;
}

export default function useCartState() {
    const [cart, setCart] = useStoredList('recyclo-cart', isCartEntry);
    const cartCount = cart.reduce((total, entry) => total + entry.quantity, 0);

    function changeQuantity(item, delta) {
        const keys = [item.id, item._id].filter(value => value != null).map(String);
        const matches = entry => [entry.item.id, entry.item._id].some(value => keys.includes(String(value)));
        setCart(previous => {
            const firstMatch = previous.findIndex(matches);
            if (firstMatch === -1) return delta > 0 ? [...previous, { item, quantity: delta }] : previous;

            const quantity = previous.filter(matches).reduce((total, entry) => total + entry.quantity, delta);
            return previous.flatMap((entry, index) => {
                if (index === firstMatch && quantity > 0) return [{ item, quantity }];
                return matches(entry) ? [] : [entry];
            });
        });
    }

    return { cart, cartCount, changeQuantity };
}
