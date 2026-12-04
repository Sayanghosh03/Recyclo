import { Link } from 'react-router-dom';
import Icon from '../common/Icon';
import { MaterialGrid } from '../marketplace/MaterialGrid';

export default function FeaturedProducts({ items, refurbishedItems, category, query, onClear, onAdd, favorites, onFavorite, featured = false }) {
    const resultCount = items.length + refurbishedItems.length;

    return <div className="market">
        <section id="materials" aria-labelledby="materials-title">
            <div className="section-head" data-home-reveal>
                <h2 id="materials-title">{featured ? 'Featured materials' : 'Recovered materials'}</h2>
                {featured && <Link className="text-button" to="/shop/raw-materials">View all materials <Icon name="arrow" size={18} /></Link>}
            </div>
            {(query || category) && <p className="filter-info" role="status">
                {resultCount} {resultCount === 1 ? 'result' : 'results'} {query && `for “${query}”`} {category && `in ${category}`}{' '}
                <button className="text-button" type="button" onClick={onClear}>Clear filters</button>
            </p>}
            <MaterialGrid items={items} favorites={favorites} onFavorite={onFavorite} onAdd={onAdd} />
            {resultCount === 0 && <p className="empty">No materials found. Try another search or category.</p>}
        </section>
        <section id="refurbished-materials" aria-labelledby="refurbished-materials-title" hidden={refurbishedItems.length === 0}>
            <div className="section-head" data-home-reveal>
                <h2 id="refurbished-materials-title">Refurbished Devices</h2>
                {featured && <Link className="text-button" to="/shop/refurbished">View all refurbished <Icon name="arrow" size={18} /></Link>}
            </div>
            <MaterialGrid items={refurbishedItems} favorites={favorites} onFavorite={onFavorite} onAdd={onAdd} />
        </section>
        <p className="demo-note">Catalogue prices are illustrative.</p>
    </div>;
}
