import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

export default function BusinessBanner() {
    return <section id="bulk" className="home-business" aria-labelledby="home-business-title">
        <div className="home-business-media">
            <img src="/images/home/bulk-collection-truck.webp" alt="Green and white Recyclo collection truck"
                width="1672" height="941" loading="lazy" decoding="async" />
        </div>
        <div className="home-business-copy" data-home-reveal>
            <p className="home-kicker"><Icon name="truck" size={19} /> For businesses and institutions</p>
            <h2 id="home-business-title">Book a Bulk Pickup / Request Collection</h2>
            <p>Request a one-time pickup online or speak with our team to arrange recurring collection under an agreement.</p>
            <div className="home-actions">
                <Link className="home-action home-action-primary" to="/pickup?type=bulk">Request bulk collection <Icon name="arrow" size={18} /></Link>
                <Link className="home-action home-action-secondary" to="/contact?topic=Collection+agreement">Discuss an agreement</Link>
            </div>
        </div>
    </section>;
}
