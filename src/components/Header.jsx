import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { materialsUrl } from '../data/products';
import AccountMenu from './AccountMenu';
import Logo from './Logo';
import Icon from './Icon';

const recoveredLinks = [
    ['Metals', 'Metals'],
    ['Plastics', 'Plastic'],
    ['Electronic Components', 'E-Waste'],
];

const refurbishedLinks = [
    ['Laptops', 'laptop'],
    ['Smartphones', 'smartphone'],
    ['Chargers', 'charger'],
    ['Monitors', 'monitor'],
];

const sellingLinks = [['Book a Pickup', '/pickup'], ['Sell Waste', '/sell-waste'], ['How It Works', '/process']];

export default function Header({ onSearch, user, checkingSession, onSignOut, cartCount }) {
    const { key, pathname, search } = useLocation();
    const filters = new URLSearchParams(pathname === '/' ? search : '');
    const [menuOpen, setMenuOpen] = useState(false);
    const [shopOpen, setShopOpen] = useState(false);
    const toggleRef = useRef(null);
    const homeRef = useRef(null);
    const shopRef = useRef(null);
    const shopToggleRef = useRef(null);

    useEffect(() => {
        if (menuOpen) homeRef.current?.focus();
    }, [menuOpen]);

    useEffect(() => {
        setMenuOpen(false);
        setShopOpen(false);
    }, [key]);

    useEffect(() => {
        if (!shopOpen) return;
        function dismiss(event) {
            if (!shopRef.current?.contains(event.target)) setShopOpen(false);
        }
        document.addEventListener('pointerdown', dismiss);
        return () => document.removeEventListener('pointerdown', dismiss);
    }, [shopOpen]);

    function closeMenu() {
        setMenuOpen(false);
        setShopOpen(false);
    }

    function submit(event) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        closeMenu();
        onSearch(fields.get('query'), fields.get('category'));
    }

    return <header id="top" className="site-header">
        <div className="site-utility">
            <div className="shell site-utility-inner">
                <span className="site-utility-tagline">Collect. Recover. Resell.</span>
                <nav className="site-utility-links" aria-label="Support navigation">
                    <Link to="/help" onClick={closeMenu}><Icon name="help" size={15} /> Help Centre</Link>
                    <Link to="/tracking?type=order" onClick={closeMenu}><Icon name="truck" size={15} /> Track Order</Link>
                </nav>
            </div>
        </div>
        <div className="site-header-inner shell">
            <Logo />
            <form className="site-search" role="search" onSubmit={submit} key={pathname + search}>
                <label className="site-search-category">
                    <span className="sr-only">Search category</span>
                    <select name="category" defaultValue={filters.get('category') || ''}>
                        <option value="">All Categories</option>
                        {recoveredLinks.map(([label, category]) => <option value={category} key={category}>{label}</option>)}
                        <option value="Copper">Copper</option>
                        <option value="Aluminium">Aluminium</option>
                        <option value="Refurbished">Refurbished</option>
                    </select>
                    <Icon name="down" size={13} />
                </label>
                <label className="sr-only" htmlFor="site-search">Search materials</label>
                <input id="site-search" name="query" defaultValue={filters.get('q') || ''} placeholder="Search for metals, plastics, electronics and more" />
                <button type="submit" aria-label="Search"><Icon name="search" size={19} /></button>
            </form>
            <div className="site-shortcuts">
                {checkingSession ? <span className="site-shortcut" role="status">Checking account…</span> : user ? (
                    <AccountMenu key={key} user={user} onSignOut={onSignOut} />
                ) : (
                    <Link className="site-shortcut" to="/account" onClick={closeMenu}>
                        <Icon name="user" size={19} /> Login
                    </Link>
                )}
                <Link className="site-shortcut" to="/wishlist" aria-label="Wishlist" title="Wishlist" onClick={closeMenu}>
                    <Icon name="heart" size={20} />
                </Link>
                <Link className="site-shortcut" to="/cart" aria-label={cartCount ? `Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : 'Cart'} onClick={closeMenu}>
                    <span className="site-cart-symbol">
                        <Icon name="cart" size={20} />
                        {cartCount > 0 && <span className="site-cart-count" aria-hidden="true">{cartCount > 99 ? '99+' : cartCount}</span>}
                    </span>
                    Cart
                </Link>
            </div>
            <Link className="site-pickup" to="/pickup" onClick={closeMenu}>Book Pickup</Link>
            <button className="site-menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
                ref={toggleRef} aria-expanded={menuOpen} aria-controls="site-navigation"
                onClick={() => { if (menuOpen) closeMenu(); else setMenuOpen(true); }}>
                <Icon name={menuOpen ? 'close' : 'menu'} />
            </button>
        </div>
        <nav className="site-navigation" id="site-navigation" data-open={menuOpen} aria-label="Main navigation"
            onKeyDown={event => {
                if (event.key === 'Escape' && menuOpen) {
                    closeMenu();
                    toggleRef.current?.focus();
                }
            }}>
            <div className="shell site-nav-links">
                <NavLink to="/" end ref={homeRef} onClick={closeMenu}>Home</NavLink>
                <div className="site-shop-menu" ref={shopRef}
                    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setShopOpen(false); }}
                    onKeyDown={event => {
                        if (event.key === 'Escape' && shopOpen) {
                            event.stopPropagation();
                            setShopOpen(false);
                            shopToggleRef.current?.focus();
                        }
                    }}>
                    <button className="site-shop-toggle" type="button" aria-controls="site-shop-panel" aria-expanded={shopOpen}
                        ref={shopToggleRef} onClick={() => setShopOpen(open => !open)}>
                        Shop Materials <Icon name="down" size={13} />
                    </button>
                    <div className="site-shop-panel" id="site-shop-panel" hidden={!shopOpen}>
                        <div className="shell site-shop-panel-inner">
                            <div className="site-shop-group">
                                <h2>Recovered Materials</h2>
                                {recoveredLinks.map(([label, category]) => <Link key={category} to={materialsUrl({ category })} onClick={closeMenu}>{label}</Link>)}
                                <Link className="site-shop-all" to="/#materials" onClick={closeMenu}>View all recovered materials</Link>
                            </div>
                            <div className="site-shop-group">
                                <h2>Refurbished</h2>
                                {refurbishedLinks.map(([label, query]) => <Link key={query}
                                    to={materialsUrl({ query, category: 'Refurbished', anchor: 'refurbished-materials' })} onClick={closeMenu}>{label}</Link>)}
                                <Link className="site-shop-all" to={materialsUrl({ category: 'Refurbished', anchor: 'refurbished-materials' })}
                                    onClick={closeMenu}>View all refurbished</Link>
                            </div>
                            <div className="site-shop-group">
                                <h2>Sell to Recyclo</h2>
                                {sellingLinks.map(([label, to]) => <Link key={to} to={to} onClick={closeMenu}>{label}</Link>)}
                            </div>
                            <div className="site-shop-bulk">
                                <h2>Need bulk quantities?</h2>
                                <p>Businesses and government buyers can ask about bulk supply and collection.</p>
                                <Link className="site-pickup" to="/contact?topic=Material+supply" onClick={closeMenu}>B2B &amp; B2G Enquiry</Link>
                            </div>
                        </div>
                    </div>
                </div>
                <NavLink to="/sell-waste" onClick={closeMenu}>Sell Waste</NavLink>
                <NavLink to="/businesses" onClick={closeMenu}>B2B &amp; B2G Enquiry</NavLink>
                <NavLink to="/process" onClick={closeMenu}>Our Process</NavLink>
                <NavLink to="/about" onClick={closeMenu}>About Us</NavLink>
            </div>
        </nav>
    </header>;
}
