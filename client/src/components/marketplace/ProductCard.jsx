import { Link } from 'react-router-dom';
import { productBadge, productDiscount, productPhoto, productUrl, stockStatus } from '../../features/products/shopCatalogue';
import { displayRating } from '../../features/products/productRatings';
import Icon from '../common/Icon';
import './shop-product-card.css';

const formatAmount = new Intl.NumberFormat('en-IN').format;

export default function ProductCard({ item, isFavorite, onFavorite, onAdd, index, photoView, wishlistView = false }) {
    const id = item.id ?? item._id;
    const unit = item.unit || 'kg';
    const isDevice = item.category === 'Refurbished';
    const availability = stockStatus(item);
    const inStock = availability !== 'out';
    const merchandising = Boolean(photoView);
    const productPath = productUrl(item);
    const badge = productBadge(item);
    const discount = merchandising ? productDiscount(item) : 0;
    const summary = displayRating(item);
    const photo = <img src={productPhoto(item, photoView)} alt=""
        loading={photoView === 'listing' && index < 4 ? 'eager' : 'lazy'} decoding="async" />;
    const rating = summary.count ? <Link className="shop-card-rating" to={productPath + '#pd-reviews'}
        aria-label={`${summary.rating.toFixed(1)} out of 5, ${summary.count} ${summary.count === 1 ? 'rating' : 'ratings'}`}>
        <span aria-hidden="true">★</span> <b>{summary.rating.toFixed(1)}</b> <small>({formatAmount(summary.count)})</small>
    </Link> : <Link className="shop-card-rating" to={productPath + '#pd-reviews'}><small>No reviews yet</small></Link>;

    return <article className={`product${merchandising ? ' shop-product' : ''}${wishlistView ? ' wishlist-product' : ''}`}
        data-home-reveal style={{ '--reveal-delay': `${index % 4 * 55}ms` }}>
        <div className={isDevice ? 'product-image product-image-device' : 'product-image'} data-parallax={isDevice ? 8 : 15}>
            <Link className="shop-product-photo" to={productPath} aria-label={`View ${item.name}`} tabIndex={-1}>{photo}</Link>
            {badge && <span className="shop-product-tag" data-bestseller={badge === 'Bestseller'}
                data-wishlist-tag={wishlistView || undefined}>{badge}</span>}
            <button type="button" className={isFavorite ? 'favorite saved' : 'favorite'}
                aria-label={(isFavorite ? 'Remove from' : 'Save to') + ' wishlist: ' + item.name}
                aria-pressed={isFavorite} onClick={() => onFavorite(id)}><Icon name="heart" size={19} /></button>
            {merchandising && inStock && !wishlistView && <button type="button" className="shop-quick-cart" aria-label="Add to Cart"
                title="Add to Cart" onClick={() => onAdd(item)}><Icon name="cart" size={17} /></button>}
        </div>
        <div className="product-info">
            <h3><Link to={productPath}>{item.name}</Link></h3>
            {(wishlistView || !merchandising) && <p>{item.description}</p>}
            {wishlistView ? <div className="wishlist-product-meta">
                {rating}<span><Icon name="bag" size={15} /> Sold by Recyclo</span>
            </div> : rating}
            <div className="product-bottom">
                <div className={merchandising ? 'shop-card-price' : undefined}>
                    <strong>₹{formatAmount(item.price)}{(!merchandising || unit !== 'each') && <small>/{unit}</small>}</strong>
                    {discount > 0 && <><del aria-label={`Previous price ₹${formatAmount(item.previousPrice)}`}>₹{formatAmount(item.previousPrice)}</del>
                        <span className="shop-card-discount">{discount}% OFF</span></>}
                </div>
                {(!merchandising || wishlistView) && <button type="button" disabled={!inStock} onClick={() => onAdd(item)}>
                    {inStock && <Icon name="cart" size={17} />} {inStock ? 'Add to Cart' : 'Out of stock'}
                </button>}
                {merchandising && !wishlistView && !inStock && <span className="shop-card-stock">Out of stock</span>}
                {merchandising && !wishlistView && availability === 'low' && <span className="shop-card-stock">
                    Only {item.stock}{unit === 'kg' ? ' kg' : ''} left
                </span>}
            </div>
        </div>
    </article>;
}
