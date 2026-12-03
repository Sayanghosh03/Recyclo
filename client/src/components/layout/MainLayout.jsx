import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import AuthDialog from '../../features/auth/AuthDialog';
import { materialsUrl } from '../../features/products/catalogue';
import useScrollDepth from '../../hooks/useScrollDepth';
import Footer from './Footer';
import Navbar from './Navbar';

export default function MainLayout({ children }) {
    const { pathname, search: queryString, hash, key, state } = useLocation();
    const navigate = useNavigate();
    const { user, checking, signIn, signOut } = useAuth();
    const [loginOpen, setLoginOpen] = useState(false);
    const { cartCount } = useCart();
    const isHome = pathname === '/';
    const contentRef = useScrollDepth();

    useEffect(() => {
        setLoginOpen(false);
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
        else if (isHome) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [hash, isHome, key]);

    useEffect(() => {
        if (pathname !== '/' && !window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);

    function search(query, category) {
        navigate(materialsUrl({ query, category, path: pathname === '/shop' ? '/shop' : '/' }));
    }

    function dismissLogin() {
        setLoginOpen(false);
        if (state?.authMode) navigate({ pathname, search: queryString, hash }, { replace: true });
    }

    function completeLogin(result) {
        signIn(result);
        setLoginOpen(false);
        if (state?.authMode) {
            navigate(state.accountView === 'address' ? '/account?view=address' : '/account', { replace: true });
        }
    }

    return <div className={isHome ? 'home-theme' : undefined}>
        <a className="skip" href="#main">Skip to content</a>
        <Navbar onSearch={search} user={user} checkingSession={checking} onLogin={() => setLoginOpen(true)}
            onSignOut={signOut} cartCount={cartCount} />
        <main id="main" className={isHome ? undefined : 'page-main'} ref={contentRef}>{children}</main>
        <Footer />
        {!user && !checking && (loginOpen || state?.authMode) && (
            <AuthDialog initialMode={state?.authMode === 'register' ? 'register' : 'login'}
                onDismiss={dismissLogin} onSignIn={completeLogin} />
        )}
    </div>;
}
