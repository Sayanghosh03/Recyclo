import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { searchCatalogue } from '../../features/products/catalogue';
import { formatPrice } from '../../features/products/productFormatting';
import { productPhoto, productUrl } from '../../features/products/shopCatalogue';
import Icon from '../common/Icon';

const hintInterval = 2800;
const recentKey = 'recyclo-recent-searches';
const recentLimit = 5;
const popularTerms = [
    'Copper', 'Aluminium', 'Plastic Pellets', 'Laptops', 'Phones', 'Circuit Board',
    'Glass', 'Recycled Paper', 'Reclaimed Wood', 'Monitors',
];

function readRecentSearches() {
    try {
        const stored = JSON.parse(localStorage.getItem(recentKey));
        return Array.isArray(stored) ? stored.filter(term => typeof term === 'string' && term.trim()).slice(0, recentLimit) : [];
    } catch {
        return [];
    }
}

function getSearchHints(products) {
    const categories = new Map();
    for (const product of products) {
        const category = product.type || product.category;
        if (product.name && !categories.has(category)) categories.set(category, product.name);
    }
    return [...new Set(categories.values())].slice(0, 9);
}

function SearchHint({ hints }) {
    const [rotation, setRotation] = useState(0);
    useEffect(() => {
        if (hints.length < 2) return;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const timer = setInterval(() => {
            if (!motion.matches && !document.hidden) setRotation(step => step + 1);
        }, hintInterval);
        return () => clearInterval(timer);
    }, [hints.length]);

    const current = rotation % hints.length;
    return <span className="site-search-hint" aria-hidden="true">
        <span className="site-search-hint-track" key={rotation} data-slide={rotation > 0 || undefined}>
            {rotation > 0 && <span>Search for {hints[(current + hints.length - 1) % hints.length]}</span>}
            <span>Search for {hints[current]}</span>
        </span>
    </span>;
}

function SearchThumbnail({ product, eager }) {
    const [failed, setFailed] = useState(false);
    const photo = productPhoto(product, 'listing');
    return <span className="site-search-thumbnail" aria-hidden="true">
        {photo && !failed ? <img src={photo} alt="" width="64" height="64" decoding="async"
            loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} /> : <Icon name="package" size={20} />}
    </span>;
}

function SearchSuggestions({ recent, popular, onChoose, onClear }) {
    return <div className="site-search-suggestions">
        <section aria-labelledby="site-search-recent">
            <div className="site-search-section-heading">
                <h2 id="site-search-recent">Recent Searches</h2>
                {recent.length > 0 && <button type="button" className="site-search-clear-history" onClick={onClear}>Clear All</button>}
            </div>
            {recent.length ? <ul className="site-search-history">
                {recent.map(term => <li key={term}>
                    <button type="button" onClick={() => onChoose(term)}>
                        <Icon name="clock" size={18} /><span>{term}</span><Icon name="arrowUpRight" size={17} />
                    </button>
                </li>)}
            </ul> : <p className="site-search-empty">No recent searches yet.</p>}
        </section>
        {popular.length > 0 && <section aria-labelledby="site-search-popular">
            <h2 id="site-search-popular">Popular Searches</h2>
            <ul className="site-search-chips">{popular.map(term => <li key={term}>
                <button type="button" onClick={() => onChoose(term)}>{term}</button>
            </li>)}</ul>
        </section>}
    </div>;
}

export default function SearchBar({ query, products, loading, error, onSearch, onSelect }) {
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const resultsRef = useRef(null);
    const [value, setValue] = useState(query);
    const [recent, setRecent] = useState(readRecentSearches);
    const [focused, setFocused] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const term = value.trim();
    const hints = useMemo(() => getSearchHints(products), [products]);
    const popular = useMemo(() => popularTerms.filter(term => searchCatalogue(products, term).length), [products]);
    const matches = useMemo(() => term ? searchCatalogue(products, term) : [], [products, term]);
    const open = focused && !dismissed;
    const showResults = open && Boolean(term);
    const selected = open ? matches[activeIndex] : undefined;
    const optionId = index => `site-search-option-${index}`;
    const showHints = !focused && !value && hints.length > 0;

    function close() {
        setDismissed(true);
        setActiveIndex(-1);
    }

    function updateRecent(terms) {
        setRecent(terms);
        try {
            if (terms.length) localStorage.setItem(recentKey, JSON.stringify(terms));
            else localStorage.removeItem(recentKey);
        } catch {
            // Search remains usable when browser storage is unavailable.
        }
    }

    function rememberSearch() {
        if (!term) return;
        updateRecent([term, ...recent.filter(previous => previous.toLowerCase() !== term.toLowerCase())].slice(0, recentLimit));
    }

    function changeValue(nextValue) {
        if (resultsRef.current) resultsRef.current.scrollTop = 0;
        setValue(nextValue);
        setDismissed(false);
        setActiveIndex(-1);
    }

    function chooseSuggestion(nextValue) {
        changeValue(nextValue);
        inputRef.current?.focus({ preventScroll: true });
    }

    function chooseProduct() {
        rememberSearch();
        close();
        onSelect();
    }

    function submit(event) {
        event.preventDefault();
        if (!term) {
            chooseSuggestion('');
            return;
        }
        rememberSearch();
        close();
        onSearch(term);
    }

    function handleKeys(event) {
        if (event.key === 'Enter' && selected && !event.nativeEvent.isComposing) {
            event.preventDefault();
            chooseProduct();
            navigate(productUrl(selected));
            return;
        }
        if (!matches.length || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;

        event.preventDefault();
        setDismissed(false);
        const next = !open || activeIndex < 0
            ? (event.key === 'ArrowDown' ? 0 : matches.length - 1)
            : (activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
        setActiveIndex(next);
        requestAnimationFrame(() => document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    }

    return <form className="site-search" role="search" data-open={open} onSubmit={submit}
        onKeyDown={event => {
            if (event.key === 'Escape' && open) {
                event.preventDefault();
                inputRef.current?.focus({ preventScroll: true });
                close();
            }
        }}
        onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
                setFocused(false);
                setActiveIndex(-1);
            }
        }}>
        <button className="site-search-submit" type="submit" aria-label="Search"><Icon name="search" size={20} /></button>
        <div className="site-search-field" data-rotating={showHints || undefined}>
            <label className="sr-only" htmlFor="site-search">Search marketplace</label>
            <input id="site-search" ref={inputRef} name="query" type="search" role="combobox" value={value}
                placeholder="Search products…" autoComplete="off" aria-autocomplete="list" aria-expanded={showResults}
                aria-controls={showResults ? 'site-search-results' : undefined} aria-activedescendant={selected ? optionId(activeIndex) : undefined}
                onFocus={() => { setFocused(true); setDismissed(false); }}
                onClick={() => setDismissed(false)} onKeyDown={handleKeys}
                onChange={event => changeValue(event.target.value)} />
            {showHints && <SearchHint hints={hints} />}
        </div>
        {value && <button type="button" className="site-search-clear" aria-label="Clear search"
            onClick={() => chooseSuggestion('')}><Icon name="close" size={18} /></button>}
        {open && <div className="site-search-panel">
            {!term ? <SearchSuggestions recent={recent} popular={popular} onChoose={chooseSuggestion}
                onClear={() => {
                    inputRef.current?.focus({ preventScroll: true });
                    updateRecent([]);
                }} /> : <div className="site-search-matches">
                <p className={matches.length ? 'sr-only' : 'site-search-summary'} role="status">
                    {matches.length ? `${matches.length} matching ${matches.length === 1 ? 'product' : 'products'}`
                        : loading ? 'Finding products…' : error || `No products found for “${term}”.`}
                </p>
                <ul id="site-search-results" ref={resultsRef} className="site-search-results" role="listbox" aria-label="Matching shop products">
                    {matches.map((product, index) => <li key={product.id ?? product._id} role="presentation">
                        <Link id={optionId(index)} className="site-search-result" to={productUrl(product)}
                            role="option" aria-selected={index === activeIndex} tabIndex={-1}
                            onMouseDown={event => { if (event.button === 0) event.preventDefault(); }}
                            onClick={chooseProduct}>
                            <SearchThumbnail product={product} eager={index < 8} />
                            <span className="site-search-result-copy">
                                <strong>{product.name}</strong>
                                <span className="site-search-price">
                                    <b>{formatPrice(product.price)}{product.unit !== 'each' && <small> / {product.unit ?? 'kg'}</small>}</b>
                                    {product.previousPrice > product.price && <del>{formatPrice(product.previousPrice)}</del>}
                                </span>
                            </span>
                        </Link>
                    </li>)}
                </ul>
                {matches.length > 0 && <div className="site-search-footer">
                    <button type="submit" className="site-search-all">Show all results for “{term}”</button>
                </div>}
            </div>}
        </div>}
    </form>;
}
