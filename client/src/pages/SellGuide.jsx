import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import { sellGuideGroups } from '../features/waste-listings/sellGuideItems';
import './sell.css';
import './sell-guide.css';

const images = '/images/sell/guide/';
const routes = [
    {
        title: 'Sell for Reuse',
        icon: 'laptop',
        image: 'electronics-resale-display',
        alt: 'Used laptop, phone and accessories on a workbench',
        description: 'Choose this route for working or repairable electronics. Share the model, what still works, and which accessories are included.',
        link: '/sell-electronics#electronics-valuation',
        action: 'Sell Used Electronics',
    },
    {
        title: 'Sell for Recycling',
        icon: 'recycle',
        image: 'process-recovery',
        alt: 'Sorted bins of recovered metals and plastics',
        description: 'Choose this route for items beyond repair and recoverable materials such as metal, paper, glass, and plastic. List each material and its estimated quantity.',
        link: '/sell-waste#sell-waste-form',
        action: 'Sell Waste & Scrap',
    },
];

const preparation = [
    ['zoom', 'Take clear photos', 'Show the whole item, its model label and any visible damage.'],
    ['list', 'Describe what you have', 'Share what works, any missing parts, and the number of items or estimated weight.'],
    ['truck', 'Check pickup options', 'Provide the collection PIN code. Ask about acceptance and pickup for unusual items first.'],
];

function GuideHero() {
    return <section className="sell-guide-hero" aria-labelledby="sell-guide-title">
        <div className="sell-guide-hero-copy">
            <Link className="sell-guide-back" to="/sell"><Icon name="left" size={16} /> Back to Selling Options</Link>
            <h1 id="sell-guide-title">What Belongs <em>Where?</em></h1>
            <p>From an old laptop to a box of glass jars, find the right way to sell what you have. Compare items by condition and see what to include in your valuation request.</p>
            <a className="sell-button" href="#sell-comparison">Compare Item Types <Icon name="down" size={17} /></a>
        </div>
        <img src={images + 'selling-guide-banner.webp'} alt="Used electronics beside separate trays of copper wire and circuit boards"
            width="1080" height="600" fetchPriority="high" />
    </section>;
}

function GuideRoutes() {
    return <section className="sell-section" aria-labelledby="sell-routes-title">
        <header><h2 id="sell-routes-title">Choose the Right Selling Route</h2></header>
        <div className="sell-guide-options">
            {routes.map(({ title, icon, image, alt, description, link, action }) => (
                <article key={title}>
                    <img src={images + image + '.webp'} alt={alt} loading="lazy" decoding="async" />
                    <div className="sell-guide-option-copy">
                        <h3><Icon name={icon} size={23} /> {title}</h3>
                        <p>{description}</p>
                        <Link to={link}>{action} <Icon name="arrow" size={17} /></Link>
                    </div>
                </article>
            ))}
        </div>
    </section>;
}

function ComparisonChoice({ label, guidance, reviewUrl }) {
    return <>
        <span className="sell-comparison-label" aria-hidden="true">{label}</span>
        {guidance ? <div className="sell-comparison-choice">
            <span className="sell-comparison-status" data-review={reviewUrl ? '' : undefined}>
                <Icon name={reviewUrl ? 'help' : 'check'} size={13} />
            </span>
            <span>{guidance}{reviewUrl && <Link to={reviewUrl}>Contact support <Icon name="chevronRight" size={13} /></Link>}</span>
        </div> : <abbr className="sell-comparison-na" title="Not applicable">N/A</abbr>}
    </>;
}

function SellComparison() {
    return <section id="sell-comparison" className="sell-section" aria-labelledby="sell-comparison-title" tabIndex={-1}>
        <header><h2 id="sell-comparison-title">Compare by Item Type</h2>
            <p>Find your item and check its condition. N/A means that selling route does not apply.</p>
        </header>
        <nav className="sell-guide-jump" aria-label="Jump to an item group">
            {sellGuideGroups.map(({ id, icon, title }) => (
                <a key={id} href={`#${id}`}><Icon name={icon} size={18} /> {title}</a>
            ))}
        </nav>
        <table className="sell-comparison-table" aria-labelledby="sell-comparison-title" role="table">
            <thead role="rowgroup"><tr role="row">
                <th scope="col" role="columnheader">Item or Material</th>
                <th scope="col" role="columnheader"><span className="sell-comparison-item">
                    <Icon name="laptop" size={23} /><span>Sell for Reuse<small>Working or repairable electronics</small></span>
                </span></th>
                <th scope="col" role="columnheader"><span className="sell-comparison-item">
                    <Icon name="recycle" size={23} /><span>Sell for Recycling<small>Items beyond repair and recoverable materials</small></span>
                </span></th>
            </tr></thead>
            {sellGuideGroups.map(({ id, icon, title, items }) => (
                <tbody key={id} role="rowgroup" aria-labelledby={id}>
                    <tr className="sell-comparison-group" role="row"><th id={id} colSpan={3} scope="rowgroup" role="rowheader">
                        <span className="sell-comparison-item"><Icon name={icon} size={19} /> {title}</span>
                    </th></tr>
                    {items.map(([photo, label, examples, reuse, scrap, reviewUrl]) => <tr key={label} role="row">
                        <th scope="row" role="rowheader">
                            <span className="sell-comparison-item">
                                <img src={images + photo + '.webp'} alt="" width="60" height="48" loading="lazy" decoding="async" />
                                <span>{label}<small>{examples}</small></span>
                            </span>
                        </th>
                        <td role="cell"><ComparisonChoice label="Reuse" guidance={reuse} /></td>
                        <td role="cell"><ComparisonChoice label="Recycling" guidance={scrap} reviewUrl={reviewUrl} /></td>
                    </tr>)}
                </tbody>
            ))}
        </table>
    </section>;
}

function GuidePreparation() {
    return <section className="sell-guide-preparation" aria-labelledby="sell-guide-preparation-title">
        <img src={images + 'ready-for-collection.webp'} alt="Used electronics being packed for pickup"
            width="900" height="600" loading="lazy" decoding="async" />
        <div className="sell-guide-preparation-copy">
            <h2 id="sell-guide-preparation-title">Before You Request a Valuation</h2>
            <ul>{preparation.map(([icon, title, text]) => <li key={title}>
                <span><Icon name={icon} size={21} /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
            </li>)}</ul>
            <div className="sell-actions">
                {routes.map(({ title, link, action }, index) => <Link key={title} to={link}
                    className={index === 0 ? 'sell-button' : 'sell-button sell-button-secondary'}>
                    {action} <Icon name="arrow" size={17} />
                </Link>)}
            </div>
        </div>
    </section>;
}

export default function SellGuide() {
    return <div className="sell-page">
        <div className="shell sell-sections sell-guide">
            <GuideHero />
            <GuideRoutes />
            <SellComparison />
            <GuidePreparation />
        </div>
    </div>;
}
