import ProductCard from './ProductCard';

export function MaterialGrid({ items, favorites, onFavorite, onAdd }) {
    return <div className="products">
        {items.map((item, index) => {
            const id = item.id ?? item._id;
            return <ProductCard key={id} item={item} index={index} isFavorite={favorites.includes(id)}
                onFavorite={onFavorite} onAdd={onAdd} />;
        })}
    </div>;
}
