import { adminRequest } from './adminData';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { AdminAccessSteps, AdminButton, SectionHeader, StatusPill, useAdminData } from './AdminUI';

export const settingsAreas = [
    ['', 'General', 'settings'], ['roles', 'Users & Roles', 'users'], ['approvals', 'Approval Workflows', 'checkCircle'],
    ['logistics', 'Pickup & Logistics', 'truck'], ['pricing', 'Marketplace & Pricing', 'package'], ['notifications', 'Notifications', 'bell'],
    ['integrations', 'Integrations', 'paymentCard'], ['security', 'Security & Access', 'shieldCheck'], ['activity', 'Activity', 'activity'],
];
const links = {
    roles: ['customers/roles', 'Review accounts with access to the administrator workspace.', 'Open User Roles'],
    approvals: ['waste', 'Review the status and approval stage of waste submissions.', 'Review Waste Requests'],
    logistics: ['pickups/assignments', 'Review pickup schedules, collection routes, and staff assignments.', 'Open Assignments'],
    pricing: ['marketing/promotions', 'Manage storefront discounts and restore regular pricing.', 'Open Promotions'],
    integrations: ['payments', 'Review online payment captures and cash-on-delivery orders. Gateway credentials are configured on the server.', 'Open Payments'],
    security: ['customers/roles', 'Review your current account details and administrator access.', 'Review administrator access'],
    activity: ['activity', 'Review the latest changes across orders, pickups, waste requests, and support.', 'View Activity'],
};

function IntegrationStatus({ token }) {
    const result = useAdminData(token, 'integrations');
    const modules = [['checkout', 'Razorpay Checkout'], ['webhook', 'Razorpay Webhook'],
        ['inlineQr', 'Inline UPI QR'], ['google', 'Google Sign-in Server']];
    if (result.loading) return <p role="status">Checking configuration…</p>;
    if (result.error) return <p className="ops-error" role="alert">{result.error}</p>;
    return <dl className="ops-detail">{modules.map(([key, label]) => <div key={key}>
        <dt>{label}</dt><dd><StatusPill status={result.data?.[key] ? 'completed' : 'submitted'}>
            {result.data?.[key] ? 'Configured' : 'Setup Required'}
        </StatusPill></dd>
    </div>)}</dl>;
}

function DeliveryCoverage({ token }) {
    const result = useAdminData(token, 'delivery');
    const [updated, setUpdated] = useState();
    const [entry, setEntry] = useState('');
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const data = updated || result.data;
    async function change(pause, input = entry) {
        setBusy(true);
        setNotice('');
        try {
            const pins = input.trim().split(/[,\s]+/);
            setUpdated(await adminRequest(token, 'delivery', { method: 'PATCH', body: JSON.stringify({ pins, pause }) }));
            setEntry('');
            setNotice('Delivery coverage saved.');
        } catch (error) {
            setNotice(error.message);
        } finally {
            setBusy(false);
        }
    }
    if (!data) return <p role="status">{result.error || 'Loading delivery coverage…'}</p>;
    return <section className="ops-setting-options">
        <h2>Shop delivery across India</h2>
        <p>{(data.total - data.paused.length).toLocaleString('en-IN')} PIN codes enabled. Pickup coverage is managed separately.</p>
        <label>PIN codes, separated by commas or spaces
            <input value={entry} onChange={event => setEntry(event.target.value)} placeholder="700019, 110001" />
        </label>
        <div className="ops-actions">
            <AdminButton disabled={busy || !entry.trim()} onClick={() => change(true)}>Pause delivery</AdminButton>
            <AdminButton kind="green" disabled={busy || !entry.trim()} onClick={() => change(false)}>Restore delivery</AdminButton>
        </div>
        <p role="status">{notice}</p>
        <h3>Paused PIN codes ({data.paused.length})</h3>
        {data.paused.map(({pin, district}) => <div className="ops-toggle" key={pin}>
            <span>{pin} · {district}</span><AdminButton disabled={busy} onClick={() => change(false, pin)}>Restore</AdminButton>
        </div>)}
    </section>;
}

export default function AdminSettings({ area, settings, onSave, to, token, user }) {
    const active = settingsAreas.find(([id]) => id === area)?.[1];
    const [draft, setDraft] = useState(settings);
    const [notice, setNotice] = useState('');
    const change = (key, value) => { setDraft(previous => ({ ...previous, [key]: value })); setNotice(''); };
    const related = links[area];
    function save(event) {
        event.preventDefault();
        const next = { ...draft, name: draft.name.trim() || 'Recyclo' };
        setDraft(next);
        onSave(next);
        setNotice('Admin preferences saved for this browser.');
    }
    const toggle = (key, label) => <label className="ops-toggle"><span>{label}</span>
        <input type="checkbox" role="switch" checked={draft[key]} onChange={event => change(key, event.target.checked)} />
    </label>;
    return <div className="ops-management">
        <SectionHeader title="Settings" description="Configure your admin workspace, workflows, and display preferences.">
            {(active === 'General' || active === 'Notifications') && <AdminButton type="submit" form="ops-settings-form" kind="orange">Save Changes</AdminButton>}
        </SectionHeader>
        {notice && <p className="ops-notice" role="status">{notice}</p>}
        <div className="ops-settings ops-card">
            <nav aria-label="Settings sections">{settingsAreas.map(([id, label, icon]) => <NavLink key={id} to={to('settings' + (id ? '/' + id : ''))} end>
                <Icon name={icon} size={17} />{label}</NavLink>)}</nav>
            {related ? <section className="ops-settings-pane"><h2>{active}</h2><p>{related[1]}</p>
                {area === 'logistics' && <DeliveryCoverage token={token} />}
                {area === 'integrations' && <IntegrationStatus token={token} />}
                {area === 'security' && <>
                    <dl className="ops-detail">
                        <div><dt>Signed in as</dt><dd>{user.email}</dd></div><div><dt>Role</dt><dd>Administrator</dd></div>
                    </dl>
                    <AdminAccessSteps />
                </>}
                {area === 'approvals' && <div className="ops-actions">
                    <AdminButton to={to('orders?status=submitted')}>Pending Orders</AdminButton>
                    <AdminButton to={to('waste?status=under_review')}>Waste Verification</AdminButton>
                    <AdminButton to={to('bulk?status=under_review')}>Bulk Enquiries in Discussion</AdminButton>
                </div>}
                <AdminButton to={to(related[0])} icon="arrow" kind="green">{related[2]}</AdminButton></section>
                : <form id="ops-settings-form" onSubmit={save}>
                    {active === 'General' && <section className="ops-settings-pane">
                        <h2>General Settings</h2><p>Workspace display and business information.</p>
                        <label>Platform name<input value={draft.name} maxLength="32" required onChange={event => change('name', event.target.value)} /></label>
                        <label>Business email<input type="email" value={draft.email} onChange={event => change('email', event.target.value)} placeholder="admin@recyclo.in" /></label>
                        <label>Contact number<input type="tel" value={draft.phone} onChange={event => change('phone', event.target.value)} placeholder="+91" /></label>
                        <label>Currency<input value="INR (₹)" readOnly /></label>
                        <label>Time zone<input value="(GMT+05:30) Asia/Kolkata" readOnly /></label>
                    </section>}
                    <section className="ops-settings-pane ops-setting-options">
                        <h2>{active === 'Notifications' ? 'Dashboard Alerts' : 'Workspace Options'}</h2>
                        {toggle('stock', 'Show low stock alerts')}
                        {toggle('impact', 'Show the recycling impact panel')}
                        {toggle('compact', 'Use compact management tables')}
                    </section>
                </form>}
        </div>
    </div>;
}
