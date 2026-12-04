import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import RequestPage from '../features/waste-listings/RequestPage';
import './Contact.css';

const topics = ['General support', 'Customer order', 'Material supply', 'Waste collection', 'Collection agreement', 'Partnership', 'Payments'];

const supportTopics = [
    { title: 'Order Related', icon: 'cart', to: '/tracking?type=order' },
    { title: 'Marketplace / Shopping', icon: 'cart', to: '/shop' },
    { title: 'Recyclo Account', icon: 'user', to: '/account' },
    { title: 'Payments', icon: 'card', to: '/contact?topic=Payments' },
    { title: 'Bulk Collection', icon: 'truck', to: '/pickup' },
    { title: 'Recycling & Disposal', icon: 'recycle', to: '/pickup' },
    { title: 'Others', icon: 'info', to: '#support-contact-form' },
];

const supportShortcuts = [
    { title: 'Recycling Support', icon: 'recycle', to: '/pickup' },
    { title: 'Marketplace Help', icon: 'cart', to: '/shop' },
    { title: 'Pickup Assistance', icon: 'truck', to: '/tracking?type=pickup' },
    { title: 'Business Assistance', icon: 'package', to: '/businesses' },
];

const recentSupportCards = [
    {
        image: '/images/refurbished/laptop.webp',
        alt: 'Laptop',
        title: 'Track an Order',
        category: 'Marketplace',
        description: 'Check the latest update for a marketplace order.',
        action: 'Track Order',
        to: '/tracking?type=order',
    },
    {
        image: '/images/refurbished/monitor.webp',
        alt: 'Desktop monitor',
        title: 'Track a Pickup',
        category: 'Collection',
        description: 'View updates for a scheduled e-waste pickup.',
        action: 'Track Pickup',
        to: '/tracking?type=pickup',
    },
    {
        image: '/images/electronics.webp',
        alt: 'Electronic circuit boards',
        title: 'Raise a Request',
        category: 'Support',
        description: 'Ask about an order, pickup, or business enquiry.',
        action: 'Get Support',
        to: '#support-contact-form',
    },
];

const faqs = [
    {
        question: 'How can I schedule an e-waste pickup?',
        answer: <>Use our <Link to="/pickup">pickup request form</Link> to share what you need collected. Our team will confirm the arrangements.</>,
    },
    {
        question: 'What items are accepted for recycling on Recyclo?',
        answer: <>Browse the <Link to="/shop">marketplace</Link> or send us a message with the items you have. We can help confirm available options.</>,
    },
    {
        question: 'When will I receive payment after selling e-waste?',
        answer: 'Payment timing depends on the request and its confirmation. Contact our team with your request reference for an update.',
    },
    {
        question: 'Can I request a bulk collection for my business or organization?',
        answer: <>Yes. Submit a <Link to="/pickup">pickup request</Link> and include your business and collection details so our team can follow up.</>,
    },
];

function SupportIcon({ name, size = 21 }) {
    const shared = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
    const shapes = {
        search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></>,
        package: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></>,
        cart: <><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 1.9-1.5L21 8H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
        user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
        card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
        truck: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" /><circle cx="7.5" cy="18" r="1.5" /><circle cx="17.5" cy="18" r="1.5" /></>,
        recycle: <><path d="m8 5 2-2 2 2M10 3v6a3 3 0 0 1-3 3H4m0-2-2 2 2 2M4 12h5a3 3 0 0 1 3 3v2m-2 0 2 2 2-2m-2 2v-4a3 3 0 0 1 3-3h4m0 2 2-2-2-2" /></>,
        message: <><path d="M4 5h16v12H9l-5 4V5Z" /><path d="M8 9h8M8 13h5" /></>,
        info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
        phone: <><path d="M7 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3l-5-2-2 3a14 14 0 0 1-6-6l3-2-2-5Z" /></>,
        mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
        pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2" /></>,
        clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    };

    return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" {...shared}>{shapes[name]}</svg>;
}

function TrackCard() {
    return (
        <article className="support-feature-card support-track-card">
            <div className="support-feature-icon"><SupportIcon name="package" size={27} /></div>
            <div className="support-feature-copy">
                <h3>Track Order / Pickup</h3>
                <p>Check the real-time status of your marketplace order or e-waste pickup request.</p>
                <form action="/tracking" className="support-track-form" method="get">
                    <label className="sr-only" htmlFor="support-track-reference">Order or pickup reference</label>
                    <input id="support-track-reference" name="code" placeholder="Enter Order / Pickup ID" required />
                    <button type="submit">Track Now <span aria-hidden="true">→</span></button>
                </form>
            </div>
            <span className="support-track-art" aria-hidden="true"><SupportIcon name="pin" size={76} /></span>
        </article>
    );
}

export default function Contact() {
    const [params] = useSearchParams();
    const { state, key } = useLocation();
    const topic = params.get('topic');
    const isOrder = topic === 'Customer order';
    const message = isOrder ? state?.orderSummary || '' : '';

    if (isOrder) {
        return <RequestPage key={key} eyebrow="Customer marketplace" title="Request your order"
            description="Share your cart selection and any delivery details so we can confirm your order."
            endpoint="contact" submitLabel="Send order request">
            <label>Name<input name="name" autoComplete="name" required /></label>
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Topic<select name="topic" defaultValue="Customer order">{topics.map(option => <option key={option}>{option}</option>)}</select></label>
            <label>Message<textarea name="message" rows={5} defaultValue={message} required /></label>
        </RequestPage>;
    }

    return <ContactSupportPage initialTopic={topic} />;
}

function ContactSupportPage({ initialTopic }) {
    const [search, setSearch] = useState('');
    const [pending, setPending] = useState(false);
    const [reference, setReference] = useState('');
    const [error, setError] = useState('');
    const [messageLength, setMessageLength] = useState(0);
    const normalizedSearch = search.trim().toLowerCase();
    const visibleFaqs = faqs.filter(({ question, answer }) =>
        `${question} ${typeof answer === 'string' ? answer : ''}`.toLowerCase().includes(normalizedSearch)
    );

    async function submit(event) {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError('');
        const values = Object.fromEntries(new FormData(event.currentTarget));
        try {
            const result = await apiRequest('/requests/contact', { method: 'POST', body: JSON.stringify(values) });
            if (!result.reference) throw new Error('A reference could not be generated. Please try again.');
            setReference(result.reference);
        } catch (err) {
            setError(err.message);
        } finally {
            setPending(false);
        }
    }

    return (
        <div className="support-page">
            <section className="shell support-hero">
                <div className="support-hero-copy">
                    <span className="support-eyebrow">CONTACT US</span>
                    <h1>Get in Touch with Recyclo</h1>
                    <p>Have questions or need assistance? We're here to help you with your e-waste collection, recycling and business enquiries.</p>
                    <form className="support-search" onSubmit={event => {
                        event.preventDefault();
                        document.getElementById('support-faq')?.scrollIntoView({ behavior: 'smooth' });
                    }}>
                        <SupportIcon name="search" />
                        <label className="sr-only" htmlFor="support-search-input">Search help articles and questions</label>
                        <input id="support-search-input" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search for help articles, guides, or support..." />
                        <button type="submit">Search</button>
                    </form>
                    <nav className="support-shortcuts" aria-label="Support shortcuts">
                        {supportShortcuts.map(({ title, icon, to }) => (
                            <Link key={title} to={to}><SupportIcon name={icon} size={16} /><span>{title}</span></Link>
                        ))}
                    </nav>
                </div>
                <img className="support-hero-image" src="/images/home/support-hero-recycling.png" alt="Recycling team members working with electronic equipment" fetchPriority="high" />
            </section>

            <section className="shell support-recent" aria-labelledby="support-recent-title">
                <div className="support-section-title">
                    <span className="support-section-icon"><SupportIcon name="package" /></span>
                    <div>
                        <h2 id="support-recent-title">Get Help with Recent Orders / Requests</h2>
                        <p>Select an order or pickup request to get support, track updates, or raise an issue.</p>
                    </div>
                    <Link className="support-view-link" to="/tracking">View All Orders &amp; Requests <span aria-hidden="true">→</span></Link>
                </div>
                <div className="support-feature-grid">
                    {recentSupportCards.map(({ image, alt, title, category, description, action, to }) => (
                        <article className="support-recent-card" key={title}>
                            <img className="support-recent-image" src={image} alt={alt} loading="lazy" />
                            <div className="support-recent-copy">
                                <div className="support-recent-title">
                                    <h3>{title}</h3>
                                    <span>{category}</span>
                                </div>
                                <p>{description}</p>
                                <Link className="support-primary-link" to={to}>{action} <span aria-hidden="true">→</span></Link>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="shell support-browse" aria-labelledby="support-browse-title">
                <div className="support-section-title">
                    <span className="support-section-icon"><SupportIcon name="recycle" /></span>
                    <div>
                        <h2 id="support-browse-title">Browse Topics</h2>
                        <p>Find answers, step-by-step guides, and useful information on common queries.</p>
                    </div>
                </div>
                <div className="support-topic-grid">
                    {supportTopics.map(({ title, icon, to }) => (
                        <Link className="support-topic-card" key={title} to={to}>
                            <SupportIcon name={icon} />
                            <strong>{title}</strong>
                            <span className="support-topic-arrow" aria-hidden="true">→</span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="shell support-more" aria-labelledby="support-more-title">
                <div className="support-section-title">
                    <span className="support-section-icon"><SupportIcon name="info" /></span>
                    <div>
                        <h2 id="support-more-title">Need More Help?</h2>
                        <p>Get in touch with our support team through your preferred channel.</p>
                    </div>
                </div>
                <div className="support-help-grid">
                    <article className="support-feature-card support-chat-card">
                        <img className="support-chat-image" src="/images/home/chat-support-illustration.svg" alt="A friendly support assistant on a laptop with leaves" loading="lazy" />
                        <div className="support-feature-icon"><SupportIcon name="message" size={27} /></div>
                        <div className="support-feature-copy">
                            <h3>Chat with Us</h3>
                            <p>Find answers to common questions or contact our support team for further assistance.</p>
                            <Link className="support-primary-link" to="/help">Open Help Centre <span aria-hidden="true">→</span></Link>
                        </div>
                    </article>
                    <TrackCard />
                </div>
            </section>

            <section className="shell support-bottom-grid">
                <div className="support-panel support-form-panel" id="support-contact-form">
                    <div className="support-panel-heading">
                        <span className="support-section-icon"><SupportIcon name="mail" /></span>
                        <div>
                            <h2>Contact Support Form</h2>
                            <p>Didn't find what you were looking for? Share your query and our team will get back to you soon.</p>
                        </div>
                    </div>
                    {reference ? (
                        <div className="support-success" role="status">
                            <span className="support-section-icon"><SupportIcon name="package" /></span>
                            <h3>Request received</h3>
                            <p>Your reference is <strong>{reference}</strong>.</p>
                            <Link to={`/tracking?code=${encodeURIComponent(reference)}`}>Track this request <span aria-hidden="true">→</span></Link>
                            <button type="button" onClick={() => setReference('')}>Submit another request</button>
                        </div>
                    ) : (
                        <form className="support-contact-form" onSubmit={submit} aria-busy={pending}>
                            <label><span>Full Name <b className="support-required">*</b></span><input name="name" autoComplete="name" placeholder="Enter your full name" required /></label>
                            <label><span>Email Address <b className="support-required">*</b></span><input name="email" type="email" autoComplete="email" placeholder="Enter your email address" required /></label>
                            <label><span>Phone Number <b className="support-required">*</b></span><input name="phone" type="tel" autoComplete="tel" placeholder="Enter your phone number" required /></label>
                            <label><span>Topic <b className="support-required">*</b></span><select name="topic" defaultValue={topics.includes(initialTopic) ? initialTopic : topics[0]} required>{topics.map(option => <option key={option}>{option}</option>)}</select></label>
                            <label>Order / pickup ID (optional)<input name="relatedReference" placeholder="Enter an order or request reference" /></label>
                            <label>Company / organization (optional)<input name="organization" autoComplete="organization" placeholder="Enter your company name" /></label>
                            <label>City / location (optional)<input name="address" autoComplete="address-level2" placeholder="Enter your city or collection location" /></label>
                            <label>Preferred contact method (optional)<select name="preferredContact" defaultValue=""><option value="">No preference</option><option value="email">Email</option><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option></select></label>
                            <label className="support-message-field"><span>Message <b className="support-required">*</b></span><textarea name="message" rows={4} maxLength={1000} placeholder="Tell us how we can help you..." onChange={event => setMessageLength(event.target.value.length)} required /><span>{messageLength} / 1000</span></label>
                            {error && <p className="support-form-error" role="alert">{error}</p>}
                            <button className="support-submit" type="submit" disabled={pending}>{pending ? 'Sending…' : 'Submit Request'} <span aria-hidden="true">→</span></button>
                            <p className="support-privacy-note">Your information is safe with us. We’ll use it only to respond to your query.</p>
                        </form>
                    )}
                </div>

                <div className="support-side-column">
                    <section className="support-panel support-info-panel" aria-labelledby="support-info-title">
                        <div className="support-panel-heading">
                            <span className="support-section-icon"><SupportIcon name="package" /></span>
                            <div>
                                <h2 id="support-info-title">Contact Information</h2>
                                <p>Reach us through any of the following channels for support, recycling, or business inquiries.</p>
                            </div>
                        </div>
                        <a className="support-info-row" href="tel:+9118001203727">
                            <SupportIcon name="phone" size={17} />
                            <span><strong>Customer Support (Toll-Free)</strong><small>+91 1800 120 3727</small></span>
                            <span className="support-info-badge">Toll-Free (India)</span>
                        </a>
                        <a className="support-info-row" href="https://wa.me/919000056789" target="_blank" rel="noreferrer">
                            <SupportIcon name="message" size={17} />
                            <span><strong>WhatsApp Support</strong><small>+91 90000 56789</small></span>
                            <span className="support-info-badge">Chat on WhatsApp</span>
                        </a>
                        <a className="support-info-row" href="mailto:support@recyclo.in">
                            <SupportIcon name="mail" size={17} />
                            <span><strong>Support Email</strong><small>support@recyclo.in</small></span>
                            <span className="support-info-badge">We reply within 24 hours</span>
                        </a>
                        <a className="support-info-row support-info-row-multiline" href="https://maps.google.com/?q=Recyclo+Environment+Solutions+Pvt+Ltd+Bengaluru" target="_blank" rel="noreferrer">
                            <SupportIcon name="pin" size={17} />
                            <span><strong>Office Address</strong><small>Recyclo Environment Solutions Pvt. Ltd.<br />#212, EcoTech Park, Outer Ring Road,<br />Bengaluru, Karnataka - 560103, India</small></span>
                            <span className="support-info-badge">View on Map</span>
                        </a>
                        <div className="support-info-row support-info-row-multiline">
                            <SupportIcon name="clock" size={17} />
                            <span><strong>Support Timings</strong><small>Mon - Fri: 9:00 AM - 6:00 PM (IST)<br />Sat: 10:00 AM - 2:00 PM (IST)</small></span>
                            <span className="support-info-badge">Closed on Sundays<br />&amp; Public Holidays</span>
                        </div>
                    </section>

                    <section className="support-panel support-assistant-panel">
                        <img src="/images/home/support-robot.png" alt="" className="support-assistant-art" loading="lazy" />
                        <div className="support-assistant-copy">
                            <h2>AI Support: Ask Recyclo</h2>
                            <p>Get instant help from our AI assistant or choose an order to discuss.</p>
                            <div className="support-assistant-actions">
                                <Link to="/help#help-faq">Chat with AI <span aria-hidden="true">→</span></Link>
                                <Link to="/tracking?type=order"><SupportIcon name="package" size={15} /> Select Your Order</Link>
                            </div>
                        </div>
                    </section>

                    <section className="support-panel support-faq-panel" id="support-faq" aria-labelledby="support-faq-title">
                        <div className="support-panel-heading support-faq-heading">
                            <span className="support-section-icon"><SupportIcon name="info" /></span>
                            <div>
                                <h2 id="support-faq-title">Frequently Asked Questions</h2>
                                <p>Quick answers to common questions.</p>
                            </div>
                            <Link to="/help">View All FAQs <span aria-hidden="true">→</span></Link>
                        </div>
                        <div className="support-faq-list">
                            {visibleFaqs.length ? visibleFaqs.map(({ question, answer }, index) => (
                                <details key={question} open={index === 0}>
                                    <summary>{question}<span aria-hidden="true">⌄</span></summary>
                                    <p>{answer}</p>
                                </details>
                            )) : <p className="support-no-results">No matching questions. Try another search or <a href="#support-contact-form">contact our team</a>.</p>}
                        </div>
                    </section>
                </div>
            </section>
        </div>
    );
}
