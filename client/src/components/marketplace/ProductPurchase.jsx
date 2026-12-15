import { useNavigate } from 'react-router-dom';
import Icon from '../common/Icon';
import { getMinimumQuantity } from '../../features/cart/cartItems';
import { bulkPriceFor, bulkPrices, formatBulkPrice } from '../../features/products/bulkPricing';
import { formatPrice, formatQuantity } from '../../features/products/productFormatting';

export function BulkPricing({ item, quantity }) {
    return <section id="pd-bulk-pricing" className="pd-bulk-pricing" aria-labelledby="pd-bulk-title" tabIndex={-1}>
        <h2 id="pd-bulk-title"><Icon name="boxes" size={17} /> Bulk Order – MOQ Discounts</h2>
        <table>
            <thead>
                <tr>
                    <th scope="col">Order quantity (kg)</th>
                    <th scope="col">Price per kg (₹)</th>
                    <th scope="col">You save</th>
                    <th scope="col">Shipping</th>
                </tr>
            </thead>
            <tbody>
                {bulkPrices(item).map(({ minimum, maximum, unitPrice, savings }) => <tr key={minimum}
                    data-selected={quantity >= minimum && quantity <= maximum}>
                    <th scope="row">{formatQuantity(minimum)}{Number.isFinite(maximum) ? `–${formatQuantity(maximum)}` : '+'}</th>
                    <td><strong>{formatBulkPrice(unitPrice)}</strong></td>
                    <td className="pd-bulk-savings">{savings > 0 ? `${savings.toFixed(1)}%` : '–'}</td>
                    <td><span className="pd-shipping-label" data-bulk={minimum > 1}>{minimum === 1 ? 'Standard' : 'Bulk'}</span></td>
                </tr>)}
            </tbody>
        </table>
    </section>;
}

export function PurchaseControls({ item, inStock, deliveryBlocked, byWeight, quantity, setQuantity, onAdd }) {
    const navigate = useNavigate();
    const max = Number.isFinite(item.stock) ? Math.floor(item.stock) : Number.MAX_SAFE_INTEGER;
    const amount = Number(quantity);
    const valid = Number.isSafeInteger(amount) && amount >= 1;
    const buyable = inStock && valid && amount <= max;
    const quantityLimit = byWeight ? 999_999_999_999_999 : max;
    const canChangeQuantity = inStock || byWeight;
    const unit = item.unit ?? 'kg';
    const pricing = byWeight && valid ? bulkPriceFor(item, amount) : null;

    function order(immediate) {
        if (!buyable || deliveryBlocked) return;
        if (immediate) {
            navigate('/checkout', { state: { buyNow: { productId: item.id ?? item._id, quantity: Math.max(amount, getMinimumQuantity(item)) } } });
        } else onAdd(item, amount);
    }

    return <div className="pd-purchase">
        <div className="pd-quantity">
            <label htmlFor="pd-quantity">Quantity{unit !== 'each' ? ` (${unit})` : ''}</label>
            <div className="pd-stepper">
                <button type="button" aria-label="Decrease quantity" disabled={!canChangeQuantity || !valid || amount <= 1} onClick={() => setQuantity(String(amount - 1))}>−</button>
                <input id="pd-quantity" value={quantity} inputMode="numeric" maxLength={15} disabled={!canChangeQuantity}
                    aria-invalid={canChangeQuantity && !(byWeight ? valid : buyable)}
                    onChange={event => setQuantity(event.target.value.replace(/\D/g, ''))}
                    onBlur={() => setQuantity(String(Math.max(1, Math.min(quantityLimit, amount))))} />
                <button type="button" aria-label="Increase quantity" disabled={!canChangeQuantity || !valid || amount >= quantityLimit} onClick={() => setQuantity(String(amount + 1))}>+</button>
            </div>
        </div>
        <div className="pd-subtotal"><span>Total price</span>
            <strong>{pricing ? formatBulkPrice(pricing.total) : buyable ? formatPrice(item.price * amount) : '—'}</strong>
            {pricing && <small>{formatBulkPrice(pricing.unitPrice)} × {formatQuantity(amount)} kg</small>}
        </div>
        {byWeight && valid && !buyable && <p className="pd-bulk-stock" role="status">
            {inStock && `Up to ${formatQuantity(max)} kg is available to buy now. `}Request a bulk quote for {formatQuantity(amount)} kg.
        </p>}
        <div className="pd-purchase-buttons">
            <button className="pd-button pd-primary" type="button" disabled={!buyable || deliveryBlocked} onClick={() => order(false)}>
                <Icon name="cart" size={19} /> Add to Cart
            </button>
            <button className="pd-button pd-lime" type="button" disabled={!buyable || deliveryBlocked} onClick={() => order(true)}>
                <Icon name="bolt" size={19} /> Buy Now
            </button>
        </div>
    </div>;
}
