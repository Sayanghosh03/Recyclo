import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import './Tracking.css';
import PageHero from '../components/layout/PageHero';

export default function Tracking() {
    const [params] = useSearchParams();
    const trackingOrder = params.get('type') === 'order';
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

    return (
        <div className="order-tracking-page">
            <section className="shell order-tracking-hero">
                <img src="/images/business/collection-loading.webp" alt="" fetchPriority="high" />
                <div className="order-tracking-hero-copy">
                    <span className="order-tracking-eyebrow">Order tracking</span>
                    <h1>Your order, every<br /><em>step of the way.</em></h1>
                    <p>Stay updated on collection, dispatch and delivery of your recovered materials.</p>
                </div>
            </section>

            <section className="shell order-lookup" aria-labelledby="order-lookup-title">
                <div className="order-lookup-icon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m12 20 20-10 20 10v24L32 55 12 44V20Z" />
                        <path d="m12 20 20 11 20-11M32 31v24M22 15l20 11" />
                        <path d="M44 41c0-5 3.2-8 7-8s7 3 7 8c0 5-7 12-7 12s-7-7-7-12Z" />
                        <circle cx="51" cy="41" r="2" />
                    </svg>
                </div>
                <div className="order-lookup-content">
                    <h2 id="order-lookup-title">Track your order</h2>
                    <p>Enter the tracking reference shared after your order is confirmed.</p>
                    <form className="order-lookup-form" onSubmit={track}>
                        <label className="sr-only" htmlFor="order-reference">Order tracking reference</label>
                        <input
                            id="order-reference"
                            name="code"
                            defaultValue={params.get('code') || ''}
                            placeholder="e.g. RCY-2026-00125"
                            required
                        />
                        <button type="submit" disabled={pending}>
                            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></svg>
                            {pending ? 'Looking up…' : 'Track Order'}
                            <span aria-hidden="true">→</span>
                        </button>
                    </form>
                    <p className="order-reference-note">
                        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
                        Your reference number is available in your order confirmation.
                    </p>
                    {error && <p className="order-tracking-error" role="alert">{error}</p>}
                </div>
            </section>

            {result && (
                <section className="shell order-tracking-result" role="status">
                    <span>{result.status.replaceAll('_', ' ')}</span>
                    <h2>{result.reference}</h2>
                    <p>Request type: {result.type}</p>
                </section>
            )}

            <section className="shell order-tracking-steps" aria-labelledby="tracking-steps-title">
                <div className="order-steps-heading"><span /><h2 id="tracking-steps-title">How tracking works</h2><span /></div>
                <ol>
                    <li>
                        <span className="order-step-icon">
                            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 12 3 3 7-7" /><circle cx="12" cy="12" r="9" /></svg>
                        </span>
                        <strong>Order confirmed</strong>
                    </li>
                    <li>
                        <span className="order-step-icon">
                            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h12v11H3zM15 10h4l3 3v4h-7" /><circle cx="7" cy="18" r="1.5" /><circle cx="18" cy="18" r="1.5" /></svg>
                        </span>
                        <strong>Pickup &amp; processing</strong>
                    </li>
                    <li>
                        <span className="order-step-icon">
                            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 8 4v10l-8 4-8-4V7l8-4Z" /><path d="m4 7 8 4 8-4M12 11v10" /></svg>
                        </span>
                        <strong>On the way</strong>
                    </li>
                </ol>
            </section>

            <aside className="shell order-tracking-help">
                <div className="order-help-icon" aria-hidden="true">
                    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 17v-2a10 10 0 0 1 20 0v2" />
                        <rect x="4" y="16" width="5" height="9" rx="2" />
                        <rect x="23" y="16" width="5" height="9" rx="2" />
                        <path d="M23 25c-1 3-4 4-8 4" />
                        <rect x="12" y="27" width="5" height="3" rx="1" />
                    </svg>
                </div>
                <div>
                    <h2>Need help with your delivery?</h2>
                    <p>Our support team is here to assist you.</p>
                </div>
                <Link to="/contact">Contact Recyclo Support <span aria-hidden="true">→</span></Link>
            </aside>
        </div>
    );
}
