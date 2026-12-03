import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api';
import PageHero from './PageHero';

const materials = ['Copper', 'Plastic', 'Aluminium', 'Electronic waste', 'Other metals'];

function MaterialSelect() {
    return <label>Material<select name="material" defaultValue="" required>
        <option value="" disabled>Select a material</option>
        {materials.map(material => <option key={material}>{material}</option>)}
    </select></label>;
}

function RequestPage({ eyebrow, title, description, endpoint, children }) {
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
                    <button className="lime" type="submit" disabled={pending}>{pending ? 'Sending…' : 'Submit request'}</button>
                </form>
            )}
        </section>
    </>;
}

export function SellWaste() {
    return <RequestPage eyebrow="Sell waste" title="Turn unwanted materials into value." description="Share what you have and request a valuation." endpoint="valuation">
        <MaterialSelect />
        <label>Estimated quantity<input name="quantity" required placeholder="Example: 250 kg" /></label>
        <label>Collection PIN code<input name="pinCode" required inputMode="numeric" pattern="[0-9]{6}" placeholder="6-digit PIN code" /></label>
        <label>Phone number<input name="phone" type="tel" required /></label>
    </RequestPage>;
}

export function Pickup() {
    return <RequestPage eyebrow="Book pickup" title="Request a collection." description="Tell us what you need collected and when. The team can confirm availability for your site." endpoint="pickup">
        <label>Name<input name="name" autoComplete="name" required /></label>
        <MaterialSelect />
        <label>Estimated quantity<input name="quantity" required /></label>
        <label>Pickup address<textarea name="address" autoComplete="street-address" required rows={3} /></label>
        <label>Preferred date<input name="preferredDate" type="date" required /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" /></label>
    </RequestPage>;
}

export function Contact() {
    const [params] = useSearchParams();
    const topics = ['General support', 'Material supply', 'Waste collection', 'Partnership'];
    const topic = params.get('topic');

    return <RequestPage eyebrow="Contact us" title="Get in touch with Recyclo." description="Ask about material supply, business collections or marketplace support." endpoint="contact">
        <label>Name<input name="name" autoComplete="name" required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Topic<select key={topic} name="topic" defaultValue={topics.includes(topic) ? topic : topics[0]}>
            {topics.map(option => <option key={option}>{option}</option>)}
        </select></label>
        <label>Message<textarea name="message" rows={5} required /></label>
    </RequestPage>;
}

export function Tracking() {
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
