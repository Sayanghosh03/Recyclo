import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import './Tracking.css';
import PageHero from '../components/layout/PageHero';

export default function Tracking() {
    const [params] = useSearchParams();
    const trackingOrder = params.get('type') === 'order';
    const [activeTab, setActiveTab] = useState('orders');
    const [showReferenceLookup, setShowReferenceLookup] = useState(Boolean(params.get('code')));
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [pending, setPending] = useState(false);

    async function track(event) {
        event.preventDefault();
        const code = new FormData(event.currentTarget).get('code').trim();
        if (!code || pending) return;
        setError('');
        setResult(null);
        setPending(true);
        try {
            const response = await apiRequest('/tracking/' + encodeURIComponent(code));
            setResult(response);
        } catch (err) {
            setError(err.message);
        } finally {
            setPending(false);
        }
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

    return <div className="orders-page">
        <div className="shell orders-shell">
            <nav className="orders-breadcrumb" aria-label="Breadcrumb">
                <Link to="/account">Your Account</Link>
                <span aria-hidden="true">›</span>
                <span aria-current="page">Your Orders</span>
            </nav>

            <h1 className="orders-title">Your Orders</h1>

            <div className="orders-toolbar">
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
            </div>

            <section className="orders-empty" id="orders-panel" role="tabpanel"
                aria-labelledby={`orders-tab-${activeTab}`}>
                <div className="orders-empty-art" aria-hidden="true">
                    <svg viewBox="0 0 360 280" fill="none">
                        <path className="orders-art-glow" d="M180 12 335 140 180 268 25 140 180 12Z" />
                        <path className="orders-art-rays" d="M180 38V54M151 49l8 11M209 49l-8 11" />
                        <path className="orders-art-shadow" d="M82 220c0-10 44-19 98-19s98 9 98 19-44 19-98 19-98-9-98-19Z" />
                        <path className="orders-art-front" d="m91 126 89-48 89 48v79l-89 46-89-46v-79Z" />
                        <path className="orders-art-left" d="m91 126 89 49v76l-89-46v-79Z" />
                        <path className="orders-art-right" d="m269 126-89 49v76l89-46v-79Z" />
                        <path className="orders-art-top-left" d="m91 126 78-49 11 98-89-49Z" />
                        <path className="orders-art-top-right" d="m269 126-78-49-11 98 89-49Z" />
                        <path className="orders-art-flap-left" d="m91 126-34 40 77 39 46-30-89-49Z" />
                        <path className="orders-art-flap-right" d="m269 126 34 40-77 39-46-30 89-49Z" />
                        <path className="orders-art-mark" d="m192 188 8-4-3-6 10 2 3 10-5-3-8 5m-11 0-5 3 3 5-10-2-2-10 4 4 8-5m13 8 1 6 6-1-6 9-10-1 5-3-1-9" />
                    </svg>
                </div>
                <h2>No recent orders</h2>
                <p>Looks like you haven’t placed any order yet</p>
                <Link className="orders-shop-button" to="/shop">
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 3h3l3 13h11l3-10H6M9 21h.01M19 21h.01" /></svg>
                    Start Shopping
                </Link>
                <button className="orders-track-toggle" type="button"
                    aria-expanded={showReferenceLookup} aria-controls="orders-reference-lookup"
                    onClick={() => setShowReferenceLookup(open => !open)}>
                    {showReferenceLookup ? 'Hide reference tracking' : 'Track an order by reference'}
                </button>
            </section>

            {showReferenceLookup && <section className="orders-reference" id="orders-reference-lookup"
                aria-labelledby="orders-reference-title">
                <div>
                    <h2 id="orders-reference-title">Track an order</h2>
                    <p>Enter the tracking reference shared after your order is confirmed.</p>
                </div>
                <form className="orders-reference-form" onSubmit={track}>
                    <label className="sr-only" htmlFor="order-reference">Order tracking reference</label>
                    <input id="order-reference" name="code" defaultValue={params.get('code') || ''}
                        placeholder="e.g. RCY-2026-00125" required />
                    <button type="submit" disabled={pending}>{pending ? 'Looking up…' : 'Track order'}</button>
                </form>
                {error && <p className="order-tracking-error" role="alert">{error}</p>}
                {result && <div className="order-tracking-result" role="status">
                    <span>{result.status.replaceAll('_', ' ')}</span>
                    <h3>{result.reference}</h3>
                    <p>Request type: {result.type}</p>
                </div>}
            </section>}
        </div>
    </div>;
}
