/*import ProductCard from './ProductCard';

export function MaterialGrid({ items, favorites, onFavorite, onAdd }) {
    return <div className="products">
        {items.map((item, index) => {
            const id = item.id ?? item._id;
            return <ProductCard key={id} item={item} index={index} isFavorite={favorites.includes(id)}
                onFavorite={onFavorite} onAdd={onAdd} />;
        })}
    </div>;
}*/


import ProductCard from './ProductCard';

export function MaterialGrid({
    items = [],
    favorites = [],
    onFavorite,
    onAdd,
}) {
    return (
        <div className="products">
            {items.map((item, index) => {
                const id = item.id ?? item._id;

                const isFavorite = Array.isArray(favorites)
                    ? favorites.includes(id)
                    : false;

                return (
                    <ProductCard
                        key={id ?? index}
                        item={item}
                        index={index}
                        isFavorite={isFavorite}
                        onFavorite={onFavorite}
                        onAdd={onAdd}
                    />
                );
            })}
        </div>
    );
}

