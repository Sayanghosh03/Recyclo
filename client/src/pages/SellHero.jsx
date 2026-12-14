import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import BrandMark from '../components/layout/BrandMark';
import './sell-hero.css';

const highlights = [
    ['rupee', 'Clear Valuations', 'Pricing based on item condition, material and quantity.'],
    ['truck', 'Pickup for Eligible Items', 'Share your PIN code to check pickup availability.'],
    ['leaf', 'Reuse & Recycling', 'Suitable devices are refurbished and materials are recovered.'],
];

const devices = [
    ['Laptops', 'device-laptop'],
    ['Phones', 'device-smartphone'],
    ['Computers', 'device-desktop'],
    ['Consoles', 'device-console'],
    ['Audio', 'device-headphones'],
];

const process = [
    ['shieldCheck', 'Item Assessment'],
    ['wrench', 'Repair & Refurbishment'],
    ['layers', 'Material Recovery'],
    ['recycle', 'Responsible Disposal'],
];

export default function SellHero({ valuationUrl }) {
    return <section className="sell-hero" aria-labelledby="sell-title">
        <div className="sell-hero-recycle" aria-hidden="true"><Icon name="recycle" size={256} /></div>
        <div className="shell sell-hero-inner">
            <header className="sell-hero-copy">
                <div className="sell-hero-eyebrow"><span><Icon name="recycle" size={21} /> Sell Waste &amp; Electronics</span></div>
                <h1 id="sell-title">Turn Your Used Electronics <em>and Waste into Value <Icon name="sprout" size={47} /></em></h1>
                <p>Get a valuation for used electronics or recoverable waste. We’ll assess what you have and confirm your options for pickup, reuse or recycling.</p>
                <div className="sell-hero-actions">
                    <Link className="sell-button" to="#sell-options"><Icon name="recycle" size={20} /> Choose What to Sell <Icon name="arrow" size={19} /></Link>
                    <Link className="sell-button sell-button-secondary" to="#sell-recovery">How It Works <Icon name="down" size={19} /></Link>
                </div>
            </header>

            <div className="sell-hero-stage">
                <div className="sell-hero-scene">
                    <img className="sell-hero-photo" src="/images/sell/sell-hero-electronics.webp" alt=""
                        width="1400" height="467" fetchPriority="high" />
                    <div className="sell-hero-screen">
                        <div className="sell-hero-screen-preview" aria-hidden="true">
                            <span className="sell-hero-screen-brand"><BrandMark standalone /> Recyclo</span>
                            <strong>Sell Your Electronics</strong>
                            <ul>
                                {devices.map(([name, photo]) => <li key={name}>
                                    <img src={`/images/sell/guide/${photo}.webp`} alt="" />
                                    <span>{name}</span>
                                </li>)}
                            </ul>
                        </div>
                        <Link className="sell-hero-screen-link" to={valuationUrl}>Get an electronics valuation <Icon name="arrow" size={14} /></Link>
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
