import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../common/Icon';
import { availableToOrder, matchesShopCategory, shopDepartment, shopUrl } from '../../features/products/shopCatalogue';
import useSectionReveal from '../../hooks/useSectionReveal';
import FilterSidebar from './FilterSidebar';
import { MaterialGrid } from './MaterialGrid';

const orders = {
    popular: (first, second) => (second.reviewCount || 0) - (first.reviewCount || 0),
    rating: (first, second) => (second.rating || 0) - (first.rating || 0),
    lowest: (first, second) => first.price - second.price,
    highest: (first, second) => second.price - first.price,
    name: (first, second) => first.name.localeCompare(second.name),
};
const perPage = 12;

function validPrice(value, fallback) {
    if (value === null || value === '') return fallback;
    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? price : fallback;
}

export default function ShopBrowse({ department, visibleDepartments, products, ...actions }) {
    const [params, setParams] = useSearchParams();
    const browseRef = useSectionReveal(products, params.toString());
    const query = (params.get('q') || '').trim();
    const category = params.get('category') || '';
    const filters = {
        category,
        min: params.get('min') ?? '',
        max: params.get('max') ?? '',
        materials: params.getAll('material'),
        brands: params.getAll('brand'),
        rating: params.get('rating') || '',
        availability: params.getAll('availability'),
    };
    const order = Object.hasOwn(orders, params.get('sort')) ? params.get('sort') : 'featured';
    const list = params.get('view') === 'list';
    const min = validPrice(params.get('min'), 0);
    const max = validPrice(params.get('max'), Infinity);
    const keywords = query.toLowerCase();
    const inventory = department ? products.filter(item => shopDepartment(item) === department.slug) : products;
    const matched = inventory.filter(item => matchesShopCategory(item, category) &&
        (!keywords || `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(keywords)) &&
        item.price >= min && item.price <= max &&
        (!filters.materials.length || filters.materials.includes(item.material)) &&
        (!filters.brands.length || filters.brands.includes(item.brand)) &&
        (!filters.rating || item.rating >= Number(filters.rating)) &&
        (!filters.availability.length || filters.availability.includes(availableToOrder(item) ? 'in-stock' : 'out-of-stock')));
    if (order !== 'featured') matched.sort(orders[order]);
    const pageCount = Math.max(1, Math.ceil(matched.length / perPage));
    const requestedPage = Number(params.get('page'));
    const page = Number.isSafeInteger(requestedPage) ? Math.min(pageCount, Math.max(1, requestedPage)) : 1;
    const first = (page - 1) * perPage;
    const pageNumbers = [...new Set([1, page - 1, page, page + 1, pageCount])]
        .filter(number => number > 0 && number <= pageCount).sort((a, b) => a - b);
    const categories = department?.categories || visibleDepartments.map(group => [group.title, group.slug, group.icon]);
    const title = department ? `Shop ${department.title}` : 'Search the marketplace';

    function updateFilters(changes) {
        const next = new URLSearchParams(params);
        if (!Object.hasOwn(changes, 'page')) next.delete('page');
        for (const [key, value] of Object.entries(changes)) {
            next.delete(key);
            if (Array.isArray(value)) value.forEach(selection => next.append(key, selection));
            else if (value) next.set(key, value);
        }
        if (!department && !next.has('q') && !next.has('category')) next.set('browse', 'all');
        setParams(next, { preventScrollReset: true });
    }

    function changePage(number) {
        updateFilters({ page: number });
        document.getElementById('shop-results')?.scrollIntoView({ block: 'start' });
    }

    return <div className="shell shop-browse" ref={browseRef}>
        <nav className="shop-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span aria-hidden="true">/</span>
            <Link to="/shop">Shop</Link><span aria-hidden="true">/</span>
            <span aria-current="page">{department?.title || 'Search results'}</span>
        </nav>
        <header className={department ? 'shop-collection-header shop-collection-feature' : 'shop-collection-header'}>
            <div className="shop-collection-intro">
                <h1>{title}</h1>
                <p>{department?.description || 'Explore raw materials, refurbished electronics, and recycled goods.'}</p>
                {department && <a className="shop-collection-jump" href="#shop-results">
                    Browse products <Icon name="down" size={16} />
                </a>}
            </div>
            {department && <div className="shop-collection-photo">
                <img src={`/images/shop/${department.cover}.webp`} alt="" fetchPriority="high" />
            </div>}
        </header>

        <nav className="shop-collection-nav" aria-label="Browse departments">
            {visibleDepartments.map(group => <Link key={group.slug} to={shopUrl(group.slug)}
                aria-current={department?.slug === group.slug ? 'page' : undefined}><Icon name={group.icon} size={17} />{group.title}</Link>)}
        </nav>

        <div className="shop-browse-layout" id="materials">
            <FilterSidebar categories={categories} inventory={inventory} filters={filters} onChange={updateFilters} />
            <section className="shop-results" id="shop-results" aria-label="Catalogue results">
                <div className="shop-result-toolbar">
                    <div className="shop-result-count">
                        <p role="status">{matched.length
                            ? `Showing ${first + 1}–${Math.min(first + perPage, matched.length)} of ${matched.length} products`
                            : 'No matching products'}{query && ` for “${query}”`}</p>
                        <p className="shop-catalogue-note">Illustrative photos, ratings, offers, and stock.</p>
                    </div>
                    <div>
                        <label>Sort by <select value={order} onChange={event => updateFilters({ sort: event.target.value })}>
                            <option value="featured">Featured</option>
                            <option value="popular">Popularity</option>
                            <option value="rating">Highest rated</option>
                            <option value="lowest">Price low to high</option>
                            <option value="highest">Price high to low</option>
                            <option value="name">Name A to Z</option>
                        </select></label>
                        <div className="shop-view-toggle" role="group" aria-label="Product view">
                            <button type="button" aria-label="Grid view" aria-pressed={!list} onClick={() => updateFilters({ view: '', page: params.get('page') })}><Icon name="grid" size={19} /></button>
                            <button type="button" aria-label="List view" aria-pressed={list} onClick={() => updateFilters({ view: 'list', page: params.get('page') })}><Icon name="list" size={19} /></button>
                        </div>
                    </div>
                </div>
                {matched.length > 0 ? <MaterialGrid items={matched.slice(first, first + perPage)} {...actions}
                    photoView="listing" list={list} tag={department?.tag} />
                    : <p className="shop-empty">Try a different category, search term, or price range.</p>}
                {pageCount > 1 && <nav className="shop-pagination" aria-label="Catalogue pages">
                    <button type="button" disabled={page === 1} onClick={() => changePage(page - 1)}>Previous</button>
                    {pageNumbers.map((number, index) => <span key={number}>
                        {index > 0 && number - pageNumbers[index - 1] > 1 && <span aria-hidden="true">…</span>}
                        <button type="button" aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined}
                            onClick={() => changePage(number)}>{number}</button>
                    </span>)}
                    <button type="button" disabled={page === pageCount} onClick={() => changePage(page + 1)}>Next</button>
                </nav>}
            </section>
        </div>
    </div>;
}
