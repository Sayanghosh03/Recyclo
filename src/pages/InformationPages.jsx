import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import PageHero from './PageHero';

export function Business() {
    return <>
        <PageHero eyebrow="B2B & B2G Enquiry" title="Recovered materials for industry.">
            <p>Businesses and government buyers can enquire about recovered materials and bulk collections.</p>
            <Link className="lime" to="/contact?topic=Material+supply">Start an enquiry</Link>
        </PageHero>
        <section className="shell page-section feature-grid">
            <article><Icon name="truck" /><h2>Bulk collection</h2><p>Arrange a one-time collection or discuss a recurring schedule.</p><Link className="text-button" to="/pickup">Request pickup</Link></article>
            <article><Icon name="boxes" /><h2>Material supply</h2><p>Browse recovered copper, aluminium, plastic and electronic components.</p><Link className="text-button" to="/#materials">Browse materials</Link></article>
            <article><Icon name="layers" /><h2>Recovery process</h2><p>See how recoverable materials are assessed and prepared for reuse.</p><Link className="text-button" to="/process">See the process</Link></article>
        </section>
    </>;
}

export const recoverySteps = [
    ['Sort', 'Separate materials by type and usable grade.'],
    ['Assess', 'Check condition, quantity and what can be recovered.'],
    ['Recover', 'Prepare accepted materials for reuse or further processing.'],
    ['Circulate', 'Return recovered materials to appropriate supply chains.'],
];

export function Process() {
    return <>
        <PageHero eyebrow="Our process" title="From waste to resource." />
        <section className="shell page-section process-list">
            {recoverySteps.map(([title, description], index) => <article key={title}><span>{index + 1}</span><div><h2>{title}</h2><p>{description}</p></div></article>)}
        </section>
    </>;
}

export function About() {
    return <>
        <PageHero eyebrow="About Recyclo" title="Making circular commerce easier."><p>Recyclo connects sellers of recoverable waste with buyers seeking practical industrial materials.</p></PageHero>
        <section className="shell page-section content-grid">
            <h2>More value stays in the materials we already use.</h2>
            <div className="prose"><p>We focus on clear material information, accessible collection requests and useful next steps for households and businesses.</p><Link className="text-button" to="/contact">Contact Recyclo</Link></div>
        </section>
    </>;
}

export function Help() {
    return <>
        <PageHero eyebrow="Help centre" title="Answers for buyers and sellers." />
        <section className="shell page-section faq-grid">
            <details open><summary>How do I sell waste?</summary><p>Open <Link to="/sell-waste">Sell Waste</Link> and submit a valuation request.</p></details>
            <details><summary>Can I arrange a bulk pickup?</summary><p>Use <Link to="/pickup">Book Pickup</Link> to describe the materials and your preferred date.</p></details>
            <details><summary>How do I track a request?</summary><p>Enter your reference under <Link to="/tracking">Tracking</Link>.</p></details>
            <Link className="text-button" to="/contact">Contact Recyclo</Link>
        </section>
    </>;
}

const policies = {
    privacy: ['Privacy Policy', 'Recyclo uses the information you enter to manage your account and respond to your requests.'],
    terms: ['Terms of Use', 'Catalogue prices, stock and discounts are illustrative. Confirm rates and availability with Recyclo before arranging a transaction.'],
    pickup: ['Pickup Policy', 'The team must confirm pickup availability, accepted materials and pricing before collection.'],
};

export function Policy({ kind }) {
    const [title, description] = policies[kind];
    return <>
        <PageHero eyebrow="Recyclo" title={title} />
        <section className="shell page-section"><article className="policy-card"><p>{description}</p><Link className="text-button" to="/contact">Questions? Contact Recyclo</Link></article></section>
    </>;
}

export function NotFound() {
    return <section className="shell not-found"><span>404</span><h1>Page not found</h1><Link className="lime" to="/">Return to homepage</Link></section>;
}
