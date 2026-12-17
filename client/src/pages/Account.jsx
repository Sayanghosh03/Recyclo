import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/common/Icon';
import { rememberPin } from '../features/checkout/delivery';
import { apiRequest } from '../services/api';
import { AccountContext, tabs, pathFor, AccountDialog } from '../features/account/AccountUI';
import { Overview, Orders, Selling, Pickups, Quotes } from '../features/account/Activity';
import { Addresses, Payments, Security, Support } from '../features/account/Settings';
import Wishlist from './Wishlist';
import './account.css';

const views = { dashboard: Overview, orders: Orders, waste: Selling, electronics: Selling, pickups: Pickups, quotes: Quotes,
    address: Addresses, payments: Payments, settings: Security, support: Support };

export default function Account({ products, favorites, onFavorite, onAdd }) {
    const { user, token, checking, signOut, refreshProfile } = useAuth();
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const [data, setData] = useState();
    const [error, setError] = useState('');
    const [dialog, open] = useState(null);
    const [revision, reload] = useState(0);
    const [view, , label, description] = tabs.find(t => t[0] === params.get('view')) || tabs[0];
    const isWishlist = view === 'wishlist';
    const View = views[view];

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        open(params.get('view') === 'profile' ? { type: 'profile', title: 'Edit Profile' } : null);
    }, [params]);

    useEffect(() => {
        if (!token || !user || isWishlist) return;
        const controller = new AbortController();
        apiRequest('/auth/account', { token, signal: controller.signal }).then(result => {
            if (!controller.signal.aborted) { setData(result); setError(''); }
        }).catch(err => {
            if (controller.signal.aborted) return;
            if (err.status === 401) signOut();
            else setError(err.message);
        });
        return () => controller.abort();
    }, [token, revision, user?.id, isWishlist]);

    if (checking) return <p className="shell page-section" role="status">Loading your account…</p>;
    if (!user) return <Navigate to="/" replace state={{ authMode: params.get('mode') === 'register' ? 'register' : 'login', accountView: params.get('view') }} />;

    function logout() {
        signOut();
        navigate('/', { replace: true });
    }
    async function save(path, body, method = 'PATCH') {
        const result = await apiRequest('/auth/account/' + path, { method, token, body: JSON.stringify(body) });
        if (result.user) refreshProfile(result.user);
        if (path === 'addresses') rememberPin(result.user.deliveryContact?.pinCode || '');
        if (path === 'security/delete') {
            try {
                localStorage.removeItem('recyclo-cart:account:' + user.id);
                localStorage.removeItem('recyclo-wishlist:account:' + user.id);
                sessionStorage.removeItem('recyclo:checkout-payment:' + user.id);
            } catch {
                // Browser storage may be disabled.
            }
        }
        if (path !== 'profile-photo' && !result.signOut && !result.setup) reload(n => n + 1);
        return result;
    }
    const records = data?.records || [];
    const orders = records.filter(r => r.type === 'order');
    const pickups = records.filter(r => r.type === 'pickup');
    const quotes = records.filter(r => r.type === 'quotation');
    const sections = user.accountType === 'business' || quotes.length || view === 'quotes' ? tabs : tabs.filter(([id]) => id !== 'quotes');
    const linkedPickups = new Map(pickups.filter(p => p.relatedReference).map(p => [p.relatedReference, p]));
    const valuations = records.filter(r => r.type === 'valuation').map(r => ({ ...r, pickup: linkedPickups.get(r.reference) }));
    const electronics = valuations.filter(r => r.topic === 'Sell electronics');
    const waste = valuations.filter(r => r.topic !== 'Sell electronics');
    const upcoming = pickups.filter(r => !['completed','cancelled'].includes(r.status))
        .sort((a,b) => new Date(a.preferredDate) - new Date(b.preferredDate));
    const context = { data, user, view, open, logout, save, products, onAdd, orders, waste, electronics, pickups, upcoming, quotes, sections,
        reload: () => reload(n => n + 1), tickets: records.filter(r => r.type === 'contact') };
    return <AccountContext.Provider value={context}>
        <div className="acct shell">
            <aside className="ac-side">
                <select className="ac-mobile" value={view} aria-label="Account sections" onChange={e => navigate(pathFor(e.target.value))}>
                    {sections.map(([id,,title]) => <option key={id} value={id}>{title}</option>)}
                </select>
                <nav aria-label="Account navigation">{sections.map(([id, icon, title]) =>
                    <Link key={id} to={pathFor(id)} aria-current={view === id ? 'page' : undefined}>
                        <Icon name={icon} size={26} />{title}
                    </Link>)}</nav>
                <button className="ac-button" onClick={logout}><Icon name="logout" />Log Out</button>
            </aside>
            {isWishlist ? (
                <Wishlist inAccount products={products} favorites={favorites} onFavorite={onFavorite} onAdd={onAdd} />
            ) : <div className="ac-main">
                <header><h1>{view === 'dashboard' ? 'My Account' : label}</h1><p>{description}</p></header>
                {error && <p role="alert">{error} <button className="ac-button" onClick={context.reload}>Retry</button></p>}
                {!data && !error && <p role="status">Loading your account…</p>}
                {data && <View key={view} />}
            </div>}
            {data && dialog && <AccountDialog key={dialog.type} dialog={dialog} />}
        </div>
    </AccountContext.Provider>;
}
