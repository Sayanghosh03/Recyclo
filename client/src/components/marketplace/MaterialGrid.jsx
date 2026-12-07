import ProductCard from './ProductCard';

export function MaterialGrid({ items = [], favorites = [], onFavorite, onAdd, photoView, tag, list = false, wishlistView = false }) {
    return <div className={list ? 'products products-list' : 'products'}>
        {items.map((item, index) => {
            const id = item.id ?? item._id;
            return <ProductCard key={id ?? index} item={item} index={index} isFavorite={Array.isArray(favorites) && favorites.includes(id)}
                onFavorite={onFavorite} onAdd={onAdd} photoView={photoView} tag={tag} wishlistView={wishlistView} />;
        })}
    </div>;
}

