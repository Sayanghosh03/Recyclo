import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthDialog from '../../features/auth/AuthDialog';
import CartDrawer from './CartDrawer';
import { shopUrl } from '../../features/products/shopCatalogue';
import useScrollDepth from '../../hooks/useScrollDepth';
import Footer from './Footer';
import Navbar from './Navbar';

export default function MainLayout({ children, cartCount, cartEntries, cartStatus, cartOpen, onChangeQuantity,
    onCartToggle, onCartClose, searchProducts, searchLoading, searchError }) {
    const { pathname, search: queryString, hash, key, state } = useLocation();
    const navigate = useNavigate();
    const { user, checking, signIn, signOut } = useAuth();
    const [loginOpen, setLoginOpen] = useState(false);
    const headerRef = useRef(null);
    const cartTriggerRef = useRef(null);
    const isHome = pathname === '/';
    const query = new URLSearchParams(queryString);
    const isOrderPage = pathname === '/tracking' && query.get('type') === 'order';
    const isEmptyOrders = isOrderPage && !query.get('code');
    const contentRef = useScrollDepth();

    useEffect(() => {
        setLoginOpen(false);
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
        else if (isHome) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [hash, isHome, key]);

    useEffect(() => {
        if (pathname !== '/' && !window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);

    function search(query) {
        const value = query.trim();
        navigate(`${shopUrl()}${value ? '?' + new URLSearchParams({ q: value }) : ''}`);
    }

    function dismissLogin() {
        setLoginOpen(false);
        if (state?.authMode) navigate({ pathname, search: queryString, hash }, { replace: true });
    }

    function completeLogin(result) {
        signIn(result);
        setLoginOpen(false);
        if (state?.authMode) {
            navigate(state.accountView ? '/account?view=' + encodeURIComponent(state.accountView) : '/account', { replace: true });
        }
    }

    return <div className={isEmptyOrders ? 'order-layout order-layout-empty' : isOrderPage ? 'order-layout' : isHome ? 'home-theme' : undefined}>
        <a className="skip" href="#main">Skip to content</a>
        <Navbar headerRef={headerRef} cartTriggerRef={cartTriggerRef} onSearch={search}
            searchProducts={searchProducts} searchLoading={searchLoading} searchError={searchError}
            user={user} checkingSession={checking} onLogin={() => setLoginOpen(true)} onSignOut={signOut}
            cartCount={cartCount} cartOpen={cartOpen} onCartToggle={onCartToggle} />
        <main id="main" className={isHome ? undefined : 'page-main'} ref={contentRef}>{children}</main>
        {!isEmptyOrders && <Footer compact={isOrderPage} />}
        <CartDrawer open={cartOpen} entries={cartEntries} status={cartStatus} onChangeQuantity={onChangeQuantity} onClose={onCartClose}
            headerRef={headerRef} triggerRef={cartTriggerRef} />
        {!user && !checking && (loginOpen || state?.authMode) && (
            <AuthDialog initialMode={state?.authMode === 'register' ? 'register' : 'login'}
                onDismiss={dismissLogin} onSignIn={completeLogin} />
        )}
    </div>;
}
