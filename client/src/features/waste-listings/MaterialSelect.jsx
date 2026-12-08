const materials = ['Computers & Laptops', 'Mobile Devices', 'Electronic Components', 'Other Electronics'];

export default function MaterialSelect({ className }) {
    return <label className={className}>Item category<select name="material" defaultValue="" required>
        <option value="" disabled>Select an item category</option>
        {materials.map(material => <option key={material}>{material}</option>)}
    </select></label>;
}
