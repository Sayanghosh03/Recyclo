import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import AccountMenu from '../../features/auth/AccountMenu';
import Logo from './Logo';
import Icon from '../common/Icon';
import SearchBar from '../marketplace/SearchBar';

const searchCategories = [
    ['Raw Materials', 'raw-materials'],
    ['Metals', 'Metals'],
    ['Copper', 'Copper'],
    ['Aluminium', 'Aluminium'],
    ['Plastics', 'Plastic'],
    ['Electronic Components', 'E-Waste'],
    ['Refurbished', 'refurbished'],
    ['Recycled Products', 'recycled-products'],
];

function ThemeToggle({ dark, onToggle }) {
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';

    return <button className="site-theme-toggle" type="button"
        aria-label={label} title={label} data-dark={dark} onClick={onToggle}>
        <span><Icon name="sun" size={15} /></span>
        <span><Icon name="moon" size={15} /></span>
    </button>;
}

export default function Navbar({ onSearch, user, checkingSession, onLogin, onSignOut, cartCount }) {
    const { key, pathname, search } = useLocation();
    const categories = user?.accountType === 'business'
        ? searchCategories.filter(([, value]) => value !== 'refurbished' && value !== 'recycled-products')
        : searchCategories;
    const filters = new URLSearchParams(pathname === '/' || pathname.startsWith('/shop') ? search : '');
    const department = pathname.split('/')[2];
    if (!categories.some(([, value]) => value === filters.get('category')) &&
        categories.some(([, value]) => value === department)) {
        filters.set('category', department);
    }
    const [menuOpen, setMenuOpen] = useState(false);
    const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
    const toggleRef = useRef(null);
    const homeRef = useRef(null);

    useEffect(() => {
        if (menuOpen) homeRef.current?.focus({ preventScroll: true });
    }, [menuOpen]);

    useEffect(() => {
        setMenuOpen(false);
    }, [key]);

    function closeMenu() {
        setMenuOpen(false);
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

    return <>
        <header id="top" className="site-header">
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
                <SearchBar key={pathname + search} filters={filters} categories={categories}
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
            </div>
        </header>
        <nav className="site-navigation" id="site-navigation" data-open={menuOpen} aria-label="Main navigation"
            onKeyDown={event => {
                if (event.key === 'Escape' && menuOpen) {
                    closeMenu();
                    toggleRef.current?.focus();
                }
            }}>
            <div className="shell site-navigation-inner">
                <button className="site-menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
                    ref={toggleRef} aria-expanded={menuOpen} aria-controls="site-nav-links"
                    onClick={() => setMenuOpen(open => !open)}>
                    <Icon name={menuOpen ? 'close' : 'menu'} size={20} /> Menu
                </button>
                <div className="site-nav-links" id="site-nav-links">
                    <NavLink to="/" end ref={homeRef} onClick={closeMenu}>Home</NavLink>
                    <NavLink to="/shop" onClick={closeMenu}>Shop</NavLink>
                    <NavLink to="/sell-waste" onClick={closeMenu}>Sell Waste</NavLink>
                    <NavLink to="/sell-electronics" onClick={closeMenu}>Sell Electronics</NavLink>
                    <NavLink to="/businesses" onClick={closeMenu}>B2B Enquiry</NavLink>
                    <NavLink to="/process" onClick={closeMenu}>Our Process</NavLink>
                    <NavLink to="/about" onClick={closeMenu}>About Us</NavLink>
                </div>
                <ThemeToggle dark={dark} onToggle={toggleTheme} />
            </div>
        </nav>
    </>;
}
