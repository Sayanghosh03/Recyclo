import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function Hero() {
    return <section className="hero" aria-labelledby="hero-title">
        <img src="/images/home/electronics-workshop.webp" alt="Laptops, phones and circuit boards on a workbench in an electronics recovery workshop" fetchPriority="high" />
        <div className="hero-copy">
            <h1 id="hero-title">Turn Recoverable<br />Waste into<br /><em>Valuable Resources.</em></h1>
            <p>Sell your unwanted electronics and explore recovered materials for your business.</p>
            <div className="hero-actions">
                <Link className="lime" to="/sell-waste"><Icon name="recycle" /> Sell Waste <Icon name="arrow" size={17} /></Link>
                <Link className="outline" to="/#materials"><Icon name="cart" /> Shop Materials <Icon name="arrow" size={17} /></Link>
            </div>
        </div>
    </section>;
}
