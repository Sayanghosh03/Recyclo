import { Link } from 'react-router-dom';
import NewsletterForm from '../common/NewsletterForm';
import FooterSocials from './FooterSocials';
import Logo from './Logo';

const linkGroups = [
    ['Shop', [
        ['Raw Materials', '/shop/raw-materials'],
        ['Refurbished', '/shop/refurbished'],
        ['Recycled Products', '/shop/recycled-products'],
        ['Bulk Deals', '/shop#bulk-deals'],
    ]],
    ['Business', [
        ['For Businesses', '/businesses'],
        ['Bulk Material Orders', '/businesses/bulk-order'],
        ['Request Bulk Collection', '/pickup?type=bulk'],
        ['Sell Waste', '/sell-waste'],
    ]],
    ['Support', [
        ['Track Order', '/tracking?type=order'],
        ['Track Pickup', '/tracking?type=pickup'],
        ['Help Centre', '/help'],
        ['FAQs', '/#home-faq-title'],
    ]],
    ['About Recyclo', [
        ['Our Process', '/process'],
        ['About Us', '/about'],
        ['Contact Us', '/contact'],
    ]],
];

const policies = [['Privacy Policy', '/privacy'], ['Terms of Use', '/terms'], ['Pickup Policy', '/pickup-policy']];
const compactLinks = linkGroups.flatMap(([, links]) => links);

export default function Footer({ compact = false }) {
    if (compact) {
        return <footer className="site-footer site-footer-compact">
            <nav className="shell footer-compact-links" aria-label="Site links">
                <ul>{compactLinks.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
            </nav>
            <div className="shell footer-bottom">
                <span>© {new Date().getFullYear()} Recyclo. All rights reserved.</span>
                <nav aria-label="Policies">{policies.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}</nav>
            </div>
        </footer>;
    }

    return <footer className="site-footer">
        <div className="shell footer-grid">
            <div className="footer-brand">
                <Logo />
                <p>Shop recovered materials, refurbished devices, and recycled products. Arrange waste collection for your home or business.</p>
                <FooterSocials />
            </div>
            {linkGroups.map(([heading, links]) => <nav className="footer-links" key={heading} aria-label={heading}>
                <h2>{heading}</h2>
                <ul>{links.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
            </nav>)}
            <section className="footer-newsletter" aria-labelledby="footer-updates">
                <h2 id="footer-updates">Stay Updated</h2>
                <p>Get offers, new arrivals, and sustainability updates from Recyclo.</p>
                <NewsletterForm compact />
            </section>
        </div>
        <div className="shell footer-bottom">
            <span>© {new Date().getFullYear()} Recyclo. All rights reserved.</span>
            <nav aria-label="Policies">{policies.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}</nav>
        </div>
    </footer>;
}
