import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

const offers = [
    ['Raw Materials Deals', 'Browse recycled metals, plastics, and more.', 'Shop Recovered Materials', '/shop/raw-materials', 'home/offers/raw-material-deals.webp'],
    ['Refurbished Device Deals', 'Explore devices ready for reuse.', 'Shop Refurbished Devices', '/shop/refurbished', 'home/offers/refurbished-deals.webp'],
    ['Recycled Products', 'Find everyday goods made from recovered materials.', 'Shop Recycled Products', '/shop/recycled-products', 'home/offers/recycled-products-deals.webp'],
    ['Recovered Materials Supply', 'Source recovered materials in bulk.', 'Request Pricing', '/businesses/bulk-order', 'home/sorted-recovered-materials.webp'],
    ['Corporate & Institutional Plans', 'Arrange collection around your operations.', 'Talk to Our Team', '/businesses', 'home/offers/institutional-collection.webp'],
];

const categories = [
    ['Recovered Materials', 'layers', '/shop/raw-materials'],
    ['Refurbished Devices', 'laptop', '/shop/refurbished'],
    ['Recycled Products', 'bag', '/shop/recycled-products'],
    ['Sell Electronics', 'mobile', '/sell#electronics-valuation'],
    ['Sell E-Waste', 'recycle', '/sell-waste'],
    ['Request a Pickup', 'calendar', '/pickup'],
    ['Bulk Collection', 'truck', '/pickup?type=bulk'],
    ['Bulk Material Orders', 'boxes', '/businesses/bulk-order'],
    ['Track a Request', 'pin', '/tracking'],
];

const resources = [
    {
        title: 'A Guide to Responsible E-Waste Disposal',
        poster: 'home/electronics-collection.webp',
        video: 'responsible-e-waste',
        summary: 'Set aside your old electronics, request a pickup, and follow your request using its reference.',
        to: '/process', action: 'Explore the process',
    },
    {
        title: 'Choosing Refurbished Devices for Your Business',
        poster: 'home/refurbished-laptops.webp',
        video: 'choose-refurbished',
        summary: 'Check the specifications, compare condition and prices, and choose equipment that suits your team.',
        to: '/shop/refurbished', action: 'Shop refurbished devices',
    },
    {
        title: 'How Recyclo Keeps Materials in Use',
        poster: 'home/disposal/recovered-metals.webp',
        video: 'materials-in-use',
        summary: 'Assess devices for reuse, sort recoverable materials, and put them back into circulation.',
        to: '/about', action: 'About Recyclo',
    },
];

export function HomeOffers() {
    return <section id="offers" className="home-reference-offers" aria-labelledby="offers-title">
        <header>
            <h2 className="home-section-title" id="offers-title">Unlock Value in Every Purchase.</h2>
            <p className="home-section-intro">Discover quality recycled materials, refurbished electronics, sustainable products and exclusive bulk deals.</p>
        </header>
        <div className="home-offer-cards">{offers.map(([title, description, action, to, image]) => <article key={title} data-home-card data-home-reveal>
            <img src={'/images/' + image} alt="" loading="lazy" decoding="async" />
            <div><h3>{title}</h3><p>{description}</p><Link to={to}>{action}<Icon name="arrow" size={15} /></Link></div>
        </article>)}</div>
    </section>;
}

export function HomeCategories() {
    return <section id="materials" className="home-reference-categories" aria-labelledby="home-categories-title">
        <h2 id="home-categories-title" className="home-section-title">Explore Our Categories & Services</h2>
        <p className="home-section-intro">Sell, buy, recover, and manage e-waste in one place.</p>
        <ul>{categories.map(([label, icon, to]) => <li key={label} data-home-card data-home-reveal>
            <Link to={to}><Icon name={icon} size={30} />{label}</Link>
        </li>)}</ul>
    </section>;
}

export function HomeInsights() {
    return <section className="home-insights" aria-labelledby="home-insights-title">
        <header>
            <h2 className="home-section-title" id="home-insights-title">Insights & Resources</h2>
            <Link className="home-action home-action-primary" to="/help">View Resources <Icon name="arrow" size={16} /></Link>
        </header>
        <div className="home-insight-cards">{resources.map(({ title, poster, video, summary, to, action }) => (
            <article key={video} className="home-resource-card" data-home-card data-home-reveal>
                <video controls playsInline preload="none" poster={'/images/' + poster} aria-label={title}>
                    <source src={'/videos/home/' + video + '.mp4'} type="video/mp4" />
                </video>
                <div>
                    <h3>{title}</h3>
                    <p>{summary}</p>
                    <Link to={to}>{action} <Icon name="arrow" size={16} /></Link>
                </div>
            </article>
        ))}</div>
    </section>;
}

export function HomeAboutBanner() {
    return <section className="home-about-banner" aria-labelledby="home-about-title" data-parallax="42">
        <img className="home-about-landscape" src="/images/about/circular-future-forest.webp" alt=""
            width="2172" height="724" loading="lazy" decoding="async" />
        <div className="home-about-copy">
            <p className="home-about-eyebrow"><Icon name="leaf" size={16} /> Our Impact <Icon name="leaf" size={16} /></p>
            <h2 id="home-about-title">A Cleaner Planet<br /> with a Circular Future</h2>
            <p>Turn e-waste into valuable resources and help build a sustainable tomorrow.</p>
            <Link className="home-action home-about-link" to="/about">Learn More About Recyclo <Icon name="arrow" size={18} /></Link>
        </div>
    </section>;
}
