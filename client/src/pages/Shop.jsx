import { Fragment, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../components/common/Icon';
import { MaterialGrid } from '../components/marketplace/MaterialGrid';
import ShopBrowse from '../components/marketplace/ShopBrowse';
import ShopOffers, { ShopOfferSpotlight } from '../components/marketplace/ShopOffers';
import { availableToOrder, departments, productDiscount, shopDepartment, shopUrl } from '../features/products/shopCatalogue';
import useSectionReveal from '../hooks/useSectionReveal';
import NotFound from './NotFound';
import './shop.css';

const services = [
    ['delivery', 'Pan-India Delivery', 'Safe & Reliable Shipping', '/contact?topic=Customer+order'],
    ['shield', 'Quality Assured', 'Tested & Verified Products', '/shop?browse=all'],
    ['leaf', 'Sustainable Choice', 'Choose Recycled & Refurbished', '/shop/recycled-products'],
    ['buildings', 'Bulk Supply', 'For Businesses & Institutions', '/businesses/bulk-order'],
    ['sprout', 'Eco-Friendly Impact', 'Reduce • Reuse • Recycle', '/process'],
];
const featuredCount = 4;
const showShopIntroduction = false;

function ShopDepartment({ department, products, actions }) {
    const { slug, title, description, banner, tag } = department;
    return <section className="shop-department" aria-labelledby={slug}>
        <div className="shop-department-cover">
            <img src={`/images/shop/${banner}.webp`} alt="" loading="lazy" />
            <div>
                <h2 id={slug}>{title}</h2>
                <p>{description}</p>
                <Link className="shop-button shop-button-light" to={shopUrl(slug)}>Shop {title} <Icon name="arrow" size={17} /></Link>
            </div>
        </div>
        <div className="shop-department-content">
            <div className="shop-section-head">
                <h3>Featured {title.toLowerCase()}</h3>
                <Link to={shopUrl(slug)} aria-label={`View all ${title.toLowerCase()}`}>View all <Icon name="arrow" size={16} /></Link>
            </div>
            <MaterialGrid items={products.slice(0, featuredCount)} {...actions} photoView="feature" tag={tag} />
        </div>
    </section>;
}

function ShopLanding({ products, visibleDepartments, ...actions }) {
    const shopRef = useSectionReveal(products);
    const [offerPicks] = useState(() => departments.map(() => Math.random()));
    const [spotlightPicks] = useState(() => Array.from({ length: 3 }, () => Math.random()));
    const groups = visibleDepartments.map(group => ({
        department: group,
        items: products.filter(item => shopDepartment(item) === group.slug),
    }));
    const offerPools = groups.map(({ department, items }) => items.slice(featuredCount)
        .filter(item => availableToOrder(item) && productDiscount(item) > 0)
        .map(item => ({ department, item })));
    const offers = offerPools.flatMap((pool, index) => pool.length ? [pool[Math.floor(offerPicks[index] * pool.length)]] : []);
    const spotlightPool = offerPools.flat().filter(offer => !offers.includes(offer));
    const [spotlight, ...moreDeals] = spotlightPicks.flatMap(pick =>
        spotlightPool.splice(Math.floor(pick * spotlightPool.length), 1));

    return <div className="shell shop-marketplace" ref={shopRef} data-introduction={showShopIntroduction}>
        {showShopIntroduction ? <>
            <section className="shop-marketplace-hero" aria-labelledby="shop-title">
                <img src="/images/shop/marketplace-showroom.webp" alt="" fetchPriority="high" />
                <div className="shop-hero-copy">
                    <h1 id="shop-title">A smarter marketplace for a <em>greener tomorrow.</em></h1>
                    <p>{visibleDepartments.length === 1
                        ? 'Source recovered metals, recycled plastics, and other raw materials for your business.'
                        : 'Shop recovered raw materials, refurbished electronics, and everyday goods made from recycled materials.'}</p>
                    <a className="shop-button shop-button-light" href="#shop-departments">Explore all categories <Icon name="down" size={17} /></a>
                </div>
            </section>

            <ul className="shop-services" aria-label="Marketplace services">
                {services.map(([icon, name, description, to]) => <li key={name}>
                    <Link to={visibleDepartments.length === 1 && to === '/shop/recycled-products' ? '/shop/raw-materials' : to}>
                        <Icon name={icon} size={28} />
                        <span><strong>{name}</strong><small>{description}</small></span>
                    </Link>
                </li>)}
            </ul>
        </> : <h1 className="sr-only">Shop</h1>}

        <ShopOffers offers={offers} />

        <div className="shop-departments" id="shop-departments">
            {groups.map(({ department: group, items }) => <Fragment key={group.slug}>
                <ShopDepartment department={group} products={items} actions={actions} />
                {group.slug === 'raw-materials' && spotlight && <ShopOfferSpotlight item={spotlight.item} />}
                {group.slug === 'refurbished' && moreDeals.length > 0 && <div className="shop-spotlight-pair">
                    {moreDeals.map(({ item }) => <ShopOfferSpotlight key={item.id ?? item._id} item={item} />)}
                </div>}
            </Fragment>)}
        </div>

        <section className="shop-bulk-callout" id="bulk-deals" aria-labelledby="shop-bulk-title">
            <img src="/images/shop/bulk-deals.webp" alt="" loading="lazy" />
            <div>
                <span className="shop-bulk-label">Bulk Deals</span>
                <h2 id="shop-bulk-title">Need recycled materials in bulk?</h2>
                <p>Request wholesale pricing on recovered copper, aluminium, and recycled plastic.</p>
                <ul>
                    <li><Icon name="truck" size={21} /> Bulk pricing</li>
                    <li><Icon name="boxes" size={21} /> Recurring supply</li>
                    <li><Icon name="leaf" size={21} /> Recovered materials</li>
                </ul>
            </div>
            <Link className="shop-button shop-button-light" to="/businesses/bulk-order">Request Bulk Quote <Icon name="arrow" size={18} /></Link>
        </section>
    </div>;
}

export default function Shop({ products, accountType, ...actions }) {
    const { department: slug } = useParams();
    const [params] = useSearchParams();
    const visibleDepartments = accountType === 'business'
        ? departments.filter(group => group.slug === 'raw-materials')
        : departments;
    const department = visibleDepartments.find(group => group.slug === slug);
    if (slug && !department) return <NotFound />;
    if (department || params.has('q') || params.has('category') || params.has('browse')) {
        return <ShopBrowse key={slug || 'search'} department={department} visibleDepartments={visibleDepartments} products={products} {...actions} />;
    }
    return <ShopLanding products={products} visibleDepartments={visibleDepartments} {...actions} />;
}
