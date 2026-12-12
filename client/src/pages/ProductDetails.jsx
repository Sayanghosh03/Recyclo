import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../components/common/Icon';
import ProductGallery from '../components/marketplace/ProductGallery';
import ProductInformation, { Specifications } from '../components/marketplace/ProductInformation';
import { BulkPricing, PurchaseControls } from '../components/marketplace/ProductPurchase';
import { ProductDelivery, ProductOffers, ProductOrderServices, useDeliveryPin } from '../components/marketplace/ProductOrderDetails';
import ProductRecommendations from '../components/marketplace/ProductRecommendations';
import ProductStory from '../components/marketplace/ProductStory';
import { useProductReviews } from '../components/marketplace/ProductReviews';
import { bulkPriceFor, formatBulkPrice, isBulkPriced } from '../features/products/bulkPricing';
import { detailContent, productReviewKey } from '../features/products/productDetailContent';
import { departments, productBadge, productDiscount, shopDepartment, shopUrl } from '../features/products/shopCatalogue';
import { formatPrice, formatQuantity } from '../features/products/productFormatting';
import { openSection, useProductOverviewScroll } from '../features/products/productNavigation';
import NotFound from './NotFound';
import './product-details.css';
import './product-order-layout.css';

const contactForm = '/contact#support-contact-form';

function ProductBreadcrumb({ name, department, category }) {
    return <nav className="pd-breadcrumb" aria-label="Breadcrumb">
        <ol>
            <li><Link to={shopUrl()}>Shop</Link></li>
            {department && <li><Icon name="chevronRight" size={13} /><Link to={shopUrl(department.slug)}>{department.title}</Link></li>}
            {category && <li><Icon name="chevronRight" size={13} /><Link to={shopUrl(department.slug, category[1])}>{category[0]}</Link></li>}
            <li><Icon name="chevronRight" size={13} /><span aria-current="page">{name}</span></li>
        </ol>
    </nav>;
}

function ProductPage({ item, products, favorites, onFavorite, onAdd, reviewPreview, bulkMaterials = [] }) {
    const productId = item.id ?? item._id;
    const badge = productBadge(item);
    const department = shopDepartment(item);
    const group = departments.find(entry => entry.slug === department);
    const category = group?.categories.find(([, value]) => value === (item.type || item.category));
    const raw = department === 'raw-materials';
    const device = department === 'refurbished';
    const byWeight = isBulkPriced(item);
    const reviewKey = productReviewKey(item);
    const [quantity, setQuantity] = useState('1');
    const overviewRef = useProductOverviewScroll();
    const [savedPin, savePin] = useDeliveryPin();
    const content = detailContent(item, category?.[0]);
    const feed = useProductReviews(reviewKey, item, reviewPreview);
    useEffect(() => {
        if (window.location.hash === '#pd-reviews') document.getElementById('pd-reviews')?.scrollIntoView({ block: 'start' });
    }, [reviewKey, reviewPreview]);
    const actualBulkItem = bulkMaterials.find(product => product._id === item._id);
    const stock = item.stock;
    const inStock = !Number.isFinite(stock) || stock >= 1;
    const stockLabel = inStock ? (Number.isFinite(stock) ? 'In Stock' : 'Available to Order') : 'Out of Stock';
    const unit = item.unit ?? 'kg';
    const discount = productDiscount(item);
    const selectedWeight = Number(quantity);
    const quoteQuantity = byWeight && (selectedWeight >= 500 || selectedWeight > stock) ? selectedWeight : undefined;
    const bulk = byWeight && selectedWeight > 0 ? bulkPriceFor(item, selectedWeight) : null;
    const hasBulkSavings = bulk?.savings > 0;
    const sale = hasBulkSavings ? { price: bulk.unitPrice, previous: item.price, savings: Number(bulk.savings.toFixed(1)) }
        : { price: item.price, previous: item.previousPrice, savings: discount };
    const money = byWeight ? formatBulkPrice : formatPrice;
    const rating = feed.result?.rating ?? 0;
    const reviewCount = feed.result?.count ?? 0;
    const favorite = favorites.includes(productId);

    const amount = quoteQuantity ? `${formatQuantity(quoteQuantity)} kg of ` : '';
    const bulkContact = { to: raw ? '/contact?topic=Material+supply#support-contact-form' : contactForm,
        state: { message: `I'd like a bulk quote for ${amount}${item.name}.` } };
    const quote = !quoteQuantity && actualBulkItem?._id
        ? { to: `/businesses/bulk-order?material=${encodeURIComponent(actualBulkItem._id)}` }
        : bulkContact;

    return <article className="pd-page" data-department={department}>
        <div className="pd-shell">
            <ProductBreadcrumb name={item.name} department={group} category={category} />
            <div className="pd-grid">
                <div className="pd-media">
                    <ProductGallery item={item} favorite={favorite} onFavorite={() => onFavorite(productId)} />
                </div>
                <section className="pd-overview" ref={overviewRef} tabIndex={0} aria-labelledby="pd-product-name">
                    <header><h1 id="pd-product-name">{item.name}</h1>
                        <div className="pd-product-meta">
                            <button className="pd-rating-link" type="button" onClick={() => openSection('pd-reviews')}
                                aria-label={reviewCount ? `${rating.toFixed(1)} out of 5 from ${formatQuantity(reviewCount)} ${reviewCount === 1 ? 'rating' : 'ratings'}` : 'Read customer reviews'}>
                                {reviewCount ? <><strong>{rating.toFixed(1)}</strong><span className="pd-rating-star" aria-hidden="true">★</span>
                                    <span className="pd-rating-count">{formatQuantity(reviewCount)}</span></>
                                    : <span>Read or write a review</span>}
                            </button>
                            {badge && <span className="pd-product-badge" data-bestseller={badge === 'Bestseller'}>{badge}</span>}
                            {item.sku && <span>SKU {item.sku}</span>}
                        </div>
                    </header>
                    <div className="pd-price-block">
                        <div className="pd-price">
                            <strong>{money(sale.price)}{unit !== 'each' && <small> / {unit}</small>}</strong>
                            {sale.savings > 0 && <span className="pd-reference-price">{hasBulkSavings ? 'Standard price' : 'M.R.P.'} <del>{money(sale.previous)}</del></span>}
                        </div>
                        {sale.savings > 0 && <p className="pd-price-saving">
                            <strong>{sale.savings}% off</strong>
                            <span>You save {money(sale.previous - sale.price)}{unit !== 'each' && ` / ${unit}`}</span>
                        </p>}
                        <p className="pd-stock" data-available={inStock}><strong>Availability:</strong> <span>{stockLabel}</span></p>
                        <p className="pd-bulk-contact">For bulk orders or B2B inquiries, <Link {...bulkContact}>contact us</Link>.</p>
                    </div>
                    <ProductOffers item={item} byWeight={byWeight} discount={discount} formatPrice={formatPrice} quote={quote}
                        onBulkPricing={() => openSection('pd-bulk-pricing', overviewRef.current)} />
                    <section className="pd-overview-details" aria-labelledby="pd-overview-details-title">
                        <div><h2 id="pd-overview-details-title">Product highlights</h2>
                            <button className="pd-text-button" type="button" onClick={() => openSection('pd-all-specifications')}>All specifications <Icon name="chevronRight" size={15} /></button></div>
                        <Specifications rows={content.rows} compact />
                    </section>
                    <ProductOrderServices name={item.name} savedPin={savedPin} device={device}
                        onSupport={() => openSection(device ? 'pd-warranty' : 'pd-quality')} />
                    {byWeight && <BulkPricing item={item} quantity={selectedWeight} />}
                </section>
                <aside className="pd-order" aria-label="Ordering and delivery">
                    <div className="pd-buy-box">
                        <p className="pd-buy-price"><strong>{money(sale.price)}</strong>{unit !== 'each' && <small> / {unit}</small>}</p>
                        <ProductDelivery name={item.name} savedPin={savedPin} onSavePin={savePin} />
                        <p className="pd-stock pd-buy-stock" data-available={inStock}>{stockLabel}</p>
                        <PurchaseControls item={item} inStock={inStock} byWeight={byWeight}
                            quantity={quantity} setQuantity={setQuantity} onAdd={onAdd} />
                        <p className="pd-buy-seller"><span>Sold by</span><strong>Recyclo</strong></p>
                        <div className="pd-order-links">
                            <Link className="pd-button pd-outline pd-bulk-action" {...quote}><Icon name="file" size={19} /> Request bulk quote</Link>
                        </div>
                    </div>
                </aside>
            </div>
            <ProductRecommendations item={item} products={products} />
            <ProductStory item={item} content={content} department={department} onSpecifications={() => openSection('pd-all-specifications')} />
            <ProductInformation item={item} department={department} content={content} feed={feed} />
        </div>
    </article>;
}

export default function ProductDetails({ products, loading, ...actions }) {
    const { id } = useParams();
    const [search] = useSearchParams();
    const reviewPreview = search.get('reviewPreview') === '1';
    const item = products.find(product => String(product.id) === id || product._id === id);
    if (!item) return loading ? <p className="shell page-section" role="status">Loading product…</p> : <NotFound />;
    return <ProductPage key={productReviewKey(item) + (reviewPreview ? '-preview' : '')}
        item={item} products={products} reviewPreview={reviewPreview} {...actions} />;
}
