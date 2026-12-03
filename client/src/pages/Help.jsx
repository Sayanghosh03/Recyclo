import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Help.css';

const helpTopics = [
    { title: 'Buying Materials', description: 'Browse materials and request quotations.', icon: 'bag' },
    { title: 'Selling E-Waste', description: 'List electronic scrap and connect with buyers.', icon: 'recycle' },
    { title: 'Pickup & Collection', description: 'Understand collection arrangements.', icon: 'truck' },
    { title: 'Requests & Quotations', description: 'Manage and track your requests.', icon: 'request' },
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
];

function TopicIcon({ name }) {
    const icons = {
        bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /><path d="M8 12h.01M16 12h.01" /></>,
        recycle: <><path d="m8 5 2-2 2 2" /><path d="M10 3v6a3 3 0 0 1-3 3H4" /><path d="m4 10-2 2 2 2" /><path d="M4 12h5a3 3 0 0 1 3 3v2" /><path d="m10 17 2 2 2-2" /><path d="M12 19v-4a3 3 0 0 1 3-3h4" /><path d="m19 14 2-2-2-2" /></>,
        truck: <><path d="M3 6h11v11H3z" /><path d="M14 10h4l3 3v4h-7z" /><circle cx="7.5" cy="18" r="1.5" /><circle cx="17.5" cy="18" r="1.5" /></>,
        request: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v5h5M10 12h5M10 16h5" /></>,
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
                        <a
                            aria-current={activeTopic === title ? 'true' : undefined}
                            aria-controls="help-topic-questions"
                            aria-expanded={activeTopic === title}
                            className={`help-topic-card${activeTopic === title ? ' is-active' : ''}`}
                            href="#help-topic-questions"
                            key={title}
                            onClick={() => setActiveTopic(title)}
                        >
                            <TopicIcon name={icon} />
                            <strong>{title}</strong>
                            <span>{description}</span>
                            <span className="help-topic-action">Explore topic <span aria-hidden="true">→</span></span>
                        </a>
                    ))}
                </div>
                <section className="help-topic-questions" id="help-topic-questions" aria-labelledby="help-topic-questions-heading" aria-live="polite">
                    <div className="help-section-heading help-topic-questions-heading">
                        <div>
                            <h2 id="help-topic-questions-heading">{activeTopic ? `${activeTopic} Questions` : 'Topic Questions'}</h2>
                            <p>{activeTopic ? `Answers related to ${activeTopic.toLowerCase()}.` : 'Select a topic above to explore 5–6 related questions.'}</p>
                        </div>
                        {activeTopic && (
                            <button className="help-filter-reset" type="button" onClick={() => setActiveTopic('')}>
                                Clear topic <span aria-hidden="true">×</span>
                            </button>
                        )}
                    </div>
                    {activeTopic ? (
                        <div className="help-question-list">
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
                    ) : (
                        <p className="help-topic-prompt">Choose a help topic to see its related questions here.</p>
                    )}
                </section>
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
                <div>
                    <h2>Still need assistance?</h2>
                    <p>Our support team can help you with your Recyclo questions.</p>
                </div>
                <Link to="/contact">Contact Support <span aria-hidden="true">→</span></Link>
            </section>
        </div>
    );
}
