import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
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

    return <>
        <PageHero eyebrow="Tracking" title={trackingOrder ? 'Track an order.' : 'Track a request.'}>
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
