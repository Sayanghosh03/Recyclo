import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

export default function Hero() {
    return <section className="home-hero" aria-labelledby="hero-title" data-parallax="126">
        <img className="home-parallax-image" src="/images/home/electronics-workshop.webp"
            alt="" width="1920" height="640" fetchPriority="high" />
        <div className="home-hero-copy">
            <h1 id="hero-title">Give waste a<br /><em>second life.</em></h1>
            <p className="home-hero-description">Sell unwanted electronics or shop recovered materials and refurbished devices.</p>
            <div className="home-actions">
                <Link className="home-action home-action-primary" to="/#categories">Shop marketplace <Icon name="arrow" size={18} /></Link>
                <Link className="home-action home-action-secondary" to="/sell-waste">Sell Waste <Icon name="arrow" size={18} /></Link>
            </div>
        </div>
        <a className="home-hero-explore" href="#offers">
            <span>Explore offers</span><Icon name="down" size={18} />
        </a>
    </section>;
}
