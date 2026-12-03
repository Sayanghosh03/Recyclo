import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { materialsUrl } from '../../features/products/catalogue';
import AccountMenu from '../../features/auth/AccountMenu';
import Logo from './Logo';
import Icon from '../common/Icon';
import SearchBar from '../marketplace/SearchBar';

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

const sellingLinks = [['Sell Waste', '/sell-waste'], ['How It Works', '/process']];

function ThemeToggle({ dark, onToggle, mobile = false }) {
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';

    return <button className={`site-theme-toggle${mobile ? ' site-theme-toggle-mobile' : ''}`} type="button"
        aria-label={label} title={label} onClick={onToggle}>
        <Icon name={dark ? 'sun' : 'moon'} size={20} />
    </button>;
}

export default function Navbar({ onSearch, user, checkingSession, onLogin, onSignOut, cartCount }) {
    const { key, pathname, search } = useLocation();
    const filters = new URLSearchParams(pathname === '/' || pathname === '/shop' ? search : '');
    const [menuOpen, setMenuOpen] = useState(false);
    const [shopOpen, setShopOpen] = useState(false);
    const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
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

    function toggleTheme() {
        const nextTheme = dark ? 'light' : 'dark';
        document.documentElement.dataset.theme = nextTheme;
        setDark(nextTheme === 'dark');
        try {
            localStorage.setItem('recyclo-theme', nextTheme);
        } catch {
            // Switching themes is still available for this visit.
        }
    }

    return <header id="top" className="site-header">
        <div className="site-utility">
            <div className="shell site-utility-inner">
                <Link className="site-utility-support" to="/help" onClick={closeMenu}><Icon name="help" size={15} /> Customer Support</Link>
                <nav className="site-utility-links" aria-label="Quick links">
                    <Link to="/businesses/bulk-order" onClick={closeMenu}>Bulk Orders</Link>
                    <Link to="/tracking?type=order" onClick={closeMenu}><Icon name="truck" size={15} /> Track Order</Link>
                </nav>
            </div>
        </div>
        <div className="site-header-inner shell">
            <Logo />
            <SearchBar key={pathname + search} filters={filters} categories={recoveredLinks}
                onSearch={(query, category) => { closeMenu(); onSearch(query, category); }} />
            <div className="site-shortcuts">
                {checkingSession ? (
                    <span className="site-shortcut" role="status"><Icon name="user" size={19} /><span className="sr-only">Checking account…</span></span>
                ) : user ? (
                    <AccountMenu key={key} user={user} onSignOut={onSignOut} />
                ) : (
                    <button className="site-shortcut" type="button" aria-label="Login" aria-haspopup="dialog"
                        onClick={() => { closeMenu(); onLogin(); }}>
                        <Icon name="user" size={19} /><span className="site-shortcut-label">Login</span>
                    </button>
                )}
                <Link className="site-shortcut" to="/wishlist" aria-label="Wishlist" title="Wishlist" onClick={closeMenu}>
                    <Icon name="heart" size={20} />
                </Link>
                <Link className="site-shortcut" to="/cart" aria-label={cartCount ? `Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : 'Cart'} onClick={closeMenu}>
                    <span className="site-cart-symbol">
                        <Icon name="cart" size={20} />
                        {cartCount > 0 && <span className="site-cart-count" aria-hidden="true">{cartCount > 99 ? '99+' : cartCount}</span>}
                    </span>
                    <span className="site-shortcut-label">Cart</span>
                </Link>
            </div>
            <button className="site-menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
                ref={toggleRef} aria-expanded={menuOpen} aria-controls="site-navigation"
                onClick={() => { if (menuOpen) closeMenu(); else setMenuOpen(true); }}>
                <Icon name={menuOpen ? 'close' : 'menu'} />
            </button>
            <ThemeToggle dark={dark} onToggle={toggleTheme} mobile />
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
                        Shop <Icon name="down" size={13} />
                    </button>
                    <div className="site-shop-panel" id="site-shop-panel" hidden={!shopOpen}>
                        <div className="shell site-shop-panel-inner">
                            <div className="site-shop-group">
                                <h2>Recovered Materials</h2>
                                {recoveredLinks.map(([label, category]) => <Link key={category} to={materialsUrl({ category })} onClick={closeMenu}>{label}</Link>)}
                                <Link className="site-shop-all" to="/shop" onClick={closeMenu}>View full catalogue</Link>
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
                                <h2>Business supply</h2>
                                <p>Request a bulk quote for recovered metals or recycled plastics.</p>
                                <Link className="site-nav-action" to="/businesses/bulk-order" onClick={closeMenu}>Request a bulk quote</Link>
                            </div>
                        </div>
                    </div>
                </div>
                <NavLink to="/sell-waste" onClick={closeMenu}>Sell Waste</NavLink>
                <NavLink to="/sell-electronics" onClick={closeMenu}>Sell Electronics</NavLink>
                <NavLink to="/businesses" onClick={closeMenu}>For Businesses</NavLink>
                <NavLink to="/process" onClick={closeMenu}>Our Process</NavLink>
                <NavLink to="/about" onClick={closeMenu}>About Us</NavLink>
            </div>
            <ThemeToggle dark={dark} onToggle={toggleTheme} />
        </nav>
    </header>;
}
