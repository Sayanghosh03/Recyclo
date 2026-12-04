import { useState } from 'react';
import { availableToOrder, matchesShopCategory } from '../../features/products/shopCatalogue';
import Icon from '../common/Icon';
import './shop-filters.css';

const number = new Intl.NumberFormat('en-IN');

function countOptions(products, field) {
    const counts = new Map();
    for (const item of products) {
        const option = item[field];
        if (option) counts.set(option, (counts.get(option) || 0) + 1);
    }
    return [...counts.entries()].sort(([first], [second]) => first.localeCompare(second));
}

function FilterChoices({ title, options, selected, onChange }) {
    if (options.length === 0) return null;
    return <details className="shop-filter-group" open>
        <summary>{title}</summary>
        {options.map(([label, count, value = label]) => <label key={value} className="shop-filter-choice">
            <input type="checkbox" checked={selected.includes(value)} onChange={event =>
                onChange(event.target.checked ? [...selected, value] : selected.filter(item => item !== value))
            } />
            <span>{label}</span><small>{count}</small>
        </label>)}
    </details>;
}

function PriceFilter({ min, max, ceiling, onChange }) {
    const [lower, setLower] = useState(min);
    const [upper, setUpper] = useState(max);
    const sliderMin = Math.min(Number(lower) || 0, ceiling);
    const sliderMax = upper === '' ? ceiling : Math.min(Number(upper), ceiling);

    function applyPrice(event) {
        event.preventDefault();
        if (upper !== '' && Number(upper) < Number(lower)) return;
        onChange({ min: lower, max: upper });
    }

    return <details className="shop-filter-group" open>
        <summary>Price range</summary>
        <form className="shop-price-filter" onSubmit={applyPrice}>
            <div className="shop-price-sliders" style={{
                '--price-from': `${sliderMin / ceiling * 100}%`,
                '--price-to': `${sliderMax / ceiling * 100}%`,
            }}>
                <input aria-label="Minimum price slider" type="range" min="0" max={ceiling} value={sliderMin}
                    onChange={event => setLower(String(Math.min(Number(event.target.value), sliderMax)))} />
                <input aria-label="Maximum price slider" type="range" min="0" max={ceiling} value={sliderMax}
                    onChange={event => setUpper(String(Math.max(Number(event.target.value), sliderMin)))} />
            </div>
            <div className="shop-price-fields">
                <label>Min ₹<input type="number" min="0" max={upper || undefined} step="any" value={lower}
                    placeholder="0" onChange={event => setLower(event.target.value)} /></label>
                <label>Max ₹<input type="number" min={lower || 0} step="any" value={upper}
                    placeholder={number.format(ceiling)} onChange={event => setUpper(event.target.value)} /></label>
            </div>
            <button type="submit">Apply price</button>
        </form>
    </details>;
}

function RatingFilter({ inventory, rating, onChange }) {
    return <details className="shop-filter-group" open>
        <summary>Rating</summary>
        {[4.5, 4, 3].map(threshold => <label className="shop-filter-choice" key={threshold}>
            <input type="radio" name="rating-filter" checked={rating === String(threshold)}
                onChange={() => onChange({ rating: String(threshold) })} />
            <span><span className="shop-rating-star" aria-hidden="true">★</span> {threshold} and up</span>
            <small>{inventory.filter(item => item.rating >= threshold).length}</small>
        </label>)}
        <label className="shop-filter-choice">
            <input type="radio" name="rating-filter" checked={!rating} onChange={() => onChange({ rating: '' })} />
            <span>Any rating</span>
        </label>
    </details>;
}

export default function FilterSidebar({ categories, inventory, filters, onChange }) {
    const { category, min, max, materials, brands, rating, availability } = filters;
    const [wideLayout] = useState(() => window.matchMedia('(min-width: 53.01rem)').matches);
    const ceiling = Math.max(1, ...inventory.map(item => Math.ceil(item.price)));
    const inStockCount = inventory.filter(availableToOrder).length;

    return <details className="shop-filter-panel" open={wideLayout}>
        <summary className="shop-filter-panel-summary"><Icon name="filter" size={19} /> Categories and filters</summary>
        <div className="shop-filter-categories" role="group" aria-label="Categories">
            <button type="button" aria-pressed={!category} onClick={() => onChange({ category: '' })}>
                <Icon name="grid" size={17} /> All Categories <span>{inventory.length}</span>
            </button>
            {categories.map(([label, key, icon]) => <button type="button" key={key}
                aria-pressed={category === key} onClick={() => onChange({ category: key })}>
                <Icon name={icon} size={17} /> {label}
                <span>{inventory.filter(item => matchesShopCategory(item, key)).length}</span>
            </button>)}
        </div>
        <div className="shop-filter-heading">
            <h2>Filter By</h2>
            <button className="shop-filter-reset" type="button"
                onClick={() => onChange({ category: '', min: '', max: '', q: '', material: [], brand: [], rating: '', availability: [] })}>Clear filters</button>
        </div>
        <PriceFilter key={`${min}-${max}-${ceiling}`} min={min} max={max} ceiling={ceiling} onChange={onChange} />
        <FilterChoices title="Material" options={countOptions(inventory, 'material')}
            selected={materials} onChange={material => onChange({ material })} />
        <FilterChoices title="Brand / supplier" options={countOptions(inventory, 'brand')}
            selected={brands} onChange={brand => onChange({ brand })} />
        <RatingFilter inventory={inventory} rating={rating} onChange={onChange} />
        <FilterChoices title="Availability" options={[
            ['In stock', inStockCount, 'in-stock'], ['Out of stock', inventory.length - inStockCount, 'out-of-stock'],
        ]} selected={availability} onChange={selected => onChange({ availability: selected })} />
    </details>;
}
