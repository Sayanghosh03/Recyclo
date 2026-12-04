import { Link, useParams } from 'react-router-dom';
import Icon from '../components/common/Icon';
import { availableToOrder, productPhoto, shopDepartment, shopUrl } from '../features/products/shopCatalogue';
import NotFound from './NotFound';

export default function ProductDetails({ products, loading, favorites, onFavorite, onAdd }) {
    const { id } = useParams();
    const item = products.find(product => String(product.id ?? product._id) === id);
    if (!item) return loading ? <p className="shell page-section" role="status">Loading product…</p> : <NotFound />;

    const productId = item.id ?? item._id;
    const saved = favorites.includes(productId);
    const inStock = availableToOrder(item);
    return <section className="shell page-section product-detail">
        <Link className="text-button" to={shopUrl(shopDepartment(item))}>Back to catalogue</Link>
        <div className="product-detail-grid">
            <div className="depth-media product-detail-media" data-parallax="24">
                <img src={productPhoto(item, 'detail')} alt={item.name} />
            </div>
            <div>
                <p className="home-kicker">{item.category}</p>
                <h1>{item.name}</h1>
                <p>{item.description}</p>
                <p className="product-detail-price">₹{item.price}<small> / {item.unit || 'kg'}</small></p>
                <div className="hero-actions">
                    <button className="lime" type="button" disabled={!inStock} onClick={() => onAdd(item)}>
                        {inStock && <Icon name="cart" size={18} />} {inStock ? 'Add to cart' : 'Out of stock'}
                    </button>
                    <button className="outline-green" type="button" aria-pressed={saved} onClick={() => onFavorite(productId)}>
                        <Icon name="heart" size={18} /> {saved ? 'Saved to wishlist' : 'Save to wishlist'}
                    </button>
                </div>
                <p className="demo-note">Catalogue photos and prices are illustrative.</p>
            </div>
        </div>
    </section>;
}
