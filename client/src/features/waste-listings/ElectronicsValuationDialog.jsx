import { useState } from 'react';
import RequestPage from './RequestPage';
import { otherReusableDevice, reusableDevices } from '../../../../shared/sellMaterials.mjs';

function ElectronicsItemFields({ initialDevice }) {
    const [device, setDevice] = useState(initialDevice);
    const needsItemName = device === otherReusableDevice;

    return <>
        <label>Item type<select name="material" value={device} onChange={event => setDevice(event.target.value)} required>
            <option value="" disabled>Select item type</option>
            {reusableDevices.map(type => <option key={type}>{type}</option>)}
        </select></label>
        <label>Item name{!needsItemName && ' (optional)'}
            <input name="productName" placeholder="e.g. iPhone 13, MacBook Pro" maxLength={160} pattern=".*\S.*" required={needsItemName} />
        </label>
    </>;
}

export default function ElectronicsValuationDialog({ open, onClose, initialDevice = '' }) {
    return <RequestPage endpoint="electronics" modalOpen={open} onModalClose={onClose}
        formClassName="sell-electronics-form" submitLabel="Request valuation"
        submitAccessory={<button className="sell-electronics-cancel" type="button" onClick={onClose}>Cancel</button>}
        submitAccessoryFirst dialogClassName="sell-electronics-dialog" dialogLabelledBy="electronics-valuation">
        <header className="sell-electronics-form-heading">
            <div>
                <h2 id="electronics-valuation" className="electronics-form-title">Electronics valuation</h2>
                <p>Tell us about your device to request a valuation.</p>
            </div>
        </header>
        <p className="sell-electronics-eligibility"><strong>Working or repairable electronics only.</strong> We can value devices that work or can be repaired (e.g., with minor faults).</p>
        <ElectronicsItemFields key={initialDevice} initialDevice={initialDevice} />
        <label>Condition<select name="deviceCondition" defaultValue="" required>
            <option value="" disabled>Select condition</option>
            <option>Working</option>
            <option>Repairable</option>
        </select></label>
        <label>Number of devices<input name="quantity" type="number" min="1" step="1" defaultValue="1" required /></label>
        <label>Collection PIN code<input name="pinCode" inputMode="numeric" pattern="[0-9]{6}" placeholder="e.g., 560001" required /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="e.g., +91 98765 43210" required /></label>
        <label className="sell-electronics-details">Model or repair details (optional)<textarea name="message" rows={3} maxLength={1200} placeholder="e.g., model number, storage, issues (screen crack, battery, etc.)" /></label>
    </RequestPage>;
}
