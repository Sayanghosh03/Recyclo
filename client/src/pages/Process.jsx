import { Link } from 'react-router-dom';
import PageHero from '../components/layout/PageHero';
import { recoverySteps } from '../features/waste-listings/recoverySteps';

export default function Process() {
    return <>
        <PageHero eyebrow="Our process" title="What happens after collection?">
            <p>We sort collected electronics and materials so they can be refurbished, recovered, or sent for treatment.</p>
        </PageHero>
        <section className="shell page-section recovery-layout" aria-label="Recovery stages">
            <div className="depth-media" data-parallax="28">
                <img src="/images/ewaste-sorting.webp" alt="Gloved technician sorting circuit boards and cables into trays"
                    width="960" height="640" />
            </div>
            <div>
                <ol className="process-list">
                    {recoverySteps.map(({ title, description }, index) => (
                        <li key={title}><article>
                            <span aria-hidden="true">{index + 1}</span>
                            <div><h2>{title}</h2><p>{description}</p></div>
                        </article></li>
                    ))}
                </ol>
                <div className="hero-actions">
                    <Link className="lime" to="/pickup">Book a pickup</Link>
                    <Link className="outline-green" to="/shop">Shop recovered products</Link>
                </div>
            </div>
        </section>
    </>;
}
