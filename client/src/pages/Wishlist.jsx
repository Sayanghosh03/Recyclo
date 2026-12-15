import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import { MaterialGrid } from '../components/marketplace/MaterialGrid';
import { departments, shopDepartment } from '../features/products/shopCatalogue';
import './wishlist.css';

export default function Wishlist({ products, favorites, onFavorite, onAdd, inAccount = false }) {
    const [sortBy, setSortBy] = useState('recent');
    const [category, setCategory] = useState('all');
    const [view, setView] = useState('grid');

    const items = useMemo(() => {
        const saved = products.filter(item => favorites.includes(item.id ?? item._id))
            .filter(item => category === 'all' || shopDepartment(item) === category);

        return saved.sort((first, second) => {
            if (sortBy === 'price-low') return first.price - second.price;
            if (sortBy === 'price-high') return second.price - first.price;
            if (sortBy === 'name') return first.name.localeCompare(second.name);
            return favorites.indexOf(second.id ?? second._id) - favorites.indexOf(first.id ?? first._id);
        });
    }, [products, favorites, category, sortBy]);

    const savedCount = products.filter(item => favorites.includes(item.id ?? item._id)).length;
    const availableCategories = departments.filter(department => department.slug === category ||
        products.some(item => favorites.includes(item.id ?? item._id) && shopDepartment(item) === department.slug));

    return <div className={inAccount ? 'wishlist-page wishlist-in-account' : 'wishlist-page'}>
        <div className={inAccount ? 'wishlist-inner' : 'wishlist-inner shell'}>
            <nav className="wishlist-breadcrumb" aria-label="Breadcrumb">
                <Link to={inAccount ? '/account' : '/'}>
                    <Icon name={inAccount ? 'user' : 'home'} size={15} /> {inAccount ? 'My Account' : 'Home'}
                </Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">Wishlist</span>
            </nav>

            <header className="wishlist-heading">
                <span className="wishlist-heading-icon"><Icon name="heart" size={27} /></span>
                <div>
                    <h1>Your Wishlist</h1>
                </div>
                <div className="wishlist-heading-art" aria-hidden="true"><Icon name="sprout" size={39} /><Icon name="sprout" size={58} /></div>
            </header>

            <section className="wishlist-content" aria-label="Saved products">
                <div className="wishlist-toolbar">
                    <p className="wishlist-count" aria-live="polite">
                        <strong>{savedCount}</strong> {savedCount === 1 ? 'item' : 'items'}
                    </p>
                    <div className="wishlist-controls">
                        <label className="wishlist-select">
                            <span>Sort by:</span>
                            <select value={sortBy} onChange={event => setSortBy(event.target.value)}>
                                <option value="recent">Recently Added</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="name">Name</option>
                            </select>
                        </label>
                        <label className="wishlist-select">
                            <span>Category:</span>
                            <select value={category} onChange={event => setCategory(event.target.value)}>
                                <option value="all">All Categories</option>
                                {availableCategories.map(item => <option key={item.slug} value={item.slug}>{item.title}</option>)}
                            </select>
                        </label>
                        <div className="wishlist-view-toggle" role="group" aria-label="Product layout">
                            <button type="button" className={view === 'grid' ? 'active' : ''} aria-label="Grid view"
                                aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
                                <Icon name="grid" size={18} />
                            </button>
                            <button type="button" className={view === 'list' ? 'active' : ''} aria-label="List view"
                                aria-pressed={view === 'list'} onClick={() => setView('list')}>
                                <Icon name="list" size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {items.length ? (
                    <MaterialGrid items={items} favorites={favorites} onFavorite={onFavorite} onAdd={onAdd}
                        photoView="listing" wishlistView list={view === 'list'} />
                ) : savedCount ? (
                    <div className="wishlist-empty wishlist-empty-filtered">
                        <h2>No saved products in this category</h2>
                        <p>Choose another category to see more of your wishlist.</p>
                        <button className="wishlist-browse" type="button" onClick={() => setCategory('all')}>Show all categories</button>
                    </div>
                ) : (
                    <div className="wishlist-empty">
                        <span className="wishlist-empty-icon"><Icon name="heart" size={27} /></span>
                        <h2>Your wishlist is empty</h2>
                        <p>Tap the heart on any product to save it here.</p>
                        <Link className="wishlist-browse" to="/shop">Browse products <Icon name="arrow" size={16} /></Link>
                    </div>
                )}
            </section>
        </div>
    </div>;
}
