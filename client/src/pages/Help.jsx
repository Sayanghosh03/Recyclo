import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Help.css';

const helpTopics = [
    { title: 'Buying Materials', description: 'Browse and request quotes.', icon: 'bag' },
    { title: 'Selling E-Waste', description: 'List scrap and find buyers.', icon: 'recycle' },
    { title: 'Pickup & Collection', description: 'Collection and scheduling.', icon: 'truck' },
    { title: 'Requests & Quotations', description: 'Manage requests and status.', icon: 'request' },
    { title: 'Payments', description: 'Methods and payment status.', icon: 'card' },
    { title: 'Account Support', description: 'Profile and preferences.', icon: 'user' },
];

const faqQuestions = [
    {
        question: 'How can I sell my electronic waste?',
        topics: ['Selling E-Waste'],
        searchText: 'register seller business profile list electronic materials sell e-waste',
        answer: <>Register as a seller, complete your business profile, and list the electronic materials you want to sell. Get started from <Link to="/sell-waste">Sell Waste</Link>.</>,
    },
    {
        question: 'Can I request bulk collection?',
        topics: ['Pickup & Collection'],
        searchText: 'bulk pickup collection large quantities book date',
        answer: <>Yes. Share the material types, approximate quantity, collection address, and preferred date through <Link to="/pickup">Book a Pickup</Link>. Our team will confirm the arrangements with you.</>,
    },
    {
        question: 'How do I request a quotation?',
        topics: ['Buying Materials', 'Requests & Quotations'],
        searchText: 'buy materials quotation quote product price request',
        answer: <>Browse available materials in the <Link to="/shop">marketplace</Link> and submit a quotation request with the quantity you need. We’ll follow up with the details.</>,
    },
    {
        question: 'How can I track my purchase request?',
        topics: ['Requests & Quotations'],
        searchText: 'track status purchase order request reference number',
        answer: <>Use the reference number from your confirmation on the <Link to="/tracking">tracking page</Link> to check the latest update.</>,
    },
    {
        question: 'What types of e-waste can I list?',
        topics: ['Selling E-Waste'],
        searchText: 'accepted materials electronics computers phones cables circuit boards devices',
        answer: 'You can submit a range of end-of-life electronics and recovered components, such as computers, phones, cables, and circuit boards. Share the item details with your listing and we’ll confirm what we can accept.',
    },
];

const topicQuestions = [
    {
        question: 'Which materials can I buy through Recyclo?',
        topics: ['Buying Materials'],
        answer: <>Browse the <Link to="/shop">marketplace</Link> for current materials and listing details. Availability can vary; contact us if you need help finding a specific item.</>,
    },
    {
        question: 'Can I request a bulk order?',
        topics: ['Buying Materials', 'Requests & Quotations'],
        answer: 'Include the material and quantity in your quotation request. Our team will confirm availability and the next steps.',
    },
    {
        question: 'How can I check a material’s condition before buying?',
        topics: ['Buying Materials'],
        answer: 'Review the listing details in the marketplace. If you need more information about a material, contact our team before submitting your request.',
    },
    {
        question: 'What should I include in a quotation request?',
        topics: ['Buying Materials', 'Requests & Quotations'],
        answer: 'Include the material you are interested in, the quantity, and any requirements that affect your request. This helps our team follow up with relevant details.',
    },
    {
        question: 'What details should I include in my e-waste listing?',
        topics: ['Selling E-Waste'],
        answer: 'Add the material type, approximate quantity, and condition. Include a make or model, collection location, and photos if you have them.',
    },
    {
        question: 'How is the value of my e-waste determined?',
        topics: ['Selling E-Waste'],
        answer: 'The value can depend on the material type, condition, quantity, and current market factors. Our team will confirm the applicable details with you.',
    },
    {
        question: 'Can I arrange a pickup for e-waste I want to sell?',
        topics: ['Selling E-Waste', 'Pickup & Collection'],
        answer: <>You can share the material details, quantity, and location through <Link to="/pickup">Book a Pickup</Link>. Our team will confirm collection availability and arrangements.</>,
    },
    {
        question: 'Can Recyclo collect from my area?',
        topics: ['Pickup & Collection'],
        answer: <>Share your collection address or postal code through <Link to="/pickup">Book a Pickup</Link>, and our team will confirm whether collection is available in your area.</>,
    },
    {
        question: 'How should I prepare electronics for collection?',
        topics: ['Pickup & Collection'],
        answer: 'Group similar items where practical and note any special handling needs when booking. Before handing over phones, computers, or storage devices, back up and remove any personal data.',
    },
    {
        question: 'Can I reschedule or cancel a pickup?',
        topics: ['Pickup & Collection'],
        answer: <>Contact <Link to="/contact">Recyclo Support</Link> with your pickup reference and the change you need. Our team will confirm the available options.</>,
    },
    {
        question: 'What happens after I book a pickup?',
        topics: ['Pickup & Collection'],
        answer: <>Check your confirmation for a reference number. You can use it on the <Link to="/tracking">tracking page</Link> to see updates.</>,
    },
    {
        question: 'Can I update or cancel a submitted request?',
        topics: ['Requests & Quotations'],
        answer: <>Contact <Link to="/contact">Recyclo Support</Link> with your request reference and the change you need. Available options can depend on the request’s current status.</>,
    },
    {
        question: 'What should I do if my request status has not changed?',
        topics: ['Requests & Quotations'],
        answer: <>Check the latest update on the <Link to="/tracking">tracking page</Link>. If you still need help, contact <Link to="/contact">Support</Link> with your reference number.</>,
    },
    {
        question: 'What payment methods can I use?',
        topics: ['Payments'],
        answer: <>Available payment options can depend on the order. Contact <Link to="/contact">Recyclo Support</Link> if you need help before placing a request.</>,
    },
    {
        question: 'When will I receive payment for a sale?',
        topics: ['Payments'],
        answer: <>Payment timing depends on the request and its confirmation. Contact <Link to="/contact">Recyclo Support</Link> with your reference for an update.</>,
    },
    {
        question: 'What should I do if a payment does not look right?',
        topics: ['Payments'],
        answer: <>Contact <Link to="/contact">Recyclo Support</Link> with your order or request reference and a short description of the issue.</>,
    },
    {
        question: 'Can I change my account email address?',
        topics: ['Account Support'],
        answer: <>Contact <Link to="/contact">Recyclo Support</Link> from your current email address and include the email you would like to use.</>,
    },
    {
        question: 'How can I get help with my Recyclo account?',
        topics: ['Account Support'],
        answer: <>Visit your <Link to="/account">account page</Link> or contact <Link to="/contact">Recyclo Support</Link> if you need help with access or profile details.</>,
    },
    {
        question: 'Can I create an account before placing a request?',
        topics: ['Account Support'],
        answer: <>Yes. Visit the <Link to="/account">account page</Link> to register or sign in before managing your Recyclo requests.</>,
    },
];

function TopicIcon({ name }) {
    const icons = {
        bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /><path d="M8 12h.01M16 12h.01" /></>,
        recycle: <><path d="m8 5 2-2 2 2" /><path d="M10 3v6a3 3 0 0 1-3 3H4" /><path d="m4 10-2 2 2 2" /><path d="M4 12h5a3 3 0 0 1 3 3v2" /><path d="m10 17 2 2 2-2" /><path d="M12 19v-4a3 3 0 0 1 3-3h4" /><path d="m19 14 2-2-2-2" /></>,
        truck: <><path d="M3 6h11v11H3z" /><path d="M14 10h4l3 3v4h-7z" /><circle cx="7.5" cy="18" r="1.5" /><circle cx="17.5" cy="18" r="1.5" /></>,
        request: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v5h5M10 12h5M10 16h5" /></>,
        card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
        user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
        chat: <><path d="M4 5h16v12H9l-5 4V5Z" /><path d="M8 9h8M8 13h5" /></>,
    };

    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            {icons[name]}
        </svg>
    );
}

export default function Help() {
    const [activeTopic, setActiveTopic] = useState('');
    const [search, setSearch] = useState('');
    const normalizedSearch = search.trim().toLowerCase();
    const visibleQuestions = faqQuestions.filter(({ question, searchText }) =>
        `${question} ${searchText}`.toLowerCase().includes(normalizedSearch)
    );
    const visibleTopicQuestions = activeTopic
        ? [...faqQuestions, ...topicQuestions].filter(({ topics }) => topics.includes(activeTopic))
        : [];

    return (
        <div className="help-page">
            <section className="shell help-hero">
                <div className="help-hero-copy">
                    <span className="help-eyebrow">Help Centre</span>
                    <h1>How can we help<br /><em>you today?</em></h1>
                    <p>Find answers about buying, selling and recycling materials.</p>
                    <label className="help-search">
                        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></svg>
                        <span className="sr-only">Search your questions</span>
                        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search for help or a question..." />
                    </label>
                </div>
                <div className="help-hero-image">
                    <img
                        src="/images/home/help-centre-hero.png"
                        alt="A technician inspecting an electronic circuit board for reuse"
                        fetchPriority="high"
                    />
                </div>
            </section>

            <section className="shell help-topics" aria-labelledby="help-topics-heading">
                <div className="help-section-heading">
                    <h2 id="help-topics-heading">Explore Help Topics</h2>
                    <p>Quick answers for every Recyclo user.</p>
                </div>
                <div className="help-topic-grid">
                    {helpTopics.map(({ title, description, icon }) => (
                        <button
                            aria-pressed={activeTopic === title}
                            className={`help-topic-card${activeTopic === title ? ' is-active' : ''}`}
                            key={title}
                            onClick={() => {
                                setActiveTopic(title);
                                document.getElementById('help-topic-questions')?.scrollIntoView();
                            }}
                            type="button"
                        >
                            <TopicIcon name={icon} />
                            <strong>{title}</strong>
                            <span>{description}</span>
                        </button>
                    ))}
                </div>
            </section>

            <section className="shell help-more" aria-labelledby="help-more-heading">
                <div className="help-section-heading">
                    <h2 id="help-more-heading">Need More Help?</h2>
                    <p>Get in touch with our support team through your preferred channel.</p>
                </div>
                <div className="help-assistance-grid">
                    <article className="help-assistance-card help-chat-card">
                        <div className="help-assistance-copy">
                            <span className="help-availability">Support team</span>
                            <h3>Chat with Us</h3>
                            <p>Find answers or contact our team for help with orders, pickups, and recycling.</p>
                            <Link to="/contact">Contact Support <span aria-hidden="true">→</span></Link>
                        </div>
                        <img src="/images/home/chat-support-illustration.svg" alt="" className="help-chat-art" loading="lazy" />
                    </article>
                    <article className="help-assistance-card help-track-card">
                        <img className="help-track-art" src="/images/home/bulk-collection-truck.webp" alt="Recyclo collection truck" loading="lazy" />
                        <div className="help-assistance-copy">
                            <h3>Track Request / Pickup</h3>
                            <p>Check the latest update for a Recyclo request or pickup.</p>
                            <form action="/tracking" className="help-track-form" method="get">
                                <label className="sr-only" htmlFor="help-track-reference">Request or pickup reference</label>
                                <input id="help-track-reference" name="code" placeholder="Enter Order / Request ID" required />
                                <button type="submit">Track Now <span aria-hidden="true">→</span></button>
                            </form>
                        </div>
                    </article>
                </div>
            </section>

            <section className="shell help-topic-questions" id="help-topic-questions" aria-labelledby="help-topic-questions-heading" aria-live="polite">
                <div className="help-section-heading help-topic-questions-heading">
                    <div>
                        <h2 id="help-topic-questions-heading">Topic Questions</h2>
                        <p>{activeTopic ? `Answers related to ${activeTopic.toLowerCase()}.` : 'Select a topic to explore related questions and quick answers.'}</p>
                    </div>
                </div>
                <div className="help-topic-tabs" role="group" aria-label="Filter questions by topic">
                    {helpTopics.map(({ title, icon }) => (
                        <button
                            aria-pressed={activeTopic === title}
                            className={activeTopic === title ? 'is-active' : ''}
                            key={title}
                            onClick={() => setActiveTopic(title)}
                            type="button"
                        >
                            <TopicIcon name={icon} />
                            <span>{title}</span>
                        </button>
                    ))}
                </div>
                {activeTopic ? (
                    <div className="help-question-list help-topic-question-list">
                        {visibleTopicQuestions.map(({ question, answer }, index) => (
                            <details className="help-question" key={question} open={index === 0}>
                                <summary>
                                    <span>{question}</span>
                                    <span className="help-question-toggle" aria-hidden="true">+</span>
                                </summary>
                                <p>{answer}</p>
                            </details>
                        ))}
                    </div>
                ) : null}
            </section>

            <section className="shell help-faq" id="help-faq" aria-labelledby="help-faq-heading">
                <div className="help-section-heading help-faq-heading">
                    <h2 id="help-faq-heading">Frequently Asked Questions</h2>
                    <p>{normalizedSearch ? `${visibleQuestions.length} matching answers` : 'Clear answers to help you get started.'}</p>
                </div>
                <div className="help-question-list">
                    {visibleQuestions.length ? visibleQuestions.map(({ question, answer }, index) => (
                        <details className="help-question" key={question} open={index === 0}>
                            <summary>
                                <span>{question}</span>
                                <span className="help-question-toggle" aria-hidden="true">+</span>
                            </summary>
                            <p>{answer}</p>
                        </details>
                    )) : (
                        <div className="help-no-results">
                            <strong>No matching answers found.</strong>
                            <p>Try a different search, or contact our support team for help.</p>
                            <Link to="/contact">Contact Support <span aria-hidden="true">→</span></Link>
                        </div>
                    )}
                </div>
            </section>

            <section className="shell help-contact">
                <span className="help-contact-icon" aria-hidden="true"><TopicIcon name="chat" /></span>
                <div>
                    <h2>Still need assistance?</h2>
                    <p>Our support team can help you with your Recyclo questions.</p>
                </div>
                <Link to="/contact">Contact Support <span aria-hidden="true">→</span></Link>
            </section>
        </div>
    );
}
