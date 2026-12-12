import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { priceCart } from '../../features/cart/cartPricing';
import { checkoutAmounts, shippingMethods } from '../../../../shared/checkout.mjs';
import { adminRequest, adminSections, dayKey, exportCsv, formatDate, number, paymentName, paymentState, shortDate, statuses } from './adminData';
import { previewRows } from './adminPreview';
import { AdminButton, AdminWorkspace, AdminTabs, DataTable, EmptyState, RouteTabs, SearchField, SectionHeader, SelectField, StatusPill, useAdminData } from './AdminUI';

const dateFilters = [['', 'Date: All'], ['7', 'Last 7 Days'], ['30', 'Last 30 Days'], ['90', 'Last 90 Days']];
const writable = ['orders', 'waste', 'bulk', 'pickups', 'support'];
const priorities = [['low', 'Low'], ['normal', 'Normal'], ['high', 'High'], ['urgent', 'Urgent']];
const rowMatches = (row, text) => JSON.stringify(row).toLowerCase().includes(text.trim().toLowerCase());

function statusOptions(section, config) {
    if (section === 'customers') return [['individual', 'Individuals'], ['business', 'Businesses'], ['admin', 'Admins']];
    if (section === 'payments') return [['paid', 'Paid'], ['unpaid', 'Awaiting payment'], ['cod', 'Cash on delivery']];
    return config.names ? Object.entries(statuses).map(([key, [label]]) => [key, config.names[key] || label]) : [];
}

function PickupCalendar({ selected, onChange, month, setMonth, rows, onOpen, days, total, loading, pagination }) {
    const [year, monthNumber] = month.split('-').map(Number);
    const base = new Date(Date.UTC(year, monthNumber - 1, 1, 12));
    const monthSize = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    function stepMonths(step) {
        const next = new Date(Date.UTC(year, monthNumber - 1 + step, 1, 12));
        setMonth(dayKey(next).slice(0, 7));
    }
    return <div className="ops-calendar">
        <section className="ops-calendar-month">
            <header>
                <AdminButton icon="left" aria-label="Previous month" onClick={() => stepMonths(-1)} />
                <h2>{formatDate(base, { month: 'long', year: 'numeric' })}</h2>
                <AdminButton icon="chevronRight" aria-label="Next month" onClick={() => stepMonths(1)} />
            </header>
            <div className="ops-calendar-grid">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <strong key={day}>{day}</strong>)}
                {Array.from({ length: base.getUTCDay() }, (_, index) => <span key={'empty-' + index} />)}
                {Array.from({ length: monthSize }, (_, index) => {
                    const code = month + '-' + String(index + 1).padStart(2, '0');
                    const hasPickup = days.has(code);
                    return <button key={code} type="button" aria-label={shortDate(code)} aria-pressed={selected === code}
                        data-today={code === dayKey(new Date())} onClick={() => onChange(code)}>{index + 1}{hasPickup && <i />}</button>;
                })}
            </div>
        </section>
        <section className="ops-calendar-agenda">
            <header><h2>{shortDate(selected)}</h2><StatusPill>{total + (total === 1 ? ' pickup' : ' pickups')}</StatusPill></header>
            {loading ? <p className="ops-loading" role="status">Loading pickups…</p> : rows.length ? <ul>{rows.map(row => <li key={row._id}>
                <button type="button" onClick={() => onOpen(row)}>
                    <time>{formatDate(row.preferredDate, { hour: 'numeric', minute: '2-digit' })}</time>
                    <span><strong>{row.reference} · {row.name}</strong><small>{row.material} · {row.quantity}</small></span>
                    <StatusPill status={row.status}>{({ confirmed: 'Scheduled', completed: 'Collected' })[row.status]}</StatusPill>
                </button>
            </li>)}</ul> : <EmptyState title="No pickups scheduled" />}
            {pagination}
        </section>
    </div>;
}

function Detail({ row, section, token, config, preview, onSaved }) {
    const [status, setStatus] = useState(row.status);
    const appointment = row.preferredDate
        ? dayKey(row.preferredDate) + 'T' + new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).format(new Date(row.preferredDate)) : '';
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function save(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const fields = Object.fromEntries(new FormData(event.currentTarget));
            const { preferredDate, estimate, ...operations } = fields;
            if (estimate !== undefined) operations.estimatedPaise = estimate === '' ? null : Math.round(Number(estimate) * 100);
            const { record } = await adminRequest(token, 'operations/' + section + '/' + row._id, {
                method: 'PATCH',
                body: JSON.stringify({ status, updatedAt: row.updatedAt, operations,
                    ...(preferredDate && preferredDate !== appointment ? { preferredDate: preferredDate + ':00+05:30' } : {}) }),
            });
            onSaved(record);
        } catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
    }
    const extra = [['Phone', row.phone || row.mobile], ['Address', section === 'pickups' ? '' : row.address],
        ['Email', row.email && !config.columns.some(([label]) => label.includes('Email')) && row.email],
        ['Contact notes', row.message], ['Payment method', section === 'orders' ? paymentName(row.order?.paymentMethod) : ''],
        ['Gateway payment ID', row.order?.gatewayPaymentId], ['Shipping method', row.order?.shippingMethod]];
    return <form className="ops-modal-body ops-form" onSubmit={save}>
        <dl className="ops-detail">
            {[...config.columns.map(([label, get]) => [label, get(row)]), ...extra.filter(([, value]) => value)]
                .map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}
        </dl>
        {writable.includes(section) && (preview ? <p>Changes can be saved when you switch to live data.</p> : <>
            <div className="ops-form-grid">
                <label>Request status<select value={status} onChange={event => setStatus(event.target.value)}>
                    {statusOptions(section, config).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select></label>
                {section === 'pickups' && <>
                    <label>Pickup time (IST)<input name="preferredDate" type="datetime-local" defaultValue={appointment} /></label>
                    <label>Collection route<input name="route" maxLength={120} defaultValue={row.operations?.route || ''} /></label>
                </>}
                {['support', 'pickups'].includes(section) && <label>Assigned to<input name="assignee" maxLength={120} defaultValue={row.operations?.assignee || ''} /></label>}
                {section === 'support' && <label>Priority<select name="priority" defaultValue={row.operations?.priority || 'normal'}>
                    {priorities.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select></label>}
                {['waste', 'bulk'].includes(section) && <label>{section === 'bulk' ? 'Quote amount (₹)' : 'Estimated value (₹)'}
                    <input name="estimate" type="number" min="0" max="100000000" step=".01"
                        defaultValue={row.operations?.estimatedPaise == null ? '' : row.operations.estimatedPaise / 100} />
                </label>}
                <label className="ops-form-wide">Internal notes<textarea name="notes" rows={4} maxLength={1500} defaultValue={row.operations?.notes || ''} /></label>
            </div>
            <AdminButton type="submit" kind="green" disabled={busy}>{busy ? 'Saving…' : 'Save Changes'}</AdminButton>
        </>)}
        {error && <p className="ops-error" role="alert">{error}</p>}
    </form>;
}

const input = (name, label, type = 'text', props = {}) => <label key={name}>{label}<input name={name} type={type} required {...props} /></label>;
const textArea = (name, label, required = false) => <label key={name} className="ops-form-wide">{label}<textarea name={name} rows="3" maxLength="1200" required={required} /></label>;
const contact = [input('name', 'Full name', 'text', { maxLength: 160 }), input('email', 'Email', 'email', { maxLength: 254 })];
const phone = input('phone', 'Mobile number', 'tel', { minLength: 7, maxLength: 25 });
const pin = input('pinCode', 'PIN code', 'text', { pattern: '[1-9][0-9]{5}', inputMode: 'numeric' });
const address = textArea('address', 'Address', true);
const options = (name, label, values) => <label key={name}>{label}<select name={name} required>
    {values.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
</select></label>;
const choices = values => values.map(name => [name, name]);

function CreateOperation({ section, token, preview, onSaved }) {
    const [products, setProducts] = useState([]);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [accountType, setAccountType] = useState('individual');
    const orderKey = useRef(null);
    const needsProduct = section === 'orders' || section === 'bulk';
    useEffect(() => {
        if (!needsProduct || preview) return;
        const controller = new AbortController();
        adminRequest(token, 'products', { signal: controller.signal }).then(({ products }) => {
            if (!controller.signal.aborted) setProducts(products.filter(item => item.active && (section !== 'bulk' || item.department === 'raw-materials')));
        }).catch(failure => { if (!controller.signal.aborted) setError(failure.message); });
        return () => controller.abort();
    }, [needsProduct, preview, section, token]);

    async function save(event) {
        event.preventDefault();
        setPending(true);
        setError('');
        try {
            const fields = Object.fromEntries(new FormData(event.currentTarget));
            if (section === 'orders') {
                const item = products.find(product => product._id === fields.productId);
                if (!item) throw new Error('Select a product.');
                const quantity = Number(fields.quantity);
                const shipping = shippingMethods.find(method => method.id === fields.shippingMethod);
                fields.items = [{ productId: fields.productId, quantity }];
                fields.paymentMethod = 'cod';
                fields.expectedTotalPaise = checkoutAmounts(priceCart([{ item, quantity }]).lines, shipping).totalPaise;
                orderKey.current ??= crypto.randomUUID().replaceAll('-', '');
                fields.orderKey = orderKey.current;
            }
            if (section === 'pickups' && fields.preferredDate) fields.preferredDate += 'T03:30:00.000Z';
            const response = await adminRequest(token, 'operations/' + section, { method: 'POST', body: JSON.stringify(fields) });
            onSaved(response.reference ? response.reference + ' created.' : 'Customer account created.');
        } catch (failure) { setError(failure.message); }
        finally { setPending(false); }
    }

    if (preview) return <div className="ops-modal-body"><p>New records can be saved when you switch to live data.</p></div>;
    const product = needsProduct && options('productId', 'Product / Material', [['', 'Select product'], ...products.map(item => [item._id, item.name])]);
    const quantity = input('quantity', 'Quantity', 'number', { min: section === 'bulk' ? .01 : 1, step: section === 'bulk' ? '.01' : '1' });
    return <form className="ops-modal-body ops-form" onSubmit={save}>
        <div className="ops-form-grid">
            {section === 'orders' && <>{contact}{phone}{pin}{product}{quantity}
                {options('shippingMethod', 'Shipping', shippingMethods.map(method => [method.id, method.label]))}<label>Payment<input readOnly value="Cash on Delivery" /></label>{address}</>}
            {section === 'waste' && <>
                {options('material', 'Category', choices(['Computers & Laptops', 'Mobile Devices', 'Electronic Components', 'Other Electronics']))}
                {input('productName', 'Product name')}{input('brandModel', 'Brand or model', 'text', { required: false })}
                {options('deviceCondition', 'Condition', choices(['Working', 'Damaged', 'Not Working']))}{quantity}{phone}{pin}{address}{textArea('message', 'Notes')}
            </>}
            {section === 'bulk' && <>{contact}{input('organization', 'Company or organization')}{product}{quantity}{textArea('message', 'Notes')}</>}
            {section === 'pickups' && <>{contact[0]}{phone}{input('organization', 'Organization', 'text', { required: false })}
                {input('material', 'Material')}{input('quantity', 'Quantity and unit')}{input('preferredDate', 'Preferred date', 'date')}{address}</>}
            {section === 'support' && <>{contact}{input('topic', 'Subject')}{input('phone', 'Mobile number', 'tel', { required: false })}{textArea('message', 'Description', true)}</>}
            {section === 'customers' && <>
                {input('firstName', 'First name', 'text', { maxLength: 80 })}{input('lastName', 'Last name', 'text', { maxLength: 80 })}
                {contact[1]}{input('mobile', 'Mobile number', 'tel', { minLength: 7, maxLength: 25 })}
                <label>Account type<select name="accountType" value={accountType} onChange={event => setAccountType(event.target.value)}>
                    <option value="individual">Individual</option><option value="business">Business</option>
                </select></label>
                {accountType === 'business' && input('companyName', 'Company name', 'text', { maxLength: 160 })}
                {input('password', 'Password', 'password', { minLength: 8, maxLength: 72, autoComplete: 'new-password' })}
                <label className="ops-form-wide ops-form-check"><input type="checkbox" name="terms" required /> The customer has accepted Recyclo’s Terms and Privacy Policy.</label>
            </>}
        </div>
        {error && <p className="ops-error" role="alert">{error}</p>}
        <AdminButton type="submit" kind="green" disabled={pending}>{pending ? 'Saving…' : 'Save'}</AdminButton>
    </form>;
}

export function AdminOperationPage({ section, recordId, back, to, token, preview }) {
    const config = adminSections[section];
    const navigate = useNavigate();
    const creating = recordId === 'new';
    const [saved, setSaved] = useState(null);
    const request = useAdminData(token, creating || preview ? null : 'operations/' + section + '/' + encodeURIComponent(recordId));
    const record = saved || (preview ? previewRows[section]?.find(row => row._id === recordId) : request.data?.record);
    return <AdminWorkspace title={creating ? config.action : record?.reference || record?.name || record?.email || config.title}
        back={to(back)} description={creating ? config.description : config.title}>
        <section className="ops-card ops-page-panel">
            {creating ? <CreateOperation section={section} token={token} preview={preview} onSaved={notice => navigate(to(back), { state: { notice } })} />
                : request.loading ? <p className="ops-loading" role="status">Loading record…</p>
                    : request.error ? <p className="ops-error" role="alert">{request.error}</p>
                        : record ? <>
                            {saved && <p className="ops-notice" role="status">Changes saved.</p>}
                            <Detail key={record.updatedAt} row={record} section={section} token={token} config={config} preview={preview} onSaved={setSaved} />
                        </> : <EmptyState title="Record not found" />}
        </section>
    </AdminWorkspace>;
}

export default function AdminOperations({ section, base = section, mode, token, preview, settings, to }) {
    const config = adminSections[section];
    const navigate = useNavigate();
    const { state } = useLocation();
    const [params, setParams] = useSearchParams();
    const status = params.get('status') || '';
    const [days, setDays] = useState('');
    const [page, setPage] = useState(1);
    const [selectedDate, setSelectedDate] = useState(() => {
        const date = params.get('date');
        return date && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && dayKey(date) === date
            ? date : dayKey(new Date());
    });
    const [month, setMonth] = useState(() => selectedDate.slice(0, 7));
    const [data, setData] = useState({ rows: [], total: 0, pageSize: 25 });
    const [loading, setLoading] = useState(!preview);
    const [error, setError] = useState('');
    const [selected, setSelected] = useState([]);
    const q = params.get('q') || '';
    const priority = params.get('priority') || '';
    const filters = statusOptions(section, config);
    const calendar = section === 'pickups' && !mode;
    const assignments = section === 'pickups' && mode === 'assignments';
    const roles = section === 'customers' && mode === 'roles';
    const calendarData = useAdminData(token, calendar && !preview ? 'pickup-calendar?month=' + month : null);

    useEffect(() => {
        if (preview) return;
        const controller = new AbortController();
        setLoading(true);
        setError('');
        const query = new URLSearchParams(calendar ? { date: selectedDate, page }
            : { q, status: roles ? 'admin' : status, days, page, priority });
        if (assignments) query.set('schedule', '1');
        const timer = window.setTimeout(() => {
            adminRequest(token, 'operations/' + section + '?' + query, { signal: controller.signal })
                .then(result => { if (!controller.signal.aborted) setData(result); })
                .catch(failure => { if (!controller.signal.aborted) setError(failure.message); })
                .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        }, q ? 180 : 0);
        return () => { window.clearTimeout(timer); controller.abort(); };
    }, [preview, token, section, q, status, days, page, calendar, selectedDate, roles, assignments, priority]);

    const samples = previewRows[section] || [];
    const previewData = samples.filter(row => rowMatches(row, q) &&
        (!roles || row.role === 'admin') &&
        (!status || status === row.status || status === row.accountType || status === row.role || section === 'payments' && paymentState(row) === status) &&
        (!priority || (row.operations?.priority || 'normal') === priority) &&
        (!days || +new Date(row.createdAt) >= Date.now() - Number(days) * 86400000) &&
        (!assignments || row.preferredDate) &&
        (!calendar || row.preferredDate && dayKey(row.preferredDate) === selectedDate));
    const { rows, total, pageSize } = preview ? { rows: previewData, total: previewData.length, pageSize: 25 } : data;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    function changeParam(key, value) {
        setParams(previous => {
            const next = new URLSearchParams(previous);
            if (value) next.set(key, value);
            else next.delete(key);
            return next;
        }, { replace: true });
    }
    function reset() { setPage(1); setSelected([]); }
    function openRecord(row) { navigate(to(base + '/' + (mode ? mode + '/' : '') + 'record/' + encodeURIComponent(row._id))); }
    const columns = assignments ? [...config.columns, ['Route', row => row.operations?.route], ['Assigned to', row => row.operations?.assignee]] : config.columns;
    const pagination = <div className="ops-record-footer"><span>{number(total)} records{selected.length ? ' · ' + selected.length + ' selected' : ''}</span>
        <div><AdminButton aria-label="Previous page" icon="left" disabled={page <= 1 || loading} onClick={() => { setPage(page - 1); setSelected([]); }} />
            <span>{page} / {pageCount}</span>
            <AdminButton aria-label="Next page" icon="chevronRight" disabled={page >= pageCount || loading} onClick={() => { setPage(page + 1); setSelected([]); }} /></div>
    </div>;
    return <div className="ops-management">
        <SectionHeader title={assignments ? 'Routes & Assignments' : roles ? 'Users & Roles' : config.title} description={config.description}>
            {['marketing', 'content'].includes(section) && <AdminButton icon="left" to={to(section)}>Back</AdminButton>}
            <AdminButton icon="download" disabled={!rows.length || loading}
                onClick={() => exportCsv('recyclo-' + section, columns, selected.length ? rows.filter(row => selected.includes(row._id)) : rows)}>Export</AdminButton>
            {config.action && !roles && <AdminButton icon="plus" kind="orange" to={to(base + (mode ? '/' + mode : '') + '/new')}>{config.action}</AdminButton>}
        </SectionHeader>
        {state?.notice && <p className="ops-notice" role="status">{state.notice}</p>}
        {error && <p className="ops-error" role="alert">{error}</p>}
        {calendar && calendarData.error && <p className="ops-error" role="alert">{calendarData.error}</p>}
        <section className="ops-card ops-records">
            {section === 'pickups' && <RouteTabs label="Collection views" to={to}
                tabs={[[ 'pickups', 'Calendar View' ], ['pickups/list', 'Pickup List'], ['pickups/assignments', 'Routes & Assignments']]} />}
            {section === 'customers' && <RouteTabs label="User views" to={to}
                tabs={[[ 'customers', 'Customers' ], ['customers/roles', 'Users & Roles']]} />}
            {!calendar && !roles && <AdminTabs tabs={[[ '', config.all + (status ? '' : ' (' + number(total) + ')') ], ...filters]}
                active={status} onChange={value => { reset(); changeParam('status', value); }} />}
            {!calendar && <div className="ops-record-tools">
                <SearchField placeholder={config.placeholder} value={q} onChange={value => { reset(); changeParam('q', value); }} />
                {!!filters.length && !roles && <SelectField label="Status filter" value={status} onChange={value => { reset(); changeParam('status', value); }} options={[[ '', section === 'customers' ? 'User Type: All' : 'Status: All' ], ...filters]} />}
                {section === 'support' && <SelectField label="Priority filter" value={priority}
                    onChange={value => { reset(); changeParam('priority', value); }} options={[[ '', 'Priority: All' ], ...priorities]} />}
                <SelectField label="Date filter" value={days} onChange={value => { reset(); setDays(value); }} options={dateFilters} icon="calendar" />
            </div>}
            {calendar ? <PickupCalendar selected={selectedDate} onChange={value => { reset(); setSelectedDate(value); }} month={month} setMonth={setMonth}
                rows={rows} days={new Set(preview ? samples.filter(row => row.preferredDate).map(row => dayKey(row.preferredDate))
                    : (calendarData.data?.days || []).map(row => row._id))} onOpen={openRecord} total={total} loading={loading} pagination={pageCount > 1 && pagination} />
                : loading ? <p className="ops-loading" role="status">Loading {config.all.toLowerCase()}…</p>
                    : rows.length ? <DataTable columns={columns} rows={rows} checks selected={selected} onSelect={setSelected} onOpen={openRecord} compact={settings.compact} />
                        : <EmptyState title="No records found">Try another search or change the filters.</EmptyState>}
            {!calendar && pagination}
        </section>
    </div>;
}
