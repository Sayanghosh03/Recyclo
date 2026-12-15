import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import StorefrontNotice from './components/layout/StorefrontNotice';
import { storefrontPage } from '../../shared/storefrontPages.mjs';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import ShoppingNotice from './features/cart/ShoppingNotice';
import { resolveCartEntries } from './features/cart/cartItems';
import useCartDrawer from './features/cart/useCartDrawer';
import { getBulkMaterials } from './features/products/catalogue';
import { shopDepartment } from './features/products/shopCatalogue';
import useProductCatalogue from './features/products/useProductCatalogue';
import useWishlist from './features/products/useWishlist';
import About from './pages/About';
import BulkOrder from './pages/BulkOrder';
import Business from './pages/Business';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Contact from './pages/Contact';
import Help from './pages/Help';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Pickup from './pages/Pickup';
import Policy from './pages/Policy';
import Process from './pages/Process';
import ProductDetails from './pages/ProductDetails';
import Sell from './pages/Sell';
import SellGuide from './pages/SellGuide';
import SellWaste from './pages/SellWaste';
import SellElectronics from './pages/SellElectronics';
import Shop from './pages/Shop';
import Tracking from './pages/Tracking';
import Wishlist from './pages/Wishlist';

const Account = lazy(() => import('./pages/Account'));
const AdminPortal = lazy(() => import('./dashboards/admin/AdminPortal'));

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/admin/*" element={<AuthProvider key="admin" admin>
                    <Suspense fallback={<p role="status">Loading admin workspace…</p>}><AdminPortal /></Suspense>
                </AuthProvider>} />
                <Route path="*" element={<AuthProvider key="customer"><CartProvider><AppRoutes /></CartProvider></AuthProvider>} />
            </Routes>
        </BrowserRouter>
    );
}

function AppRoutes() {
    const { key, pathname, state } = useLocation();
    const contentPage = storefrontPage(pathname)?.[0];
    const { user, checking, saveAddress, shoppingScope } = useAuth();
    const accountType = user?.accountType || 'individual';
    const { cart, changeQuantity } = useCart();
    const { favorites, toggleFavorite } = useWishlist(shoppingScope);
    const { cartOpen, notice, showCart, toggleCart, closeCart, showNotice, dismissNotice } =
        useCartDrawer(key, state?.openCart === true, shoppingScope);
    const { products, loadingProducts, catalogueError } = useProductCatalogue(key);

    const canBuy = item => accountType !== 'business' ||
        (shopDepartment(item) === 'raw-materials' && (item.unit ?? 'kg') === 'kg');
    const availableProducts = products.filter(canBuy);
    const productAliases = new Map(availableProducts.flatMap(item => [[String(item.id), item], [String(item._id), item]]));
    const cartEntries = resolveCartEntries(cart, productAliases);
    const cartCount = cartEntries.reduce((total, { quantity }) => total + quantity, 0);
    const cartStatus = cart.length > 0 && !cartEntries.length
        ? loadingProducts ? 'Loading your cart…' : catalogueError : '';
    const bulkMaterials = getBulkMaterials(products);
    const favoriteIds = [...new Set(favorites.map(id => productAliases.get(String(id))?.id ?? id))];
    const catalogueActions = {
        favorites: favoriteIds,
        onFavorite: id => {
            if (!shoppingScope) return;
            const item = productAliases.get(String(id));
            toggleFavorite(id, item?._id);
            if (item && !favoriteIds.includes(item.id)) showNotice('wishlist', item);
            else if (notice?.kind === 'wishlist' && notice.item.id === item?.id) dismissNotice();
        },
        onAdd: (item, quantity = 1) => {
            if (!shoppingScope || !canBuy(item)) return;
            changeQuantity(item, quantity);
            showNotice('cart', item, quantity);
        },
    };

    return <MainLayout cartCount={cartCount} cartEntries={cartEntries} cartStatus={cartStatus} cartOpen={cartOpen}
        searchProducts={availableProducts} searchLoading={loadingProducts} searchError={catalogueError}
        onChangeQuantity={changeQuantity} onCartToggle={toggleCart} onCartClose={closeCart}>
        {contentPage && <StorefrontNotice key={contentPage} page={contentPage} />}
        {catalogueError && (pathname === '/' || /^\/(shop|products)(\/|$)/.test(pathname)) &&
            <p className="shell" role="status">{catalogueError}</p>}
        <Routes>
            <Route path="/" element={<Home products={availableProducts} accountType={accountType} {...catalogueActions} />} />
            <Route path="/shop" element={<Shop products={availableProducts} accountType={accountType} {...catalogueActions} />} />
            <Route path="/shop/:department" element={<Shop products={availableProducts} accountType={accountType} {...catalogueActions} />} />
            <Route path="/products/:id" element={<ProductDetails products={availableProducts} loading={loadingProducts}
                bulkMaterials={bulkMaterials} {...catalogueActions} />} />
            <Route path="/sell" element={<Sell />} />
            <Route path="/sell/what-belongs-where" element={<SellGuide />} />
            <Route path="/sell-waste" element={<SellWaste />} />
            <Route path="/sell-electronics" element={<SellElectronics />} />
            <Route path="/businesses" element={<Business />} />
            <Route path="/businesses/bulk-order" element={<BulkOrder materials={bulkMaterials} loading={loadingProducts} />} />
            <Route path="/process" element={<Process />} />
            <Route path="/about" element={<About />} />
            <Route path="/pickup" element={<Pickup />} />
            <Route path="/tracking" element={<Tracking key={key} />} />
            <Route path="/account" element={<Suspense fallback={<p className="shell page-section" role="status">Loading your account…</p>}>
                <Account key={user?.id} products={availableProducts} {...catalogueActions} />
            </Suspense>} />
            <Route path="/cart" element={<Cart entries={cartEntries} status={cartStatus} onChangeQuantity={changeQuantity} />} />
            <Route path="/checkout" element={<Checkout entries={cartEntries} products={availableProducts} loading={checking || loadingProducts}
                status={cartStatus} user={user} onSaveAddress={saveAddress} />} />
            <Route path="/wishlist" element={<Wishlist products={availableProducts} {...catalogueActions} />} />
            <Route path="/help" element={<Help />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Policy kind="privacy" />} />
            <Route path="/terms" element={<Policy kind="terms" />} />
            <Route path="/pickup-policy" element={<Policy kind="pickup" />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
        <span className="sr-only" role="status">
            {notice && <span key={notice.id}>{notice.item.name} added to {notice.kind}.</span>}
        </span>
        {notice && <ShoppingNotice key={notice.id} kind={notice.kind} item={notice.item} quantity={notice.quantity}
            onDismiss={dismissNotice} onViewCart={showCart} />}
    </MainLayout>;
}
