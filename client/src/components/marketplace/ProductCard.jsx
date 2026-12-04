import { Link } from 'react-router-dom';
import { productImageUrl } from '../../features/products/catalogue';
import Icon from '../common/Icon';

export default function ProductCard({ item, isFavorite, onFavorite, onAdd, index }) {
    const id = item.id ?? item._id;
    const unit = item.unit || 'kg';
    const isDevice = unit === 'each';

    return <article className="product" data-home-reveal style={{ '--reveal-delay': `${index % 4 * 55}ms` }}>
        <div className={isDevice ? 'product-image product-image-device' : 'product-image'} data-parallax={isDevice ? undefined : 15}>
            <img src={productImageUrl(item.image)} alt={item.name} loading="lazy" />
            <button type="button" className={isFavorite ? 'favorite saved' : 'favorite'}
                aria-label={(isFavorite ? 'Remove from' : 'Save to') + ' wishlist: ' + item.name}
                aria-pressed={isFavorite} onClick={() => onFavorite(id)}><Icon name="heart" size={19} /></button>
        </div>
        <div className="product-info">
            <h3><Link to={`/products/${encodeURIComponent(id)}`}>{item.name}</Link></h3>
            <p>{item.description}</p>
            <div className="product-bottom">
                <strong>₹{item.price}<small>/{unit}</small></strong>
                <button type="button" onClick={() => onAdd(item)}><Icon name="cart" size={17} /> Add to Cart</button>
            </div>
        </div>
    </article>;
}
