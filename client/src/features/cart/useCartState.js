import useStoredList from '../../hooks/useStoredList';
import { updateCartQuantity } from './cartItems';

function isCartEntry(entry) {
    return entry?.item && Number.isInteger(entry.quantity) && entry.quantity > 0;
}

export default function useCartState(scope) {
    const [cart, setCart] = useStoredList(scope && `recyclo-cart:${scope}`, isCartEntry);
    const cartCount = cart.reduce((total, entry) => total + entry.quantity, 0);

    function changeQuantity(item, delta, options) {
        setCart(previous => updateCartQuantity(previous, item, delta, options));
    }

    return { cart, cartCount, changeQuantity };
}
