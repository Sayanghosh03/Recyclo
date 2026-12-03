import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import Icon from './Icon';

const customerReviews = [
    {
        title: 'Easy to find materials',
        quote: 'I can browse the catalogue by material and see which grades and descriptions are relevant to my order.',
        role: 'Buyer',
        rating: 5,
    },
    {
        title: 'Clear pickup requests',
        quote: 'Sharing the material, quantity and location in one request makes it easier to explain what needs collecting.',
        role: 'Seller',
        rating: 5,
    },
    {
        title: 'Useful pricing information',
        quote: 'Seeing indicative prices per kilogram gives me a starting point when I compare recovered materials.',
        role: 'Buyer',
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

const questions = [
    {
        question: 'What types of electronics can I enquire about?',
        answer: <>You can describe unwanted computers, circuit boards, cables and other electronic equipment in the <Link to="/pickup">pickup form</Link>. The team can confirm which items and quantities can be collected.</>,
    },
    {
        question: 'Can I get value back from old electronics?',
        answer: <>Use <Link to="/sell-waste">Sell Waste</Link> to request a valuation. The potential value depends on the quantity, condition and recoverable materials.</>,
    },
    {
        question: 'What if my devices contain sensitive data?',
        answer: <>Tell the team about any data-handling or documentation requirements before arranging collection. Ask for confirmation of the available process before handing over the devices.</>,
    },
    {
        question: 'Can my business arrange a bulk or recurring collection?',
        answer: <>Yes. <Link to="/contact">Contact the team</Link> with your locations, estimated volume and collection frequency so they can discuss suitable arrangements.</>,
    },
    {
        question: 'Is pickup available in my area?',
        answer: <>Include your collection address and preferred date when you <Link to="/pickup">request a pickup</Link>. The team can confirm availability and timing for your site.</>,
    },
    {
        question: 'How do I track a pickup or valuation request?',
        answer: <>Enter the reference provided after submission on the <Link to="/tracking">Tracking</Link> page to see the latest request status.</>,
    },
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

export default function HomeSections() {
    return (
        <div className="home-sections">
            <div className="home-review-layout">
                <section aria-labelledby="home-reviews-title" data-home-reveal>
                    <h2 id="home-reviews-title" className="home-section-title">What our customers say</h2>
                    <p className="home-section-intro">Sample reviews from buyers and sellers.</p>
                    <div className="home-review-list">
                        {customerReviews.map(({ title, quote, rating, role }) => (
                            <figure className="home-review" key={title}>
                                <div className="home-review-heading">
                                    <h3>{title}</h3>
                                    <span className="home-review-stars" aria-label={rating + ' out of 5 stars'} role="img">
                                        {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
                                    </span>
                                </div>
                                <blockquote><p>{quote}</p></blockquote>
                                <figcaption><Icon name="user" size={15} /> {role}</figcaption>
                            </figure>
                        ))}
                    </div>
                </section>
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
                    <img src="/images/home/electronics-collection.webp" alt="Used electronics gathered in a green collection crate"
                        width="640" height="640" loading="lazy" />
                    <img src="/images/home/circuit-board-inspection.webp" alt="A technician inspecting a circuit board at a workbench"
                        width="640" height="640" loading="lazy" />
                    <img src="/images/home/sorted-recovered-materials.webp" alt="Recovered copper, aluminium and electronics sorted into trays"
                        width="640" height="640" loading="lazy" />
                    <img src="/images/home/refurbished-laptops.webp" alt="Three refurbished laptops set up on a testing bench"
                        width="640" height="640" loading="lazy" />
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

            <section className="home-faq" aria-labelledby="home-faq-title" data-home-reveal>
                <div>
                    <h2 id="home-faq-title" className="home-section-title">Frequently asked questions</h2>
                    <p className="home-section-intro">Find answers about preparing and booking an e-waste collection.</p>
                    <Link className="home-faq-contact" to="/contact">Contact Recyclo</Link>
                </div>
                <div className="home-faq-list">
                    {questions.map(({ question, answer }, index) => (
                        <details key={question} name="homepage-faq" open={index === 0}>
                            <summary>{question}<span className="home-faq-icon" aria-hidden="true" /></summary>
                            <div className="home-faq-answer"><p>{answer}</p></div>
                        </details>
                    ))}
                </div>
            </section>
        </div>
    );
}
