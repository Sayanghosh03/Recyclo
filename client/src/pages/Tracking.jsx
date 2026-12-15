import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import './Tracking.css';
import PageHero from '../components/layout/PageHero';
import Icon from '../components/common/Icon';
import { formatBulkPrice } from '../features/products/bulkPricing';

function OrderUpiPayment({ payment }) {
    if (!payment) return null;
    if (payment.state === 'ready') return <section className="order-upi" aria-labelledby="order-upi-title">
        <h3 id="order-upi-title">Pay with UPI</h3>
        <p>Scan with any compatible UPI app. Check the amount and recipient before paying.</p>
        <img src={payment.qr} alt="Scan this UPI QR code to pay for your order" width={216} height={216} />
        <strong>{formatBulkPrice(payment.totalPaise / 100)}</strong>
        <p>Pay to {payment.merchantName}</p>
        <a href={payment.url}>Open UPI app <Icon name="arrow" size={15} /></a>
        <small>If you’ve already paid, wait for payment confirmation before trying again.</small>
    </section>;
    if (payment.state === 'paid') return <p className="order-upi-status">UPI payment received.</p>;
    if (payment.state === 'pending') return <p className="order-upi-status">Your UPI QR code will be available after Recyclo confirms your order.</p>;
    if (payment.state === 'unavailable') return <p className="order-upi-status">
        Online UPI payment is currently unavailable. <Link to="/contact">Contact Recyclo</Link> for payment instructions.
    </p>;
    return null;
}

export default function Tracking() {
    const { user, checking } = useAuth();
    const [params] = useSearchParams();
    const trackingOrder = params.get('type') === 'order';
    const [activeTab, setActiveTab] = useState('orders');
    const showReferenceLookup = Boolean(params.get('code'));
    const [lookup, setLookup] = useState(() => trackingOrder && showReferenceLookup ? { code: params.get('code') } : null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [pending, setPending] = useState(Boolean(lookup));

    useEffect(() => {
        if (!lookup) return;
        const controller = new AbortController();
        apiRequest('/tracking/' + encodeURIComponent(lookup.code), { signal: controller.signal })
            .then(setResult)
            .catch(err => { if (!controller.signal.aborted) setError(err.message); })
            .finally(() => { if (!controller.signal.aborted) setPending(false); });
        return () => controller.abort();
    }, [lookup]);

    function track(event) {
        event.preventDefault();
        const code = new FormData(event.currentTarget).get('code').trim();
        if (!code || pending) return;
        setError('');
        setResult(null);
        setPending(true);
        setLookup({ code });
    }

    if (!trackingOrder) {
        return <>
            <PageHero eyebrow="Tracking" title="Track a request.">
                <p>Enter the reference Recyclo supplied after submission.</p>
            </PageHero>
            <section className="shell page-section">
                <form className="site-form" onSubmit={track}>
                    <label>Reference number<input name="code" defaultValue={params.get('code') || ''} required /></label>
                    <button className="lime" type="submit" disabled={pending}>{pending ? 'Looking up…' : 'Track reference'}</button>
                    {error && <p className="demo-note" role="alert">{error}</p>}
                </form>
                {result && <div className="tracking-result" role="status">
                    <span>{result.status.replaceAll('_', ' ')}</span>
                    <h2>{result.reference}</h2>
                    <p>Request type: {result.type}</p>
                </div>}
            </section>
        </>;
    }

    if (!showReferenceLookup && checking) return <p className="shell page-section" role="status">Loading orders…</p>;
    if (!showReferenceLookup && user) return <Navigate to="/account?view=orders" replace />;

    return <div className="orders-page">
        <div className="shell orders-shell">
            <nav className="orders-breadcrumb" aria-label="Breadcrumb">
                <Link to="/account">Your Account</Link>
                <span aria-hidden="true">›</span>
                <span aria-current="page">Your Orders</span>
            </nav>

            <h1 className="orders-title">Your Orders</h1>

            {!showReferenceLookup && <div className="orders-toolbar">
                <div className="orders-tabs" role="tablist" aria-label="Order views">
                    {[
                        ['orders', 'Orders'],
                        ['buy-again', 'Buy Again'],
                        ['not-shipped', 'Not Yet Shipped'],
                    ].map(([tab, label]) => <button
                        key={tab}
                        type="button"
                        role="tab"
                        id={`orders-tab-${tab}`}
                        aria-selected={activeTab === tab}
                        aria-controls="orders-panel"
                        onClick={() => setActiveTab(tab)}
                    >{label}</button>)}
                </div>
                <label className="orders-search">
                    <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></svg>
                    <span className="sr-only">Search all orders</span>
                    <input type="search" placeholder="Search all orders" />
                </label>
            </div>}

            {!showReferenceLookup && <section className="orders-empty" id="orders-panel" role="tabpanel"
                aria-labelledby={`orders-tab-${activeTab}`}>
                <img className="orders-empty-art" src="/images/orders-box.png" alt="" />
                <h2>No recent orders</h2>
                <p>You haven’t placed an order yet.</p>
                <Link className="orders-shop-button" to="/shop">
                    <Icon name="cart" size={25} />
                    Start Shopping
                </Link>
            </section>}

            {showReferenceLookup && <section className="orders-reference" id="orders-reference-lookup"
                aria-labelledby="orders-reference-title">
                <div>
                    <h2 id="orders-reference-title">Track an order</h2>
                    <p>Check your order status and payment options using your reference.</p>
                </div>
                <form className="orders-reference-form" onSubmit={track}>
                    <label className="sr-only" htmlFor="order-reference">Order tracking reference</label>
                    <input id="order-reference" name="code" defaultValue={params.get('code') || ''}
                        placeholder="e.g. RCY-2026-00125" required />
                    <button type="submit" disabled={pending}>{pending ? 'Looking up…' : 'Track order'}</button>
                </form>
                {error && <p className="order-tracking-error" role="alert">{error}</p>}
                {result && <>
                    <div className="order-tracking-result" role="status">
                        <span>{result.status.replaceAll('_', ' ')}</span>
                        <h3>{result.reference}</h3>
                    </div>
                    {result.paidAt
                        ? <p className="order-upi-status">{result.paymentMode === 'test' ? 'Razorpay test payment confirmed.' : 'Payment received.'}</p>
                        : <OrderUpiPayment payment={result.upiPayment} />}
                </>}
            </section>}
        </div>
    </div>;
}
