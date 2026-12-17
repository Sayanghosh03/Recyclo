import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import BrandMark from '../../components/layout/BrandMark';
import { useAuth } from '../../context/AuthContext';
import { submitAdminCredentials } from '../../services/authService';
import { storefrontPages } from '../../../../shared/storefrontPages.mjs';
import { activityPath, activityTypes, adminNavGroups, adminRequest, adminSections, loadPreferences } from './adminData';
import AdminDashboard from './AdminDashboard';
import AdminOperations, { AdminOperationPage } from './AdminOperations';
import AdminProducts, { AdminProductPage } from './AdminProducts';
import AdminSettings, { settingsAreas } from './AdminSettings';
import { AdminContentIndex, AdminContentPage, AdminMarketing } from './AdminContent';
import { AdminAccessSteps, AdminButton, AdminModal, AdminWorkspace, EmptyState, SearchField } from './AdminUI';
import './admin.css';
import './admin-executive.css';

function Brand({ name = 'Recyclo', badge = false, to = '/admin' }) {
    return <Link className="ops-brand" to={to}><BrandMark /><span>{name}</span>{badge && <small>Admin</small>}</Link>;
}

function AdminLogin({ onSignIn, checking, otherAccount }) {
    const [visible, setVisible] = useState(false);
    const [pending, setPending] = useState(false);
    const [needsCode, setNeedsCode] = useState(false);
    const [help, setHelp] = useState(false);
    const [error, setError] = useState('');
    async function login(event) {
        event.preventDefault();
        if (pending) return;
        const { rememberMe, ...credentials } = Object.fromEntries(new FormData(event.currentTarget));
        setPending(true);
        setError('');
        try {
            const session = await submitAdminCredentials({ ...credentials, rememberMe: rememberMe === 'on' });
            if (session.needsCode) return setNeedsCode(true);
            if (session.user?.role !== 'admin') throw new Error('An administrator account is required.');
            onSignIn(session);
        } catch (failure) { setError(failure.message); }
        finally { setPending(false); }
    }
    return <main className="ops-login">
        <div className="ops-login-shell">
            <aside className="ops-login-story" aria-label="Recyclo workspace">
                <img className="ops-login-photo" src="/images/home/electronics-workshop-hd.webp" alt="" fetchPriority="high" />
                <Brand to="/" />
                <div className="ops-login-intro">
                    <h2>Marketplace &amp; collections</h2>
                    <p>Manage orders, listings and waste pickups in the Recyclo workspace.</p>
                </div>
            </aside>
            <section className="ops-login-form" aria-labelledby="ops-login-title">
                <div className="ops-login-card">
                    <header className="ops-login-heading">
                        <h1 id="ops-login-title">Admin sign-in</h1>
                        <p>Use your administrator account to continue.</p>
                    </header>
                    <form onSubmit={login} aria-busy={pending}>
                        <div className="ops-login-field">
                            <label htmlFor="ops-login-identifier">Admin email or mobile number</label>
                            <div className="ops-login-input">
                                <Icon name="mail" size={18} />
                                <input id="ops-login-identifier" type="text" name="identifier" autoComplete="username" autoCapitalize="none"
                                    spellCheck={false} maxLength={254} required />
                            </div>
                        </div>
                        <div className="ops-login-field">
                            <label htmlFor="ops-login-password">Password</label>
                            <div className="ops-login-input">
                                <Icon name="lock" size={18} />
                                <input id="ops-login-password" type={visible ? 'text' : 'password'} name="password"
                                    autoComplete="current-password" required />
                                <button type="button" className="ops-icon-button" aria-controls="ops-login-password"
                                    aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(value => !value)}>
                                    <Icon name={visible ? 'eye' : 'eyeOff'} size={20} />
                                </button>
                            </div>
                        </div>
                        {needsCode && <label className="ops-login-field">Authenticator or recovery code
                            <input name="code" autoComplete="one-time-code" required autoFocus />
                        </label>}
                        <label className="ops-login-remember"><input type="checkbox" name="rememberMe" disabled={pending} /> Remember me</label>
                        {otherAccount && !error && <p className="ops-login-message">Sign in with an administrator account to continue.</p>}
                        {error && <p className="ops-error" role="alert">{error}</p>}
                        <AdminButton type="submit" kind="green" disabled={pending || checking}>
                            {checking ? 'Checking session…' : pending ? 'Signing in…' : 'Sign in'}
                        </AdminButton>
                    </form>
                    <div className="ops-login-footer">
                        <button type="button" onClick={() => setHelp(true)}>Set up or recover access</button>
                        <Link to="/">Back to storefront</Link>
                    </div>
                </div>
            </section>
        </div>
        {help && <AdminModal title="Set up or recover admin access" onClose={() => setHelp(false)}>
            <div className="ops-modal-body"><AdminAccessSteps /></div>
        </AdminModal>}
    </main>;
}

function GlobalSearch({ token, to }) {
    const [value, setValue] = useState('');
    const [open, setOpen] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const term = value.trim().toLowerCase();
    useEffect(() => {
        if (!open || term.length < 2) return;
        const controller = new AbortController();
        setSuggestions([]);
        setMessage('Searching…');
        const timer = window.setTimeout(async () => {
            try {
                const { requests, products, customers } = await adminRequest(token, 'search?q=' + encodeURIComponent(term), { signal: controller.signal });
                if (controller.signal.aborted) return;
                setSuggestions([
                    ...requests.map(row => [activityPath(row), row.reference, [activityTypes[row.type], row.organization || row.name || row.productName].filter(Boolean).join(' · '), 'file']),
                    ...products.map(row => ['products/record/' + row._id, row.name, row.sku || row.type, 'package']),
                    ...customers.map(row => ['customers/record/' + row._id, row.companyName || row.name, row.email, 'user']),
                ]);
                setMessage('No matching records');
            } catch (error) {
                if (!controller.signal.aborted) setMessage(error.message);
            }
        }, 220);
        return () => { window.clearTimeout(timer); controller.abort(); };
    }, [term, open, token]);
    function submit(event) {
        event.preventDefault();
        if (term.length < 2 || !suggestions.length) return;
        setOpen(false);
        setValue('');
        navigate(to(suggestions[0][0]));
    }
    return <form className="ops-global-search" onSubmit={submit}
        onFocus={() => setOpen(true)}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
        onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}>
        <SearchField label="Search requests, orders, products and customers" placeholder="Search requests, orders, products, customers…" value={value}
            onChange={text => { setValue(text); setOpen(true); }} />
        {open && term.length >= 2 && <div className="ops-popover ops-search-results">
            {suggestions.length ? suggestions.map(([path, label, context, icon]) => <Link key={path}
                to={to(path)} onClick={() => { setOpen(false); setValue(''); }}>
                <Icon name={icon} size={18} />
                <span><strong>{label}</strong><small>{context}</small></span>
            </Link>) : <p role="status">{message}</p>}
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
    if (kind === 'dashboard') return <AdminDashboard {...context} reports={section === 'reports'} />;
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
    const [preferences, setPreferences] = useState('loading');
    useEffect(() => {
        const controller = new AbortController();
        adminRequest(token, 'preferences', { signal: controller.signal }).then(result => {
            if (controller.signal.aborted) return;
            setSettings(current => ({ ...current, ...result.settings }));
            setPreferences('ready');
        }).catch(() => { if (!controller.signal.aborted) setPreferences('error'); });
        return () => controller.abort();
    }, [token]);
    const title = page ? adminNavGroups.flatMap(([, items]) => items).find(([id]) => id === page.section)?.[1] ||
        adminSections[page.section]?.title || 'Overview' : 'Admin';
    function to(destination = '') {
        return '/admin' + (destination ? '/' + destination : '');
    }
    function openMenu() {
        if (window.matchMedia('(max-width: 800px)').matches) setMobileOpen(value => !value);
        else setCollapsed(value => !value);
    }
    async function saveSettings(next) {
        const saved = await adminRequest(token, 'preferences', { method: 'PUT', body: JSON.stringify(next) });
        setSettings(saved.settings);
        return saved.settings;
    }
    useEffect(() => {
        if (popover !== 'alerts') return;
        const controller = new AbortController();
        setAlerts(null);
        adminRequest(token, 'overview?days=7', { signal: controller.signal })
            .then(result => { if (!controller.signal.aborted) setAlerts(result); })
            .catch(() => { if (!controller.signal.aborted) setAlerts({ error: true }); });
        return () => controller.abort();
    }, [popover, token]);
    const notifications = [
        [settings.stock && alerts?.outOfStock, 'inventory?stock=out&status=active', 'alert', 'Out of stock'],
        [settings.stock && alerts?.lowStock, 'inventory?stock=low&status=active', 'alert', 'Low stock'],
        [settings.orders && alerts?.workload?.order, 'orders?status=submitted', 'cart', 'Pending orders'],
        [settings.pickups && alerts?.workload?.pickup, 'pickups/list?status=submitted', 'truck', 'Pickup requests'],
        [settings.tickets && alerts?.openTickets, 'support?status=open', 'headset', 'Unresolved tickets'],
    ].filter(([count]) => count > 0);
    useEffect(() => {
        if (!popover) return;
        function dismiss(event) {
            if (!event.target.closest('.ops-popover-anchor')) setPopover('');
        }
        document.addEventListener('pointerdown', dismiss);
        return () => document.removeEventListener('pointerdown', dismiss);
    }, [popover]);
    const accountName = user.name || 'Admin';
    const context = { token, user: { ...user, name: accountName }, to, settings };
    if (params.get('new') === '1' && page?.canCreate && !page.recordId) return <Navigate to={to(page.back + '/new')} replace />;
    return <div className="ops-shell" data-collapsed={collapsed} data-menu={mobileOpen}
        onKeyDown={event => { if (event.key === 'Escape') { setPopover(''); setMobileOpen(false); } }}>
        <a href="#ops-main" className="skip">Skip to admin content</a>
        {mobileOpen && <button type="button" className="ops-mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
        <aside className="ops-sidebar" id="ops-navigation">
            <Brand name={settings.name} badge to={to()} />
            <nav aria-label="Admin navigation">
                {adminNavGroups.map(([label, entries]) => <ul className="ops-nav-group" key={label} aria-label={label || 'Overview'}>
                    {label && <li className="ops-nav-label" aria-hidden="true">{label}</li>}
                    {entries.map(([id, name, icon]) => <li key={id}>
                        <NavLink to={to(id)} end={!id} title={name} aria-label={name}
                            onClick={() => { setMobileOpen(false); setPopover(''); }}>
                            <Icon name={icon} size={18} /><span>{name}</span>
                        </NavLink>
                    </li>)}
                </ul>)}
            </nav>
        </aside>
        <div className="ops-content">
            <header className="ops-topbar">
                <div className="ops-topbar-title"><button type="button" className="ops-icon-button" aria-label="Toggle navigation"
                    aria-controls="ops-navigation" onClick={openMenu}><Icon name="menu" size={24} /></button><strong>{title}</strong></div>
                <GlobalSearch token={token} to={to} />
                <div className="ops-topbar-actions">
                    <div className="ops-popover-anchor">
                        <button type="button" className="ops-icon-button ops-notification-button" aria-label="Notifications" aria-expanded={popover === 'alerts'}
                            onClick={() => setPopover(popover === 'alerts' ? '' : 'alerts')}><Icon name="bell" size={24} /></button>
                        {popover === 'alerts' && <div className="ops-popover ops-alerts">
                            <h2>Notifications</h2>
                            {alerts?.error ? <p>Notifications could not be loaded.</p> : !alerts ? <p>Loading notifications…</p> :
                                notifications.length ? notifications.map(([count, link, icon, label]) =>
                                    <Link key={link} to={to(link)} onClick={() => setPopover('')}>
                                        <Icon name={icon} size={18} />{label} ({count})</Link>) : <p>You’re all caught up.</p>}
                            <Link to={to('settings/notifications')} onClick={() => setPopover('')}>Manage alerts</Link>
                        </div>}
                    </div>
                    <Link className="ops-icon-button ops-help-link" aria-label="Support tickets" to={to('support')}><Icon name="help" size={24} /></Link>
                    <div className="ops-popover-anchor">
                        <button type="button" className="ops-account" aria-expanded={popover === 'account'}
                            onClick={() => setPopover(popover === 'account' ? '' : 'account')}>
                            <span className="ops-avatar"><Icon name="user" size={22} /></span><span><strong>{accountName}</strong><small>Admin</small></span><Icon name="down" size={17} />
                        </button>
                        {popover === 'account' && <div className="ops-popover ops-account-menu">
                            <Link to={to('settings/security')} onClick={() => setPopover('')}><Icon name="shieldCheck" size={17} />Account &amp; access</Link>
                            <Link to="/" onClick={() => setPopover('')}><Icon name="home" size={17} />Open storefront</Link>
                            <button type="button" onClick={signOut}><Icon name="logout" size={17} />Sign out</button>
                        </div>}
                    </div>
                </div>
            </header>
            <main id="ops-main" className="ops-main">
                {page?.kind === 'settings' && preferences !== 'ready'
                    ? <p role="status">{preferences === 'loading' ? 'Loading settings…' : 'Settings could not be loaded. Please reload the page.'}</p>
                    : <AdminPage key={path} page={page} context={context} saveSettings={saveSettings} />}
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
