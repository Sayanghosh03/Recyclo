import { Link } from 'react-router-dom';
import PageHero from '../components/layout/PageHero';

export default function Help() {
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
