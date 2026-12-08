import useStoredList from '../../hooks/useStoredList';

function isCartEntry(entry) {
    return entry?.item && Number.isInteger(entry.quantity) && entry.quantity > 0;
}

export function getMinimumQuantity(item) {
    const candidates = [item?.minimumQuantity, item?.minimumOrderQuantity, item?.minimum, item?.minQuantity, item?.moq];
    const minimum = candidates.find(value => Number.isFinite(Number(value)) && Number(value) >= 1);
    return minimum == null ? 1 : Math.floor(Number(minimum));
}

export default function useCartState() {
    const [cart, setCart] = useStoredList('recyclo-cart', isCartEntry);
    const cartCount = cart.reduce((total, entry) => total + entry.quantity, 0);

    function changeQuantity(item, delta, { remove = false } = {}) {
        const keys = [item.id, item._id].filter(value => value != null).map(String);
        const matches = entry => [entry.item.id, entry.item._id].some(value => keys.includes(String(value)));
        setCart(previous => {
            if (remove) return previous.filter(entry => !matches(entry));

            const firstMatch = previous.findIndex(matches);
            if (firstMatch === -1) {
                if (delta <= 0) return previous;
                const minimum = getMinimumQuantity(item);
                return [...previous, { item, quantity: Math.max(minimum, delta) }];
            }

            const minimum = getMinimumQuantity(item);
            const currentQuantity = previous.filter(matches).reduce((total, entry) => total + entry.quantity, 0);
            const quantity = Math.max(minimum, currentQuantity + delta);
            return previous.flatMap((entry, index) => {
                if (index === firstMatch) return [{ item, quantity }];
                return matches(entry) ? [] : [entry];
            });
        });
    }

    return { cart, cartCount, changeQuantity };
}
