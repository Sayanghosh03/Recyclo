import { Link } from 'react-router-dom';
import PageHero from '../components/layout/PageHero';
import { bulkPriceFor, formatBulkPrice, isBulkPriced } from '../features/products/bulkPricing';
import { productImageUrl } from '../features/products/catalogue';

export default function Cart({ entries, onChangeQuantity }) {
    const pricedEntries = entries.map(({ item, quantity }) => {
        const pricing = isBulkPriced(item) ? bulkPriceFor(item.price, quantity) : null;
        return { item, quantity, bulkOrder: pricing?.savings > 0 ? pricing : null };
    });
    const orderSummary = pricedEntries.map(({ item, quantity, bulkOrder }) => {
        const unit = item.unit === 'each' ? (quantity === 1 ? 'unit' : 'units') : item.unit || 'kg';
        const estimate = bulkOrder ? ` · ${formatBulkPrice(bulkOrder.unitPrice)} / kg · ${formatBulkPrice(bulkOrder.total)} total` : '';
        return `- ${item.name} · ${quantity} ${unit}${estimate}`;
    }).join('\n');

    return <>
        <PageHero eyebrow="Cart" title="Review your order">
            <p>Check your quantities and send an order request. Our team will confirm availability and pricing.</p>
        </PageHero>
        <section className="shell page-section">
            {entries.length ? <div className="cart-list">
                {pricedEntries.map(({ item, quantity, bulkOrder }) => {
                    const id = item.id ?? item._id;
                    return <article className="cart-line" key={id}>
                        <img src={productImageUrl(item.image)} alt="" />
                        <div><h2>{item.name}</h2><p>{bulkOrder
                            ? <>{formatBulkPrice(bulkOrder.unitPrice)} / kg · {formatBulkPrice(bulkOrder.total)} total</>
                            : <>₹{item.price} / {item.unit || 'kg'}</>}</p></div>
                        <div className="cart-quantity" aria-label={item.name + ' quantity'}>
                            <button className="outline-green" aria-label={'Decrease ' + item.name} onClick={() => onChangeQuantity(item, -1)}>−</button>
                            <output>{quantity}</output>
                            <button className="outline-green" aria-label={'Increase ' + item.name} onClick={() => onChangeQuantity(item, 1)}>+</button>
                        </div>
                    </article>;
                })}
                <Link className="lime" to="/contact?topic=Customer+order" state={{ orderSummary }}>Request this order</Link>
            </div> : <div className="account-card"><h2>Your cart is empty</h2><Link className="lime" to="/#materials">Browse materials</Link></div>}
        </section>
    </>;
}
