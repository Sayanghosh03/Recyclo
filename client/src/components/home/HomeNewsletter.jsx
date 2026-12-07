import { Link } from 'react-router-dom';
import Icon from '../common/Icon';
import NewsletterForm from '../common/NewsletterForm';

const highlights = [
    ['truck', 'Reliable Pickup', 'Choose a preferred collection date.', '/pickup'],
    ['shield', 'Clear Order Requests', 'Review your items before sending.'],
    ['sprout', 'Responsible Processing', 'See how Recyclo handles materials.', '/process'],
    ['headset', 'Dedicated Support', 'Get help with orders and pickups.', '/help'],
];

export default function HomeNewsletter({ onOpenCart }) {
    return <div className="shell home-newsletter">
        <section className="newsletter-banner" aria-labelledby="newsletter-heading">
            <span className="newsletter-illustration" aria-hidden="true">
                <Icon name="leaf" size={22} />
                <Icon name="mail" size={49} />
                <Icon name="leaf" size={25} />
            </span>
            <div>
                <h2 id="newsletter-heading">Stay Updated with Recyclo</h2>
                <p>Get the latest deals, new arrivals, and sustainability updates.</p>
            </div>
            <NewsletterForm />
        </section>
        <div className="newsletter-highlights">
            {highlights.map(([icon, title, description, to]) => {
                const label = <><Icon name={icon} size={29} />
                    <span><strong>{title}</strong><small>{description}</small></span></>;
                return to ? <Link to={to} key={title}>{label}</Link>
                    : <button type="button" key={title} aria-haspopup="dialog" aria-controls="cart-drawer" onClick={onOpenCart}>{label}</button>;
            })}
        </div>
    </div>;
}
