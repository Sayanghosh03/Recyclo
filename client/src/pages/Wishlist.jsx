import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import { MaterialGrid } from '../components/marketplace/MaterialGrid';
import { departments, shopDepartment } from '../features/products/shopCatalogue';
import './wishlist.css';

export default function Wishlist({ products, favorites, onFavorite, onAdd }) {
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
    const availableCategories = departments.filter(department =>
        products.some(item => favorites.includes(item.id ?? item._id) && shopDepartment(item) === department.slug));

    return <div className="wishlist-page">
        <div className="shell">
            <nav className="wishlist-breadcrumb" aria-label="Breadcrumb">
                <Link to="/"><Icon name="home" size={15} /> Home</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">Wishlist</span>
            </nav>

            <header className="wishlist-heading">
                <span className="wishlist-heading-icon"><Icon name="heart" size={27} /></span>
                <div>
                    <h1>My Wishlist</h1>
                    <p>Products you've saved for later. Pick up where you left off.</p>
                </div>
                <svg className="wishlist-illustration" viewBox="0 0 360 112" fill="none" aria-hidden="true">
                    <path d="M7 105c43-28 73-25 112-8 43 19 67 5 102-13 37-19 66-8 132 18v10H7v-7Z" fill="currentColor" opacity=".16" />
                    <path d="M12 106c54-21 73-19 111-6 44 15 75-2 111-17 42-18 71-9 119 11v18H12v-6Z" fill="currentColor" opacity=".2" />
                    <path d="M278 40c-8 14-17 22-29 29m29-29c2 15 9 23 19 31m-19-31c-5-14-2-26 8-36 9 13 10 25-8 36Zm-29 29c-15-1-24-9-27-23 15 0 24 7 27 23Zm48 2c1-15 9-24 23-28 0 15-8 24-23 28Zm-66 9c-12-8-16-19-10-33 12 9 16 19 10 33Z" fill="currentColor" opacity=".65" />
                    <path d="m166 17 10-17 10 17h-8l-4 7-5-3 4-7h-7Zm30 8 10 17h-20l4-7-8-1 1-6 13 1 4-7h-4Zm-25 14-10 17-10-17h8l4-7 5 3-4 7h7Zm-29-8-10-17h20l-4 7 8 1-1 6-13-1-4 7h4Z" fill="currentColor" opacity=".72" />
                    <path d="M70 91c-3-13-11-20-24-22 1 13 9 21 24 22Zm0 0c3-13 11-20 24-22-1 13-9 21-24 22Zm0 0v15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".65" />
                </svg>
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
