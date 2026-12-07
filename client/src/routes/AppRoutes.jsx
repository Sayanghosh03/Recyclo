import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getBulkMaterials, products as fallbackProducts } from '../features/products/catalogue';
import { shopDepartment, shopProducts } from '../features/products/shopCatalogue';
import useWishlist from '../features/products/useWishlist';
import { apiRequest } from '../services/api';
import About from '../pages/About';
import Account from '../pages/Account';
import BulkOrder from '../pages/BulkOrder';
import Business from '../pages/Business';
import Cart from '../pages/Cart';
import Contact from '../pages/Contact';
import Help from '../pages/Help';
import Home from '../pages/Home';
import NotFound from '../pages/NotFound';
import Pickup from '../pages/Pickup';
import Policy from '../pages/Policy';
import Process from '../pages/Process';
import ProductDetails from '../pages/ProductDetails';
import SellWaste from '../pages/SellWaste';
import SellElectronics from '../pages/SellElectronics';
import Shop from '../pages/Shop';
import Tracking from '../pages/Tracking';
import Wishlist from '../pages/Wishlist';

export default function AppRoutes() {
    const { key } = useLocation();
    const { user, checking, signOut, saveAddress } = useAuth();
    const accountType = user?.accountType || 'individual';
    const { cart, changeQuantity } = useCart();
    const { favorites, toggleFavorite } = useWishlist();
    const [products, setProducts] = useState(fallbackProducts);
    const [loadingProducts, setLoadingProducts] = useState(true);

    useEffect(() => {
        const controller = new AbortController();
        apiRequest('/products', { signal: controller.signal }).then(data => {
            if (Array.isArray(data.products) && data.products.length) setProducts(data.products);
        }).catch(() => { /* Keep the offline catalogue available. */ }).finally(() => {
            if (!controller.signal.aborted) setLoadingProducts(false);
        });
        return () => controller.abort();
    }, []);

    const canBuy = item => accountType !== 'business' ||
        (shopDepartment(item) === 'raw-materials' && (item.unit ?? 'kg') === 'kg');
    const availableProducts = shopProducts(products).filter(canBuy);
    const cartEntries = cart.filter(({ item }) => canBuy(item));
    const cartCount = cartEntries.reduce((total, { quantity }) => total + quantity, 0);
    const bulkMaterials = getBulkMaterials(products);
    const catalogueActions = {
        favorites,
        onFavorite: toggleFavorite,
        onAdd: (item, quantity = 1) => {
            if (canBuy(item)) changeQuantity(item, quantity);
        },
    };

    return <MainLayout cartCount={cartCount} cartEntries={cartEntries} onChangeQuantity={changeQuantity}>
        <Routes>
            <Route path="/" element={<Home products={products.filter(canBuy)} accountType={accountType} {...catalogueActions} />} />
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
                onSignOut={signOut} onSaveAddress={saveAddress} />} />
            <Route path="/cart" element={<Cart entries={cartEntries} onChangeQuantity={changeQuantity} />} />
            <Route path="/wishlist" element={<Wishlist products={availableProducts} {...catalogueActions} />} />
            <Route path="/help" element={<Help />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Policy kind="privacy" />} />
            <Route path="/terms" element={<Policy kind="terms" />} />
            <Route path="/pickup-policy" element={<Policy kind="pickup" />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    </MainLayout>;
}
