import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import RequestPage from '../features/waste-listings/RequestPage';
import { otherReusableDevice, reusableDevices } from '../../../shared/sellMaterials.mjs';

function SellingOptions() {
    return <section className="shell page-section electronics-options" aria-labelledby="electronics-options-title">
        <header className="electronics-options-heading">
            <h2 id="electronics-options-title">Choose where to sell your item</h2>
            <Link to="/sell/what-belongs-where">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h5a3 3 0 0 1 3 3v11a3 3 0 0 0-3-3H4zM20 5.5h-5a3 3 0 0 0-3 3v11a3 3 0 0 1 3-3h5z" /><path d="M12 8.5v11" /></svg>
                Open the selling guide
            </Link>
        </header>
        <div className="electronics-options-grid">
            <article>
                <img src="/images/sell/recoverable-scrap.webp" alt="Used circuit boards, bottles and copper scrap" width="800" height="800" />
                <div>
                    <h3>Sell Waste</h3>
                    <p>Non-repairable electronics, damaged components and recoverable scrap.</p>
                    <Link className="text-button" to="/sell-waste">Request a waste valuation <span aria-hidden="true">→</span></Link>
                </div>
            </article>
            <article>
                <img src="/images/sell/refurbishment.webp" alt="Electronics technician repairing a worn laptop" width="720" height="480" />
                <div>
                    <h3>Sell Electronics</h3>
                    <p>Working or repairable electronics of any type.</p>
                    <a className="electronics-card-cta" href="#electronics-valuation">Request an electronics valuation <span aria-hidden="true">→</span></a>
                </div>
            </article>
        </div>
    </section>;
}

function ElectronicsHero() {
    return <section className="shell sell-electronics-hero" aria-labelledby="sell-electronics-title">
        <div className="sell-electronics-hero-copy">
            <span className="eyebrow">Sell electronics</span>
            <h1 id="sell-electronics-title">Sell your used electronics</h1>
            <p>Request a valuation for working or repairable electronics, from computers and phones to everyday devices and appliances.</p>
        </div>
        <img src="/images/sell/used-electronics.webp" alt="Used laptop and phone ready for repair or reuse" width="800" height="800" />
    </section>;
}

function ElectronicsItemFields({ initialDevice }) {
    const [device, setDevice] = useState(initialDevice);
    const needsItemName = device === otherReusableDevice;

    return <>
        <label>Item type<select name="material" value={device} onChange={event => setDevice(event.target.value)} required>
            <option value="" disabled>Select an item type</option>
            {reusableDevices.map(type => <option key={type}>{type}</option>)}
        </select></label>
        <label>Item name{!needsItemName && ' (optional)'}
            <input name="productName" placeholder="e.g. iPhone 13, Dell laptop, etc." maxLength={160} pattern=".*\S.*" required={needsItemName} />
        </label>
    </>;
}

export default function SellElectronics() {
    const [params] = useSearchParams();
    const selectedDevice = params.get('material');
    const initialDevice = reusableDevices.includes(selectedDevice) ? selectedDevice : '';

    return <RequestPage eyebrow="Sell electronics" title="Sell your used electronics"
        description="Request a valuation for working or repairable electronics, from computers and phones to tube lights, SMPS units, adapters and appliances."
        endpoint="electronics" hero={<ElectronicsHero />} intro={<SellingOptions />}
        sectionClassName="sell-electronics-form-section" formClassName="sell-electronics-form" submitLabel="Request valuation">
        <header className="sell-electronics-form-heading">
            <div>
                <h2 id="electronics-valuation" className="electronics-form-title">Electronics valuation</h2>
                <p>Tell us about your devices to request a valuation.</p>
            </div>
            <span className="sell-electronics-form-note"><span aria-hidden="true">i</span> For working or repairable electronics only.</span>
        </header>
        <ElectronicsItemFields key={initialDevice} initialDevice={initialDevice} />
        <label>Condition<select name="deviceCondition" defaultValue="" required>
            <option value="" disabled>Select the device condition</option>
            <option>Working</option>
            <option>Repairable</option>
        </select></label>
        <label>Number of devices<input name="quantity" type="number" min="1" step="1" placeholder="e.g. 1, 2, 5, etc." required /></label>
        <label>Collection PIN code<input name="pinCode" inputMode="numeric" pattern="[0-9]{6}" placeholder="Enter your collection PIN code" required /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="Enter your phone number" required /></label>
        <label className="sell-electronics-details">Model or repair details (optional)<textarea name="message" rows={2} maxLength={1200} placeholder="Add model number, issue or repair details (optional)" /></label>
    </RequestPage>;
}
