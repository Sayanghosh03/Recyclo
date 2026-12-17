import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import PageHero from '../../components/layout/PageHero';

export default function RequestPage({
    eyebrow,
    title,
    description,
    endpoint,
    children,
    intro,
    hero,
    aside,
    sectionClassName,
    layoutClassName,
    formClassName,
    submitLabel = 'Submit request',
    submitAccessory,
    submitIcon,
    submitDisabled = false,
    serializeValues = values => values,
    onSubmitted,
}) {
    const { token, user } = useAuth();
    const [pending, setPending] = useState(false);
    const [reference, setReference] = useState('');
    const [error, setError] = useState('');

    async function submit(event) {
        event.preventDefault();
        if (pending || submitDisabled) return;
        setPending(true);
        setError('');
        const values = Object.fromEntries(new FormData(event.currentTarget));
        try {
            const result = await apiRequest('/requests/' + endpoint, {
                method: 'POST', token, body: JSON.stringify(serializeValues(values)),
            });
            if (!result.reference) throw new Error('A reference could not be generated. Please try again.');
            setReference(result.reference);
            onSubmitted?.();
        } catch (err) {
            setError(err.message);
        } finally {
            setPending(false);
        }
    }

    const sectionClasses = ['shell', 'page-section', sectionClassName].filter(Boolean).join(' ');
    const formClasses = ['site-form', formClassName].filter(Boolean).join(' ');
    const submitButton = <button className="lime" type="submit" disabled={pending || submitDisabled}>
        {pending ? 'Sending…' : submitLabel}
        {!pending && submitIcon}
    </button>;
    const requestContent = reference ? (
        <div className="success-card" role="status">
            <h2>Request received</h2>
            <p>Your reference is <strong>{reference}</strong>.</p>
            {endpoint === 'bulk-quote' && user?.role === 'user'
                ? <Link className="outline-green" to="/account?view=quotes">View my enquiries</Link>
                : <Link className="outline-green" to={'/tracking?code=' + encodeURIComponent(reference)}>Track this request</Link>}
            <button type="button" className="text-button" onClick={() => setReference('')}>Submit another request</button>
        </div>
    ) : (
        <form className={formClasses} onSubmit={submit} aria-busy={pending || submitDisabled}>
            {children}
            {error && <p className="request-error" role="alert">{error}</p>}
            {submitAccessory ? <div className="request-submit-actions">{submitButton}{submitAccessory}</div> : submitButton}
        </form>
    );

    return <>
        {hero || <PageHero eyebrow={eyebrow} title={title}><p>{description}</p></PageHero>}
        {intro}
        <section className={sectionClasses}>
            {aside ? (
                <div className={['request-page-layout', layoutClassName].filter(Boolean).join(' ')}>
                    {requestContent}
                    {aside}
                </div>
            ) : requestContent}
        </section>
    </>;
}
