import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import './sell.css';

const images = '/images/sell/';
const reuseUrl = '/sell-electronics#electronics-valuation';
const scrapUrl = '/sell-waste#sell-waste-form';

const photos = {
    laptop: {
        file: 'repairable-laptop', alt: 'A technician working on an opened laptop on a wooden bench',
        source: 'Laptop_Repair.jpg', author: 'Augustin Wafflart', license: 'BY 4.0',
    },
    boards: {
        file: 'recovered-circuit-boards', alt: 'A close-up of recovered circuit boards and electronic components',
        source: 'Recycled_Electronics_-_Circuit_Boards_(48659415958).jpg', author: 'Tony Webster', license: 'BY 2.0',
    },
    repair: {
        file: 'electronics-repair-bench', alt: 'A repairer working at a bench with electronics and tools',
        source: 'Electronics_Repair_Workbench.jpg', author: '10kdollz', license: 'BY-SA 4.0',
    },
    scrap: {
        file: 'electronic-scrap', alt: 'Discarded wiring, power supplies and circuit boards in Bengaluru',
        source: 'India_Victor_Grigas_2011-13.jpg', author: 'Victor Grigas', license: 'BY-SA 3.0',
    },
    workshop: {
        file: 'selling-hero', alt: 'A repairer inspects a speaker in a workshop in Varanasi',
        source: 'India_-_Varanasi_speaker_repair_-_0521.jpg', author: 'Jorge Royan', license: 'BY-SA 3.0',
    },
};

const steps = [
    ['grid', 'Choose an item', 'Select an item or material'],
    ['list', 'Describe its condition', 'Share the model or quantity'],
    ['rupee', 'Get a valuation', 'Review your quote'],
    ['truck', 'Arrange pickup', 'Confirm pickup if available'],
];

const options = [
    {
        id: 'reuse', icon: 'laptop', title: 'Sell Used Electronics', url: reuseUrl,
        description: 'Get a valuation for working or repairable electronics.',
        photo: photos.repair, eligibilityLabel: 'Check Eligible Types', eligibilityId: 'sell-eligible-electronics',
        valuation: 'We consider the model, condition, repair potential and resale demand.',
    },
    {
        id: 'scrap', icon: 'recycle', title: 'Sell Waste & Scrap', url: scrapUrl,
        description: 'Get a recycling valuation for scrap and electronics beyond repair.',
        photo: photos.scrap, eligibilityLabel: 'Accepted Waste Types', eligibilityId: 'sell-accepted-waste',
        valuation: 'We consider the material type, quality and quantity or weight.',
    },
];

const categoryGroups = {
    reuse: {
        title: 'Electronics for reuse', description: 'Choose this route for working or repairable items.',
        items: [
            ['laptop', 'Laptops', 'Laptop'], ['mobile', 'Phones', 'Smartphone'],
            ['mobile', 'Tablets', 'Tablet'], ['monitor', 'Desktop computers', 'Desktop computer'],
            ['bolt', 'Tube lights & LEDs', 'Tube light / LED light'], ['chip', 'SMPS & power supplies', 'SMPS / Power supply'],
            ['coil', 'Adapters & chargers', 'Adapter / Charger'], ['package', 'Other electronics', 'Other electronics'],
        ],
    },
    scrap: {
        title: 'Materials for recycling', description: 'Choose this route for items beyond repair and recoverable scrap.',
        items: [
            ['monitor', 'Computers beyond repair', 'Computers & Laptops'], ['mobile', 'Damaged phones & tablets', 'Mobile Devices'],
            ['chip', 'Circuit boards & loose parts', 'Electronic Components'], ['metal', 'Metals & cables', 'Metals'],
            ['bottle', 'Plastics', 'Plastics'], ['package', 'Other scrap', 'Other Scrap'],
        ],
    },
};

const comparison = [
    ['laptop', 'Laptops & Computers', 'Laptops, desktops and all-in-ones', 'If working or repairable', 'If beyond repair'],
    ['mobile', 'Phones & Tablets', 'Smartphones, tablets and e-readers', 'If working or repairable', 'If beyond repair'],
    ['bolt', 'Lighting & Electrical', 'LED tube lights, drivers and fixtures', 'If working or repairable', 'Ask us about damaged or fluorescent tubes', '/contact'],
    ['coil', 'Power Supplies & Accessories', 'SMPS units, adapters, chargers and peripherals', 'If working or repairable', 'If damaged beyond repair or unusable'],
    ['headset', 'Household & Other Electronics', 'Fans, speakers, routers, TVs and small appliances', 'If working or repairable', 'If beyond repair'],
    ['chip', 'Parts & Components', 'Circuit boards, drives and spare parts', 'If a working or repairable assembly', 'Loose or unusable parts for material recovery'],
    ['layers', 'Metals, Plastics & Other Scrap', 'Metal offcuts, plastics, scrap wires and mixed e-waste', '', 'Recoverable scrap, typically valued by weight'],
];

const recommendations = [
    ['A working or repairable electronic device', 'laptop', 'Sell Used Electronics', 'Your item may have more value if it can be reused or refurbished.', reuseUrl],
    ['A device beyond repair', 'recycle', 'Sell Waste & Scrap', 'Get a valuation for the device and its recoverable materials.', scrapUrl],
    ['Electronic parts or material scrap', 'recycle', 'Sell Waste & Scrap', 'Choose a material and share the quantity or estimated weight.', scrapUrl],
    ['I’m not sure', 'help', 'Compare Selling Options', 'Use the item guide to see which route fits what you have.', '#sell-comparison'],
];

const recovery = [
    ['sorting', 'recycle', 'Sorting', 'We check and separate items by type and condition.'],
    ['refurbishment', 'wrench', 'Refurbishment', 'Suitable devices are tested, repaired and prepared for reuse.'],
    ['material-recovery', 'package', 'Material Recovery', 'Recyclable metals, plastics and other materials are separated for recovery.'],
    ['responsible-disposal', 'shieldCheck', 'Responsible Disposal', 'Residual waste is sent for appropriate treatment or disposal.'],
];

const faqs = [
    ['What’s the difference between selling electronics and selling scrap?', 'Use Sell Used Electronics for working or repairable items that could be reused, including tube lights, SMPS units, adapters and appliances. Use Sell Waste & Scrap for equipment beyond repair, loose components and recoverable materials.'],
    ['Can I sell damaged or non-working devices?', 'Yes. Choose Sell Used Electronics if the device can be repaired, or Sell Waste & Scrap if it is beyond repair. Ask the collection team about damaged fluorescent tubes and other items that may need special handling.'],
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
        <div className="sell-hero-main shell">
            <div className="sell-hero-copy">
                <h1 id="sell-title"><span>Choose the Right</span>{' '}<span>Way to <em>Sell</em></span></h1>
                <p>Get a valuation for electronics that can be reused or repaired, or for scrap that can be recycled.</p>
                <a className="sell-button" href="#sell-options">Explore Selling Options <Icon name="arrow" size={19} /></a>
            </div>
            <div className="sell-hero-media">
                <img className="sell-hero-reuse" src={images + photos.laptop.file + '.webp'} alt={photos.laptop.alt} width="940" height="940" fetchPriority="high" />
                <img className="sell-hero-scrap" src={images + photos.boards.file + '.webp'} alt={photos.boards.alt} width="660" height="640" />
                <span className="sell-hero-symbol"><Icon name="recycle" size={44} /></span>
            </div>
        </div>
        <ol className="sell-steps shell" aria-label="How to sell on Recyclo">
            {steps.map(([icon, title, description], index) => <li key={title} data-valuation={index === 2}>
                <span className="sell-step-icon"><Icon name={icon} size={22} /></span>
                <span><strong>{title}</strong><small>{description}</small></span>
            </li>)}
        </ol>
    </section>;
}

function SellOptions() {
    return <section className="sell-options shell" id="sell-options" aria-label="Ways to sell" tabIndex={-1}>
        {options.map(({ id, icon, title, url, description, photo, eligibilityId, eligibilityLabel, valuation }) => <article key={id} data-option={id}>
            <header className="sell-option-header">
                <span><Icon name={icon} size={30} /></span>
                <div><h2>{title}</h2><p>{description}</p></div>
            </header>
            <div className="sell-option-body">
                <div className="sell-option-media">
                    <img src={images + photo.file + '.webp'} alt={photo.alt} width="800" height="500" decoding="async" />
                    {id === 'reuse' && <span className="sell-value-badge"><Icon name="award" size={14} /> Higher Value</span>}
                </div>
                <div className="sell-option-copy">
                    <h3>How we value it</h3>
                    <p>{valuation}</p>
                </div>
            </div>
            <div className="sell-actions">
                <SellLink to={url}>{title}</SellLink>
                <a className="sell-button sell-button-secondary" href={'#' + eligibilityId}>{eligibilityLabel}</a>
            </div>
        </article>)}
    </section>;
}

function SellCategories() {
    return <section className="sell-categories" aria-labelledby="sell-category-title">
        <header><h2 id="sell-category-title">What can you sell on Recyclo?</h2>
            <a href="#sell-comparison">Compare selling options <Icon name="arrow" size={16} /></a>
        </header>
        <div className="sell-category-groups">{options.map(({ id, icon, url, eligibilityId }) => {
            const { title, description, items } = categoryGroups[id];
            const [path, hash] = url.split('#');
            return <section key={id} id={eligibilityId} data-option={id} tabIndex={-1} aria-labelledby={eligibilityId + '-title'}>
                <div className="sell-category-heading">
                    <span><Icon name={icon} size={23} /></span>
                    <div><h3 id={eligibilityId + '-title'}>{title}</h3><p>{description}</p></div>
                </div>
                <ul>{items.map(([itemIcon, label, material]) => <li key={label}>
                    <Link to={path + '?' + new URLSearchParams({ material }) + '#' + hash}>
                        <Icon name={itemIcon} size={18} /><span>{label}</span><Icon name="arrow" size={14} />
                    </Link>
                </li>)}</ul>
            </section>;
        })}</div>
    </section>;
}

function ComparisonChoice({ label, guidance, reviewUrl }) {
    return <>
        <span className="sell-comparison-label" aria-hidden="true">{label}</span>
        <span className="sell-comparison-choice">
            {guidance ? <span className="sell-comparison-status" data-review={reviewUrl ? '' : undefined}><Icon name={reviewUrl ? 'help' : 'check'} size={12} /></span>
                : <span className="sell-comparison-dash" aria-hidden="true">—</span>}
            {reviewUrl ? <Link to={reviewUrl}>{guidance}</Link> : <span>{guidance || 'Not applicable'}</span>}
        </span>
    </>;
}

function SellComparison() {
    return <section id="sell-comparison" className="sell-section" aria-labelledby="sell-comparison-title" tabIndex={-1}>
        <header><h2 id="sell-comparison-title">What Belongs Where?</h2><p>Find your item and use its condition to choose reuse or recycling.</p></header>
        <table className="sell-comparison-table" aria-labelledby="sell-comparison-title" role="table">
            <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Item or material</th>
                <th scope="col" role="columnheader"><span className="sell-comparison-item"><Icon name="laptop" size={24} /><span>Sell for reuse<small>Working or repairable electronics</small></span></span></th>
                <th scope="col" role="columnheader"><span className="sell-comparison-item"><Icon name="recycle" size={24} /><span>Sell for recycling<small>Electronics beyond repair and recoverable scrap</small></span></span></th>
            </tr></thead>
            <tbody role="rowgroup">{comparison.map(([icon, label, examples, reuse, scrap, reviewUrl]) => <tr key={label} role="row">
                <th scope="row" role="rowheader"><span className="sell-comparison-item"><Icon name={icon} size={21} /><span>{label}<small>{examples}</small></span></span></th>
                <td role="cell"><ComparisonChoice label="Reuse" guidance={reuse} /></td>
                <td role="cell"><ComparisonChoice label="Recycling" guidance={scrap} reviewUrl={reviewUrl} /></td>
            </tr>)}</tbody>
        </table>
    </section>;
}

function SellRecommendation() {
    const [choice, setChoice] = useState(0);
    const [, icon, title, description, url] = recommendations[choice];

    return <section className="sell-recommendation sell-section" aria-labelledby="sell-recommendation-title">
        <header><span className="sell-recommendation-icon"><Icon name="signpost" size={25} /></span>
            <h2 id="sell-recommendation-title">Not sure where to sell?</h2><p>Answer a quick question and we’ll recommend the right option for you.</p>
        </header>
        <fieldset><legend>What do you have?</legend>
            {recommendations.map(([label], index) => <label key={label}>
                <input type="radio" name="sell-route" checked={choice === index} onChange={() => setChoice(index)} />{label}
            </label>)}
        </fieldset>
        <div className="sell-recommendation-result">
            <div className="sell-recommendation-caption"><span aria-hidden="true">✦</span> Recommended for you</div>
            <div className="sell-recommendation-choice" aria-live="polite"><Icon name={icon} size={30} /><span><strong>{title}</strong><small>{description}</small></span></div>
            {url.startsWith('#') ? <a className="sell-button" href={url}>View Guide <Icon name="arrow" size={18} /></a>
                : <SellLink to={url}>Continue</SellLink>}
        </div>
    </section>;
}

function SellPhotoCredits() {
    return <details className="sell-photo-credits">
        <summary>Photo credits</summary>
        <ul>{Object.values(photos).map(({ source, author, license }) => <li key={source}>
            <a href={'https://commons.wikimedia.org/wiki/File:' + source}>{author}</a>
            {author === 'Jorge Royan' && <> · <a href="https://www.royan.com.ar/">Photographer’s website</a></>}
            {' · '}<a href={'https://creativecommons.org/licenses/' + license.toLowerCase().replace(' ', '/') + '/'}>CC {license}</a> · Cropped and resized
        </li>)}</ul>
    </details>;
}

export default function Sell() {
    return <div className="sell-page">
        <SellHero />
        <SellOptions />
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
                <div className="sell-ready-copy"><h2 id="sell-ready-title">Ready to Sell Your Items?</h2>
                    <p>Choose a valuation for a working or repairable device, or get a quote for recyclable waste and scrap.</p>
                    <div className="sell-actions"><SellLink to={reuseUrl}>Sell Used Electronics</SellLink><SellLink to={scrapUrl} secondary>Sell Waste &amp; Scrap</SellLink></div>
                </div>
                <img src={images + photos.workshop.file + '.webp'} alt={photos.workshop.alt} width="1400" height="1110" loading="lazy" />
            </section>
            <section className="sell-faq sell-section" aria-labelledby="sell-faq-title">
                <header><h2 id="sell-faq-title">Frequently Asked Questions</h2></header>
                {faqs.map(([title, answer]) => <details key={title} name="sell-faq">
                    <summary>{title}<Icon name="down" size={17} /></summary><p>{answer}</p>
                </details>)}
            </section>
            <SellPhotoCredits />
        </div>
    </div>;
}
