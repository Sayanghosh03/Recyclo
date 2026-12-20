import { electronicWasteCategories, wasteCategories } from '../../../../shared/sellMaterials.mjs';

export default function MaterialSelect({ className, value, onChange, includeScrap = false, requiredIndicator = false }) {
    const categories = includeScrap ? wasteCategories : electronicWasteCategories;
    return <label className={className}>Item category{requiredIndicator && <span aria-hidden="true"> *</span>}<select name="material" value={value}
        defaultValue={value === undefined ? '' : undefined} onChange={onChange} required>
        <option value="" disabled>Select an item category</option>
        {categories.map(material => <option key={material}>{material}</option>)}
    </select></label>;
}
