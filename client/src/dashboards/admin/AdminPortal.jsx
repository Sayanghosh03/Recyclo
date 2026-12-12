import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import BrandMark from '../../components/layout/BrandMark';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import { storefrontPages } from '../../../../shared/storefrontPages.mjs';
import { adminNav, adminRequest, adminSections, loadPreferences } from './adminData';
import { previewOverview, previewProducts, previewRows } from './adminPreview';
import AdminDashboard from './AdminDashboard';
import AdminOperations, { AdminOperationPage } from './AdminOperations';
import AdminProducts, { AdminProductPage } from './AdminProducts';
import AdminSettings, { settingsAreas } from './AdminSettings';
import { AdminContentIndex, AdminContentPage, AdminMarketing } from './AdminContent';
import { AdminButton, AdminModal, AdminWorkspace, EmptyState, SearchField } from './AdminUI';
import './admin.css';
import './admin-executive.css';

function Brand({ name = 'Recyclo', badge = false, to = '/admin' }) {
    return <Link className="ops-brand" to={to}><BrandMark /><span>{name}</span>{badge && <small>Admin</small>}</Link>;
}

function AdminLogin({ onSignIn, checking, otherAccount }) {
    const { search } = useLocation();
    const [remember, setRemember] = useState(false);
    const [visible, setVisible] = useState(false);
    const [pending, setPending] = useState(false);
    const [help, setHelp] = useState(false);
    const [error, setError] = useState('');
    async function login(event) {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError('');
        try {
            const fields = Object.fromEntries(new FormData(event.currentTarget));
            const session = await apiRequest('/admin/login', { method: 'POST', body: JSON.stringify(fields) });
            if (session.user?.role !== 'admin') throw new Error('An administrator account is required.');
            onSignIn({ ...session, rememberMe: remember });
        } catch (failure) { setError(failure.message); }
        finally { setPending(false); }
    }
    return <main className="ops-login">
        <div className="ops-login-shell">
            <section className="ops-login-story" aria-labelledby="ops-login-story-title">
                <img className="ops-login-photo" src="/images/home/electronics-workshop-hd.webp" alt="" fetchPriority="high" />
                <span className="ops-login-stripes" aria-hidden="true" />
                <span className="ops-login-watermark"><Icon name="recycle" /></span>
                <span className="ops-login-wave" aria-hidden="true" />
                <div className="ops-login-story-content">
                    <Brand to="/" />
                    <p className="ops-login-platform">E-waste management platform</p>
                    <div className="ops-login-intro">
                        <h2 id="ops-login-story-title">Recover <span>·</span> Recycle <span>·</span> Reuse</h2>
                        <p>Manage e-waste collections, material recovery, and marketplace operations.</p>
                    </div>
                    <nav className="ops-login-links" aria-label="Admin areas">
                        <Link to={'/admin/pickups' + search}><Icon name="truck" size={32} /><span>Manage Collections</span></Link>
                        <Link to={'/admin/activity' + search}><Icon name="boxes" size={32} /><span>Track Operations</span></Link>
                        <Link to={'/admin/reports' + search}><Icon name="chart" size={32} /><span>View Reports</span></Link>
                    </nav>
                </div>
            </section>
            <section className="ops-login-form" aria-labelledby="ops-login-title">
                <div className="ops-login-card">
                    <header className="ops-login-heading">
                        <span className="ops-login-badge"><Icon name="shieldUser" /></span>
                        <h1 id="ops-login-title">Admin Login</h1>
                        <p>Sign in to access the Recyclo administration portal.</p>
                    </header>
                    <form onSubmit={login} aria-busy={pending}>
                        <div className="ops-login-field">
                            <label htmlFor="ops-login-identifier"><Icon name="mail" size={17} />Email or username</label>
                            <div className="ops-login-input">
                                <Icon name="mail" size={21} />
                                <input id="ops-login-identifier" type="text" name="identifier" autoComplete="username" autoCapitalize="none"
                                    spellCheck={false} placeholder="Enter admin email or username" maxLength={254} required />
                            </div>
                        </div>
                        <div className="ops-login-field">
                            <label htmlFor="ops-login-password"><Icon name="lock" size={17} />Password</label>
                            <div className="ops-login-input">
                                <Icon name="lock" size={21} />
                                <input id="ops-login-password" type={visible ? 'text' : 'password'} name="password"
                                    autoComplete="current-password" placeholder="Enter password" required />
                                <button type="button" className="ops-icon-button" aria-controls="ops-login-password"
                                    aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(value => !value)}>
                                    <Icon name={visible ? 'eye' : 'eyeOff'} size={20} />
                                </button>
                            </div>
                        </div>
                        <div className="ops-login-options">
                            <label><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} /> Remember me</label>
                            <button type="button" onClick={() => setHelp(true)}>Forgot password?</button>
                        </div>
                        {otherAccount && !error && <p className="ops-login-message">Sign in with an administrator account to continue.</p>}
                        {error && <p className="ops-error" role="alert">{error}</p>}
                        <AdminButton type="submit" kind="green" icon="signIn" disabled={pending || checking}>
                            {checking ? 'Checking session…' : pending ? 'Signing in…' : 'Sign In'}
                        </AdminButton>
                    </form>
                    <p className="ops-login-access"><Icon name="lock" size={19} />Authorized personnel only</p>
                </div>
            </section>
        </div>
        {help && <AdminModal title="Administrator access" onClose={() => setHelp(false)}>
            <div className="ops-modal-body"><p>Contact the Recyclo team for help recovering access to your administrator account.</p>
                <a className="ops-card-link" href="mailto:support@recyclo.in">Email support <Icon name="arrow" size={17} /></a>
            </div>
        </AdminModal>}
    </main>;
}

function GlobalSearch({ token, preview, to }) {
    const [value, setValue] = useState('');
    const [open, setOpen] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const navigate = useNavigate();
    const term = value.trim().toLowerCase();
    useEffect(() => {
        if (!open || term.length < 2) return;
        const controller = new AbortController();
        function results(orders, products, customers) {
            return [
                ...orders.map(row => ['orders', row.reference, row.name]),
                ...products.map(row => ['products', row.name, row.type || row.category]),
                ...customers.map(row => ['customers', row.name, row.email]),
            ];
        }
        setSuggestions([]);
        if (preview) {
            const match = rows => rows.filter(row => JSON.stringify(row).toLowerCase().includes(term)).slice(0, 3);
            setSuggestions(results(match(previewRows.orders), match(previewProducts), match(previewRows.customers)));
            return;
        }
        const timer = window.setTimeout(async () => {
            const options = { signal: controller.signal };
            const query = new URLSearchParams({ q: term });
            const responses = await Promise.allSettled([
                adminRequest(token, 'operations/orders?' + query, options), adminRequest(token, 'products', options),
                adminRequest(token, 'operations/customers?' + query, options),
            ]);
            if (controller.signal.aborted) return;
            const [orders, products, customers] = responses.map(result => result.status === 'fulfilled' ? result.value : {});
            setSuggestions(results((orders.rows || []).slice(0, 3),
                (products.products || []).filter(row => [row.name, row.sku, row.type].join(' ').toLowerCase().includes(term)).slice(0, 3),
                (customers.rows || []).slice(0, 3)));
        }, 220);
        return () => { window.clearTimeout(timer); controller.abort(); };
    }, [term, open, preview, token]);
    function submit(event) {
        event.preventDefault();
        if (!term) return;
        const [section, label] = suggestions[0] || ['orders', value.trim()];
        setOpen(false);
        navigate(to(section + '?q=' + encodeURIComponent(label)));
    }
    return <form className="ops-global-search" onSubmit={submit}
        onFocus={() => setOpen(true)}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
        onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}>
        <SearchField label="Search orders, products and customers" placeholder="Search orders, products, customers…" value={value}
            onChange={text => { setValue(text); setOpen(true); }} />
        {open && term.length >= 2 && <div className="ops-popover ops-search-results">
            {suggestions.length ? suggestions.map(([section, label, context]) => <Link key={section + label}
                to={to(section + '?q=' + encodeURIComponent(label))} onClick={() => { setOpen(false); setValue(''); }}>
                <Icon name={section === 'orders' ? 'cart' : section === 'products' ? 'package' : 'user'} size={18} />
                <span><strong>{label}</strong><small>{context || section}</small></span>
            </Link>) : <button type="submit">Search orders for “{value.trim()}” <Icon name="arrow" size={17} /></button>}
        </div>}
    </form>;
}

function adminPage(path) {
    const [section, ...rest] = path.split('/');
    if ((section === '' || section === 'reports') && !rest.length) return { section, kind: 'dashboard' };
    if (section === 'settings' && rest.length <= 1 && settingsAreas.some(([id]) => id === (rest[0] || ''))) {
        return { section, kind: 'settings', area: rest[0] || '' };
    }
    if (section === 'marketing' && !rest.length) return { section, kind: 'marketing' };
    if (section === 'content' && !rest.length) return { section, kind: 'content' };
    if (section === 'content' && rest.length === 2 && rest[0] === 'pages' && storefrontPages.some(([id]) => id === rest[1])) {
        return { section, kind: 'content-page', id: rest[1] };
    }

    const promotions = section === 'marketing' && rest[0] === 'promotions';
    const catalogue = ['products', 'inventory'].includes(section) || promotions;
    const alternate = promotions || section === 'marketing' && rest[0] === 'subscribers' || section === 'content' && rest[0] === 'feedback';
    if (!catalogue && (!Object.hasOwn(adminSections, section) || ['marketing', 'content'].includes(section) && !alternate)) return null;
    const view = alternate || section === 'pickups' && ['list', 'assignments'].includes(rest[0]) ||
        section === 'customers' && rest[0] === 'roles' ? rest.shift() : '';
    const base = alternate ? section + '/' + view : section;
    const mode = alternate ? '' : view;
    const back = base + (mode ? '/' + mode : '');
    const canCreate = catalogue ? !promotions : Boolean(adminSections[section].action) && mode !== 'roles';
    const kind = catalogue ? 'products' : 'operations';
    let recordId;
    if (rest.length === 1 && rest[0] === 'new' && canCreate) recordId = 'new';
    else if (rest.length === 2 && rest[0] === 'record' && /^[a-z0-9-]+$/i.test(rest[1]) && rest[1] !== 'new') recordId = rest[1];
    else if (rest.length) return null;
    return { section, kind, base, mode, back, canCreate, recordId, promotions };
}

function AdminPage({ page, context, saveSettings }) {
    if (!page) return <AdminWorkspace title="Admin Page Not Found" back={context.to()}><EmptyState title="Choose a page from the sidebar" /></AdminWorkspace>;
    const { kind, section, recordId } = page;
    if (kind === 'dashboard') return <AdminDashboard {...context} preview={context.preview || (!section && context.localOverview)} reports={section === 'reports'} />;
    if (kind === 'settings') return <AdminSettings {...context} area={page.area} onSave={saveSettings} />;
    if (kind === 'marketing') return <AdminMarketing to={context.to} />;
    if (kind === 'content') return <AdminContentIndex {...context} />;
    if (kind === 'content-page') return <AdminContentPage {...context} page={page.id} />;
    if (kind === 'products') return recordId ? <AdminProductPage {...context} {...page} />
        : <AdminProducts {...context} {...page} inventory={section === 'inventory'} />;
    return recordId ? <AdminOperationPage {...context} {...page} /> : <AdminOperations {...context} {...page} />;
}

function OperationsShell({ page, path, user, token, signOut }) {
    const [params] = useSearchParams();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [popover, setPopover] = useState('');
    const [alerts, setAlerts] = useState(null);
    const [settings, setSettings] = useState(() => loadPreferences(user.id));
    const local = import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
    const preview = local && params.get('preview') === '1';
    const localOverview = local && import.meta.env.VITE_ADMIN_OVERVIEW_FIXTURES !== 'false';
    const illustrativeNotifications = preview || (!path && localOverview);
    const title = page ? adminNav.find(([id]) => id === page.section)?.[1] || adminSections[page.section]?.title || 'Dashboard' : 'Admin';
    function to(destination = '') {
        const [path, query] = destination.split('?');
        const next = new URLSearchParams(query);
        if (preview) next.set('preview', '1');
        return '/admin' + (path ? '/' + path : '') + (next.size ? '?' + next : '');
    }
    function openMenu() {
        if (window.matchMedia('(max-width: 800px)').matches) setMobileOpen(value => !value);
        else setCollapsed(value => !value);
    }
    function saveSettings(next) {
        setSettings(next);
        try { localStorage.setItem('recyclo-admin:' + user.id, JSON.stringify(next)); } catch { /* Available for the current session. */ }
    }
    useEffect(() => {
        if (popover !== 'alerts' || illustrativeNotifications) return;
        const controller = new AbortController();
        setAlerts(null);
        adminRequest(token, 'overview?days=7', { signal: controller.signal })
            .then(result => { if (!controller.signal.aborted) setAlerts(result); })
            .catch(() => { if (!controller.signal.aborted) setAlerts({ error: true }); });
        return () => controller.abort();
    }, [popover, illustrativeNotifications, token]);
    const notifications = illustrativeNotifications ? previewOverview(7) : alerts;
    const accountName = user.name || 'Admin';
    const context = { token, user: { ...user, name: accountName }, preview, localOverview, to, settings };
    if (params.get('new') === '1' && page?.canCreate && !page.recordId) return <Navigate to={to(page.back + '/new')} replace />;
    return <div className="ops-shell" data-collapsed={collapsed} data-menu={mobileOpen}
        onKeyDown={event => { if (event.key === 'Escape') { setPopover(''); setMobileOpen(false); } }}>
        <a href="#ops-main" className="skip">Skip to admin content</a>
        {mobileOpen && <button type="button" className="ops-mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
        <aside className="ops-sidebar" id="ops-navigation">
            <Brand name={settings.name} badge to={to()} />
            <p className="ops-sidebar-description">E-waste Recycling &amp;<br /> Refurbished Marketplace</p>
            <nav aria-label="Admin navigation">{adminNav.map(([id, name, icon]) => <NavLink key={id} to={to(id)} end={!id}
                title={name} onClick={() => { setMobileOpen(false); setPopover(''); }}>
                <Icon name={icon} size={19} /><span>{name}</span>
                {['products', 'reports', 'marketing'].includes(id) && <Icon name="chevronRight" size={13} />}
            </NavLink>)}</nav>
        </aside>
        <div className="ops-content">
            <header className="ops-topbar">
                <div className="ops-topbar-title"><button type="button" className="ops-icon-button" aria-label="Toggle navigation"
                    aria-controls="ops-navigation" onClick={openMenu}><Icon name="menu" size={24} /></button><strong>{title}</strong></div>
                <GlobalSearch token={token} preview={preview} to={to} />
                <div className="ops-topbar-actions">
                    <div className="ops-popover-anchor">
                        <button type="button" className="ops-icon-button ops-notification-button" aria-label="Notifications" aria-expanded={popover === 'alerts'}
                            onClick={() => setPopover(popover === 'alerts' ? '' : 'alerts')}><Icon name="bell" size={24} />{illustrativeNotifications && <i />}</button>
                        {popover === 'alerts' && <div className="ops-popover ops-alerts">
                            <h2>Notifications</h2>
                            {notifications?.error ? <p>Notifications could not be loaded.</p> : !notifications ? <p>Loading notifications…</p> : <>
                                {settings.stock && notifications.stock.length > 0 && <Link to={to('inventory?stock=low')} onClick={() => setPopover('')}>
                                    <Icon name="alert" size={18} />{notifications.stock.length} products with low stock</Link>}
                                {notifications.latest.length > 0 && <Link to={to('orders')} onClick={() => setPopover('')}>
                                    <Icon name="cart" size={18} />View recent orders</Link>}
                                {(!settings.stock || !notifications.stock.length) && !notifications.latest.length && <p>You’re all caught up.</p>}
                            </>}
                        </div>}
                    </div>
                    <Link className="ops-icon-button ops-help-link" aria-label="Support tickets" to={to('support')}><Icon name="help" size={24} /></Link>
                    <div className="ops-popover-anchor">
                        <button type="button" className="ops-account" aria-expanded={popover === 'account'}
                            onClick={() => setPopover(popover === 'account' ? '' : 'account')}>
                            <span className="ops-avatar"><Icon name="user" size={22} /></span><span><strong>{accountName}</strong><small>Admin</small></span><Icon name="down" size={17} />
                        </button>
                        {popover === 'account' && <div className="ops-popover ops-account-menu">
                            <Link to="/" onClick={() => setPopover('')}><Icon name="home" size={17} />Open storefront</Link>
                            <button type="button" onClick={signOut}><Icon name="logout" size={17} />Sign out</button>
                        </div>}
                    </div>
                </div>
            </header>
            <main id="ops-main" className="ops-main">
                <AdminPage key={path + ':' + preview} page={page} context={context} saveSettings={saveSettings} />
            </main>
        </div>
    </div>;
}

export default function AdminPortal() {
    const { user, token, checking, signIn, signOut } = useAuth();
    const { pathname, search, state } = useLocation();
    const section = pathname.replace(/^\/admin\/?|\/$/g, '');
    const isAdmin = Boolean(user?.role === 'admin' && token);
    const access = section === 'login';
    if (access && isAdmin) {
        const from = state?.from;
        const destination = typeof from === 'string' && /^\/admin(?:\/|\?|$)/.test(from) && !from.startsWith('/admin/login')
            ? from : '/admin' + search;
        return <Navigate to={destination} replace />;
    }
    if (!checking && !isAdmin && !access) return <Navigate to={'/admin/login' + search} state={{ from: pathname + search }} replace />;
    if (!isAdmin) return <AdminLogin checking={checking} otherAccount={Boolean(user)} onSignIn={signIn} />;
    return <OperationsShell key={user.id} page={adminPage(section)} path={section} user={user} token={token} signOut={signOut} />;
}
