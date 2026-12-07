import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../components/common/Icon';
import ProductGallery from '../components/marketplace/ProductGallery';
import { ProductDelivery, ProductOffers, ProductOrderServices, useDeliveryPin } from '../components/marketplace/ProductOrderDetails';
import ProductRecommendations from '../components/marketplace/ProductRecommendations';
import ProductStory from '../components/marketplace/ProductStory';
import ProductReviews, { useProductReviews } from '../components/marketplace/ProductReviews';
import { bulkPriceFor, bulkPrices, formatBulkPrice, isBulkPriced } from '../features/products/bulkPricing';
import { detailContent, productReviewKey } from '../features/products/productDetailContent';
import { departments, productDiscount, shopDepartment, shopUrl } from '../features/products/shopCatalogue';
import NotFound from './NotFound';
import './product-details.css';
import './product-order-layout.css';

const formatPrice = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format;
const formatQuantity = new Intl.NumberFormat('en-IN').format;
const contactForm = '/contact#support-contact-form';

function useProductOverviewScroll() {
    const overviewRef = useRef(null);

    useLayoutEffect(() => {
        const overview = overviewRef.current;
        const grid = overview.parentElement;

        function sizeOverview() {
            const top = grid.getBoundingClientRect().top + window.scrollY;
            overview.style.setProperty('--pd-overview-top', `${top}px`);
        }

        function scrollOverview(event) {
            if (window.scrollY > 0 || !event.cancelable || event.ctrlKey || event.shiftKey ||
                !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
                event.target.closest('dialog, .pd-overview') || getComputedStyle(overview).overflowY !== 'auto') return;

            const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? overview.clientHeight : 1;
            const delta = event.deltaY * scale;
            const roomToScroll = element => delta > 0
                ? element.scrollHeight - element.clientHeight - element.scrollTop > 1
                : element.scrollTop > 0;
            const thumbnails = event.target.closest('.pd-thumbnails');
            if (!roomToScroll(overview) || (thumbnails && roomToScroll(thumbnails))) return;

            event.preventDefault();
            overview.scrollTop += delta;
        }

        sizeOverview();
        const observer = new ResizeObserver(sizeOverview);
        for (const element of [grid.previousElementSibling, document.getElementById('top'), document.getElementById('site-navigation')]) {
            if (element) observer.observe(element);
        }
        window.addEventListener('resize', sizeOverview);
        grid.addEventListener('wheel', scrollOverview, { passive: false });

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', sizeOverview);
            grid.removeEventListener('wheel', scrollOverview);
        };
    }, []);

    return overviewRef;
}

function openSection(id, scrollArea) {
    const section = document.getElementById(id);
    if (!section) return;
    if (section instanceof HTMLDetailsElement) section.open = true;
    (section.querySelector(':scope > summary') ?? section).focus({ preventScroll: true });
    if (scrollArea?.clientHeight > 0 && getComputedStyle(scrollArea).overflowY === 'auto') {
        scrollArea.scrollBy({ top: section.getBoundingClientRect().top - scrollArea.getBoundingClientRect().top });
        return;
    }
    section.scrollIntoView({ block: 'start' });
}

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

function Specifications({ rows, compact = false }) {
    return <dl className={`pd-specifications${compact ? ' pd-spec-compact' : ''}`}>
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>;
}

function BulkPricing({ item, quantity }) {
    return <section id="pd-bulk-pricing" className="pd-bulk-pricing" aria-labelledby="pd-bulk-title" tabIndex={-1}>
        <h2 id="pd-bulk-title"><Icon name="boxes" size={17} /> Bulk Order – MOQ Discounts</h2>
        <table>
            <thead>
                <tr>
                    <th scope="col">Order quantity (kg)</th>
                    <th scope="col">Price per kg (₹)</th>
                    <th scope="col">You save</th>
                    <th scope="col">Shipping</th>
                </tr>
            </thead>
            <tbody>
                {bulkPrices(item).map(({ minimum, maximum, unitPrice, savings }) => <tr key={minimum}
                    data-selected={quantity >= minimum && quantity <= maximum}>
                    <th scope="row">{formatQuantity(minimum)}{Number.isFinite(maximum) ? `–${formatQuantity(maximum)}` : '+'}</th>
                    <td><strong>{formatBulkPrice(unitPrice)}</strong></td>
                    <td className="pd-bulk-savings">{savings > 0 ? `${savings.toFixed(1)}%` : '–'}</td>
                    <td><span className="pd-shipping-label" data-bulk={minimum > 1}>{minimum === 1 ? 'Standard' : 'Bulk'}</span></td>
                </tr>)}
            </tbody>
        </table>
    </section>;
}

function PurchaseControls({ item, inStock, byWeight, quantity, setQuantity, onAdd }) {
    const navigate = useNavigate();
    const max = Number.isFinite(item.stock) ? Math.floor(item.stock) : Number.MAX_SAFE_INTEGER;
    const amount = Number(quantity);
    const valid = Number.isSafeInteger(amount) && amount >= 1;
    const buyable = inStock && valid && amount <= max;
    const quantityLimit = byWeight ? 999_999_999_999_999 : max;
    const canChangeQuantity = inStock || byWeight;
    const unit = item.unit ?? 'kg';
    const pricing = byWeight && valid ? bulkPriceFor(item, amount) : null;

    function order(immediate) {
        if (!buyable) return;
        onAdd(item, amount, { notify: !immediate });
        if (immediate) navigate('/cart');
    }

    return <div className="pd-purchase">
        <div className="pd-quantity">
            <label htmlFor="pd-quantity">Quantity{unit !== 'each' ? ` (${unit})` : ''}</label>
            <div className="pd-stepper">
                <button type="button" aria-label="Decrease quantity" disabled={!canChangeQuantity || !valid || amount <= 1} onClick={() => setQuantity(String(amount - 1))}>−</button>
                <input id="pd-quantity" value={quantity} inputMode="numeric" maxLength={15} disabled={!canChangeQuantity}
                    aria-invalid={canChangeQuantity && !(byWeight ? valid : buyable)}
                    onChange={event => setQuantity(event.target.value.replace(/\D/g, ''))}
                    onBlur={() => setQuantity(String(Math.max(1, Math.min(quantityLimit, amount))))} />
                <button type="button" aria-label="Increase quantity" disabled={!canChangeQuantity || !valid || amount >= quantityLimit} onClick={() => setQuantity(String(amount + 1))}>+</button>
            </div>
        </div>
        <div className="pd-subtotal"><span>Total price</span>
            <strong>{pricing ? formatBulkPrice(pricing.total) : buyable ? formatPrice(item.price * amount) : '—'}</strong>
            {pricing && <small>{formatBulkPrice(pricing.unitPrice)} × {formatQuantity(amount)} kg</small>}
        </div>
        {byWeight && valid && !buyable && <p className="pd-bulk-stock" role="status">
            {inStock && `Up to ${formatQuantity(max)} kg is available to buy now. `}Request a bulk quote for {formatQuantity(amount)} kg.
        </p>}
        <div className="pd-purchase-buttons">
            <button className="pd-button pd-primary" type="button" disabled={!buyable} onClick={() => order(false)}>
                <Icon name="cart" size={19} /> Add to Cart
            </button>
            <button className="pd-button pd-lime" type="button" disabled={!buyable} onClick={() => order(true)}>
                <Icon name="bolt" size={19} /> Buy Now
            </button>
        </div>
    </div>;
}

function Questions({ item, questions }) {
    const [filter, setFilter] = useState('');
    const query = filter.trim().toLowerCase();
    const matches = questions.filter(([title, answer]) => `${title} ${answer}`.toLowerCase().includes(query));
    return <div className="pd-questions">
        <div><h2>Product questions & answers</h2>
            <Link className="pd-button pd-outline" to={contactForm} state={{ message: `I have a question about ${item.name}:` }}>Ask a question <Icon name="arrow" size={16} /></Link></div>
        <label className="pd-question-search"><Icon name="search" size={17} /><input type="search" aria-label="Search product questions"
            value={filter} placeholder="Search questions and answers" onChange={event => setFilter(event.target.value)} /></label>
        {matches.length ? matches.map(([title, answer]) => <details key={title}>
            <summary>{title}<Icon name="down" size={16} /></summary><p>{answer}</p>
        </details>) : <p role="status">No questions match your search.</p>}
    </div>;
}

function ProductInformation({ item, content, department, feed }) {
    const { count = 0 } = feed.result || {};
    return <div className="pd-information">
        <nav className="pd-detail-nav" aria-label="Product information">
            <button type="button" onClick={() => openSection('pd-details')}>Product details</button>
            <button type="button" onClick={() => openSection('pd-all-specifications')}>Specifications</button>
            <button type="button" onClick={() => openSection('pd-reviews')}>Reviews{count > 0 && ` (${formatQuantity(count)})`}</button>
            <button type="button" onClick={() => openSection('pd-questions')}>Q&A ({content.questions.length})</button>
        </nav>
        <section className="pd-info-card" id="pd-details" aria-labelledby="pd-details-title" tabIndex={-1}>
            <h2 id="pd-details-title">Product details</h2>
            <details className="pd-detail-item" open>
                <summary>About this product <Icon name="down" size={18} /></summary>
                <div className="pd-detail-copy"><p>{content.overview || content.theme.guide}</p></div>
            </details>
            <details className="pd-detail-item" id="pd-all-specifications">
                <summary>All specifications <Icon name="down" size={18} /></summary>
                <Specifications rows={content.rows} />
            </details>
            {department === 'refurbished' && <details className="pd-detail-item" id="pd-warranty">
                <summary>Warranty & support <Icon name="down" size={18} /></summary>
                <p>Confirm the coverage, service options and accessories for this device before ordering.</p>
                <Link className="pd-text-button" to={contactForm} state={{ message: `Could you confirm the warranty coverage for ${item.name}?` }}>Ask about warranty <Icon name="arrow" size={16} /></Link>
            </details>}
            <details className="pd-detail-item" id="pd-quality">
                <summary>{content.theme.qualityTitle} <Icon name="down" size={18} /></summary>
                <p>{content.theme.quality}</p>
                <Link className="pd-text-button" to="/process">Explore Recyclo’s process <Icon name="arrow" size={16} /></Link>
            </details>
        </section>
        <section className="pd-info-card" id="pd-reviews" aria-labelledby="pd-reviews-title" tabIndex={-1}>
            <ProductReviews item={item} feed={feed} />
        </section>
        <section className="pd-info-card" id="pd-questions" aria-label="Product questions and answers" tabIndex={-1}>
            <Questions item={item} questions={content.questions} />
        </section>
    </div>;
}

function ProductPage({ item, products, favorites, onFavorite, onAdd, reviewPreview, bulkMaterials = [] }) {
    const productId = item.id ?? item._id;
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
                    <ProductGallery item={item} theme={content.theme} favorite={favorite} onFavorite={() => onFavorite(productId)} />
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
                            {item.badge && <span className="pd-product-badge">{item.badge}</span>}
                            {item.sku && <span>SKU {item.sku}</span>}
                        </div>
                    </header>
                    <div className="pd-price-block">
                        {sale.savings > 0 && <div className="pd-price-promotion">
                            {!hasBulkSavings && <span className="pd-deal-badge">Limited time deal</span>}
                            <span className="pd-price-saving">−{sale.savings}%</span>
                        </div>}
                        <div className="pd-price">
                            {sale.savings > 0 && <span className="pd-reference-price">{hasBulkSavings ? 'Standard price' : 'M.R.P.'} <del>{money(sale.previous)}</del></span>}
                            <strong>{money(sale.price)}{unit !== 'each' && <small> / {unit}</small>}</strong>
                        </div>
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
