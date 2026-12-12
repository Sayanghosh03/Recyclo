import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

const benefits = [
    ['shieldCheck', 'Secure & safe handling'],
    ['recycle', 'Responsible recycling'],
    ['sprout', 'Maximum resource recovery'],
];

export default function Hero() {
    return <section className="home-curved-hero" aria-labelledby="hero-title">
        <div className="home-curved-copy">
            <h1 id="hero-title">
                Turn Your<br /> Recoverable Waste into<br /> <em>Valuable Resources.</em>
            </h1>
            <p className="home-hero-description">Safely recycle old laptops, phones, and other electronics. We collect e-waste and recover valuable materials for reuse.</p>
            <div className="home-actions">
                <Link className="home-action home-action-primary" to="/sell-waste">Sell Waste <Icon name="arrow" size={18} /></Link>
                <Link className="home-action home-action-secondary" to="/shop/raw-materials"><Icon name="layers" size={20} /> Shop Recovered Materials</Link>
            </div>
            <ul className="home-hero-benefits">{benefits.map(([icon, title]) => <li key={title}><span><Icon name={icon} size={22} /></span>{title}</li>)}</ul>
        </div>
        <div className="home-hero-curve">
            <img src="/images/home/electronics-workshop-hd.webp" alt="Used electronics and laptops at an e-waste recovery workshop"
                width="2172" height="724" fetchPriority="high" />
        </div>
    </section>;
}
