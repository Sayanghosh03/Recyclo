import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import BrandMark from '../components/layout/BrandMark';
import { recoverySteps } from '../features/waste-listings/recoverySteps';
import './process.css';

const stepIcons = ['truck', 'search', 'chip', 'recycle'];
const stepLabels = ['Collect', 'Sort and assess', 'Refurbish or recover', 'Residual treatment'];
const processOutcomes = [
    {
        title: 'Repair & Refurbish',
        description: 'Devices that can be repaired are restored, tested, and prepared for resale.',
        image: '/images/process/repair-refurbish.jpg',
        alt: 'Technician repairing a laptop.',
    },
    {
        title: 'Recover Materials',
        description: 'Unusable devices are dismantled to recover valuable materials such as copper, aluminium, and plastics.',
        image: '/images/process/recover-materials.jpg',
        alt: 'Gloved technician working with electronic components.',
    },
    {
        title: 'Responsible Disposal',
        description: 'Remaining hazardous or non-recoverable waste is sent for appropriate treatment.',
        image: '/images/process/responsible-disposal.jpg',
        alt: 'Workers sort electronic waste at a recycling facility.',
    },
];
const processBenefits = [
    {
        title: 'Repair First',
        description: 'We prioritize repairing devices whenever possible.',
        icon: 'wrench',
    },
    {
        title: 'Material Recovery',
        description: 'We recover reusable materials from electronic waste.',
        icon: 'recycle',
    },
    {
        title: 'Responsible Handling',
        description: 'We focus on safe and responsible processing.',
        icon: 'shieldCheck',
    },
    {
        title: 'Reuse & Resale',
        description: 'We give refurbished devices and recovered materials another purpose.',
        icon: 'bag',
    },
];

export default function Process() {
    const [active, setActive] = useState(0);
    const step = recoverySteps[active];
    const total = recoverySteps.length;

    function moveStep(offset) {
        setActive(current => (current + offset + total) % total);
    }

    return <div className="process-page">
        <section className="process-hero" aria-labelledby="process-title">
            <div className="shell">
                <p className="process-eyebrow">How Recyclo works</p>
                <h1 id="process-title">From waste to a valuable resource.</h1>
                <p>We collect electronic waste, restore devices for reuse, recover valuable materials, and send the remaining waste for treatment.</p>
            </div>
        </section>
        <section className="shell process-journey" aria-labelledby="journey-title">
            <div className="process-intro">
                <p className="process-eyebrow">Our four-step journey</p>
                <h2 id="journey-title">What happens after collection?</h2>
                <p>Choose a step to see how Recyclo handles devices and materials.</p>
            </div>
            <div className="process-layout">
                <div className="process-cycle" role="group" aria-label="Recovery steps">
                    <div className="process-hub" aria-hidden="true"><BrandMark /> Recyclo</div>
                    {recoverySteps.map(({ title }, index) => (
                        <button key={title} type="button" className="process-step" aria-pressed={active === index}
                            aria-controls="process-detail" onClick={() => setActive(index)}>
                            <span>{String(index + 1).padStart(2, '0')}</span>
                            <Icon name={stepIcons[index]} size={20} />
                            {stepLabels[index]}
                        </button>
                    ))}
                </div>
                <div id="process-detail" className="process-detail">
                    <div aria-live="polite" aria-atomic="true">
                        <p className="process-eyebrow">Step {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</p>
                        <h3>{step.title}</h3>
                        <p>{step.description}</p>
                    </div>
                    <div className="process-controls">
                        <button type="button" aria-label="Previous step" onClick={() => moveStep(-1)}><Icon name="arrow" size={18} /></button>
                        <div className="process-dots" aria-hidden="true">
                            {recoverySteps.map(({ title }, index) => <span key={title} data-active={active === index} />)}
                        </div>
                        <button type="button" aria-label="Next step" onClick={() => moveStep(1)}><Icon name="arrow" size={18} /></button>
                    </div>
                </div>
            </div>
        </section>
        <section className="shell process-outcomes" aria-labelledby="process-outcomes-title">
            <div className="process-intro">
                <p className="process-eyebrow">Beyond recycling</p>
                <h2 id="process-outcomes-title">What Happens to Your E-Waste?</h2>
                <p>Recyclo does more than recycle: we find the best responsible outcome for every collected device.</p>
            </div>
            <div className="process-outcome-grid">
                {processOutcomes.map(({ title, description, image, alt }) => (
                    <article className="process-outcome-card" key={title}>
                        <img src={image} alt={alt} loading="lazy" decoding="async" />
                        <div className="process-outcome-copy">
                            <h3>{title}</h3>
                            <p>{description}</p>
                        </div>
                    </article>
                ))}
            </div>
        </section>
        <section className="shell process-benefits" aria-labelledby="process-benefits-title">
            <div className="process-intro">
                <p className="process-eyebrow">Our commitment</p>
                <h2 id="process-benefits-title">Why Choose Recyclo?</h2>
            </div>
            <div className="process-benefit-grid">
                {processBenefits.map(({ title, description, icon }) => (
                    <article className="process-benefit-card" key={title}>
                        <Icon name={icon} size={28} />
                        <h3>{title}</h3>
                        <p>{description}</p>
                    </article>
                ))}
            </div>
        </section>
        <section className="process-cta" aria-labelledby="process-cta-title">
            <div className="process-cta-banner">
                <p className="process-cta-eyebrow">Make your next move count</p>
                <h2 id="process-cta-title">Give Your Old Electronics a New Purpose.</h2>
                <p>Book an e-waste pickup with Recyclo and help make electronic waste more valuable.</p>
                <div className="process-cta-actions">
                    <Link className="process-cta-primary" to="/pickup">Request a Pickup</Link>
                    <Link className="process-cta-secondary" to="/shop">Explore Marketplace</Link>
                </div>
            </div>
        </section>
    </div>;
}
