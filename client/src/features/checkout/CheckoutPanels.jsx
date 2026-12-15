import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { CartProductImage } from '../cart/CartContent';
import DeliveryAddressFields, { readDeliveryAddress } from './DeliveryAddressFields';
import { formatBulkPrice } from '../products/bulkPricing';
import { paymentMethods, shippingMethods } from '../../../../shared/checkout.mjs';

const money = paise => formatBulkPrice(paise / 100);
const formatQuantity = new Intl.NumberFormat('en-IN').format;

export function CheckoutAddress({ address, editing, pending, error, onEdit, onSave }) {
    function saveAddress(event) {
        event.preventDefault();
        if (!pending) onSave(readDeliveryAddress(event.currentTarget));
    }

    return <section className="checkout-panel" aria-labelledby="checkout-address-title">
        <header className="checkout-panel-heading">
            <h2 id="checkout-address-title"><Icon name="pin" size={21} /> Delivery Address</h2>
            {!editing && <button type="button" className="checkout-change" onClick={onEdit}>Change</button>}
        </header>
        {editing ? <>
            <form id="checkout-address-form" onSubmit={saveAddress}>
                <fieldset className="checkout-address-form" disabled={pending}>
                    <legend className="sr-only">Delivery details</legend>
                    <DeliveryAddressFields address={address} />
                </fieldset>
            </form>
            {error && <p className="checkout-error" role="alert">{error}</p>}
        </> : <div className="checkout-delivery-summary">
            <span className="checkout-option-icon"><Icon name="home" size={23} /></span>
            <div><strong>{address.name}</strong><p>{address.address}</p><p>PIN {address.pinCode} · {address.phone}</p></div>
        </div>}
    </section>;
}

export function CheckoutShipping({ selected, onChange }) {
    const [showEcoDetails, setShowEcoDetails] = useState(false);

    return <fieldset className="checkout-panel checkout-fieldset">
        <legend className="sr-only">Shipping Method</legend>
        <h2 className="checkout-section-title"><Icon name="truck" size={22} /> Shipping Method</h2>
        <div className="checkout-options">
            {shippingMethods.map(option => <div key={option.id} className="checkout-shipping-row" data-selected={option.id === selected}>
                <label className="checkout-option">
                    <input type="radio" name="shipping" value={option.id} checked={selected === option.id} onChange={() => onChange(option.id)} />
                    <span className="checkout-option-icon"><Icon name={option.icon} size={20} /></span>
                    <span className="checkout-option-copy"><strong>{option.label}</strong><small>Estimated in {option.days}</small></span>
                    <b>{money(option.feePaise)}</b>
                </label>
                {option.id === 'eco' && <button className="checkout-eco-help" type="button"
                    aria-label="How Eco Delivery works" aria-expanded={showEcoDetails} aria-controls="checkout-eco-details"
                    onClick={() => setShowEcoDetails(value => !value)}><Icon name="help" size={17} /></button>}
            </div>)}
            <div id="checkout-eco-details" className="checkout-eco-details" hidden={!showEcoDetails}>
                <h3>How Eco Delivery works</h3>
                <ul>
                    <li><strong>Combined shipments.</strong> We group orders going to the same area.</li>
                    <li><strong>Shorter routes.</strong> We plan efficient routes to use less fuel.</li>
                    <li><strong>Lower-waste packaging.</strong> We use recycled cardboard and paper and minimise plastic.</li>
                    <li><strong>Electric vehicles.</strong> We use them where available.</li>
                    <li><strong>A flexible delivery window.</strong> Extra time lets us combine and route shipments more efficiently.</li>
                </ul>
            </div>
        </div>
    </fieldset>;
}

export function CheckoutPaymentOptions({ selected, onChange, pending, options }) {
    const method = paymentMethods.find(option => option.id === selected);
    return <fieldset className="checkout-panel checkout-fieldset" disabled={pending}>
        <legend className="sr-only">Payment Methods</legend>
        <h2 className="checkout-section-title"><Icon name="paymentCard" size={22} /> Payment Methods</h2>
        {options.mode === 'test' && <p className="checkout-payment-note">Online checkout is in Razorpay test mode.</p>}
        <div className="checkout-payment-inline">
            <div className="checkout-options">
                {paymentMethods.filter(option => options.methods.includes(option.id)).map(option => <label key={option.id} className="checkout-option" data-selected={option.id === selected}>
                    <input type="radio" name="payment" value={option.id} checked={selected === option.id} onChange={() => onChange(option.id)} />
                    <span className="checkout-option-icon"><Icon name={option.icon} size={20} /></span>
                    <span className="checkout-option-copy"><strong>{option.label}</strong><small>{option.description}</small></span>
                </label>)}
            </div>
            <div className="checkout-payment-note">
                <h3>{selected === 'cod' ? 'Pay on delivery' : `Pay with ${method.label}`}</h3>
                <Icon name={selected === 'upi' ? 'qr' : method.icon} size={34} />
                <p>{selected === 'cod' ? 'Place your order and pay when it arrives.'
                    : 'Complete payment on the next step to place your order.'}</p>
            </div>
        </div>
    </fieldset>;
}

export function CheckoutPaymentDetails({ method, totalPaise, pending, onPlaceOrder, online, onRetry }) {
    const { session, opening, problem } = online;
    const amount = money(session?.totalPaise ?? totalPaise);
    const cod = method.id === 'cod';
    return <section className="checkout-panel checkout-payment-details" aria-labelledby="checkout-payment-title">
        <h2 id="checkout-payment-title">{cod ? 'Pay on delivery' : `Pay with ${method.label}`}</h2>
        {cod ? <>
            <span className="checkout-option-icon"><Icon name={method.icon} size={21} /></span>
            <p>We’ll confirm whether cash on delivery is available at your address.</p>
            <button type="button" className="checkout-primary" disabled={pending} onClick={onPlaceOrder}>
                <Icon name="bag" size={18} /> {pending ? 'Submitting…' : `Place Order · ${amount}`}
            </button>
        </> : <>
            {session?.state === 'starting' && <p role="status">Preparing your payment…</p>}
            {session?.state === 'restoring' && <p role="status">Checking your payment session…</p>}
            {session?.state === 'processing' && <p role="status">Verifying your payment. Your order will appear here once payment is confirmed.</p>}
            {session?.state === 'expired' && <p role="status">This payment session has expired. Go back to start a new payment.</p>}
            {session?.state === 'pending' && (session.channel === 'qr' ? <>
                <p>Scan this code with your UPI app.</p>
                <img className="checkout-qr" src={session.imageUrl} alt="Scan to pay with UPI" width={224} height={224} />
                <strong className="checkout-payment-amount">{amount}</strong>
                <p role="status">Waiting for payment. This page updates automatically.</p>
            </> : <>
                <p>{method.id === 'card' ? 'Enter your card number, expiry date and CVV in the secure payment form.'
                    : method.id === 'upi' ? 'Open the secure payment window to pay with UPI.'
                        : 'Choose your bank in the secure payment window.'}</p>
                <button type="button" className="checkout-primary" disabled={opening} onClick={onPlaceOrder}>
                    <Icon name="shieldCheck" size={18} /> {opening ? 'Opening payment…' : `Pay ${amount}`}
                </button>
            </>)}
            {problem && <p className="checkout-payment-error" role="alert">{problem}</p>}
            {!session && <button type="button" className="checkout-primary" onClick={onRetry}>Retry payment setup</button>}
        </>}
    </section>;
}

export function CheckoutSummary({ lines, amounts, paying = false, children }) {
    return <section className="checkout-panel checkout-summary" aria-labelledby="checkout-summary-title">
        <header className="checkout-panel-heading"><h2 id="checkout-summary-title"><Icon name="bag" size={21} /> Order Summary</h2>
            <span>{lines.length} {lines.length === 1 ? 'item' : 'items'}</span></header>
        <ul className="checkout-items">
            {lines.map(({ item, quantity, total }) => <li key={item.id ?? item._id}>
                <div className="checkout-item-photo"><CartProductImage item={item} /></div>
                <div><Link to={`/products/${encodeURIComponent(item.id ?? item._id)}`}><strong>{item.name}</strong></Link>
                    <p>Qty {formatQuantity(quantity)} {(item.unit ?? 'kg') === 'each' ? (quantity === 1 ? 'unit' : 'units') : item.unit ?? 'kg'}</p></div>
                <strong>{formatBulkPrice(total)}</strong>
            </li>)}
        </ul>
        <dl className="checkout-totals">
            <div><dt>Subtotal</dt><dd>{money(amounts.subtotalPaise)}</dd></div>
            <div><dt>Delivery</dt><dd>{money(amounts.shippingPaise)}</dd></div>
            {amounts.discountPaise > 0 && <div className="checkout-discount"><dt>Discount</dt><dd>−{money(amounts.discountPaise)}</dd></div>}
            <div className="checkout-total"><dt>{paying ? 'Total payable' : 'Total'}</dt><dd>{money(amounts.totalPaise)}</dd></div>
        </dl>
        {amounts.discountPaise > 0 && <p className="checkout-savings"><Icon name="leaf" size={19} /> You save {money(amounts.discountPaise)} on this order.</p>}
        {children}
    </section>;
}
