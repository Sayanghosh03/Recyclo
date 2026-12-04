import { Link } from 'react-router-dom';
import PageHero from '../components/layout/PageHero';

const policies = {
    privacy: ['Privacy Policy', 'Recyclo uses the information you enter to manage your account and respond to your requests. If you subscribe to updates, we save your email address for that purpose.'],
    terms: ['Terms of Use', 'Catalogue prices, stock and discounts are illustrative. Confirm rates and availability with Recyclo before arranging a transaction.'],
    pickup: ['Pickup Policy', 'The team must confirm pickup availability, accepted materials and pricing before collection.'],
};

export default function Policy({ kind }) {
    const [title, description] = policies[kind];
    return <>
        <PageHero eyebrow="Recyclo" title={title} />
        <section className="shell page-section"><article className="policy-card"><p>{description}</p><Link className="text-button" to="/contact">Questions? Contact Recyclo</Link></article></section>
    </>;
}
