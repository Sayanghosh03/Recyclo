import { useSearchParams } from 'react-router-dom';
import RequestPage from '../features/waste-listings/RequestPage';
import MaterialSelect from '../features/waste-listings/MaterialSelect';

export default function Pickup() {
    const [params] = useSearchParams();
    const bulk = params.get('type') === 'bulk';
    const title = bulk ? 'Request a bulk collection' : 'Request a collection';
    const description = bulk
        ? 'Share your organization, the estimated volume, and your preferred collection date.'
        : 'Tell us what you need collected and when. Our team will confirm availability.';

    return <RequestPage key={title} eyebrow="Book pickup" title={title} description={description} endpoint="pickup">
        <label>Name<input name="name" autoComplete="name" required /></label>
        {bulk && <label>Organization<input name="organization" autoComplete="organization" maxLength={160} required /></label>}
        <MaterialSelect />
        <label>Estimated quantity<input name="quantity" required /></label>
        <label>Pickup address<textarea name="address" autoComplete="street-address" required rows={3} /></label>
        <label>Preferred date<input name="preferredDate" type="date" required /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" /></label>
    </RequestPage>;
}
