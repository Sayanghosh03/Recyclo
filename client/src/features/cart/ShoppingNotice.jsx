import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import './cart-notice.css';

const formatQuantity = new Intl.NumberFormat('en-IN').format;

export default function ShoppingNotice({ kind, item, quantity, onDismiss, onViewCart }) {
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const isWishlist = kind === 'wishlist';
    const unit = item.unit ?? 'kg';
    const amount = isWishlist ? '' : ` · ${formatQuantity(quantity)} ${unit === 'each' ? (quantity === 1 ? 'item' : 'items') : unit}`;

    useEffect(() => {
        if (hovered || focused) return;
        const timer = window.setTimeout(onDismiss, 6000);
        return () => window.clearTimeout(timer);
    }, [hovered, focused, onDismiss]);

    return <div className="cart-notice" onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)} onFocus={() => setFocused(true)}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
        <span className="cart-notice-icon"><Icon name="check" size={21} /></span>
        <div className="cart-notice-message">
            <strong>{isWishlist ? 'Added to wishlist' : 'Added to cart'}</strong>
            <p>{item.name}{amount}</p>
        </div>
        {isWishlist ? <Link className="cart-notice-link" to="/wishlist" onClick={onDismiss}>
            <Icon name="heart" size={16} /> <span>View wishlist</span>
        </Link> : <button className="cart-notice-link" type="button" aria-haspopup="dialog" aria-controls="cart-drawer" onClick={onViewCart}>
            <Icon name="cart" size={16} />
            <span>View cart</span>
        </button>}
        <button className="cart-notice-dismiss" type="button" aria-label={isWishlist ? 'Dismiss wishlist notification' : 'Dismiss cart notification'} onClick={onDismiss}>
            <Icon name="close" size={17} />
        </button>
    </div>;
}
