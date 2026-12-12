import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import './sell.css';

const images = '/images/sell/';
const reuseUrl = '/sell-electronics#electronics-valuation';
const scrapUrl = '/sell-waste#sell-waste-form';

const steps = [
    ['grid', 'Choose an item'],
    ['list', 'Describe it'],
    ['rupee', 'Get a valuation'],
    ['truck', 'Arrange pickup'],
];

const benefits = [
    ['shieldCheck', 'Clear valuation'], ['recycle', 'Responsible processing'], ['truck', 'Pickup for eligible requests'],
];

const options = [
    {
        id: 'reuse', title: 'Sell Used Electronics', url: reuseUrl, action: 'Get Device Valuation',
        description: 'For working or repairable laptops, phones and other devices.',
        image: 'used-electronics', alt: 'Scratched laptop, used smartphone and charger on an Indian repair counter',
        valuation: 'Valued by model, condition and resale potential.',
    },
    {
        id: 'scrap', title: 'Sell Waste & Scrap', url: scrapUrl, action: 'Get Scrap Valuation',
        description: 'For damaged electronics, loose parts, metals and plastics.',
        image: 'recoverable-scrap', alt: 'Used bottles, copper wire, aluminium offcuts and discarded circuit boards',
        valuation: 'Valued by material type, condition and quantity or weight.',
    },
];

const categoryGroups = [
    ['Devices for reuse', reuseUrl, [
        ['Laptops', 'laptop', 'Laptop'], ['Smartphones', 'smartphone', 'Smartphone'],
        ['Tablets', 'tablet', 'Tablet'], ['Desktops', 'desktop', 'Desktop computer'],
    ]],
    ['Materials for recycling', scrapUrl, [
        ['Components', 'components', 'Electronic Components'], ['Circuit Boards', 'circuit-boards', 'Electronic Components'],
        ['Metals', 'metals', 'Metals'], ['Plastics', 'plastics', 'Plastics'], ['Other Scrap', 'other-scrap', 'Other Scrap'],
    ]],
];

const comparison = [
    ['laptop', 'Laptops & Computers', 'Laptops, desktops and all-in-ones', 'Working or repairable', 'Damaged or beyond repair'],
    ['mobile', 'Phones & Tablets', 'Smartphones and tablets', 'Working or repairable', 'Broken or beyond repair'],
    ['coil', 'Chargers & Accessories', 'Chargers, headphones, cables and keyboards', 'In working condition', 'Damaged or unusable'],
    ['chip', 'Parts & Components', 'Circuit boards, drives and spare parts', '', 'Suitable for material recovery'],
    ['layers', 'Metals, Plastics & Other Scrap', 'Wire, mixed e-waste, plastics and metal scrap', '', 'Recoverable scrap, by weight'],
];

const recommendations = [
    ['A working or repairable device', 'laptop', 'Sell Used Electronics', 'A working or repairable device may be worth more as a whole than as scrap.', reuseUrl],
    ['A device beyond repair', 'recycle', 'Sell Waste & Scrap', 'Request a recycling valuation for the device and its recoverable parts.', scrapUrl],
    ['Electronic parts or material scrap', 'recycle', 'Sell Waste & Scrap', 'Choose the material and enter the quantity or estimated weight.', scrapUrl],
    ['I’m not sure', 'help', 'Compare Selling Options', 'Use the item guide to see which route fits what you have.', '#sell-comparison'],
];

const recovery = [
    ['sorting', 'recycle', 'Sorting', 'We check and separate items by type and condition.'],
    ['refurbishment', 'wrench', 'Refurbishment', 'Suitable devices are tested, repaired and prepared for reuse.'],
    ['material-recovery', 'package', 'Material Recovery', 'Recyclable metals, plastics and other materials are separated for recovery.'],
    ['responsible-disposal', 'shieldCheck', 'Responsible Disposal', 'Residual waste is sent for appropriate treatment or disposal.'],
];

const faqs = [
    ['What’s the difference between selling electronics and selling scrap?', 'Use Sell Used Electronics for working or repairable devices that can be reused. Use Sell Waste & Scrap for damaged equipment, loose components and recoverable materials.'],
    ['Can I sell damaged or non-working devices?', 'Yes. Choose Sell Waste & Scrap and describe the damage or select Not Working when you request a valuation.'],
    ['How do you decide if my device can be reused?', 'The team reviews the device’s condition, whether it can be repaired, and whether it has resale value. The final valuation is confirmed after inspection.'],
    ['What happens to waste that cannot be recycled?', 'After sorting, any remaining material needs appropriate treatment or disposal. Ask the collection team if you have an item with special handling requirements.'],
    ['Do you offer pickup for my location?', 'Enter your collection PIN code and contact details. The team will confirm eligibility and arrange a date if pickup is available.'],
];

function SellLink({ to, children, secondary = false }) {
    return <Link className={'sell-button' + (secondary ? ' sell-button-secondary' : '')} to={to}>
        {children}<Icon name="arrow" size={18} />
    </Link>;
}

function SellHero() {
    return <section className="sell-hero" aria-labelledby="sell-title">
        <img src={images + 'selling-hero.webp'} alt="" className="sell-hero-photo" fetchPriority="high" />
        <div className="sell-hero-copy">
            <h1 id="sell-title">Sell Responsibly. <em>Get Fair Value.</em></h1>
            <p>Get a valuation for used electronics or recyclable materials. We’ll confirm your pickup options.</p>
            <ol className="sell-steps" aria-label="How to sell on Recyclo">
                {steps.map(([icon, title], index) => <li key={title} data-valuation={index === 2}>
                    <span><Icon name={icon} size={23} /></span><strong>{title}</strong>
                </li>)}
            </ol>
            <a className="sell-button" href="#sell-options">Get Started <Icon name="arrow" size={19} /></a>
        </div>
    </section>;
}

function SellOptions() {
    return <section className="sell-options shell" id="sell-options" aria-label="Ways to sell" tabIndex={-1}>
        {options.map(({ id, title, url, description, image, alt, valuation, action }) => <article key={id} data-option={id}>
            <div className="sell-option-media">
                <img src={images + image + '.webp'} alt={alt} width="800" height="800" decoding="async" />
                {id === 'reuse' && <span className="sell-value-badge"><Icon name="award" size={14} /> Higher Value</span>}
            </div>
            <div className="sell-option-copy">
                <h2>{title}</h2>
                <p>{description}</p>
                <p className="sell-option-valuation">{valuation}</p>
                <SellLink to={url}>{action}</SellLink>
            </div>
        </article>)}
    </section>;
}

function SellCategories() {
    return <section className="sell-categories" aria-labelledby="sell-category-title">
        <header><h2 id="sell-category-title">What can you sell on Recyclo?</h2>
            <a href="#sell-comparison">Compare selling options <Icon name="arrow" size={16} /></a>
        </header>
        <div className="sell-category-groups">{categoryGroups.map(([title, url, items]) => {
            const [path, hash] = url.split('#');
            return <div key={title}>
                <h3>{title}</h3>
                <ul>{items.map(([label, image, material]) => <li key={label}>
                    <Link to={path + '?' + new URLSearchParams({ material }) + '#' + hash}>
                        <img src={images + image + '.webp'} alt="" width="350" height="350" loading="lazy" />
                        <span>{label}</span>
                    </Link>
                </li>)}</ul>
            </div>;
        })}</div>
    </section>;
}

function SellComparison() {
    return <section id="sell-comparison" className="sell-section" aria-labelledby="sell-comparison-title" tabIndex={-1}>
        <header><h2 id="sell-comparison-title">What Belongs Where?</h2><p>Choose the right route for your item and its condition.</p></header>
        <table className="sell-comparison-table" aria-labelledby="sell-comparison-title" role="table">
            <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Item or material</th>
                <th scope="col" role="columnheader"><Icon name="laptop" size={20} />Sell for reuse</th>
                <th scope="col" role="columnheader"><Icon name="recycle" size={20} />Sell for recycling</th>
            </tr></thead>
            <tbody role="rowgroup">{comparison.map(([icon, label, examples, reuse, scrap]) => <tr key={label} role="row">
                <th scope="row" role="rowheader"><span className="sell-comparison-item"><Icon name={icon} size={21} /><span>{label}<small>{examples}</small></span></span></th>
                <td role="cell"><span className="sell-comparison-label" aria-hidden="true">Reuse</span>{reuse || 'Not usually suitable'}</td>
                <td role="cell"><span className="sell-comparison-label" aria-hidden="true">Recycling</span>{scrap}</td>
            </tr>)}</tbody>
        </table>
    </section>;
}

function SellRecommendation() {
    const [choice, setChoice] = useState(0);
    const [, icon, title, description, url] = recommendations[choice];

    return <section className="sell-recommendation sell-section" aria-labelledby="sell-recommendation-title">
        <header><h2 id="sell-recommendation-title">Not sure where to sell?</h2><p>Tell us what you have to find the right form.</p></header>
        <fieldset><legend>What do you have?</legend>
            {recommendations.map(([label], index) => <label key={label}>
                <input type="radio" name="sell-route" checked={choice === index} onChange={() => setChoice(index)} />{label}
            </label>)}
        </fieldset>
        <div className="sell-recommendation-result">
            <div aria-live="polite"><Icon name={icon} size={26} /><span><strong>{title}</strong><small>{description}</small></span></div>
            {url.startsWith('#') ? <a className="sell-button" href={url}>View Guide <Icon name="arrow" size={18} /></a>
                : <SellLink to={url}>Continue</SellLink>}
        </div>
    </section>;
}

export default function Sell() {
    return <div className="sell-page">
        <SellHero />
        <SellOptions />
        <ul className="sell-benefits shell" aria-label="Selling benefits">
            {benefits.map(([icon, label]) => <li key={label}><Icon name={icon} size={23} />{label}</li>)}
        </ul>
        <div className="sell-sections shell">
            <SellCategories />
            <SellComparison />
            <SellRecommendation />
            <section className="sell-section sell-recovery" aria-labelledby="sell-recovery-title">
                <header><h2 id="sell-recovery-title">How Recyclo Handles Your Items</h2><p>From sorting through reuse, recovery and responsible disposal.</p></header>
                <ol>{recovery.map(([image, icon, title, description]) => <li key={image}>
                    <img src={images + image + '.webp'} alt="" width="720" height="480" loading="lazy" />
                    <div><h3><Icon name={icon} size={20} />{title}</h3><p>{description}</p></div>
                </li>)}</ol>
            </section>
            <section className="sell-ready" aria-labelledby="sell-ready-title">
                <img src={images + 'ready-to-sell.webp'} alt="" loading="lazy" />
                <div><h2 id="sell-ready-title">Ready to Sell Your Items?</h2>
                    <p>Get a valuation for your used devices or recoverable scrap.</p>
                    <div className="sell-ready-actions"><SellLink to={reuseUrl}>Sell a Device</SellLink><SellLink to={scrapUrl} secondary>Sell Waste</SellLink></div>
                </div>
            </section>
            <section className="sell-faq sell-section" aria-labelledby="sell-faq-title">
                <header><h2 id="sell-faq-title">Frequently Asked Questions</h2></header>
                {faqs.map(([title, answer]) => <details key={title} name="sell-faq">
                    <summary>{title}<Icon name="down" size={17} /></summary><p>{answer}</p>
                </details>)}
            </section>
        </div>
    </div>;
}
