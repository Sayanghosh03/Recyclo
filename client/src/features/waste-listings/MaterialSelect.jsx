export const wasteMaterials = ['Computers & Laptops', 'Mobile Devices', 'Electronic Components', 'Other Electronics'];

export default function MaterialSelect({ className, initialMaterial = '' }) {
    return <label className={className}>Item category<select name="material" defaultValue={wasteMaterials.includes(initialMaterial) ? initialMaterial : ''} required>
        <option value="" disabled>Select an item category</option>
        {wasteMaterials.map(material => <option key={material}>{material}</option>)}
    </select></label>;
}
