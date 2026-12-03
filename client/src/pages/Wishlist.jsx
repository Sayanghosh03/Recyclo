import { Link } from 'react-router-dom';
import { MaterialGrid } from '../components/marketplace/MaterialGrid';
import PageHero from '../components/layout/PageHero';

export default function Wishlist({ products, favorites, onFavorite, onAdd }) {
    const items = products.filter(item => favorites.includes(item.id ?? item._id));

    return <>
        <PageHero eyebrow="Saved materials" title="Wishlist" />
        <section className="shell page-section">
            {items.length ? <MaterialGrid items={items} favorites={favorites} onFavorite={onFavorite} onAdd={onAdd} /> : (
                <div className="account-card">
                    <h2>Your wishlist is empty</h2>
                    <p>Tap the heart on any material to save it here.</p>
                    <Link className="lime" to="/#materials">Browse materials</Link>
                </div>
            )}
        </section>
    </>;
}
