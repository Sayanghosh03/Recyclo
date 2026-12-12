import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../../services/api';
import Icon from '../common/Icon';
import StarRating from '../common/StarRating';
import './home-feedback.css';

const minLength = 10;
const maxLength = 600;

export default function HomeFeedback() {
    const dialogRef = useRef(null);
    const resultRef = useRef(null);
    const [rating, setRating] = useState(0);
    const [sending, setSending] = useState(false);
    const [reference, setReference] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (reference) resultRef.current?.focus();
    }, [reference]);

    async function submitFeedback(event) {
        event.preventDefault();
        if (sending) return;

        const form = event.currentTarget;
        const fields = new FormData(form);
        const message = fields.get('message').trim();
        setError('');

        if (message.length < minLength) {
            setError('Please enter at least 10 characters about your experience.');
            form.elements.message.focus();
            return;
        }

        setSending(true);
        try {
            const result = await apiRequest('/requests/feedback', {
                method: 'POST',
                body: JSON.stringify({ rating, reviewerRole: fields.get('reviewerRole'), message }),
            });
            if (!result.reference) throw new Error('Missing feedback reference');
            setRating(0);
            setReference(result.reference);
        } catch {
            setError('We couldn’t send your feedback. Your draft is still here. Please try again.');
        } finally {
            setSending(false);
        }
    }

    function openFeedback() {
        setReference('');
        setError('');
        dialogRef.current.showModal();
    }

    return <section className="home-feedback-card" aria-labelledby="home-feedback-title">
        <div className="home-feedback-copy">
            <p className="home-reference-kicker">We value your feedback</p>
            <h2 id="home-feedback-title">Share Your Experience</h2>
            <p>Tell us how we can make Recyclo better for you and the planet.</p>
            <button type="button" className="home-action" aria-haspopup="dialog" onClick={openFeedback}>
                Share Feedback <Icon name="arrow" size={18} />
            </button>
        </div>
        <dialog ref={dialogRef} className="home-feedback-dialog" aria-labelledby="home-feedback-dialog-title"
            onCancel={event => { if (sending) event.preventDefault(); }}
            onClick={event => {
                if (event.target === event.currentTarget && !sending) event.currentTarget.close();
            }}>
            <div className="home-feedback-panel">
                <header className="home-feedback-header">
                    <span className="home-feedback-emblem"><Icon name="leaf" size={22} /></span>
                    <div>
                        <h2 id="home-feedback-dialog-title">Share Your Experience</h2>
                        <p>Tell us what worked well or what we could improve.</p>
                    </div>
                    <button className="home-feedback-close" type="button" aria-label="Close feedback" disabled={sending}
                        onClick={() => dialogRef.current.close()}><Icon name="close" size={20} /></button>
                </header>
                {reference ? <div className="home-feedback-result">
                    <Icon name="checkCircle" size={28} />
                    <div><h3 ref={resultRef} tabIndex={-1}>Thanks for your feedback</h3>
                        <p>Your reference is <strong>{reference}</strong>.</p></div>
                    <button className="home-feedback-submit" type="button" onClick={() => dialogRef.current.close()}>Done</button>
                </div> : <form className="home-feedback-form" onSubmit={submitFeedback} aria-busy={sending}>
                    <StarRating name="rating" label="Your rating (required)" value={rating} onChange={setRating} disabled={sending} />
                    <label className="home-feedback-field">
                        I am a
                        <select name="reviewerRole" defaultValue="buyer" disabled={sending}>
                            <option value="buyer">Buyer</option>
                            <option value="seller">Seller</option>
                        </select>
                    </label>
                    <label className="home-feedback-field">
                        Your feedback
                        <textarea name="message" rows={3} minLength={minLength} maxLength={maxLength} required disabled={sending}
                            placeholder="What would you like us to know?" aria-describedby="home-feedback-limit" />
                        <small id="home-feedback-limit">{minLength}–{maxLength} characters</small>
                    </label>
                    {error && <p className="home-feedback-error" role="alert">{error}</p>}
                    <button className="home-feedback-submit" type="submit" disabled={sending}>
                        {sending ? 'Sending feedback…' : 'Submit feedback'}{!sending && <Icon name="arrow" size={17} />}
                    </button>
                </form>}
            </div>
        </dialog>
    </section>;
}
