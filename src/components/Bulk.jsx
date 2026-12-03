import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function Bulk() {
    return <section id="bulk" className="bulk" data-home-reveal>
        <img src="/images/truck.webp" alt="Green recycling collection truck" loading="lazy" />
        <div>
            <h2>Request <em>Bulk Collection</em></h2>
            <p>Have a larger quantity? Arrange collection enquiries for businesses, institutions and bulk suppliers.</p>
            <Link className="lime" to="/pickup">Request Bulk Collection <Icon name="arrow" /></Link>
        </div>
    </section>;
}
