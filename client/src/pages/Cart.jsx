import { Link } from 'react-router-dom';
import PageHero from '../components/layout/PageHero';
import { bulkPriceFor, formatBulkPrice, isBulkPriced } from '../features/products/bulkPricing';
import { productPhoto } from '../features/products/shopCatalogue';

export default function Cart({ entries, onChangeQuantity }) {
    const pricedEntries = entries.map(({ item, quantity }) => {
        const pricing = isBulkPriced(item) ? bulkPriceFor(item, quantity) : null;
        return { item, quantity, unitPrice: pricing?.unitPrice ?? item.price,
            total: pricing?.total ?? item.price * quantity };
    });
    const orderSummary = pricedEntries.map(({ item, quantity, unitPrice, total }) => {
        const unit = item.unit === 'each' ? (quantity === 1 ? 'unit' : 'units') : item.unit || 'kg';
        return `- ${item.name} · ${quantity} ${unit} · ${formatBulkPrice(unitPrice)} / ${item.unit === 'each' ? 'unit' : item.unit || 'kg'} · ${formatBulkPrice(total)} total`;
    }).join('\n');

    return <>
        <PageHero eyebrow="Cart" title="Review your order">
            <p>Check your quantities and send an order request. Our team will confirm availability and pricing.</p>
        </PageHero>
        <section className="shell page-section">
            {entries.length ? <div className="cart-list">
                {pricedEntries.map(({ item, quantity, unitPrice, total }) => {
                    const id = item.id ?? item._id;
                    return <article className="cart-line" key={id}>
                        <img src={productPhoto(item, 'listing')} alt="" />
                        <div><h2>{item.name}</h2><p>{formatBulkPrice(unitPrice)} / {item.unit === 'each' ? 'unit' : item.unit || 'kg'}
                            {quantity > 1 && <> · {formatBulkPrice(total)} total</>}</p></div>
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
