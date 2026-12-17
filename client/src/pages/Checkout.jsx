import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { checkDelivery, readPin, rememberPin } from '../features/checkout/delivery';
import Icon from '../components/common/Icon';
import { priceCart } from '../features/cart/cartPricing';
import { CheckoutAddress, CheckoutReview, CheckoutPaymentOptions, CheckoutShipping, CheckoutSummary } from '../features/checkout/CheckoutPanels';
import { getDeliveryAddress, readDeliveryAddress } from '../features/checkout/DeliveryAddressFields';
import useCheckoutPayment, { newOrderKey, savedPayment } from '../features/checkout/useCheckoutPayment';
import { apiRequest } from '../services/api';
import { checkoutAmounts, isCheckoutAddress, shippingMethods } from '../../../shared/checkout.mjs';
import './checkout.css';

const steps = ['Address', 'Order Summary', 'Payment'];
const addressPath = '/auth/account/addresses';

function CheckoutHeader({ step, onBack, locked }) {
    return <header className="checkout-heading">
        <div><h1>Checkout</h1>
            <nav aria-label="Breadcrumb"><Link to="/">Home</Link><Icon name="chevronRight" size={14} />
                <Link to="/cart">Cart</Link><Icon name="chevronRight" size={14} /><strong aria-current="page">Checkout</strong></nav>
        </div>
        <ol className="checkout-progress" aria-label="Checkout steps">
            {steps.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined} data-complete={step > index}>
                <button type="button" disabled={locked || step <= index} onClick={() => onBack(index)}>
                    <span>{step > index ? <Icon name="check" size={22} /> : index + 1}</span>{label}
                </button>
            </li>)}
        </ol>
    </header>;
}

function OrderConfirmation({ reference, cod, mode }) {
    return <section className="checkout-complete checkout-panel" role="status">
        <span className="checkout-icon"><Icon name="check" size={28} /></span>
        <h2>{cod ? 'Order request received' : 'Order placed'}</h2>
        <p>{cod ? 'We’ll confirm availability and delivery with you. Pay in cash when your order arrives.'
            : mode === 'test' ? 'Razorpay test payment confirmed. No money was charged.' : 'Your payment was received.'}</p>
        <strong>{reference}</strong>
        <Link className="checkout-primary" to={'/tracking?type=order&code=' + encodeURIComponent(reference)}>Track order <Icon name="arrow" size={16} /></Link>
    </section>;
}

function CheckoutForm({ entries, user, storageKey, onChange, onSuccess, status }) {
    const navigate = useNavigate();
    const { token, refreshProfile } = useAuth();
    const [resume, setResume] = useState(() => savedPayment(storageKey));
    const [addresses, setAddresses] = useState(user ? null : []);
    const [address, setAddress] = useState(null);
    const [editing, setEditing] = useState(null);
    const [step, setStep] = useState(resume ? 2 : 0);
    const [shippingId, setShippingId] = useState('standard');
    const [coupon, setCoupon] = useState(null);
    const [chosenPayment, setPaymentId] = useState(resume?.method);
    const [options, setOptions] = useState({ methods: ['cod'] });
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [orderReference, setOrderReference] = useState('');
    const online = useCheckoutPayment(storageKey, resume);
    const reference = orderReference || online.session?.reference;
    const orderKey = useRef(null);
    const submitted = useRef(false);
    const [submittedEntries, setSubmittedEntries] = useState(null);
    const lines = priceCart(submittedEntries || entries).lines;
    const shipping = shippingMethods.find(option => option.id === shippingId);
    const method = chosenPayment ?? options.methods[0];
    const direct = !resume && method === 'upi' && options.directUpi;
    const amounts = checkoutAmounts(lines, shipping, coupon);
    const locked = pending || online.locked;
    const checkout = { ...address,
        items: lines.map(({ item, quantity }) => ({ productId: item.id ?? item._id, quantity })),
        shippingMethod: shipping.id, paymentMethod: method, expectedTotalPaise: amounts.totalPaise, couponCode: coupon?.code,
        ...(direct && { directUpi: true, upiRecipient: direct.id }),
    };

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        apiRequest('/payments/options', { signal }).then(result => {
            if (!signal.aborted && result.methods?.length) {
                setOptions(result);
                setPaymentId(current => current ?? (result.methods.includes('upi') ? 'upi' : 'cod'));
            }
        }).catch(() => { /* Cash on delivery remains available. */ });
        if (token) apiRequest(addressPath, { token, signal }).then(({ addresses: list }) => {
            if (signal.aborted) return;
            setAddresses(list);
            setAddress(list.find(entry => entry.pinCode === readPin()) ?? list[0]);
        }).catch(failure => {
            if (signal.aborted) return;
            setAddresses([]);
            setError(failure.message);
        });
        return () => controller.abort();
    }, [token]);

    useEffect(() => {
        if (!reference || submitted.current) return;
        submitted.current = true;
        if (!resume && submittedEntries) onSuccess(submittedEntries);
        if (orderReference && direct) navigate('/tracking?type=order&code=' + encodeURIComponent(reference), { replace: true });
        window.scrollTo(0, 0);
    }, [reference, resume, submittedEntries, onSuccess, orderReference, direct, navigate]);

    function go(next) {
        if (step === 2) {
            online.reset();
            setResume(null);
            setSubmittedEntries(null);
        }
        setError('');
        setStep(next);
        window.scrollTo({ top: 0, behavior: 'instant' });
    }

    async function continueWithAddress(event) {
        event.preventDefault();
        if (pending || !addresses) return;
        const values = editing || !addresses.length ? readDeliveryAddress(event.currentTarget) : address;
        if (!values || !isCheckoutAddress(values)) return setError('Check your delivery address, PIN code, email and mobile number.');
        setPending(true);
        setError('');
        try {
            const coverage = await checkDelivery(values.pinCode);
            if (!coverage.available) return setError(coverage.message);
            rememberPin(values.pinCode);
            if (user && (editing || !addresses.length)) {
                const result = await apiRequest(addressPath, { token, method: 'PATCH',
                    body: JSON.stringify({ ...values, id: editing?._id }) });
                refreshProfile(result.user);
                setAddresses(result.addresses);
                const index = editing?._id ? addresses.indexOf(editing) : result.addresses.length - 1;
                setAddress(result.addresses[index]);
            } else setAddress(values);
            setEditing(null);
            go(1);
        } catch (failure) {
            setError(failure.message);
        } finally {
            setPending(false);
        }
    }

    async function pay() {
        if (method !== 'cod' && !direct) {
            if (online.session?.state === 'pending') return online.open(resume ? {} : address);
            setSubmittedEntries(submittedEntries || entries);
            return online.start(checkout);
        }
        if (pending) return;
        setPending(true);
        setError('');
        try {
            setSubmittedEntries(entries);
            const payload = JSON.stringify(checkout);
            if (orderKey.current?.payload !== payload) orderKey.current = { payload, id: newOrderKey() };
            const result = await apiRequest('/requests/order', { method: 'POST', token,
                body: JSON.stringify({ ...checkout, orderKey: orderKey.current.id }) });
            setOrderReference(result.reference);
        } catch (failure) {
            setError(failure.message);
            setSubmittedEntries(null);
        } finally {
            setPending(false);
        }
    }

    if (orderReference && direct) return <p role="status">Opening your UPI payment…</p>;
    if (reference) return <OrderConfirmation reference={reference} cod={!!orderReference} mode={online.session?.mode} />;
    if (!lines.length && !resume) return <section className="checkout-complete checkout-panel">
        <h2>{status || 'No products to check out'}</h2><Link className="checkout-primary" to="/shop">Browse products</Link>
    </section>;

    const unavailable = lines.some(({ item, quantity }) => Number.isFinite(item.stock) && item.stock < quantity);
    const initial = getDeliveryAddress(user);
    return <>
        <CheckoutHeader step={step} locked={locked || !!resume} onBack={go} />
        <div className={resume ? 'checkout-resume' : 'checkout-layout'}>
            <div className="checkout-column">
                {step === 0 && <>
                    <CheckoutAddress addresses={addresses} selected={address} editing={editing}
                        initial={addresses?.length ? { ...initial, address: '', pinCode: readPin() } : address || { ...initial, pinCode: readPin() || initial.pinCode }}
                        onSelect={setAddress} onEdit={value => { setEditing(value); setError(''); }} onSubmit={continueWithAddress} pending={pending} />
                    <CheckoutShipping selected={shippingId} onChange={setShippingId} />
                </>}
                {step === 1 && <CheckoutReview address={address} shipping={shipping} lines={lines} onBack={() => go(0)}
                    onChange={onChange} coupon={coupon} onCoupon={setCoupon} pending={pending} setPending={setPending} />}
                {step === 2 && <CheckoutPaymentOptions selected={method} address={address} options={options} online={online}
                    onChange={id => { online.reset(); setSubmittedEntries(null); setPaymentId(id); setError(''); }} pending={pending}
                    onBack={() => go(resume ? 0 : 1)} onAddress={() => go(0)} onPay={pay} restored={!!resume} total={amounts.totalPaise} />}
                {error && <p className="checkout-error" role="alert">{error}</p>}
            </div>
            {!resume && <CheckoutSummary lines={lines} amounts={amounts} shipping={shipping}>
                {step === 0 && <button type="submit" form="checkout-address-form" className="checkout-primary" disabled={!addresses || pending}>
                    {pending ? 'Checking address…' : 'Continue to Order Summary'}</button>}
                {step === 1 && <button type="button" className="checkout-primary" disabled={pending || unavailable} onClick={() => go(2)}>Continue to Payment</button>}
            </CheckoutSummary>}
        </div>
    </>;
}

export default function Checkout({ entries, products, loading, status, user }) {
    const { state } = useLocation();
    const { changeQuantity } = useCart();
    const buyNow = state?.buyNow;
    const [quantity, setQuantity] = useState(buyNow?.quantity);
    const product = buyNow && products.find(item => String(item.id ?? item._id) === String(buyNow.productId));
    const selection = buyNow ? (product && Number.isSafeInteger(quantity) && quantity > 0 ? [{ item: product, quantity }] : []) : entries;
    const storageKey = 'recyclo:checkout-payment:' + (user?.id ?? 'guest');
    function change(item, delta) {
        if (buyNow) setQuantity(current => delta ? current + delta : 0);
        else changeQuantity(item, delta, { remove: !delta });
    }
    function clearPurchased(purchased) {
        if (buyNow) return;
        for (const { item, quantity } of purchased) {
            const current = entries.find(row => (row.item.id ?? row.item._id) === (item.id ?? item._id));
            if (current) changeQuantity(item, -quantity, { remove: current.quantity <= quantity });
        }
    }
    return <div className="checkout-page"><div className="checkout-shell">
        {loading ? <p role="status">Loading your checkout…</p> :
            <CheckoutForm key={storageKey} entries={selection} user={user} status={status}
                onChange={change} onSuccess={clearPurchased} storageKey={storageKey} />}
    </div></div>;
}
