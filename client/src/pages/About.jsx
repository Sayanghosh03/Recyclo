import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import './about.css';

const impact = [
    { value: '500+', label: 'Tonnes of e-waste recycled', icon: 'recycle' },
    { value: '10K+', label: 'Devices collected', icon: 'chip' },
    { value: '1M+', label: 'Kilograms of materials recovered', icon: 'layers' },
    { value: '50K+', label: 'People educated', icon: 'user' },
];

const commitments = [
    {
        title: 'Our Mission',
        text: 'Help households and businesses recover useful materials and arrange responsible treatment for what remains.',
    },
    {
        title: 'Our Vision',
        text: 'A future where products are repaired whenever possible and more materials stay in circulation.',
    },
    {
        title: 'Our Values',
        text: 'Responsible recycling, clear communication, and practical solutions for households and businesses.',
    },
];

export default function About() {
    return <div className="about-page shell">
        <section className="about-banner about-cover" aria-labelledby="about-title" data-parallax="28">
            <img className="about-banner-photo" src="/images/about/materials-recovery-cover.webp" alt=""
                width="2172" height="724" fetchPriority="high" />
            <div className="about-banner-copy">
                <p className="about-eyebrow">Responsible recycling</p>
                <h1 id="about-title">About Us</h1>
                <p className="about-tagline">Responsible waste collection, recycling, and material recovery</p>
            </div>
        </section>

        <div className="about-content">
            <section className="about-story" aria-labelledby="about-story-title">
                <div className="about-story-media depth-media" data-parallax="14">
                    <img src="/images/about/sorting-recyclables.webp"
                        alt="A worker separating plastic and glass bottles beside trays of cardboard and aluminium cans"
                        width="1983" height="793" />
                </div>
                <div className="about-story-copy">
                    <h2 id="about-story-title" className="about-heading">Our Story</h2>
                    <p>Recyclo helps households and businesses find a responsible route for their waste. We sort collected materials for recycling, refurbish devices that can be repaired, and send waste that can’t be recovered to authorized treatment facilities.</p>
                    <p>Households can shop refurbished devices and recovered materials. Businesses can arrange recurring collections and request bulk quotes for recovered raw materials.</p>
                </div>
            </section>

            <section className="about-impact" aria-labelledby="about-impact-title">
                <div className="about-impact-copy">
                    <h2 id="about-impact-title" className="about-heading">Our Impact</h2>
                    <p>A look at our electronics recovery and recycling education.</p>
                    <Link className="about-button" to="/process">Explore Impact <Icon name="arrow" size={16} /></Link>
                </div>
                <dl className="about-stats">
                    {impact.map(({ value, label, icon }) => <div key={label} className="about-stat">
                        <dt>{label}</dt>
                        <dd><Icon name={icon} size={25} />{value}</dd>
                    </div>)}
                </dl>
            </section>

            <section className="about-values" aria-labelledby="about-values-title">
                <h2 id="about-values-title" className="about-heading">Our Mission, Vision and Values</h2>
                <ul className="about-values-grid">
                    {commitments.map(({ title, text }) => <li key={title}>
                        <Icon name="arrow" size={24} />
                        <h3>{title}</h3>
                        <p>{text}</p>
                    </li>)}
                </ul>
            </section>

            <section className="about-banner about-cta" aria-labelledby="about-cta-title" data-parallax="22">
                <img className="about-banner-photo" src="/images/about/recyclables-collection.webp" alt=""
                    width="2172" height="724" loading="lazy" />
                <div className="about-banner-copy">
                    <p className="about-eyebrow">Waste collection</p>
                    <h2 id="about-cta-title">Give Waste a New Life</h2>
                    <p>Tell us what you need collected, how much you have, and where you’re located. We’ll help you find a collection option.</p>
                </div>
                <div className="about-cta-action">
                    <Link className="about-button" to="/contact?topic=Waste+collection">Ask About Collection <Icon name="arrow" size={16} /></Link>
                </div>
            </section>
        </div>
    </div>;
}
