import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import './Tracking.css';
import PageHero from '../components/layout/PageHero';

export default function Tracking() {
    const [params] = useSearchParams();
    const trackingOrder = params.get('type') === 'order';
    const [activeTab, setActiveTab] = useState('orders');
    const showReferenceLookup = Boolean(params.get('code'));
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
                <img className="orders-empty-art" src="/images/orders-empty.svg" alt="" />
                <h2>No recent orders</h2>
                <p>Looks like you haven’t placed any order yet</p>
                <Link className="orders-shop-button" to="/shop">
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 3h3l3 13h11l3-10H6M9 21h.01M19 21h.01" /></svg>
                    Start Shopping
                </Link>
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
