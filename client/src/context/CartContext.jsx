import { createContext, useContext } from 'react';
import useCartState from '../features/cart/useCartState';

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const cart = useCartState();
    return <CartContext.Provider value={cart}>{children}</CartContext.Provider>;
}

export function useCart() {
    return useContext(CartContext);
}
