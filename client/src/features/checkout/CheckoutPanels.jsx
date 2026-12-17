import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { CartProductImage } from '../cart/CartContent';
import { getMinimumQuantity } from '../cart/cartItems';
import DeliveryAddressFields from './DeliveryAddressFields';
import { formatBulkPrice } from '../products/bulkPricing';
import { apiRequest } from '../../services/api';
import { paymentMethods, shippingMethods } from '../../../../shared/checkout.mjs';

const money = paise => formatBulkPrice(paise / 100);
const short = rupees => '₹' + rupees.toLocaleString('en-IN', { maximumFractionDigits: 2 });
const addressLine = row => row.address?.includes(row.pinCode) ? row.address : [row.address, row.pinCode].filter(Boolean).join(' ');
const units = (item, quantity) => quantity.toLocaleString('en-IN') + ' ' +
    (item.unit === 'each' ? (quantity === 1 ? 'unit' : 'units') : item.unit || 'kg');

export function CheckoutAddress({ addresses, selected, editing, initial, onSelect, onEdit, onSubmit, pending }) {
    const form = editing?._id ? editing : initial;
    return <form className="checkout-panel" id="checkout-address-form" onSubmit={onSubmit}>
        <header className="checkout-panel-heading">
            <h2>Delivery Address</h2>
            {!!addresses?.length && <button type="button" className="checkout-link" disabled={pending} onClick={() => onEdit(editing ? null : {})}>
                {!editing && <Icon name="plus" size={19} />}{editing ? 'Cancel' : 'Add new address'}
            </button>}
        </header>
        {!addresses ? <p role="status">Loading addresses…</p> : editing || !addresses.length ?
            <fieldset className="checkout-address-form" disabled={pending}>
                <label>Address label<select name="label" defaultValue={form.label || 'Home'}><option>Home</option><option>Office</option><option>Other</option></select></label>
                <DeliveryAddressFields address={form} />
            </fieldset> :
            addresses.map(row => <div key={row._id} className="checkout-row checkout-saved" data-selected={selected === row}>
                <label><input type="radio" name="addressId" checked={selected === row} onChange={() => onSelect(row)} disabled={pending} />
                    <span><strong>{row.label}</strong>
                        {selected === row && <span>{row.name}</span>}
                        <span>{addressLine(row)}</span>
                        {selected === row && row.phone && <span>+91 ••••••{row.phone.slice(-4)}</span>}
                    </span>
                </label>
                <button type="button" className="checkout-link" onClick={() => onEdit(row)} disabled={pending}><Icon name="pencil" size={19} /> Edit</button>
            </div>)}
    </form>;
}

export function CheckoutShipping({ selected, onChange }) {
    return <section className="checkout-panel" aria-labelledby="checkout-shipping">
        <h2 id="checkout-shipping">Shipping Method</h2>
        {shippingMethods.map(option => <label key={option.id} className="checkout-row" data-selected={option.id === selected}>
            <input type="radio" name="shipping" value={option.id} checked={selected === option.id} onChange={() => onChange(option.id)} />
            <span className="checkout-icon"><Icon name={option.id === 'express' ? 'delivery' : option.icon} size={30} /></span>
            <span className="checkout-stretch"><strong>{option.label}</strong><small>Delivery in {option.days}</small></span>
            <b>{short(option.feePaise / 100)}</b>
        </label>)}
        {selected === 'eco' && <details><summary>How Eco Delivery works</summary>
            We combine nearby shipments to reduce trips and use lower-waste packaging when available.</details>}
    </section>;
}

function CheckoutCoupon({ coupon, onCoupon, pending, setPending }) {
    const [error, setError] = useState('');
    async function apply(event) {
        event.preventDefault();
        const code = new FormData(event.currentTarget).get('code');
        setPending(true);
        setError('');
        try {
            const result = await apiRequest('/checkout/coupon', { method: 'POST', body: JSON.stringify({ code }) });
            onCoupon(result.coupon);
        } catch (failure) {
            setError(failure.message);
        } finally {
            setPending(false);
        }
    }
    return <form className="checkout-row checkout-coupon" onSubmit={apply}>
        <Icon name="tag" size={29} />
        {coupon ? <>
            <strong role="status">{coupon.code} applied · {coupon.percent}% off</strong>
            <button type="button" className="checkout-link" onClick={() => onCoupon(null)}>Remove</button>
        </> : <>
            <input type="text" name="code" placeholder="Apply coupon code" aria-label="Coupon code" maxLength={32} required />
            <button type="submit" className="checkout-primary" disabled={pending}>{pending ? 'Checking…' : 'Apply'}</button>
        </>}
        {error && <p className="checkout-error" role="alert">{error}</p>}
    </form>;
}

export function CheckoutReview({ address, shipping, lines, onBack, onChange, ...couponProps }) {
    return <section className="checkout-panel checkout-review">
        <h2>Review Your Order</h2>
        <div className="checkout-row checkout-tinted">
            <Icon name="pin" size={34} />
            <div className="checkout-stretch"><strong>{address.label} · {address.name}</strong><span>{addressLine(address)}</span></div>
            <button type="button" className="checkout-change" onClick={onBack}>Change</button>
        </div>
        {lines.map(({ item, quantity, unitPrice }) => {
            const full = Math.max(item.price, item.previousPrice || 0);
            const discount = Math.round(100 * (1 - unitPrice / full));
            return <div className="checkout-row checkout-product" key={item.id ?? item._id}>
                <div className="checkout-photo"><CartProductImage item={item} /></div>
                <div className="checkout-stretch">
                    <strong>{item.name}</strong><span>{[item.grade, units(item, 1) + ' pack'].filter(Boolean).join(' · ')}</span>
                    <div className="checkout-prices"><b>{short(unitPrice)}</b>
                        {discount > 0 && <><del>{short(full)}</del><em>{discount}% off</em></>}
                    </div>
                    {quantity > item.stock && <small className="checkout-error" role="alert">Available stock · {units(item, item.stock)}</small>}
                </div>
                <div className="checkout-controls">
                    <div><button type="button" disabled={quantity <= getMinimumQuantity(item)} aria-label={'Decrease ' + item.name}
                        onClick={() => onChange(item, -1)}>−</button>
                        <b>{quantity}</b>
                        <button type="button" disabled={quantity >= item.stock} aria-label={'Increase ' + item.name}
                            onClick={() => onChange(item, 1)}>+</button>
                    </div>
                    <button type="button" className="checkout-link" onClick={() => onChange(item, 0)}>Remove</button>
                </div>
            </div>;
        })}
        <div className="checkout-row">
            <Icon name="truck" size={34} />
            <div className="checkout-stretch"><strong>{shipping.label}</strong><small>{shipping.days}</small></div>
            <button type="button" className="checkout-change" onClick={onBack}>Change</button>
        </div>
        <CheckoutCoupon {...couponProps} />
    </section>;
}

function PaymentAction({ method, total, options, online, pending, onPay, onBack }) {
    const { session, opening, problem, locked } = online;
    const amount = money(session?.totalPaise ?? total);
    const direct = method === 'upi' && !session && options.directUpi;
    const qr = method === 'upi' && (options.inlineQr || direct);
    const button = method === 'cod' ? 'Place Order · ' + amount : session ? 'Pay ' + amount :
        direct ? 'Place order & pay ' + amount : qr ? 'Generate QR for ' + amount : 'Continue with ' + paymentMethods.find(row => row.id === method).label;
    return <div className="checkout-action">
        {session?.state === 'starting' && <p role="status">Preparing your payment…</p>}
        {session?.state === 'restoring' && <p role="status">Checking your payment session…</p>}
        {session?.state === 'processing' && <p role="status">Verifying your payment. Your order will appear here once confirmed.</p>}
        {session?.state === 'expired' && <><p role="status">This payment session has expired.</p>
            <button type="button" className="checkout-change" onClick={onBack}>Return to checkout</button></>}
        {session?.state === 'pending' && session.channel === 'qr' && <>
            <p>Scan with your UPI app to pay {amount}</p>
            <img src={session.imageUrl} alt="Scan to pay with UPI" width={224} height={224} />
            <p role="status">Waiting for payment. This page updates automatically.</p>
        </>}
        {(!session || (session.state === 'pending' && session.channel !== 'qr')) && <div className="checkout-pay-now">
            {method === 'upi' && <div className="checkout-apps"><b>Google Pay</b><b>PhonePe</b><b>Paytm</b></div>}
            <div>
                {qr && !session && <><Icon name="qr" size={44} /><p>Scan with any UPI app</p></>}
                {direct && <p className="checkout-note">{direct.name} · {direct.id}<br />We’ll confirm payment after checking the bank credit.</p>}
                {session && <p>Complete payment in the secure Razorpay window.</p>}
                <button type="button" className="checkout-primary" disabled={pending || locked} onClick={onPay}>
                    {pending ? 'Submitting…' : opening ? 'Opening payment…' : button}</button>
            </div>
        </div>}
        {problem && <p className="checkout-error" role="alert">{problem}</p>}
    </div>;
}

export function CheckoutPaymentOptions({ selected, address, onChange, onAddress, restored, ...action }) {
    const { options, online, pending, onBack } = action;
    const locked = pending || online.locked;
    const methods = paymentMethods.filter(row => restored ? row.id === selected : !options.mode || options.methods.includes(row.id));
    if (!options.mode) methods.sort((a, b) => Number(options.methods.includes(b.id)) - Number(options.methods.includes(a.id)));
    return <section className="checkout-panel checkout-payments">
        <h2>{restored ? 'Resume Payment' : 'Select a Payment Method'}</h2>
        {!restored && <div className="checkout-destination">
            <Icon name="pin" size={25} /><span className="checkout-stretch">Delivering to <b>{address.label} · {address.pinCode}</b></span>
            <button type="button" className="checkout-change" onClick={onAddress} disabled={locked}>Change</button>
        </div>}
        {options.mode === 'test' && <p>Razorpay is in test mode. No money will be charged.</p>}
        {!restored && options.methods.length === 1 && <p className="checkout-note">Online payments are currently unavailable. You can pay in cash on delivery.</p>}
        {methods.map(row => {
            const active = selected === row.id;
            const available = restored || options.methods.includes(row.id);
            return <div key={row.id} className="checkout-method" data-selected={active}>
                <label className="checkout-row" data-available={available}>
                    <input type="radio" name="payment" checked={active} value={row.id} disabled={locked || !available || restored} onChange={() => onChange(row.id)} />
                    <span className="checkout-icon"><Icon name={row.icon} size={28} /></span>
                    <span className="checkout-stretch"><strong>{row.label}
                        {row.id === 'upi' && available && <em>Recommended</em>}</strong><small>{row.description}</small></span>
                    {available && row.id === 'card' && <span className="checkout-networks">Visa · Mastercard · RuPay</span>}
                    {available ? <Icon name="down" size={21} /> : <small>Unavailable</small>}
                </label>
                {active && <PaymentAction method={row.id} {...action} />}
            </div>;
        })}
        {!locked && online.session?.state !== 'expired' && <button type="button" className="checkout-link" onClick={onBack}>
            <Icon name="left" size={16} />{restored ? 'Return to checkout' : 'Back to order summary'}</button>}
    </section>;
}

export function CheckoutSummary({ lines, amounts, shipping, children }) {
    return <aside className="checkout-panel checkout-summary" aria-labelledby="checkout-summary-title">
        <header className="checkout-panel-heading"><h2 id="checkout-summary-title"><Icon name="bag" size={29} /> Order Summary</h2>
            <span>{lines.length} {lines.length === 1 ? 'item' : 'items'}</span></header>
        <ul className="checkout-items">
            {lines.map(({ item, quantity, total }) => <li key={item.id ?? item._id}>
                <div className="checkout-photo"><CartProductImage item={item} /></div>
                <div className="checkout-stretch"><Link to={'/products/' + encodeURIComponent(item.id ?? item._id)}><b>{item.name}</b></Link>
                    <p>Qty {units(item, quantity)}</p></div>
                <b>{formatBulkPrice(total)}</b>
            </li>)}
        </ul>
        <dl className="checkout-totals">
            <div><dt>Subtotal</dt><dd>{money(amounts.subtotalPaise)}</dd></div>
            {amounts.discountPaise > (amounts.couponPaise || 0) && <div className="checkout-discount"><dt>Discount</dt><dd>−{money(amounts.discountPaise - (amounts.couponPaise || 0))}</dd></div>}
            {amounts.couponPaise > 0 && <div className="checkout-discount"><dt>Coupon · {amounts.couponCode}</dt><dd>−{money(amounts.couponPaise)}</dd></div>}
            <div><dt>{shipping.label}</dt><dd>{money(amounts.shippingPaise)}</dd></div>
            <div className="checkout-tinted checkout-total"><dt>Total</dt><dd aria-live="polite">{money(amounts.totalPaise)}</dd></div>
        </dl>
        {amounts.discountPaise > 0 && <p className="checkout-tinted checkout-savings"><Icon name="leaf" size={23} /> You save {money(amounts.discountPaise)} on this order.</p>}
        {children}
    </aside>;
}
