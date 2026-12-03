import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

const actions = [
    { label: 'Sell electronics', icon: 'chip', to: '/sell-electronics' },
    { label: 'Get a scrap valuation', icon: 'recycle', to: '/sell-waste' },
    { label: 'Arrange a bulk pickup', icon: 'truck', to: '/pickup?type=bulk' },
    { label: 'Discuss an agreement', icon: 'file', to: '/contact?topic=Collection+agreement' },
];

export default function RecoveryActions() {
    return <section className="home-recovery" aria-labelledby="home-recovery-title" data-home-reveal>
        <h2 id="home-recovery-title" className="home-section-title">Ready to clear out your old electronics?</h2>
        <p className="home-section-intro">Find out what your devices or e-waste are worth, or set up a collection for your business.</p>
        <ul className="home-recovery-actions">
            {actions.map(({ label, icon, to }) => <li key={to}>
                <Link className="home-recovery-link" to={to}>
                    <Icon name={icon} size={32} /> {label}
                </Link>
            </li>)}
            <li>
                <a className="home-recovery-link" href="mailto:recyclo@gmail.com">
                    <Icon name="mail" size={32} /> Email Recyclo
                </a>
            </li>
        </ul>
    </section>;
}
