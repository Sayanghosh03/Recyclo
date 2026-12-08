import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import CartNotice from './features/cart/CartNotice';
import { getBulkMaterials } from './features/products/catalogue';
import { shopDepartment } from './features/products/shopCatalogue';
import useWishlist from './features/products/useWishlist';
import { apiRequest } from './services/api';
import About from './pages/About';
import Account from './pages/Account';
import AdminCatalogue from './pages/AdminCatalogue';
import BulkOrder from './pages/BulkOrder';
import Business from './pages/Business';
import Contact from './pages/Contact';
import Help from './pages/Help';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Pickup from './pages/Pickup';
import Policy from './pages/Policy';
import Process from './pages/Process';
import ProductDetails from './pages/ProductDetails';
import SellWaste from './pages/SellWaste';
import SellElectronics from './pages/SellElectronics';
import Shop from './pages/Shop';
import Tracking from './pages/Tracking';
import Wishlist from './pages/Wishlist';

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CartProvider>
                    <AppRoutes />
                </CartProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

function AppRoutes() {
    const { key, pathname, state } = useLocation();
    const { user, checking, signOut, saveAddress } = useAuth();
    const accountType = user?.accountType || 'individual';
    const { cart, changeQuantity } = useCart();
    const { favorites, toggleFavorite } = useWishlist();
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [catalogueError, setCatalogueError] = useState('');
    const [cartNotice, setCartNotice] = useState(null);
    const [cartOpen, setCartOpen] = useState(false);
    const cartNoticeId = useRef(0);
    const dismissCartNotice = useCallback(() => setCartNotice(null), []);
    const closeCart = useCallback(() => setCartOpen(false), []);

    function showCart() {
        dismissCartNotice();
        setCartOpen(true);
    }

    function toggleCart() {
        dismissCartNotice();
        setCartOpen(open => !open);
    }

    useEffect(() => {
        setCartOpen(state?.openCart === true);
        dismissCartNotice();
    }, [key, state?.openCart, dismissCartNotice]);

    useEffect(() => {
        const controller = new AbortController();
        apiRequest('/products', { signal: controller.signal }).then(data => {
            if (controller.signal.aborted) return;
            if (Array.isArray(data.products)) setProducts(data.products);
            setCatalogueError('');
        }).catch(() => {
            if (!controller.signal.aborted) setCatalogueError('The catalogue is temporarily unavailable.');
        }).finally(() => {
            if (!controller.signal.aborted) setLoadingProducts(false);
        });
        return () => controller.abort();
    }, [key]);

    const canBuy = item => accountType !== 'business' ||
        (shopDepartment(item) === 'raw-materials' && (item.unit ?? 'kg') === 'kg');
    const availableProducts = products.filter(canBuy);
    const productAliases = new Map(availableProducts.flatMap(item => [[String(item.id), item], [String(item._id), item]]));
    const currentCart = new Map();
    for (const { item: saved, quantity } of cart) {
        const item = productAliases.get(String(saved.id)) ?? productAliases.get(String(saved._id));
        if (item) currentCart.set(item.id, { item, quantity: (currentCart.get(item.id)?.quantity ?? 0) + quantity });
    }
    const cartEntries = [...currentCart.values()];
    const cartCount = cartEntries.reduce((total, { quantity }) => total + quantity, 0);
    const cartStatus = cart.length > 0 && !cartEntries.length
        ? loadingProducts ? 'Loading your cart…' : catalogueError : '';
    const bulkMaterials = getBulkMaterials(products);
    const catalogueActions = {
        favorites: [...new Set(favorites.map(id => productAliases.get(String(id))?.id ?? id))],
        onFavorite: id => toggleFavorite(id, productAliases.get(String(id))?._id),
        onAdd: (item, quantity = 1, { openCart = false } = {}) => {
            if (!canBuy(item)) return;
            changeQuantity(item, quantity);
            if (openCart) showCart();
            else setCartNotice({ item, quantity, id: ++cartNoticeId.current });
        },
    };

    return <MainLayout cartCount={cartCount} cartEntries={cartEntries} cartStatus={cartStatus} cartOpen={cartOpen}
        onChangeQuantity={changeQuantity} onCartToggle={toggleCart} onCartClose={closeCart}>
        {catalogueError && (pathname === '/' || /^\/(shop|products)(\/|$)/.test(pathname)) &&
            <p className="shell" role="status">{catalogueError}</p>}
        <Routes>
            <Route path="/admin" element={<AdminCatalogue />} />
            <Route path="/" element={<Home products={products.filter(canBuy)} accountType={accountType} onOpenCart={showCart} {...catalogueActions} />} />
            <Route path="/shop" element={<Shop products={availableProducts} accountType={accountType} {...catalogueActions} />} />
            <Route path="/shop/:department" element={<Shop products={availableProducts} accountType={accountType} {...catalogueActions} />} />
            <Route path="/products/:id" element={<ProductDetails products={availableProducts} loading={loadingProducts}
                bulkMaterials={bulkMaterials} {...catalogueActions} />} />
            <Route path="/sell-waste" element={<SellWaste />} />
            <Route path="/sell-electronics" element={<SellElectronics />} />
            <Route path="/businesses" element={<Business materials={bulkMaterials} />} />
            <Route path="/businesses/bulk-order" element={<BulkOrder materials={bulkMaterials} loading={loadingProducts} />} />
            <Route path="/process" element={<Process />} />
            <Route path="/about" element={<About />} />
            <Route path="/pickup" element={<Pickup />} />
            <Route path="/tracking" element={<Tracking key={key} />} />
            <Route path="/account" element={<Account user={user} checkingSession={checking}
                onSignOut={signOut} onSaveAddress={saveAddress} cartCount={cartCount}
                savedItemCount={favorites.length} />} />
            <Route path="/cart" element={<Navigate to="/shop" replace state={{ openCart: true }} />} />
            <Route path="/wishlist" element={<Wishlist products={availableProducts} {...catalogueActions} />} />
            <Route path="/help" element={<Help />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Policy kind="privacy" />} />
            <Route path="/terms" element={<Policy kind="terms" />} />
            <Route path="/pickup-policy" element={<Policy kind="pickup" />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
        <span className="sr-only" role="status">
            {cartNotice && <span key={cartNotice.id}>{cartNotice.item.name} added to cart.</span>}
        </span>
        {cartNotice && <CartNotice key={cartNotice.id} item={cartNotice.item} quantity={cartNotice.quantity}
            onDismiss={dismissCartNotice} onViewCart={showCart} />}
    </MainLayout>;
}
