import { useState } from 'react';
import Icon from '../components/common/Icon';
import { recoverySteps } from '../features/waste-listings/recoverySteps';
import './process.css';

const stepIcons = ['truck', 'search', 'chip', 'recycle'];
const stepLabels = ['Collect', 'Sort and assess', 'Refurbish or recover', 'Residual treatment'];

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
                    <div className="process-hub" aria-hidden="true"><img src="/logo.svg" alt="" width="40" height="40" /> Recyclo</div>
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
    </div>;
}
