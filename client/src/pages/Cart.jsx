import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import { CartEmpty, CartItems, CartSummary } from '../features/cart/CartContent';
import { priceCart } from '../features/cart/cartPricing';
import './cart.css';

export default function Cart({ entries, status, onChangeQuantity }) {
    const pricing = priceCart(entries);
    return <div className="cart-page cart-surface">
        <div className="shell cart-page-shell">
            <nav className="cart-page-breadcrumb" aria-label="Breadcrumb">
                <Link to="/shop">Shop</Link><Icon name="chevronRight" size={13} /><span aria-current="page">Cart</span>
            </nav>
            <header className="cart-page-heading">
                <div><h1>Your cart</h1>{entries.length > 0 && <p>{entries.length} {entries.length === 1 ? 'product' : 'products'}</p>}</div>
                {entries.length > 0 && <Link to="/shop">Continue shopping <Icon name="arrow" size={16} /></Link>}
            </header>
            {entries.length ? <div className="cart-page-layout">
                <section className="cart-page-items" aria-labelledby="cart-items-title">
                    <h2 id="cart-items-title">Products</h2>
                    <CartItems lines={pricing.lines} onChangeQuantity={onChangeQuantity} />
                </section>
                <aside className="cart-page-summary" aria-label="Cart totals"><CartSummary pricing={pricing} /></aside>
            </div> : status ? <p className="cart-page-status" role="status">{status}</p> : <CartEmpty />}
        </div>
    </div>;
}
