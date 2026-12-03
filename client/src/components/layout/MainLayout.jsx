import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { materialsUrl } from '../../features/products/catalogue';
import useScrollDepth from '../../hooks/useScrollDepth';
import Footer from './Footer';
import Navbar from './Navbar';

export default function MainLayout({ children }) {
    const { pathname, hash, key } = useLocation();
    const navigate = useNavigate();
    const { user, checking, signOut } = useAuth();
    const { cartCount } = useCart();
    const isHome = pathname === '/';
    const contentRef = useScrollDepth();

    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
        else if (isHome) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [hash, isHome, key]);

    useEffect(() => {
        if (pathname !== '/' && !window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);

    function search(query, category) {
        navigate(materialsUrl({ query, category, path: pathname === '/shop' ? '/shop' : '/' }));
    }

    return <div className={isHome ? 'home-theme' : undefined}>
        <a className="skip" href="#main">Skip to content</a>
        <Navbar onSearch={search} user={user} checkingSession={checking} onSignOut={signOut} cartCount={cartCount} />
        <main id="main" className={isHome ? undefined : 'page-main'} ref={contentRef}>{children}</main>
        <Footer />
    </div>;
}
