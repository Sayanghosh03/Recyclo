import { Link } from 'react-router-dom';
import PageHero from '../components/layout/PageHero';

export default function About() {
    return <>
        <PageHero eyebrow="About Recyclo" title="Waste collection and material recovery">
            <p>Recyclo collects electronics and recoverable waste from households and businesses, then sorts it for repair, material recovery, or treatment.</p>
        </PageHero>
        <section className="shell page-section content-grid">
            <h2>Who can buy from Recyclo?</h2>
            <div className="prose">
                <p>Customers can shop refurbished devices and recovered materials. Businesses can request bulk quotes for recovered raw materials such as copper, aluminium, and recycled plastics.</p>
                <Link className="text-button" to="/process">Explore the recovery process</Link>
            </div>
        </section>
    </>;
}
