const materials = ['Copper', 'Plastic', 'Aluminium', 'Electronic waste', 'Other metals'];

export default function MaterialSelect() {
    return <label>Material<select name="material" defaultValue="" required>
        <option value="" disabled>Select a material</option>
        {materials.map(material => <option key={material}>{material}</option>)}
    </select></label>;
}
