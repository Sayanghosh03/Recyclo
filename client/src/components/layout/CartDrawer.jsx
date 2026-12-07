import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../common/Icon';
import { productImageUrl } from '../../features/products/catalogue';
import { bulkPriceFor, isBulkPriced } from '../../features/products/bulkPricing';
import './cart-drawer.css';

const formatAmount = new Intl.NumberFormat('en-IN');

function priceEntry({ item, quantity }) {
    const bulkPrice = isBulkPriced(item) ? bulkPriceFor(item.price, quantity) : null;
    const total = bulkPrice?.total ?? item.price * quantity;
    return {
        item,
        quantity,
        unitPrice: bulkPrice?.unitPrice ?? item.price,
        total,
        savings: bulkPrice?.savings > 0 ? item.price * quantity - total : 0,
    };
}

export default function CartDrawer({ open, entries, onChangeQuantity, onClose }) {
    const [rendered, setRendered] = useState(false);
    const [visible, setVisible] = useState(false);
    const closeButtonRef = useRef(null);
    const panelRef = useRef(null);
    const pricedEntries = useMemo(() => entries.map(priceEntry), [entries]);
    const totals = useMemo(() => pricedEntries.reduce((result, entry) => ({
        subtotal: result.subtotal + entry.total,
        savings: result.savings + entry.savings,
    }), { subtotal: 0, savings: 0 }), [pricedEntries]);

    useEffect(() => {
        if (open) {
            setRendered(true);
            const frame = requestAnimationFrame(() => setVisible(true));
            return () => cancelAnimationFrame(frame);
        }

        setVisible(false);
        const timer = window.setTimeout(() => setRendered(false), 280);
        return () => window.clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;

        const previouslyFocused = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        closeButtonRef.current?.focus();

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                onClose();
                return;
            }

            if (event.key !== 'Tab') return;
            const focusable = panelRef.current?.querySelectorAll(
                'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])',
            );
            if (!focusable?.length) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', handleKeyDown);
            previouslyFocused?.focus?.();
        };
    }, [open, onClose]);

    if (!rendered) return null;

    return <div className="cart-drawer-backdrop" data-open={visible} onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
    }}>
        <section className="cart-drawer" id="cart-drawer" ref={panelRef} role="dialog" aria-modal="true"
            aria-labelledby="cart-drawer-title" aria-describedby="cart-drawer-description" data-open={visible}>
            <header className="cart-drawer-header">
                <div>
                    <h2 id="cart-drawer-title">Your Cart <span>({entries.length} {entries.length === 1 ? 'product' : 'products'})</span></h2>
                    <p id="cart-drawer-description" className="sr-only">Review and update your selected products.</p>
                </div>
                <button ref={closeButtonRef} className="cart-drawer-close" type="button" aria-label="Close cart" onClick={onClose}>
                    <Icon name="close" size={21} />
                </button>
            </header>

            <div className="cart-drawer-body">
                {pricedEntries.length ? <ul className="cart-drawer-items">
                    {pricedEntries.map(({ item, quantity, unitPrice, total, savings }) => {
                        const id = item.id ?? item._id;
                        const unit = item.unit || 'kg';
                        return <li className="cart-drawer-item" key={id}>
                            <img className="cart-drawer-image" src={productImageUrl(item.image)} alt="" />
                            <div className="cart-drawer-item-info">
                                <h3>{item.name}</h3>
                                {item.description && <p>{item.description}</p>}
                                <div className="cart-drawer-item-price">
                                    <strong>₹{formatAmount.format(unitPrice)}</strong><span> / {unit}</span>
                                    {savings > 0 && <span className="cart-drawer-savings">Bulk price</span>}
                                </div>
                                <div className="cart-drawer-quantity" aria-label={`${item.name} quantity`}>
                                    <button type="button" aria-label={`Decrease ${item.name}`}
                                        onClick={() => onChangeQuantity(item, -1)}>−</button>
                                    <output>{quantity} {unit}</output>
                                    <button type="button" aria-label={`Increase ${item.name}`}
                                        onClick={() => onChangeQuantity(item, 1)}>+</button>
                                </div>
                                <span className="cart-drawer-line-total">₹{formatAmount.format(total)}</span>
                            </div>
                            <button className="cart-drawer-remove" type="button" aria-label={`Remove ${item.name} from cart`}
                                onClick={() => onChangeQuantity(item, -quantity)}>
                                <Icon name="close" size={16} />
                            </button>
                        </li>;
                    })}
                </ul> : <div className="cart-drawer-empty">
                    <span><Icon name="cart" size={27} /></span>
                    <h3>Your cart is empty</h3>
                    <p>Add products to your cart and they’ll appear here.</p>
                    <Link to="/shop" onClick={onClose}>Browse products <Icon name="arrow" size={16} /></Link>
                </div>}
            </div>

            {pricedEntries.length > 0 && <footer className="cart-drawer-footer">
                <div className="cart-drawer-summary">
                    <h3>Price Details</h3>
                    <p><span>Items subtotal</span><strong>₹{formatAmount.format(totals.subtotal + totals.savings)}</strong></p>
                    {totals.savings > 0 && <p className="cart-drawer-discount">
                        <span>Bulk pricing savings</span><strong>−₹{formatAmount.format(totals.savings)}</strong>
                    </p>}
                    <p className="cart-drawer-total"><span>Estimated total</span><strong>₹{formatAmount.format(totals.subtotal)}</strong></p>
                </div>
                <Link className="cart-drawer-review" to="/cart" onClick={onClose}>
                    Review order <Icon name="arrow" size={18} />
                </Link>
                <p className="cart-drawer-note">Availability and final pricing are confirmed when you request your order.</p>
            </footer>}
        </section>
    </div>;
}
