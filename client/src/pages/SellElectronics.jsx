import { Link, useSearchParams } from 'react-router-dom';
import RequestPage from '../features/waste-listings/RequestPage';
import { reusableDevices } from '../../../shared/sellMaterials.mjs';

function SellingOptions() {
    return <section className="shell page-section electronics-options" aria-labelledby="electronics-options-title">
        <h2 id="electronics-options-title">Choose where to sell your item</h2>
        <div className="electronics-options-grid">
            <article>
                <img src="/images/sell/recoverable-scrap.webp" alt="Used circuit boards, bottles and copper scrap" width="800" height="800" />
                <div>
                    <h3>Sell Waste</h3>
                    <ul>
                        <li>Broken electronics and damaged circuit boards</li>
                        <li>Non-repairable devices and electronic scrap</li>
                    </ul>
                    <Link className="text-button" to="/sell-waste">Request a waste valuation</Link>
                </div>
            </article>
            <article>
                <img src="/images/sell/refurbishment.webp" alt="Electronics technician repairing a worn laptop" width="720" height="480" />
                <div>
                    <h3>Sell Electronics</h3>
                    <ul>
                        <li>Working laptops, used smartphones, tablets, and desktops</li>
                        <li>Devices that can still be repaired</li>
                    </ul>
                    <a className="text-button" href="#electronics-valuation">Request an electronics valuation</a>
                </div>
            </article>
        </div>
    </section>;
}

export default function SellElectronics() {
    const [params] = useSearchParams();
    const selectedDevice = params.get('material');

    return <RequestPage eyebrow="Sell electronics" title="Sell your used electronics"
        description="Request a valuation for working or repairable laptops, phones, tablets, and desktop computers."
        endpoint="electronics" intro={<SellingOptions />} submitLabel="Request valuation">
        <h2 id="electronics-valuation" className="electronics-form-title">Electronics valuation</h2>
        <label>Device type<select name="material" key={selectedDevice} defaultValue={reusableDevices.includes(selectedDevice) ? selectedDevice : ''} required>
            <option value="" disabled>Select a device type</option>
            {reusableDevices.map(device => <option key={device}>{device}</option>)}
        </select></label>
        <label>Condition<select name="deviceCondition" defaultValue="" required>
            <option value="" disabled>Select the device condition</option>
            <option>Working</option>
            <option>Repairable</option>
        </select></label>
        <label>Number of devices<input name="quantity" type="number" min="1" step="1" required /></label>
        <label>Collection PIN code<input name="pinCode" inputMode="numeric" pattern="[0-9]{6}" required /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" required /></label>
        <label>Model or repair details (optional)<textarea name="message" rows={3} maxLength={1200} /></label>
    </RequestPage>;
}
