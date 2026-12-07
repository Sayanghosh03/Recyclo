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
            const quantity = previous.filter(matches).reduce((total, entry) => total + entry.quantity, delta);
            const others = previous.filter(entry => !matches(entry));
            return quantity > 0 ? [...others, { item, quantity }] : others;
        });
    }

    return { cart, cartCount, changeQuantity };
}
