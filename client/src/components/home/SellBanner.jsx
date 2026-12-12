import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

export default function SellBanner() {
    return <section className="home-sell" aria-labelledby="home-sell-title">
        <div className="home-sell-copy" data-home-reveal>
            <h2 id="home-sell-title">Find out what your waste is <em>worth.</em></h2>
            <p>Get a valuation for unwanted electronics or recyclable materials. Share the material type, estimated quantity, and collection PIN code.</p>
            <Link className="home-action home-action-primary" to="/sell-waste">Request a valuation <Icon name="arrow" size={18} /></Link>
        </div>
        <div className="home-sell-media">
            <img src="/images/home/waste-valuation.webp"
                alt="An old Wi-Fi router, phone, and cables set aside for recycling" width="1440" height="960" loading="lazy" />
        </div>
    </section>;
}
