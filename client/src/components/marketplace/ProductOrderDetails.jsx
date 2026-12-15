import { checkDelivery, readPin, rememberPin } from '../../features/checkout/delivery';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bulkPrices, formatBulkPrice } from '../../features/products/bulkPricing';
import Icon from '../common/Icon';

const supportForm = '/contact#support-contact-form';
const paymentForm = '/contact?topic=Payments#support-contact-form';


export function ProductOffers({ item, byWeight, discount, formatPrice, quote, onBulkPricing }) {
    const volumeRate = byWeight && item.bulkTiers?.length ? bulkPrices(item).at(-1) : null;
    const title = volumeRate ? 'Bulk pricing' : discount > 0 ? 'Product offer' : 'Volume pricing';
    const offer = volumeRate ? `From ${formatBulkPrice(volumeRate.unitPrice)} / kg` : discount > 0 ? `Buy at ${formatPrice(item.price)}` : 'Request a quote for larger orders';

    return <section className="pd-offers" aria-label="Product offers and payment options">
        <details className="pd-deal">
            <summary>
                <span className="pd-deal-icon"><Icon name={volumeRate ? 'boxes' : 'bolt'} size={19} /></span>
                <span className="pd-deal-summary"><strong>{title}</strong><span>{offer}</span></span>
                <span className="pd-deal-toggle" aria-hidden="true" />
            </summary>
            <div className="pd-deal-content">
                {volumeRate ? <><p>{volumeRate.savings > 0 ? `Save up to ${volumeRate.savings.toFixed(1)}% on orders of ${volumeRate.minimum.toLocaleString('en-IN')} kg or more.` : 'Compare rates across order quantities.'}</p>
                    <button className="pd-text-button" type="button" onClick={onBulkPricing}>View bulk prices <Icon name="arrow" size={15} /></button>
                </> : discount > 0 ? <p>Save {formatPrice(item.previousPrice - item.price)} at the current product price.</p>
                    : <><p>Ask about pricing for larger orders of {item.name}.</p>
                        <Link className="pd-text-button" {...quote}>Request a quote <Icon name="arrow" size={15} /></Link></>}
            </div>
        </details>
        <details className="pd-payment-options">
            <summary><strong>Payment options</strong><Icon name="down" size={17} /></summary>
            <div className="pd-payment-grid">
                <Link to={paymentForm} state={{ message: `Which card payment or EMI options are available for ${item.name}?` }}>
                    <span className="pd-order-icon"><Icon name="paymentCard" size={19} /></span>
                    <span><strong>Card & EMI</strong><small>Ask which options are available</small></span>
                    <Icon name="chevronRight" size={15} />
                </Link>
                <Link to={paymentForm} state={{ message: `Is cash on delivery available for ${item.name}?` }}>
                    <span className="pd-order-icon"><Icon name="truck" size={19} /></span>
                    <span><strong>Pay on delivery</strong><small>Check availability for your order</small></span>
                    <Icon name="chevronRight" size={15} />
                </Link>
            </div>
        </details>
    </section>;
}

export function useDeliveryPin() {
    const { user } = useAuth();
    const [choice, choose] = useState(() => ({ pin: readPin() }));
    const savedPin = choice.pin || user?.deliveryContact?.pinCode || '';
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (!savedPin) return;
        const controller = new AbortController();
        checkDelivery(savedPin, controller.signal).then(data => {
            if (!controller.signal.aborted) setResult({ ...data, pin: savedPin });
        }).catch(() => {
            if (!controller.signal.aborted) setResult({ pin: savedPin, message: 'Couldn’t check delivery. Please apply the PIN again.' });
        });
        return () => controller.abort();
    }, [savedPin, choice]);

    function savePin(pin) {
        rememberPin(pin);
        setResult(null);
        choose({ pin });
    }
    return [savedPin, savePin, result?.pin === savedPin ? result : null];
}

export function ProductDelivery({ name, savedPin, onSavePin, delivery }) {
    const [pin, setPin] = useState(savedPin);
    useEffect(() => { setPin(savedPin); }, [savedPin]);

    function savePin(event) {
        event.preventDefault();
        onSavePin(pin);
        const location = event.currentTarget.closest('details');
        location.open = false;
        location.querySelector('summary').focus();
    }

    return <div className="pd-delivery" aria-label="Delivery details">
        <div className="pd-delivery-row">
            <Icon name="truck" size={17} />
            <span>{savedPin ? <>{delivery && !delivery.available ? 'Selected PIN' : 'Delivery to'} <strong>{savedPin}</strong></> : 'Check delivery for your area'}</span>
            {delivery?.available && <Link className="pd-text-button" aria-label={`Check delivery timing for ${savedPin}`} to={supportForm}
                state={{ message: `Could you confirm delivery availability and timing for ${name} to PIN code ${savedPin}?` }}>Check timing</Link>}
        </div>
        {savedPin && <p className="pd-coverage" role="status" data-error={!!delivery && !delivery.available}>
            {delivery?.message || 'Checking delivery…'}
        </p>}
        <details className="pd-delivery-location">
            <summary><Icon name="pin" size={17} /><span>{savedPin ? 'Change delivery PIN code' : 'Select delivery location'}</span><Icon name="down" size={15} /></summary>
            <form className="pd-delivery-input" onSubmit={savePin}>
                <input id="pd-pin" aria-label="Delivery PIN code" inputMode="numeric" pattern="[1-9][0-9]{5}"
                    autoComplete="postal-code" title="Enter a six-digit Indian PIN code" placeholder="Enter 6-digit Indian PIN" value={pin} required
                    onChange={event => setPin(event.target.value)} />
                <button className="pd-button pd-primary" type="submit">Apply</button>
            </form>
        </details>
    </div>;
}

export function ProductOrderServices({ name, savedPin, device, onSupport }) {
    return <nav className="pd-order-services" aria-label="Order services">
        <Link to={supportForm} state={{ message: `Could you tell me how to request a 7-day return for ${name}?` }}>
            <span className="pd-order-icon"><Icon name="returnOrder" size={21} /></span><span>7 Days Easy Returns</span>
        </Link>
        <Link to={paymentForm} state={{ message: `Is cash on delivery available for ${name}${savedPin ? ` to ${savedPin}` : ''}?` }}>
            <span className="pd-order-icon"><Icon name="paymentCard" size={21} /></span><span>Cash on delivery</span>
        </Link>
        <button type="button" onClick={onSupport}>
            <span className="pd-order-icon"><Icon name="shieldCheck" size={21} /></span><span>{device ? 'Warranty support' : 'Recyclo support'}</span>
        </button>
    </nav>;
}
