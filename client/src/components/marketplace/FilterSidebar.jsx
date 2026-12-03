import { Link } from 'react-router-dom';
import { materialsUrl } from '../../features/products/catalogue';

const filters = ['Metals', 'Copper', 'Aluminium', 'Plastic', 'E-Waste', 'Refurbished'];

export default function FilterSidebar({ category, query }) {
    return <nav className="shop-filters" aria-label="Filter catalogue by material">
        <h2>Categories</h2>
        {['', ...filters].map(filter => (
            <Link key={filter} to={materialsUrl({ path: '/shop', query, category: filter })}
                aria-current={filter === category ? 'true' : undefined}>{filter || 'All materials'}</Link>
        ))}
    </nav>;
}
