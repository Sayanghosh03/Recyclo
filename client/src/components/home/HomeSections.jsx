import { useState } from 'react';
import { apiRequest } from '../../services/api';
import Icon from '../common/Icon';

const customerReviews = [
    {
        name: 'Rohan D.',
        photo: 'portrait-seller',
        quote: 'I could list the old devices and cables together and suggest a day when someone would be home for collection.',
        role: 'Household Seller',
        rating: 5,
    },
    {
        name: 'Priya S.',
        photo: 'portrait-business',
        quote: 'The bulk enquiry let me share what we needed collected from our office and ask about regular pickups.',
        role: 'Small Business',
        rating: 5,
    },
    {
        name: 'Amit R.',
        photo: 'portrait-buyer',
        quote: 'The descriptions helped me compare refurbished devices before choosing one for our spare workstation.',
        role: 'Marketplace Buyer',
        rating: 4,
    },
];

const brandQuotes = [
    {
        role: 'Procurement teams',
        quote: 'When we source recovered materials, we want clear specifications and a straightforward way to discuss volume and supply.',
    },
    {
        role: 'IT operations teams',
        quote: 'When equipment is ready to be retired, we need to share an inventory, discuss device handling and agree on a collection window.',
    },
    {
        role: 'Apple Trade In',
        quote: 'When we receive your device, it will be thoroughly inspected and assessed for reuse or recycling.',
        source: 'https://www.apple.com/shop/trade-in',
    },
    {
        role: 'Dell Technologies',
        quote: 'We are making our products easier to repair and upgrade to extend product life.',
        source: 'https://www.dell.com/en-us/learn/corporate-impact/lp/circular-economy',
    },
];

const disposalComparison = [
    { feature: 'Equipment details', recyclo: 'Material and quantity fields', others: 'Intake process varies' },
    { feature: 'Asset valuation', recyclo: 'Online valuation form', others: 'Quote process varies' },
    { feature: 'Bulk pickup planning', recyclo: 'Address and preferred date fields', others: 'Scheduling options vary' },
    { feature: 'Request confirmation', recyclo: 'Reference on submission', others: 'Confirmation method varies' },
    { feature: 'Request tracking', recyclo: 'Status lookup by reference', others: 'Tracking options vary' },
    { feature: 'Recovered materials', recyclo: 'Catalogue with listed prices', others: 'Catalogue and pricing vary' },
];

const disposalPhotos = [
    ['equipment-intake', 'A recycling worker placing a used desktop computer in a collection tote'],
    ['equipment-valuation', 'An assessor photographing a used laptop'],
    ['recovered-metals', 'Recovered copper, steel, and aluminium sorted into trays'],
    ['ready-for-reuse', 'Refurbished monitors and a desktop computer on a test bench'],
];

const ratings = [1, 2, 3, 4, 5];

function FeedbackForm() {
    const [rating, setRating] = useState(0);
    const [sending, setSending] = useState(false);
    const [reference, setReference] = useState('');
    const [error, setError] = useState('');

    async function submitFeedback(event) {
        event.preventDefault();
        if (sending) return;

        const fields = new FormData(event.currentTarget);
        const message = fields.get('message').trim();
        setError('');

        if (message.length < 10) {
            setError('Please write at least 10 characters about your experience.');
            return;
        }

        setSending(true);
        try {
            const result = await apiRequest('/requests/feedback', {
                method: 'POST',
                body: JSON.stringify({ rating: Number(fields.get('rating')), reviewerRole: fields.get('reviewerRole'), message }),
            });
            if (!result.reference) throw new Error('Missing feedback reference');
            setReference(result.reference);
        } catch {
            setError('Your feedback could not be sent. Please try again.');
        } finally {
            setSending(false);
        }
    }

    return (
        <section className="home-feedback" aria-labelledby="home-feedback-title" data-home-reveal>
            <h2 id="home-feedback-title">Share your experience</h2>
            {reference ? (
                <div className="home-feedback-result" role="status">
                    <strong>Thank you for your feedback.</strong>
                    <p>Your reference is <b>{reference}</b>.</p>
                    <button className="text-button" type="button" onClick={() => {
                        setReference('');
                        setRating(0);
                    }}>Share more feedback</button>
                </div>
            ) : (
                <form className="home-feedback-form" onSubmit={submitFeedback} aria-busy={sending}>
                    <fieldset>
                        <legend>Your rating</legend>
                        <div className="home-rating">
                            {ratings.map(value => (
                                <label key={value} data-filled={value <= rating}>
                                    <input className="sr-only" type="radio" name="rating" value={value} required
                                        checked={rating === value} onChange={() => setRating(value)}
                                        aria-label={value + (value === 1 ? ' star' : ' stars')} />
                                    <span aria-hidden="true">{value <= rating ? '★' : '☆'}</span>
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <label className="home-feedback-role">
                        I am a
                        <select name="reviewerRole" defaultValue="buyer">
                            <option value="buyer">Buyer</option>
                            <option value="seller">Seller</option>
                        </select>
                    </label>
                    <label className="home-feedback-message">
                        Your feedback
                        <textarea name="message" rows={1} minLength={10} maxLength={600} required placeholder="Write a short review" />
                    </label>
                    <button className="home-feedback-submit" type="submit" disabled={sending}>{sending ? 'Sending feedback…' : 'Submit feedback'}</button>
                    {error && <p className="home-feedback-error" role="alert">{error}</p>}
                </form>
            )}
        </section>
    );
}

function CustomerReviews() {
    const [first, setFirst] = useState(0);
    const count = customerReviews.length;
    const reviews = [...customerReviews.slice(first), ...customerReviews.slice(0, first)];

    return <section className="home-customer-reviews" aria-labelledby="home-reviews-title" data-home-reveal>
        <div className="home-review-top">
            <div>
                <h2 id="home-reviews-title" className="home-section-title">What our customers say</h2>
                <p className="home-section-intro">Illustrative reviews and portraits</p>
            </div>
            <div className="home-review-controls">
                <button type="button" aria-label="Previous review" aria-controls="home-review-cards"
                    onClick={() => setFirst(index => (index + count - 1) % count)}><Icon name="arrow" size={18} /></button>
                <button type="button" aria-label="Next review" aria-controls="home-review-cards"
                    onClick={() => setFirst(index => (index + 1) % count)}><Icon name="arrow" size={18} /></button>
            </div>
        </div>
        <div className="home-review-list" id="home-review-cards" aria-live="polite">
            {reviews.map(({ name, photo, quote, rating, role }) => (
                <figure className="home-review home-customer-card" key={photo}>
                    <figcaption>
                        <img src={`/images/home/reviews/${photo}.webp`} width="54" height="54" loading="lazy" alt="" />
                        <span><strong>{name}</strong><small>{role}</small></span>
                    </figcaption>
                    <span className="home-review-stars" aria-label={rating + ' out of 5 stars'} role="img">
                        {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
                    </span>
                    <blockquote><p>“{quote}”</p></blockquote>
                </figure>
            ))}
        </div>
    </section>;
}

export default function HomeSections() {
    return (
        <div className="home-sections">
            <div className="home-review-layout">
                <CustomerReviews />
                <FeedbackForm />
            </div>

            <section className="home-brands" aria-labelledby="home-brands-title" data-home-reveal>
                <h2 id="home-brands-title" className="home-section-title">What brands say</h2>
                <p className="home-section-intro">Sample business perspectives and public statements on electronics reuse.</p>
                <div className="home-brand-list">
                    {brandQuotes.map(({ role, quote, source }) => (
                        <figure className="home-review home-brand-quote" key={role}>
                            <blockquote cite={source}><p>{quote}</p></blockquote>
                            <figcaption>{source ? <a href={source}>{role}</a> : role}</figcaption>
                        </figure>
                    ))}
                </div>
            </section>

            <section className="home-disposal" aria-labelledby="home-disposal-title" data-home-reveal>
                <div className="home-disposal-heading">
                    <h2 id="home-disposal-title" className="home-section-title">Why choose Recyclo for e-waste disposal?</h2>
                    <p className="home-section-intro">Plan collection, explore recovery value and track your request in one place.</p>
                </div>
                <div className="home-disposal-gallery">
                    {disposalPhotos.map(([name, alt], index) => (
                        <div className="depth-media" key={name} data-parallax={index % 2 ? '14' : '22'}>
                            <img src={`/images/home/disposal/${name}.webp`} alt={alt}
                                width="640" height="640" loading="lazy" />
                        </div>
                    ))}
                </div>
                <table className="home-disposal-comparison">
                    <caption className="sr-only">E-waste disposal services from Recyclo and other providers</caption>
                    <thead>
                        <tr>
                            <th scope="col">Feature</th>
                            <th scope="col">Recyclo</th>
                            <th scope="col">Others</th>
                        </tr>
                    </thead>
                    <tbody>
                        {disposalComparison.map(({ feature, recyclo, others }) => (
                            <tr key={feature}>
                                <th scope="row">{feature}</th>
                                <td><span className="home-disposal-comparison-value">
                                    <span className="home-disposal-check" aria-hidden="true">✓</span>
                                    <span>{recyclo}</span>
                                </span></td>
                                <td>{others}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
}
