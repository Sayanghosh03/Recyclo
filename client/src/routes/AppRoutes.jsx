import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getBulkMaterials, products as fallbackProducts, refurbishedProducts } from '../features/products/catalogue';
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

    const allProducts = [...products, ...refurbishedProducts];

    const availableProducts = accountType === 'business'
         ? products
         : allProducts;
    const bulkMaterials = getBulkMaterials(products);
    /*const catalogueActions = {
        favorites,
        onFavorite: toggleFavorite,
        onAdd: item => changeQuantity(item, 1),
    };*/
    const catalogueActions = {
    favorites,
    onFavorite: toggleFavorite,
    onAdd: item => {
        if (accountType === 'business' && item.unit === 'each') return;
        changeQuantity(item, 1);
    },
};

    return <MainLayout>
        <Routes>
            <Route path="/" element={<Home products={products} accountType={accountType}  />} />
            <Route path="/shop" element={<Shop products={products} accountType={accountType} {...catalogueActions} />} />
            <Route path="/products/:id" element={<ProductDetails products={availableProducts} loading={loadingProducts} {...catalogueActions} />} />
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
            
            <Route path="/cart" element={
                <Cart
                    entries={cart.filter(({ item }) =>
                        accountType !== 'business' && item.unit === 'each' ? false : true
                    )}
                    onChangeQuantity={changeQuantity}
                />
            } />
            <Route path="/wishlist" element={<Wishlist products={allProducts} {...catalogueActions} />} />
            <Route path="/help" element={<Help />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Policy kind="privacy" />} />
            <Route path="/terms" element={<Policy kind="terms" />} />
            <Route path="/pickup-policy" element={<Policy kind="pickup" />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    </MainLayout>;
}
