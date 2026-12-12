import { createContext, useContext } from 'react';
import useCartState from '../features/cart/useCartState';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const { shoppingScope } = useAuth();
    const cart = useCartState(shoppingScope);
    return <CartContext.Provider value={cart}>{children}</CartContext.Provider>;
}

export function useCart() {
    return useContext(CartContext);
}
