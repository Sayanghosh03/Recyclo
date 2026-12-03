import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

export default function Hero() {
    return <section className="home-hero" aria-labelledby="hero-title" data-parallax="126">
        <img className="home-parallax-image" src="/images/home/electronics-workshop-hd.webp"
            alt="" width="2172" height="724" fetchPriority="high" />
        <div className="home-hero-copy">
            <h1 id="hero-title">
                <span>Turn Recoverable</span>{' '}
                <span>Waste into</span>{' '}
                <em>Valuable Resources.</em>
            </h1>
            <p className="home-hero-description">Sell your unwanted electronics and explore recovered materials for your business.</p>
            <div className="home-actions">
                <Link className="home-action home-action-primary" to="/sell-waste"><Icon name="recycle" size={19} /> Sell Waste <Icon name="arrow" size={18} /></Link>
                <Link className="home-action home-action-secondary" to="/shop"><Icon name="cart" size={19} /> Shop Materials <Icon name="arrow" size={18} /></Link>
            </div>
        </div>
        <a className="home-hero-explore" href="#offers">
            <span>Explore offers</span><Icon name="down" size={18} />
        </a>
    </section>;
}
