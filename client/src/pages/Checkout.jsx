import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkDelivery, readPin, rememberPin } from '../features/checkout/delivery';
import Icon from '../components/common/Icon';
import { priceCart } from '../features/cart/cartPricing';
import { CheckoutAddress, CheckoutPaymentDetails, CheckoutPaymentOptions, CheckoutShipping, CheckoutSummary } from '../features/checkout/CheckoutPanels';
import { getDeliveryAddress } from '../features/checkout/DeliveryAddressFields';
import useCheckoutPayment, { newOrderKey, savedPayment } from '../features/checkout/useCheckoutPayment';
import { apiRequest } from '../services/api';
import { checkoutAmounts, isCheckoutAddress, paymentMethods, shippingMethods } from '../../../shared/checkout.mjs';
import './checkout.css';

const steps = ['Address', 'Order Summary', 'Payment'];

function CheckoutProgress({ step }) {
    return <ol className="checkout-progress" aria-label="Checkout steps">
        {steps.map((label, index) => <li key={label} aria-current={step === index + 1 ? 'step' : undefined} data-complete={step > index + 1}>
            <span>{step > index + 1 ? <Icon name="check" size={15} /> : index + 1}</span>{label}
        </li>)}
    </ol>;
}

function CheckoutHeader({ step }) {
    const paying = step === 3;
    return <header className={paying ? 'checkout-hero checkout-hero-payment' : 'checkout-hero'}>
        <div className="shell checkout-hero-inner">
            <h1>{!paying && <Icon name="cart" size={29} />}{paying ? 'Payment' : 'Proceed to Buy'}</h1>
            {!paying && <nav aria-label="Breadcrumb"><Link to="/">Home</Link><Icon name="chevronRight" size={13} />
                    <Link to="/cart">Cart</Link><Icon name="chevronRight" size={13} /><span aria-current="page">Checkout</span></nav>}
            {paying ? <img className="checkout-payment-art" src="/images/checkout-payment.png" alt="" />
                : <div className="checkout-hero-art" aria-hidden="true"><Icon name="sprout" size={42} /><Icon name="bag" size={59} /><Icon name="sprout" size={49} /></div>}
        </div>
    </header>;
}

function CheckoutForm({ entries, user, onSaveAddress, storageKey, resume }) {
    const { token } = useAuth();
    const [address, setAddress] = useState(() => {
        const saved = getDeliveryAddress(user);
        const pinCode = readPin();
        if (pinCode && saved.pinCode !== pinCode) return { ...saved, pinCode, address: '' };
        return saved;
    });
    const [step, setStep] = useState(() => resume ? 3 : 1);
    const [shippingId, setShippingId] = useState('standard');
    const [chosenPayment, setPaymentId] = useState(resume?.method);
    const [paymentOptions, setPaymentOptions] = useState({ methods: ['cod'], mode: null });
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [codReference, setCodReference] = useState('');
    const [restored, setRestored] = useState(Boolean(resume));
    const online = useCheckoutPayment(storageKey, resume);
    const reference = codReference || online.session?.reference;
    const orderKey = useRef(null);
    const submitting = useRef(false);
    const lines = priceCart(entries).lines;
    const shipping = shippingMethods.find(option => option.id === shippingId);
    const paymentId = chosenPayment ?? (paymentOptions.methods.includes('upi') ? 'upi' : 'cod');
    const payment = paymentMethods.find(option => option.id === paymentId);
    const amounts = checkoutAmounts(lines, shipping);
    const checkout = { ...address,
        items: lines.map(({ item, quantity }) => ({ productId: item.id ?? item._id, quantity })),
        shippingMethod: shipping.id, paymentMethod: payment.id, expectedTotalPaise: amounts.totalPaise,
    };

    useEffect(() => {
        const controller = new AbortController();
        apiRequest('/payments/options', { signal: controller.signal }).then(options => {
            if (!controller.signal.aborted && Array.isArray(options.methods)) setPaymentOptions(options);
        }).catch(() => { /* Cash on Delivery remains available while payment options are unavailable. */ });
        return () => controller.abort();
    }, []);

    function goToStep(nextStep) {
        setError('');
        setStep(nextStep);
        window.scrollTo({ top: 0, behavior: 'instant' });
    }

    async function saveAddress(values) {
        if (!isCheckoutAddress(values)) {
            setError('Enter a valid delivery address, PIN code, email and mobile number.');
            return;
        }
        setPending(true);
        setError('');
        try {
            const coverage = await checkDelivery(values.pinCode);
            if (!coverage.available) return setError(coverage.message);
            rememberPin(values.pinCode);
            if (user) await onSaveAddress(values);
            setAddress(values);
            goToStep(2);
        } catch (failure) {
            setError(failure.message);
        } finally {
            setPending(false);
        }
    }

    function proceedToPayment() {
        goToStep(3);
        if (paymentId !== 'cod') online.start(checkout);
    }

    function backToSummary() {
        online.reset();
        setRestored(false);
        goToStep(1);
    }

    async function placeCodOrder() {
        if (submitting.current) return;
        submitting.current = true;
        setPending(true);
        setError('');
        try {
            orderKey.current ??= newOrderKey();
            const result = await apiRequest('/requests/order', { method: 'POST', token, body: JSON.stringify({ ...checkout, orderKey: orderKey.current }) });
            setCodReference(result.reference);
            window.scrollTo({ top: 0, behavior: 'instant' });
        } catch (failure) {
            setError(failure.message);
        } finally {
            submitting.current = false;
            setPending(false);
        }
    }

    if (reference) return <div className="checkout-page">
        <CheckoutHeader step={3} />
        <section className="shell checkout-complete" role="status">
            <span className="checkout-option-icon"><Icon name="check" size={27} /></span>
            <h2>{codReference ? 'Order request received' : 'Order placed'}</h2>
            <p>{codReference ? 'Recyclo will confirm availability, delivery and payment with you.'
                : online.session?.mode === 'test' ? 'Your Razorpay test payment was confirmed. No money was charged.'
                    : 'Your payment was received.'}</p>
            <strong>{reference}</strong>
            <Link className="checkout-primary" to={`/tracking?type=order&code=${encodeURIComponent(reference)}`}>
                Track order <Icon name="arrow" size={16} />
            </Link>
        </section>
    </div>;

    const paying = step === 3;
    return <div className="checkout-page">
        {paying && <div className="checkout-progress-band"><CheckoutProgress step={step} /></div>}
        <CheckoutHeader step={step} />
        <div className="shell checkout-shell">
            {!paying && <CheckoutProgress step={step} />}
            {!paying ? <div className="checkout-layout">
                <div className="checkout-column">
                    <CheckoutAddress address={address} editing={step === 1} pending={pending} error={error}
                        onEdit={() => goToStep(1)} onSave={saveAddress} />
                    <CheckoutShipping selected={shippingId} onChange={setShippingId} />
                    {step === 2 && <CheckoutPaymentOptions selected={paymentId} onChange={setPaymentId} pending={pending} options={paymentOptions} />}
                </div>
                <CheckoutSummary lines={lines} amounts={amounts}>
                    {step === 1 ? <button type="submit" form="checkout-address-form" className="checkout-primary" disabled={pending}>
                        {pending ? 'Saving address…' : 'Save and continue'} <Icon name="arrow" size={17} />
                    </button> : <button type="button" className="checkout-primary" onClick={proceedToPayment}>Continue to payment <Icon name="arrow" size={17} /></button>}
                </CheckoutSummary>
            </div> : <>
                {!online.locked && (entries.length
                    ? <button type="button" className="checkout-change checkout-back" disabled={pending} onClick={backToSummary}>Back to order summary</button>
                    : <Link className="checkout-change checkout-back" to="/shop">Browse products</Link>)}
                <div className={restored ? 'checkout-payment-layout checkout-payment-restored' : 'checkout-payment-layout'}>
                    <CheckoutPaymentDetails method={payment} totalPaise={amounts.totalPaise} pending={pending} online={online}
                        onPlaceOrder={paymentId === 'cod' ? placeCodOrder : () => online.open(restored ? {} : address)}
                        onRetry={() => online.start(checkout)} />
                    {!restored && <CheckoutSummary lines={lines} amounts={amounts} paying />}
                </div>
                {error && <p className="checkout-error" role="alert">{error}</p>}
            </>}
            {!restored && <div className="checkout-service">
                <span><Icon name="leaf" size={21} /> Recycled and refurbished products</span>
                <span><Icon name="shieldCheck" size={21} /> Order confirmation</span>
                <span><Icon name="truck" size={21} /> {shipping.label}</span>
            </div>}
        </div>
    </div>;
}

export default function Checkout({ entries, products, loading, status, user, onSaveAddress }) {
    const { state } = useLocation();
    const buyNow = state?.buyNow;
    const product = buyNow && products.find(item => String(item.id ?? item._id) === String(buyNow.productId));
    const selection = buyNow ? (product && Number.isSafeInteger(buyNow.quantity) && buyNow.quantity > 0 ? [{ item: product, quantity: buyNow.quantity }] : []) : entries;
    const storageKey = 'recyclo:checkout-payment:' + (user?.id ?? 'guest');
    const resume = savedPayment(storageKey);

    if (loading || (!selection.length && !resume)) return <div className="checkout-page">
        <CheckoutHeader step={1} />
        <section className="shell checkout-complete">
            {loading ? <p role="status">Loading your checkout…</p> : <><h2>{status || 'No products to check out'}</h2><Link className="checkout-primary" to="/shop">Browse products</Link></>}
        </section>
    </div>;

    return <CheckoutForm key={storageKey} entries={selection} user={user} onSaveAddress={onSaveAddress} storageKey={storageKey} resume={resume} />;
}
