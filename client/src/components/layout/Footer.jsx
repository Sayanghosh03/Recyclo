import { Link } from 'react-router-dom';
import Logo from './Logo';
import Icon from '../common/Icon';

const quickLinks = [['Shop Marketplace', '/shop'], ['Sell Waste', '/sell-waste'], ['For Businesses', '/businesses'], ['Our Process', '/process'], ['About Us', '/about']];
const supportLinks = [['Track Pickup', '/tracking?type=pickup'], ['Track Order', '/tracking?type=order'], ['Help Centre', '/help'], ['Contact Us', '/contact']];
const policies = [['Privacy Policy', '/privacy'], ['Terms of Use', '/terms'], ['Pickup Policy', '/pickup-policy']];

export default function Footer() {
    return <footer>
        <div className="shell footer-grid">
            <div><Logo /><p>Waste collection, refurbished devices, and recovered materials for households and businesses.</p></div>
            <div><h3>Quick Links</h3>{quickLinks.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}</div>
            <div><h3>Support</h3>{supportLinks.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}</div>
            <div>
                <h3>Contact</h3>
                <p><Icon name="phone" size={17} /> +91 98765 43210</p>
                <p><Icon name="mail" size={17} /> support@recyclo.example</p>
                <p><Icon name="pin" size={17} /> India</p>
            </div>
        </div>
        <div className="shell footer-bottom">
            <span>© {new Date().getFullYear()} Recyclo. All rights reserved.</span>
            <div>{policies.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}</div>
        </div>
    </footer>;
}
