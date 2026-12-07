import { CartEmpty, CartItems, CartSummary } from '../features/cart/CartContent';
import { priceCart } from '../features/cart/cartPricing';

export default function Cart({ entries, onChangeQuantity }) {
    const pricing = priceCart(entries);
    return <section className="cart-page cart-surface" aria-labelledby="cart-page-title">
        <div className="shell cart-page-inner">
            <header className="cart-page-heading">
                <h1 id="cart-page-title">Your cart</h1>
                {entries.length > 0 && <p>{entries.length} {entries.length === 1 ? 'product' : 'products'}</p>}
            </header>
            {entries.length ? <div className="cart-page-content">
                <CartItems lines={pricing.lines} onChangeQuantity={onChangeQuantity} />
                <aside className="cart-page-summary" aria-label="Cart totals"><CartSummary pricing={pricing} /></aside>
            </div> : <CartEmpty />}
        </div>
    </section>;
}
