import { Link } from 'react-router-dom';
import { materialsUrl } from '../../features/products/catalogue';
import Icon from '../common/Icon';
import CategoryCard from '../marketplace/CategoryCard';

const categories = [
    { label: 'Metals', description: 'Copper and aluminium', category: 'Metals', image: 'home/sorted-recovered-materials.webp' },
    { label: 'Plastics', description: 'Recycled plastic pellets', category: 'Plastic', image: 'home/recycled-plastics.webp' },
    { label: 'Electronics', description: 'Boards and reusable parts', category: 'E-Waste', image: 'home/electronics-collection.webp' },
    { label: 'Refurbished', description: 'Devices and accessories', category: 'Refurbished', image: 'home/refurbished-laptops.webp', anchor: 'refurbished-materials' },
];

export default function Categories() {
    return <section className="home-categories" id="categories" aria-labelledby="categories-title">
        <div className="section-head" data-home-reveal>
            <h2 id="categories-title">Shop by category</h2>
            <Link className="text-button" to="/shop">Browse catalogue <Icon name="arrow" size={18} /></Link>
        </div>
        <div className="home-category-grid">
            {categories.map(({ label, description, category, image, anchor }, index) => (
                <CategoryCard key={category} label={label} description={description} image={'/images/' + image}
                    to={materialsUrl({ category, anchor })} index={index} />
            ))}
        </div>
    </section>;
}
