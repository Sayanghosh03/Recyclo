import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CartEmpty, CartItems, CartSummary } from '../../features/cart/CartContent';
import { priceCart } from '../../features/cart/cartPricing';
import Icon from '../common/Icon';
import './cart-drawer.css';

export default function CartDrawer({ open, entries, status, onChangeQuantity, onClose, headerRef, triggerRef }) {
    const overlayRef = useRef(null);
    const panelRef = useRef(null);
    const closeButtonRef = useRef(null);
    const pricing = priceCart(entries);

    useLayoutEffect(() => {
        if (!open) return;
        const header = headerRef.current;
        const overlay = overlayRef.current;
        const panel = panelRef.current;
        const trigger = triggerRef.current;
        const opener = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        const previousPadding = document.body.style.paddingInlineEnd;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        if (scrollbarWidth > 0) {
            document.body.style.paddingInlineEnd = `calc(${getComputedStyle(document.body).paddingInlineEnd} + ${scrollbarWidth}px)`;
        }
        document.body.style.overflow = 'hidden';

        function positionDrawer() {
            const bottom = header.getBoundingClientRect().bottom;
            overlay.style.setProperty('--cart-drawer-top', `${Math.max(0, bottom)}px`);
        }

        function closeFromOutside(event) {
            if (!panel.contains(event.target) && !trigger.contains(event.target)) onClose();
        }

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
            }
            if (event.key !== 'Tab') return;

            const controls = panel.querySelectorAll('a[href]:not([tabindex="-1"]), button:not(:disabled)');
            const first = controls[0];
            const last = controls[controls.length - 1];
            const active = document.activeElement;
            if (!panel.contains(active) || active === (event.shiftKey ? first : last)) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            }
        }

        positionDrawer();
        closeButtonRef.current.focus({ preventScroll: true });
        const observer = new ResizeObserver(positionDrawer);
        observer.observe(header);
        window.addEventListener('resize', positionDrawer);
        window.addEventListener('scroll', positionDrawer, { passive: true });
        document.addEventListener('pointerdown', closeFromOutside, true);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            observer.disconnect();
            window.removeEventListener('resize', positionDrawer);
            window.removeEventListener('scroll', positionDrawer);
            document.removeEventListener('pointerdown', closeFromOutside, true);
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
            document.body.style.paddingInlineEnd = previousPadding;
            const returnFocus = opener?.isConnected && opener !== document.body ? opener : trigger;
            returnFocus.focus({ preventScroll: true });
        };
    }, [open, onClose, headerRef, triggerRef]);

    return <div className="cart-drawer-backdrop" ref={overlayRef} data-open={open} inert={!open}>
        <section className="cart-drawer cart-surface" id="cart-drawer" ref={panelRef} role="dialog" aria-modal="true"
            aria-labelledby="cart-drawer-title">
            <header className="cart-drawer-header">
                <span className="cart-drawer-mark"><Icon name="cart" size={21} /></span>
                <div className="cart-drawer-heading">
                    <h2 id="cart-drawer-title">Your cart</h2>
                    {entries.length > 0 && <span>{entries.length} {entries.length === 1 ? 'product' : 'products'}</span>}
                </div>
                <button ref={closeButtonRef} className="cart-drawer-close" type="button" aria-label="Close cart" onClick={onClose}>
                    <Icon name="close" size={21} />
                </button>
                <Link className="cart-view-page" to="/cart" onClick={onClose}>Go to Cart</Link>
            </header>
            <div className="cart-drawer-body">
                {entries.length ? <CartItems lines={pricing.lines} onChangeQuantity={onChangeQuantity} onNavigate={onClose} />
                    : status ? <p className="cart-drawer-status" role="status">{status}</p> : <CartEmpty onBrowse={onClose} />}
            </div>
            {entries.length > 0 && <footer className="cart-drawer-footer"><CartSummary pricing={pricing} onProceed={onClose} /></footer>}
        </section>
    </div>;
}
