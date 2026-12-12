import { useCallback, useEffect, useRef, useState } from 'react';

export default function useCartDrawer(navigationKey, openOnArrival, scope) {
    const [notice, setNotice] = useState(null);
    const [cartOpen, setCartOpen] = useState(false);
    const noticeId = useRef(0);
    const dismissNotice = useCallback(() => setNotice(null), []);
    const closeCart = useCallback(() => setCartOpen(false), []);

    useEffect(() => {
        setCartOpen(openOnArrival);
        dismissNotice();
    }, [navigationKey, openOnArrival, scope, dismissNotice]);

    function showCart() {
        dismissNotice();
        setCartOpen(true);
    }

    function toggleCart() {
        dismissNotice();
        setCartOpen(open => !open);
    }

    function showNotice(kind, item, quantity) {
        setNotice({ kind, item, quantity, scope, id: ++noticeId.current });
    }

    return { cartOpen, notice: notice?.scope === scope ? notice : null, showCart, toggleCart, closeCart, showNotice, dismissNotice };
}
