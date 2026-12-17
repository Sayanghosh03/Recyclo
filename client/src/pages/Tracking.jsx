import { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import Icon from '../components/common/Icon';
import OrderProgress from '../components/common/OrderProgress';
import { formatBulkPrice } from '../features/products/bulkPricing';
import './Tracking.css';

function OrderUpiPayment({ payment }) {
    if (!payment || payment.state === 'closed') return null;
    if (payment.state === 'ready') return <section className="order-upi" aria-labelledby="order-upi-title">
        <img src={payment.qr} alt="Scan to pay with UPI" width={200} height={200} />
        <div>
            <h3 id="order-upi-title">Pay {formatBulkPrice(payment.totalPaise / 100)} by UPI</h3>
            <p>Scan the QR or open a UPI app. Check the amount and recipient before paying.</p>
            <strong>{payment.merchantName} · {payment.merchantId}</strong>
            <a href={payment.url}>Open UPI app <Icon name="arrow" size={15} /></a>
            <p>Already paid? Keep your bank reference. We’ll confirm the credit here after verification. Please don’t pay again.</p>
        </div>
    </section>;
    if (payment.state === 'pending') return <p className="tracking-note">Your UPI QR code will be available after order confirmation.</p>;
    return <p className="tracking-note">UPI payment unavailable. <Link to="/contact">Contact Recyclo</Link> for assistance.</p>;
}

function TrackingResult({ result }) {
    const order = result.type === 'order';
    return <div className="tracking-details">
        {!result.paidAt && <OrderUpiPayment payment={result.upiPayment} />}
        <div className="tracking-info" role="status">
            <div><h2>{order ? 'Order' : 'Request'} #{result.reference}</h2>
                {result.updatedAt && <small>Updated {new Date(result.updatedAt).toLocaleString('en-IN', {
                    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata',
                })}</small>}
            </div>
            {order ? <OrderProgress status={result.status} /> :
                <p>{result.type} · {result.status.replaceAll('_', ' ')}</p>}
            {result.paidAt && <p className="tracking-paid"><Icon name="checkCircle" size={18} />
                {result.paymentMode === 'test' ? 'Razorpay test payment confirmed.' : 'Payment received.'}</p>}
        </div>
    </div>;
}

export default function Tracking() {
    const { user, checking } = useAuth();
    const [params] = useSearchParams();
    const order = params.get('type') === 'order';
    const code = params.get('code')?.trim();
    const [lookup, setLookup] = useState(() => code ? { code } : null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [pending, setPending] = useState(Boolean(lookup));

    useEffect(() => {
        if (!lookup) return;
        const controller = new AbortController();
        const { signal } = controller;
        let timer;
        async function refresh() {
            try {
                const data = await apiRequest('/tracking/' + encodeURIComponent(lookup.code), { signal });
                if (signal.aborted) return;
                setResult(data);
                setError('');
                if (data.type === 'order' && !['completed', 'cancelled'].includes(data.status)) {
                    timer = window.setTimeout(refresh, 30000);
                }
            } catch (failure) {
                if (!signal.aborted) setError(failure.message);
            } finally {
                if (!signal.aborted) setPending(false);
            }
        }
        refresh();
        return () => { controller.abort(); window.clearTimeout(timer); };
    }, [lookup]);

    function track(event) {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get('code').trim();
        if (!value || pending) return;
        setError('');
        if (value !== lookup?.code) setResult(null);
        setPending(true);
        setLookup({ code: value });
    }

    if (order && !code && checking) return <p className="shell page-section" role="status">Loading orders…</p>;
    if (order && !code && user) return <Navigate to="/account?view=orders" replace />;

    return <section className="shell tracking-shell" aria-labelledby="tracking-title">
        <nav aria-label="Breadcrumb">
            <Link to="/">Home</Link><Icon name="chevronRight" size={13} />
            {user && order && <><Link to="/account?view=orders">My Orders</Link><Icon name="chevronRight" size={13} /></>}
            <span aria-current="page">Tracking</span>
        </nav>
        <h1 id="tracking-title">{result?.upiPayment?.state === 'ready' ? 'Complete your payment' : order ? 'Track order' : 'Track a request'}</h1>
        {result && <TrackingResult result={result} />}
        <p>{result ? 'Check the latest status or enter another reference.' : 'Enter the reference number from your confirmation.'}</p>
        <form className="orders-reference-form" onSubmit={track}>
            <label className="sr-only" htmlFor="order-reference">Reference number</label>
            <input id="order-reference" name="code" defaultValue={code} placeholder="Reference number" required maxLength={80} />
            <button type="submit" disabled={pending}>{pending ? 'Checking…' : order ? 'Track order' : 'Track reference'}</button>
        </form>
        {error && <p className="order-tracking-error" role="alert">{error}</p>}
    </section>;
}
