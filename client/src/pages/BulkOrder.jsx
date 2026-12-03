import { useSearchParams } from 'react-router-dom';
import RequestPage from '../features/waste-listings/RequestPage';

export default function BulkOrder({ materials, loading }) {
    const [params] = useSearchParams();
    const materialId = params.get('material');
    const selectedMaterial = materials.find(item => String(item.id ?? item._id) === materialId);
    const selectedId = selectedMaterial ? selectedMaterial.id ?? selectedMaterial._id : '';

    return <RequestPage key={materialId} eyebrow="Business supply" title="Request a bulk material quote"
        description="Tell us which recovered raw material you need and how much. Our team will confirm availability and pricing."
        endpoint="bulk-quote" submitLabel="Request quote">
        <label>Name<input name="name" autoComplete="name" maxLength={160} required /></label>
        <label>Work email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label>Organization<input name="organization" autoComplete="organization" maxLength={160} required /></label>
        <label>Raw material<select key={selectedId} name="productId" defaultValue={selectedId} required>
            <option value="" disabled>{loading ? 'Loading materials…' : 'Select a raw material'}</option>
            {materials.map(item => {
                const id = item.id ?? item._id;
                return <option key={id} value={id}>{item.name}</option>;
            })}
        </select></label>
        <label>Quantity (kg)<input name="quantity" type="number" min="0" step="any" required /></label>
        <label>Delivery location, grade, or other details<textarea name="message" rows={4} maxLength={1200} /></label>
    </RequestPage>;
}
