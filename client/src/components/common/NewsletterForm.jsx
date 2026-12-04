import { useState } from 'react';
import { apiRequest } from '../../services/api';
import Icon from './Icon';

export default function NewsletterForm({ compact = false }) {
    const [pending, setPending] = useState(false);
    const [feedback, setFeedback] = useState(null);

    async function subscribe(event) {
        event.preventDefault();
        if (pending) return;
        const form = event.currentTarget;
        const email = new FormData(form).get('email').trim();
        setPending(true);
        setFeedback(null);
        try {
            const result = await apiRequest('/newsletter', { method: 'POST', body: JSON.stringify({ email }) });
            form.reset();
            setFeedback({ message: result.message });
        } catch (error) {
            setFeedback({ error: true, message: error.message });
        } finally {
            setPending(false);
        }
    }

    return <form className="newsletter-form" data-compact={compact} onSubmit={subscribe} aria-busy={pending}>
        <div className="newsletter-controls">
            <label>
                <span className="sr-only">Email address</span>
                {!compact && <Icon name="mail" size={18} />}
                <input name="email" type="email" autoComplete="email" placeholder="Enter your email address" maxLength={254} required />
            </label>
            <button type="submit" disabled={pending} aria-label={compact ? 'Subscribe to Recyclo updates' : undefined}>
                {!compact && (pending ? 'Subscribing…' : 'Subscribe')}
                <Icon name="arrow" size={18} />
            </button>
        </div>
        {feedback && <p className="newsletter-feedback" role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
    </form>;
}
