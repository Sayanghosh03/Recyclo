import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { formatBulkPrice } from '../products/bulkPricing';
import { detailGallery } from '../products/productDetailContent';
import { getMinimumQuantity } from './useCartState';
import './cart-content.css';

const formatQuantity = new Intl.NumberFormat('en-IN').format;

function quantityLabel(quantity, unit) {
    return `${formatQuantity(quantity)} ${unit === 'each' ? (quantity === 1 ? 'unit' : 'units') : unit}`;
}

function CartProductImage({ item }) {
    const [unavailable, setUnavailable] = useState([]);
    const src = detailGallery(item).find(photo => !unavailable.includes(photo));
    return src ? <img src={src} alt="" decoding="async" onError={() => setUnavailable(photos => [...photos, src])} />
        : <Icon name="boxes" size={24} />;
}

export function CartItems({ lines, onChangeQuantity, onNavigate }) {
    return <ul className="cart-items">
        {lines.map(({ item, quantity, unitPrice, total, bulkRate }) => {
            const id = item.id ?? item._id;
            const unit = item.unit ?? 'kg';
            const minimum = getMinimumQuantity(item);
            const productPath = `/products/${encodeURIComponent(id)}`;
            return <li className="cart-item" key={id}>
                <Link className="cart-item-image" to={productPath} tabIndex={-1} aria-hidden="true" onClick={onNavigate}>
                    <CartProductImage item={item} />
                </Link>
                <div className="cart-item-details">
                    <div className="cart-item-heading">
                        <Link className="cart-item-name" to={productPath} onClick={onNavigate}>{item.name}</Link>
                        <button className="cart-remove" type="button" aria-label={`Remove ${item.name} from cart`} title="Remove item"
                            onClick={() => onChangeQuantity(item, 0, { remove: true })}><Icon name="trash" size={15} /></button>
                    </div>
                    <p className="cart-unit-price">{formatBulkPrice(unitPrice)} / {unit === 'each' ? 'unit' : unit}
                        {bulkRate && <span>Bulk rate</span>}
                    </p>
                    {Number.isFinite(item.stock) && quantity > item.stock && <p className="cart-stock-note">
                        {item.stock === 0 ? 'Currently out of stock' : `In stock: ${quantityLabel(item.stock, unit)}`}
                    </p>}
                    <div className="cart-item-controls">
                        <div className="cart-stepper" role="group" aria-label={`Quantity for ${item.name}`}>
                            <button type="button" aria-label={`Decrease ${item.name}`} disabled={quantity <= minimum}
                                onClick={() => onChangeQuantity(item, -1)}>−</button>
                            <output>{quantityLabel(quantity, unit)}</output>
                            <button type="button" aria-label={`Increase ${item.name}`} onClick={() => onChangeQuantity(item, 1)}>+</button>
                        </div>
                        <span className="cart-line-total"><span className="sr-only">Item total </span>{formatBulkPrice(total)}</span>
                    </div>
                </div>
            </li>;
        })}
    </ul>;
}

export function CartSummary({ pricing, onProceed }) {
    const { lines, subtotal, savings, total } = pricing;
    const orderSummary = lines.map(({ item, quantity, unitPrice, total: lineTotal }) => {
        const unit = item.unit ?? 'kg';
        return `- ${item.name} · ${quantityLabel(quantity, unit)} · ${formatBulkPrice(unitPrice)} / ${unit === 'each' ? 'unit' : unit} · ${formatBulkPrice(lineTotal)} total`;
    }).join('\n');
    return <div className="cart-summary">
        <h2>Order summary</h2>
        {savings > 0 && <dl className="cart-summary-breakdown">
            <div><dt>Items subtotal</dt><dd>{formatBulkPrice(subtotal)}</dd></div>
            <div className="cart-bulk-savings"><dt>Bulk savings</dt><dd>−{formatBulkPrice(savings)}</dd></div>
        </dl>}
        <div className="cart-total"><span>Estimated total</span><strong>{formatBulkPrice(total)}</strong></div>
        <Link className="cart-proceed" to="/contact?topic=Customer+order" state={{ orderSummary }} onClick={onProceed}>
            Proceed to buy <Icon name="arrow" size={18} />
        </Link>
        <p className="cart-summary-note">Delivery and availability are confirmed after you send your order request.</p>
    </div>;
}

export function CartEmpty({ onBrowse }) {
    return <div className="cart-empty">
        <span className="cart-empty-icon"><Icon name="cart" size={31} /></span>
        <h2>Your cart is empty</h2>
        <Link className="cart-proceed" to="/shop" onClick={onBrowse}>Browse products <Icon name="arrow" size={18} /></Link>
    </div>;
}
