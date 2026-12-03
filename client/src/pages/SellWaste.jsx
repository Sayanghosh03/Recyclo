import { Link } from 'react-router-dom';
import RequestPage from '../features/waste-listings/RequestPage';
import MaterialSelect from '../features/waste-listings/MaterialSelect';

export default function SellWaste() {
    return <RequestPage eyebrow="Sell waste" title="Turn unwanted materials into value." description="Share what you have and request a valuation." endpoint="valuation">
        <p>Selling a working or repairable device? <Link className="text-button" to="/sell-electronics">Sell Electronics</Link></p>
        <MaterialSelect />
        <label>Estimated quantity<input name="quantity" required placeholder="Example: 250 kg" /></label>
        <label>Collection PIN code<input name="pinCode" required inputMode="numeric" pattern="[0-9]{6}" placeholder="6-digit PIN code" /></label>
        <label>Phone number<input name="phone" type="tel" required /></label>
    </RequestPage>;
}
