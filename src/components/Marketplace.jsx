import Icon from './Icon';
import OffersCarousel from './OffersCarousel';

export function MaterialGrid({ items, favorites, onFavorite, onAdd }) {
    return <div className="products" data-home-reveal>
        {items.map(item => {
            const id = item.id ?? item._id;
            const isFavorite = favorites.includes(id);
            const unit = item.unit || 'kg';
            return <article className="product" key={id}>
                <div className={unit === 'each' ? 'product-image product-image-device' : 'product-image'}>
                    <img src={'/images/' + item.image} alt={item.name} loading="lazy" />
                    <button type="button" className={isFavorite ? 'favorite saved' : 'favorite'}
                        aria-label={(isFavorite ? 'Remove from' : 'Save to') + ' wishlist: ' + item.name}
                        aria-pressed={isFavorite} onClick={() => onFavorite(id)}><Icon name="heart" size={19} /></button>
                </div>
                <div className="product-info">
                    <h3>{item.name}</h3><p>{item.description}</p>
                    <div className="product-bottom">
                        <strong>₹{item.price}<small>/{unit}</small></strong>
                        <button type="button" onClick={() => onAdd(item)}><Icon name="cart" size={17} /> Add to Cart</button>
                    </div>
                </div>
            </article>;
        })}
    </div>;
}

export default function Marketplace({ items, refurbishedItems, category, query, onClear, onAdd, favorites, onFavorite }) {
    const resultCount = items.length + refurbishedItems.length;

    return <div className="market">
        <OffersCarousel />
        <section id="materials" aria-labelledby="materials-title">
            <div className="section-head" data-home-reveal>
                <h2 id="materials-title"><span>Featured</span> Materials</h2>
                <button className="text-button" type="button" onClick={onClear}>View All Materials <Icon name="arrow" size={18} /></button>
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
                <h2 id="refurbished-materials-title"><span>Featured</span> Refurbished Material</h2>
            </div>
            <MaterialGrid items={refurbishedItems} favorites={favorites} onFavorite={onFavorite} onAdd={onAdd} />
        </section>
        <p className="demo-note">Catalogue prices and promotions are illustrative.</p>
    </div>;
}
