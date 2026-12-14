import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import BrandMark from '../components/layout/BrandMark';
import './business-hero.css';

const heroImages = '/images/business/';
const materials = [
    ['pellets', 'hero-green-pellets.webp'],
    ['copper', 'hero-copper-coils.webp'],
    ['aluminium', 'hero-aluminium-pieces.webp'],
];
const benefits = [
    ['shieldCheck', 'Documented Processes'],
    ['recycle', 'Resource Recovery'],
    ['sprout', 'Sustainable Supply'],
    ['users', 'Business Partnerships'],
];

function BusinessHeroArt() {
    return <div className="b2b-hero-art" aria-hidden="true">
        <div className="b2b-hero-orbit" />
        {materials.map(([material, photo]) => <div key={material} className={`b2b-hero-photo b2b-photo-${material}`}>
            <div className="b2b-photo-content"><img src={heroImages + photo} alt="" /></div>
        </div>)}
        <div className="b2b-hero-photo b2b-photo-truck">
            <div className="b2b-photo-content">
                <div className="b2b-truck-scene">
                    <img src={heroImages + 'hero-recycling-truck.webp'} alt="" fetchPriority="high" />
                    <div className="b2b-truck-logo">
                        <BrandMark standalone />
                        <span>Recyclo<small>Recycle · Recover · Reuse</small></span>
                    </div>
                </div>
            </div>
        </div>
        <div className="b2b-hero-photo b2b-photo-refurbished">
            <div className="b2b-photo-content">
                <img src={heroImages + 'hero-refurbished-products.webp'} alt="" />
                <span className="b2b-hero-photo-label"><Icon name="checkCircle" size={17} /> Refurbished Products</span>
            </div>
        </div>
        <div className="b2b-hero-photo b2b-photo-agreement">
            <div className="b2b-photo-content">
                <img src={heroImages + 'hero-supply-agreement.webp'} alt="" />
                <BrandMark standalone />
            </div>
        </div>
    </div>;
}

export default function BusinessHero({ enquiry, pickup, bulkOrder, materialCount, serviceCount, stepCount }) {
    const routes = [
        ['truck', 'Collection', 'Bulk waste pickup for offices, factories, campuses and institutions.', pickup],
        ['package', 'Ordering', 'Source recovered raw materials and refurbished products in bulk.', bulkOrder],
        ['file', 'Agreements', 'Set up long-term collection or supply partnerships for your business.', '#business-agreement'],
    ];
    const metrics = [
        ['layers', materialCount, 'Material Types'],
        ['buildings', serviceCount, 'Business Services'],
        ['file', stepCount, 'Steps from Enquiry to Reporting'],
        ['sprout', 'Pan-India', 'Business Enquiries'],
    ];

    return <section className="b2b-hero" aria-labelledby="business-title">
        <div className="shell b2b-hero-inner">
            <div className="b2b-hero-copy">
                <p className="b2b-hero-eyebrow">For Businesses &amp; Institutions</p>
                <h1 id="business-title">
                    <span>Turn Business</span>
                    <span>Waste into <em>Value <Icon name="sprout" size={48} /></em></span>
                </h1>
                <p className="b2b-hero-intro">Arrange bulk collection for all types of waste, source recovered materials and refurbished products, and set up long-term supply agreements.</p>
                <div className="b2b-hero-actions">
                    <Link to={enquiry} className="b2b-hero-start">Get Started <Icon name="arrow" size={21} /></Link>
                    <Link to="#business-capabilities" className="b2b-hero-view"><Icon name="grid" size={20} /> View Capabilities</Link>
                </div>
                <ul className="b2b-hero-benefits">
                    {benefits.map(([icon, title]) => <li key={title}><Icon name={icon} size={26} />{title}</li>)}
                </ul>
            </div>
            <div className="b2b-hero-visual">
                <BusinessHeroArt />
                <ul className="b2b-hero-routes" aria-label="Business services">
                    {routes.map(([icon, title, description, to]) => <li key={title}>
                        <Link to={to} className="b2b-hero-route">
                            <span className="b2b-hero-route-icon"><Icon name={icon} size={30} /></span>
                            <span className="b2b-hero-route-copy"><strong>{title}</strong><small>{description}</small></span>
                            <span className="b2b-hero-route-arrow"><Icon name="arrow" size={19} /></span>
                        </Link>
                    </li>)}
                </ul>
            </div>
        </div>
        <div className="b2b-hero-metrics">
            <svg className="b2b-hero-wave" viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true">
                <path className="b2b-hero-wave-lime" d="M0 64C220 3 423 18 646 54c265 34 480 1 794-54v170H0Z" />
                <path className="b2b-hero-wave-main" d="M0 78C227 27 421 32 662 64c278 33 476-2 778-43v149H0Z" />
                <path className="b2b-hero-wave-orange" d="M995 170c173-2 344-43 445-170v170Z" />
                <path className="b2b-hero-wave-tail" d="M1038 170c161-3 314-51 402-154v154Z" />
            </svg>
            <ul className="shell b2b-hero-metric-list">
                {metrics.map(([icon, value, title]) => <li key={title}>
                    <Icon name={icon} size={37} /><span><strong>{value}</strong><small>{title}</small></span>
                </li>)}
            </ul>
        </div>
    </section>;
}
