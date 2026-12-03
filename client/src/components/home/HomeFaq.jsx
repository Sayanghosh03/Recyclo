import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

const topics = [
    {
        id: 'pickup', label: 'Pickup', icon: 'truck', questions: [
            ['What types of electronics can I enquire about?', <>You can describe unwanted computers, circuit boards, cables and other electronic equipment in the <Link to="/pickup">pickup form</Link>. The team can confirm which items and quantities can be collected.</>],
            ['How do I arrange a pickup?', <>Use the <Link to="/pickup">pickup form</Link> to share what you have, your collection address and your preferred date.</>],
            ['Is pickup available in my area?', <>Include your collection address and preferred date when you <Link to="/pickup">request a pickup</Link>. The team can confirm availability and timing for your site.</>],
            ['What if my devices contain sensitive data?', <>Tell the team about any data-handling or documentation requirements before arranging collection. Ask for confirmation of the available process before handing over the devices.</>],
        ],
    },
    {
        id: 'selling', label: 'Selling', icon: 'recycle', questions: [
            ['Can I get value back from old electronics?', <>The potential value depends on the quantity, condition and recoverable materials. Use <Link to="/sell-electronics">Sell Electronics</Link> for working or repairable devices, or <Link to="/sell-waste">Sell Waste</Link> for scrap.</>],
            ['Which devices can I sell through Sell Electronics?', <>Request a valuation for working or repairable laptops, smartphones, tablets, and desktop computers through <Link to="/sell-electronics">Sell Electronics</Link>.</>],
        ],
    },
    {
        id: 'business', label: 'Business', icon: 'boxes', questions: [
            ['Can my business arrange a bulk or recurring collection?', <>Use the <Link to="/pickup?type=bulk">bulk pickup form</Link> for a one-time collection. For recurring pickups, <Link to="/contact?topic=Collection+agreement">ask about a collection agreement</Link>.</>],
            ['What can businesses buy in bulk?', <>Use the <Link to="/businesses/bulk-order">bulk quote form</Link> for recovered raw materials, including metals and recycled plastics. Refurbished devices are available through the <Link to="/shop?category=Refurbished#refurbished-materials">customer shop</Link>.</>],
        ],
    },
    {
        id: 'tracking', label: 'Tracking', icon: 'pin', questions: [
            ['How do I track a pickup or valuation request?', <>Enter the reference provided after submission on the <Link to="/tracking">Tracking</Link> page to see the latest request status.</>],
        ],
    },
];

const compactLayout = '(max-width: 46rem)';

export default function HomeFaq() {
    const [activeTopic, setActiveTopic] = useState(0);
    const [compact, setCompact] = useState(() => window.matchMedia(compactLayout).matches);

    useEffect(() => {
        const layout = window.matchMedia(compactLayout);
        function updateLayout() {
            setCompact(layout.matches);
        }
        layout.addEventListener('change', updateLayout);
        return () => layout.removeEventListener('change', updateLayout);
    }, []);

    function handleTabKeys(event) {
        const last = topics.length - 1;
        const targets = {
            [compact ? 'ArrowLeft' : 'ArrowUp']: activeTopic === 0 ? last : activeTopic - 1,
            [compact ? 'ArrowRight' : 'ArrowDown']: activeTopic === last ? 0 : activeTopic + 1,
            Home: 0,
            End: last,
        };
        const next = targets[event.key];
        if (!Number.isInteger(next)) return;
        event.preventDefault();
        setActiveTopic(next);
        event.currentTarget.querySelectorAll('[role="tab"]')[next].focus();
    }

    return <section className="home-faq" aria-labelledby="home-faq-title" data-home-reveal>
        <h2 id="home-faq-title" className="home-section-title">Frequently asked questions</h2>
        <div className="home-faq-content">
            <div className="home-faq-tabs" role="tablist" aria-label="FAQ topics"
                aria-orientation={compact ? 'horizontal' : 'vertical'} onKeyDown={handleTabKeys}>
                {topics.map(({ id, label, icon }, index) => (
                    <button type="button" role="tab" key={id} id={`faq-tab-${id}`} aria-controls={`faq-panel-${id}`}
                        aria-selected={index === activeTopic} tabIndex={index === activeTopic ? 0 : -1}
                        onClick={() => setActiveTopic(index)}>
                        <Icon name={icon} size={19} />
                        <span>{label}</span>
                    </button>
                ))}
            </div>
            {topics.map(({ id, questions }, index) => (
                <div className="home-faq-list" key={id} id={`faq-panel-${id}`} role="tabpanel"
                    aria-labelledby={`faq-tab-${id}`} hidden={index !== activeTopic}>
                    {questions.map(([question, answer], order) => (
                        <details key={question} name={`homepage-faq-${id}`} open={order === 0}>
                            <summary>{question}<span className="home-faq-chevron"><Icon name="down" size={17} /></span></summary>
                            <div className="home-faq-answer"><p>{answer}</p></div>
                        </details>
                    ))}
                </div>
            ))}
            <div className="home-faq-support">
                <h3>Need more help?</h3>
                <Link className="home-faq-contact" to="/contact">Contact Recyclo <Icon name="arrow" size={18} /></Link>
            </div>
        </div>
    </section>;
}
