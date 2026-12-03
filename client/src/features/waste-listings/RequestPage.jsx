import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';
import PageHero from '../../components/layout/PageHero';

export default function RequestPage({ eyebrow, title, description, endpoint, children, intro, submitLabel = 'Submit request' }) {
    const [pending, setPending] = useState(false);
    const [reference, setReference] = useState('');
    const [error, setError] = useState('');

    async function submit(event) {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError('');
        const values = Object.fromEntries(new FormData(event.currentTarget));
        try {
            const result = await apiRequest('/requests/' + endpoint, { method: 'POST', body: JSON.stringify(values) });
            if (!result.reference) throw new Error('A reference could not be generated. Please try again.');
            setReference(result.reference);
        } catch (err) {
            setError(err.message);
        } finally {
            setPending(false);
        }
    }

    return <>
        <PageHero eyebrow={eyebrow} title={title}><p>{description}</p></PageHero>
        {intro}
        <section className="shell page-section">
            {reference ? (
                <div className="success-card" role="status">
                    <h2>Request received</h2>
                    <p>Your reference is <strong>{reference}</strong>.</p>
                    <Link className="outline-green" to={'/tracking?code=' + encodeURIComponent(reference)}>Track this request</Link>
                    <button type="button" className="text-button" onClick={() => setReference('')}>Submit another request</button>
                </div>
            ) : (
                <form className="site-form" onSubmit={submit} aria-busy={pending}>
                    {children}
                    {error && <p className="demo-note" role="alert">{error}</p>}
                    <button className="lime" type="submit" disabled={pending}>{pending ? 'Sending…' : submitLabel}</button>
                </form>
            )}
        </section>
    </>;
}
