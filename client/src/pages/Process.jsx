import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import { recoverySteps } from '../features/waste-listings/recoverySteps';
import './process.css';

const stepIcons = ['truck', 'search', 'chip', 'sprout'];
const stepLabels = ['Collect', 'Sort and assess', 'Refurbish or recover', 'Residual treatment'];
const stepImages = [
    '/images/process/collect.png',
    '/images/process/repair-refurbish.png',
    '/images/process/recover-materials.png',
    '/images/process/responsible-disposal.png',
];
const processOutcomes = [
    {
        title: 'Repair & Refurbish',
        description: 'Devices that can be repaired are restored, tested, and prepared for resale.',
        image: '/images/process/outcome-repair-refurbish.png',
        alt: 'Technicians repairing and testing computer hardware.',
    },
    {
        title: 'Recover Materials',
        description: 'Unusable devices are dismantled to recover valuable materials such as copper, aluminium, and plastics.',
        image: '/images/process/outcome-recover-materials.png',
        alt: 'Workers sorting copper and electronic components at a recycling facility.',
    },
    {
        title: 'Responsible Disposal',
        description: 'Remaining hazardous or non-recoverable waste is sent for appropriate treatment.',
        image: '/images/process/outcome-responsible-disposal.png',
        alt: 'Technicians sorting and inspecting electronic equipment for responsible handling.',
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
        icon: 'sprout',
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

    return <div className="process-page">
        <section className="process-hero" aria-labelledby="process-title">
            <div className="shell">
                <div className="process-hero-copy">
                    <h1 id="process-title">From waste to valuable resources.</h1>
                    <p>We collect e-waste, restore devices for reuse, recover valuable materials, and safely treat what remains.</p>
                    <div className="process-hero-actions">
                        <Link className="process-hero-primary" to="/pickup">Request a Pickup <Icon name="arrow" size={17} /></Link>
                        <Link className="process-hero-secondary" to="/shop">Explore Marketplace</Link>
                    </div>
                </div>
                <div className="process-hero-media" aria-hidden="true">
                    <img src="/images/process/process-hero.png" alt="" fetchPriority="high" />
                </div>
            </div>
        </section>
        <section className="shell process-journey" aria-labelledby="journey-title">
            <div className="process-intro">
                <p className="process-eyebrow">How our process works</p>
                <h2 id="journey-title">A simple, responsible four-step process.</h2>
                <p>From collection to treatment, here’s how Recyclo gives e-waste a life.</p>
            </div>
            <div className="process-layout">
                <div className="process-cycle" role="group" aria-label="Recovery steps">
                    {recoverySteps.map(({ title }, index) => (
                        <button key={title} type="button" className="process-step" aria-pressed={active === index}
                            aria-controls="process-detail" onClick={() => setActive(index)}>
                            <span className="process-step-icon"><Icon name={stepIcons[index]} size={27} /></span>
                            <span className="process-step-copy">
                                <strong>{index + 1}. {index === 1 ? 'Sort & assess' : stepLabels[index]}</strong>
                                <small>{index === 0 ? 'Households and businesses schedule an e-waste pickup or drop-off.' :
                                    index === 1 ? 'Devices are checked securely and grouped for reuse, recovery, or treatment.' :
                                    index === 2 ? 'Repairable devices are prepared for reuse; others for material recovery.' :
                                    'Remaining waste goes to authorized treatment facilities.'}</small>
                            </span>
                        </button>
                    ))}
                </div>
                <div id="process-detail" className="process-detail">
                    <img src={stepImages[active]} alt={stepLabels[active]} />
                    <div className="process-detail-copy" aria-live="polite" aria-atomic="true">
                        <h3>{active + 1}. {step.title}</h3>
                        <p>{step.description}</p>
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
