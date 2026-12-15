import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import BrandMark from '../components/layout/BrandMark';
import './sell-hero.css';

const highlights = [
    ['rupee', 'Clear Valuations', 'Pricing based on item condition, material and quantity.'],
    ['truck', 'Pickup for Eligible Items', 'Share your PIN code to check pickup availability.'],
    ['leaf', 'Reuse & Recycling', 'Suitable devices are refurbished and materials are recovered.'],
];

const categories = [
    ['Laptops', 'device-laptop'],
    ['Phones', 'device-smartphone'],
    ['Metal', 'waste-metals'],
    ['Plastic', 'waste-plastics'],
];

const process = [
    ['shieldCheck', 'Item Assessment'],
    ['wrench', 'Repair & Refurbishment'],
    ['layers', 'Material Recovery'],
    ['recycle', 'Responsible Disposal'],
];

export default function SellHero({ electronicsUrl, wasteUrl }) {
    return <section className="sell-hero" aria-labelledby="sell-title">
        <svg className="sell-hero-recycle" viewBox="0 0 100 100" aria-hidden="true">
            {[0, 120, 240].map(angle => <g key={angle} transform={`rotate(${angle} 50 53)`}>
                <path className="sell-hero-recycle-fold" d="M15 29 27 9a9 9 0 0 1 15 0l9 14-10 17Z" />
                <path d="M34 4h24a9 9 0 0 1 8 4l7 12 9-5-9 22-24-1 9-6-12-19c-3-5-7-7-12-7Z" />
            </g>)}
        </svg>
        <div className="shell sell-hero-inner">
            <header className="sell-hero-copy">
                <div className="sell-hero-eyebrow"><span><Icon name="recycle" size={21} /> Sell Waste &amp; Electronics</span></div>
                <h1 id="sell-title">Turn Used Electronics <em>and Waste into Value <Icon name="sprout" size={42} /></em></h1>
                <p>Request a valuation for used electronics or recoverable waste and check pickup availability for your PIN code.</p>
            </header>

            <div className="sell-hero-stage">
                <div className="sell-hero-scene">
                    <img className="sell-hero-photo" src="/images/sell/sell-hero-electronics.webp" alt=""
                        width="1400" height="467" fetchPriority="high" />
                    <div className="sell-hero-screen">
                        <div className="sell-hero-screen-preview" aria-hidden="true">
                            <span className="sell-hero-screen-brand"><BrandMark standalone /> Recyclo</span>
                            <strong>Sell Waste &amp; Electronics</strong>
                            <ul>
                                {categories.map(([name, photo]) => <li key={name}>
                                    <img src={`/images/sell/guide/${photo}.webp`} alt="" />
                                    <span>{name}</span>
                                </li>)}
                            </ul>
                        </div>
                        <div className="sell-hero-screen-actions">
                            <Link className="sell-hero-screen-link" to={wasteUrl}><Icon name="recycle" /> Sell Waste</Link>
                            <Link className="sell-hero-screen-link sell-hero-screen-link-primary" to={electronicsUrl}><Icon name="laptop" /> Sell Electronics</Link>
                        </div>
                    </div>
                </div>
                <ul className="sell-hero-highlights" aria-label="Selling with Recyclo">
                    {highlights.map(([icon, title, description]) => <li key={title}>
                        <span className="sell-hero-highlight-icon"><Icon name={icon} size={30} /></span>
                        <div><strong>{title}</strong><p>{description}</p></div>
                    </li>)}
                </ul>
            </div>

            <ul className="sell-hero-process" aria-label="How Recyclo handles items">
                {process.map(([icon, title]) => <li key={title}><Icon name={icon} size={24} /> {title}</li>)}
            </ul>
        </div>
    </section>;
}
