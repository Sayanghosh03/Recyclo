import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Marketplace from './components/Marketplace';
import Bulk from './components/Bulk';
import HomeSections from './components/HomeSections';
import TrustedBrands from './components/TrustedBrands';
import CatalogueStats from './components/CatalogueStats';
import Footer from './components/Footer';
import { materialsUrl, matchesMaterialCategory, products as fallbackProducts, refurbishedProducts } from './data/products';
import { apiRequest } from './api';
import useAccountSession from './useAccountSession';
import { SellWaste, Pickup, Tracking, Contact } from './pages/RequestPages';
import { Business, Process, About, Help, Policy, NotFound, recoverySteps } from './pages/InformationPages';
import Account from './pages/Account';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';

const categoryOrder = ['E-Waste', 'Plastic', 'Aluminium', 'Copper'];

function CarouselAndMaterials({ favorites, products, onAdd, onFavorite }) {
    const homeRef = useRef(null);
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const query = params.get('q') || '';
    const category = params.get('category') || '';

    useEffect(() => {
        const home = homeRef.current;
        if (!home) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const revealElements = Array.from(home.querySelectorAll('[data-home-reveal]'));

        if (!window.IntersectionObserver || reducedMotion) {
            revealElements.forEach(element => element.dataset.homeVisible = '');
            return;
        }

        home.dataset.homeMotion = '';

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.dataset.homeVisible = '';
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });

        revealElements.forEach(element => observer.observe(element));

        return () => {
            observer.disconnect();
            delete home.dataset.homeMotion;
        };
    }, []);

    const categoryRank = name => {
        const index = categoryOrder.indexOf(name);
        return index === -1 ? categoryOrder.length : index;
    };
    const searchTerm = query.toLowerCase().trim();
    function matchesFilters(item) {
        const description = `${item.name} ${item.category} ${item.description}`.toLowerCase();
        return matchesMaterialCategory(item.category, category) && description.includes(searchTerm);
    }

    const items = products.filter(matchesFilters)
        .sort((first, second) => categoryRank(first.category) - categoryRank(second.category));
    const refurbishedItems = refurbishedProducts.filter(matchesFilters);

    return <div className="home-page" ref={homeRef}>
        <div className="home-storefront">
            <div className="shell">
                <Hero />
                <Marketplace items={items} refurbishedItems={refurbishedItems} category={category} query={query}
                    onClear={() => navigate('/#materials')} onAdd={onAdd} favorites={favorites} onFavorite={onFavorite} />
            </div>
        </div>
        <div className="shell">
            <Bulk />
            <HomeSections />
        </div>
    </div>;
}

function readCart() {
    try {
        const saved = JSON.parse(localStorage.getItem('recyclo-cart') || '[]');
        return Array.isArray(saved) ? saved.filter(entry => entry?.item && Number.isInteger(entry.quantity) && entry.quantity > 0) : [];
    } catch {
        return [];
    }
}

function readFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem('recyclo-wishlist') || '[]');
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function AppShell() {
    const { pathname, hash, key } = useLocation();
    const navigate = useNavigate();
    const isHome = pathname === '/';
    const { user, checking, signIn, signOut, saveAddress } = useAccountSession();
    const [cart, setCart] = useState(readCart);
    const [favorites, setFavorites] = useState(readFavorites);
    const [products, setProducts] = useState(fallbackProducts);
    const cartCount = cart.reduce((total, entry) => total + entry.quantity, 0);

    useEffect(() => {
        const controller = new AbortController();
        apiRequest('/products', { signal: controller.signal }).then(data => {
            if (Array.isArray(data.products) && data.products.length) setProducts(data.products);
        }).catch(() => { });
        return () => controller.abort();
    }, []);

    useEffect(() => {
        try { localStorage.setItem('recyclo-cart', JSON.stringify(cart)); } catch { /* The cart still works for this session. */ }
    }, [cart]);

    useEffect(() => {
        try { localStorage.setItem('recyclo-wishlist', JSON.stringify(favorites)); } catch { /* The wishlist still works for this session. */ }
    }, [favorites]);

    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
        else if (isHome) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [hash, isHome, key]);

    useEffect(() => {
        if (pathname !== '/' && !window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);

    function search(query, category) {
        navigate(materialsUrl({ query, category }));
    }

    function changeQuantity(item, delta) {
        const id = item.id ?? item._id;
        setCart(previous => {
            const existing = previous.find(entry => (entry.item.id ?? entry.item._id) === id);
            if (!existing) return delta > 0 ? [...previous, { item, quantity: delta }] : previous;
            return previous.map(entry => entry === existing ? { ...entry, quantity: entry.quantity + delta } : entry)
                .filter(entry => entry.quantity > 0);
        });
    }

    function toggleFavorite(id) {
        setFavorites(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]);
    }

    return <>
        <a className="skip" href="#main">Skip to content</a>
        <Header onSearch={search} user={user} checkingSession={checking} onSignOut={signOut} cartCount={cartCount} />
        <main id="main" className={isHome ? undefined : 'page-main'}>
            <Routes>
                <Route path="/" element={<>
                    <CarouselAndMaterials products={products} favorites={favorites}
                        onAdd={item => changeQuantity(item, 1)} onFavorite={toggleFavorite} />
                    <TrustedBrands />
                    <CatalogueStats products={products} refurbishedCount={refurbishedProducts.length} recoveryStepCount={recoverySteps.length} />
                </>} />
                <Route path="/sell-waste" element={<SellWaste />} />
                <Route path="/businesses" element={<Business />} />
                <Route path="/process" element={<Process />} />
                <Route path="/about" element={<About />} />
                <Route path="/pickup" element={<Pickup />} />
                <Route path="/tracking" element={<Tracking key={key} />} />
                <Route path="/account" element={<Account user={user} checkingSession={checking} onSignIn={signIn} onSignOut={signOut}
                    onSaveAddress={saveAddress} />} />
                <Route path="/cart" element={<Cart entries={cart} onChangeQuantity={changeQuantity} />} />
                <Route path="/wishlist" element={<Wishlist products={[...products, ...refurbishedProducts]} favorites={favorites} onFavorite={toggleFavorite}
                    onAdd={item => changeQuantity(item, 1)} />} />
                <Route path="/help" element={<Help />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy" element={<Policy kind="privacy" />} />
                <Route path="/terms" element={<Policy kind="terms" />} />
                <Route path="/pickup-policy" element={<Policy kind="pickup" />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </main>
        <Footer />
    </>;
}

export default function App() {
    return <BrowserRouter><AppShell /></BrowserRouter>;
}
