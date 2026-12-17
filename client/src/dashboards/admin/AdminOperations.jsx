import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { electronicWasteCategories, scrapCategories } from '../../../../shared/sellMaterials.mjs';
import TicketThread from '../../features/account/TicketThread';
import { priceCart } from '../../features/cart/cartPricing';
import { getBulkMaterials } from '../../features/products/catalogue';
import { canOrderProduct, checkoutAmounts, paymentMethods, shippingMethods } from '../../../../shared/checkout.mjs';
import { activityPath, adminRequest, adminSections, dayKey, exportCsv, formatDate, money, number, pickupTime, shortDate, statuses } from './adminData';
import { AdminButton, AdminModal, AdminWorkspace, AdminTabs, DataTable, EmptyState, RouteTabs, SearchField, SectionHeader, SelectField, StatusPill, useAdminData, useListParams } from './AdminUI';

const dateFilters = [['', 'Date: All'], ['7', 'Last 7 Days'], ['30', 'Last 30 Days'], ['90', 'Last 90 Days']];
const writable = ['orders', 'waste', 'bulk', 'pickups', 'support'];
const priorities = [['low', 'Low'], ['normal', 'Normal'], ['high', 'High'], ['urgent', 'Urgent']];

function statusOptions(section, config) {
    if (section === 'reviews') return [['visible', 'Visible'], ['hidden', 'Hidden'], ['low', '1–2 stars'], ['photos', 'With photos']];
    if (section === 'customers') return [['individual', 'Individuals'], ['business', 'Businesses'], ['admin', 'Admins']];
    if (section === 'payments') return [['paid', 'Paid'], ['unpaid', 'Awaiting payment'], ['cod', 'Cash on delivery'], ['test', 'Test payments']];
    return config.names ? Object.entries(statuses).map(([key, [label]]) => [key, config.names[key] || label]) : [];
}

function PickupCalendar({ selected, onChange, month, rows, onOpen, days, total, loading, pagination }) {
    const [year, monthNumber] = month.split('-').map(Number);
    const base = new Date(Date.UTC(year, monthNumber - 1, 1, 12));
    const monthSize = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    function stepMonths(step) {
        const next = new Date(Date.UTC(year, monthNumber - 1 + step, 1, 12));
        onChange(dayKey(next));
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
                    <time>{pickupTime(row)}</time>
                    <span><strong>{row.reference} · {row.name}</strong><small>{row.material} · {row.quantity}</small></span>
                    <StatusPill status={row.status}>{({ confirmed: 'Scheduled', completed: 'Collected' })[row.status]}</StatusPill>
                </button>
            </li>)}</ul> : <EmptyState title="No pickups scheduled" />}
            {pagination}
        </section>
    </div>;
}

function ValuationPickup({ row, token, to }) {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    if (row.pickup) return <AdminButton to={to('pickups/list/record/' + row.pickup._id)} icon="truck">View pickup {row.pickup.reference}</AdminButton>;
    if (row.status !== 'confirmed') return null;
    async function schedule(event) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            const fields = Object.fromEntries(new FormData(event.currentTarget));
            const { pickup } = await adminRequest(token, 'operations/waste/' + row._id + '/pickup', {
                method: 'POST', body: JSON.stringify({ ...fields, updatedAt: row.updatedAt }),
            });
            navigate(to('pickups/list/record/' + pickup._id));
        } catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
    }
    return <div className="ops-actions">
        <AdminButton icon="truck" onClick={() => setOpen(true)}>Schedule pickup</AdminButton>
        {open && <AdminModal title="Schedule pickup" onClose={() => { if (!busy) setOpen(false); }}>
            <form className="ops-form ops-modal-body" onSubmit={schedule}>
                <strong>{row.productName || row.material} · {row.quantity}</strong>
                <label>Contact name<input required name="name" maxLength={160} defaultValue={row.name} /></label>
                <label>Pickup address {row.pinCode && '(' + row.pinCode + ')'}<textarea required name="address" maxLength={500} defaultValue={row.address} /></label>
                <div className="ops-form-grid">
                    <label>Pickup date<input required type="date" name="preferredDate" min={dayKey(new Date())} /></label>
                    <label>Time slot (IST)<input required name="preferredTime" maxLength={80} placeholder="10 AM – 1 PM" /></label>
                </div>
                {error && <p className="ops-error" role="alert">{error}</p>}
                <AdminButton type="submit" kind="green" disabled={busy}>{busy ? 'Scheduling…' : 'Confirm pickup'}</AdminButton>
            </form>
        </AdminModal>}
    </div>;
}

function ReviewVisibility({ row, token, onSaved }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function toggle(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const reason = new FormData(event.currentTarget).get('reason');
            const { record } = await adminRequest(token, 'operations/reviews/' + row._id, {
                method: 'PATCH', body: JSON.stringify({ hidden: !row.hidden, updatedAt: row.updatedAt, reason }),
            });
            onSaved(record);
        } catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
    }
    return <form className="ops-form" onSubmit={toggle}>
        <h2>Review</h2><p>{row.body}</p>
        {row.hidden ? <p>Hidden from the shop · {row.moderationReason}</p> :
            <label>Internal reason for hiding this review<input name="reason" maxLength={250} required /></label>}
        {error && <p className="ops-error" role="alert">{error}</p>}
        <div className="ops-actions">
            {row.productId && <AdminButton to={'/products/' + row.productId} target="_blank" rel="noopener noreferrer">View product</AdminButton>}
            <AdminButton type="submit" disabled={busy}>{row.hidden ? 'Restore review' : 'Hide review'}</AdminButton>
        </div>
    </form>;
}

function VerifyUpi({ row, token, onSaved }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function verify(event) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        setBusy(true);
        setError('');
        try {
            const { record } = await adminRequest(token, 'operations/payments/' + row._id, {
                method: 'PATCH', body: JSON.stringify({ updatedAt: row.updatedAt, receipt: fields.get('receipt'),
                    amountPaise: Math.round(Number(fields.get('amount')) * 100) }),
            });
            onSaved(record);
        } catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
    }
    return <form className="ops-form ops-edit-fields" onSubmit={verify}>
        <h2>Verify UPI credit</h2>
        <p>Check your bank statement for {money(row.order.totalPaise)} credited to {row.order.upiRecipient} for this order. Confirming records the payment as received.</p>
        <div className="ops-form-grid">
            <label>12-digit UPI reference<input name="receipt" inputMode="numeric" pattern="[0-9]{12}" maxLength={12} required /></label>
            <label>Credited amount (₹)<input name="amount" type="number" step="0.01" min="0.01" required /></label>
        </div>
        {error && <p className="ops-error" role="alert">{error}</p>}
        <AdminButton kind="green" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Confirm bank credit'}</AdminButton>
    </form>;
}

function Detail({ row, section, token, config, onSaved, to }) {
    const [status, setStatus] = useState(row.status);
    const appointment = row.preferredDate ? dayKey(row.preferredDate) : '';
    const [photo, setPhoto] = useState(null);
    const [reply, setReply] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function save(event) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            const fields = Object.fromEntries(new FormData(event.currentTarget));
            const { preferredDate, preferredTime, estimate, ...operations } = fields;
            if (estimate !== undefined) operations.estimatedPaise = estimate === '' ? null : Math.round(Number(estimate) * 100);
            const { record } = await adminRequest(token, 'operations/' + section + '/' + row._id, {
                method: 'PATCH',
                body: JSON.stringify({ status, updatedAt: row.updatedAt, operations, preferredTime,
                    reply: reply.trim() || undefined,
                    preferredDate: preferredDate && preferredDate !== appointment ? preferredDate : undefined }),
            });
            onSaved(record);
        } catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
    }
    const extra = [['Phone', row.phone || row.mobile], ['Address', section === 'pickups' ? '' : row.address],
        ['Email', row.email && !config.columns.some(([label]) => label.includes('Email')) && row.email],
        ['Contact person', section === 'bulk' && row.name], ['Organization', section !== 'bulk' && row.organization],
        ['PIN code', row.pinCode], ['City', row.city],
        ['Brand / model', row.brandModel], ['Request type', section === 'waste' && row.topic],
        ['Related reference', row.related ? <Link className="ops-record-link" to={to(activityPath(row.related))}>{row.related.reference} →</Link> : row.relatedReference],
        ['Preferred contact', row.preferredContact],
        ['Customer message', section !== 'content' && row.message],
        ['Gateway payment ID', row.order?.gatewayPaymentId], ['Shipping method', shippingMethods.find(option => option.id === row.order?.shippingMethod)?.label],
        ['Subtotal', row.order && money(row.order.subtotalPaise)], ['Total discount', row.order?.discountPaise && money(row.order.discountPaise)],
        ['Coupon included', row.order?.couponCode && row.order.couponCode + ' · ' + money(row.order.couponPaise)],
        ['Delivery fee', row.order && money(row.order.shippingPaise)], ['UPI reference', row.order?.upiReceipt]];
    return <div className="ops-modal-body ops-form">
        <dl className="ops-detail">
            {[...config.columns.map(([label, get]) => [label, get(row)]), ...extra.filter(([, value]) => value)]
                .map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}
        </dl>
        {(row.customer || section === 'orders' || section === 'payments') && <div className="ops-actions">
            {row.customer && <Link className="ops-record-link" to={to('customers/record/' + row.customer)}>View customer account →</Link>}
            {section === 'payments' && <Link className="ops-record-link" to={to('orders/record/' + row._id)}>View order →</Link>}
            {section === 'orders' && <Link className="ops-record-link" to={to('payments/record/' + row._id)}>View payment →</Link>}
        </div>}
        {section === 'waste' && <ValuationPickup row={row} token={token} to={to} />}
        {section === 'customers' && row.role === 'user' && <div className="ops-actions">
            <AdminButton kind="green" icon="cart" to={to('orders/new?customer=' + row._id)}>Create order</AdminButton>
            <AdminButton icon="truck" to={to('pickups/list/new?customer=' + row._id)}>Schedule pickup</AdminButton>
            <AdminButton icon="recycle" to={to('waste/new?customer=' + row._id)}>Add valuation</AdminButton>
            <AdminButton icon="file" to={to('bulk/new?customer=' + row._id)}>Add enquiry</AdminButton>
            <AdminButton icon="headset" to={to('support/new?customer=' + row._id)}>Create ticket</AdminButton>
        </div>}
        {row.recent?.length > 0 && <section className="ops-customer-history">
            <h2>Recent customer activity</h2>
            <DataTable rows={row.recent} columns={adminSections.activity.columns.filter(([label]) => label !== 'Customer')}
                recordLink={item => to(activityPath(item))} compact />
        </section>}
        {row.photos?.length > 0 && <div className="ops-photos">
            {row.photos.map((url, index) => <button type="button" key={index} onClick={() => setPhoto(url)}>
                <img src={url} alt={'View submitted photo ' + (index + 1)} /></button>)}
            {photo && <AdminModal title="Submitted photo" onClose={() => setPhoto(null)}><img src={photo} alt="Customer upload" /></AdminModal>}
        </div>}
        {section === 'support' && <TicketThread replies={row.replies} />}
        {section === 'reviews' && <ReviewVisibility row={row} token={token} onSaved={onSaved} />}
        {section === 'payments' && row.order?.directUpi && !row.order.upiPaidAt && !['cancelled', 'completed'].includes(row.status) &&
            <VerifyUpi row={row} token={token} onSaved={onSaved} />}
        {writable.includes(section) && <form className="ops-edit-fields" onSubmit={save}>
            <div className="ops-form-grid">
                <label>Request status<select value={status} onChange={event => setStatus(event.target.value)}>
                    {statusOptions(section, config).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select></label>
                {section === 'pickups' && <>
                    <label>Pickup date<input name="preferredDate" type="date" required defaultValue={appointment} /></label>
                    <label>Time slot (IST)<input name="preferredTime" maxLength={80} defaultValue={row.preferredTime ||
                        (appointment && !row.preferredDate.endsWith('T00:00:00.000Z') ? pickupTime(row) : '')} placeholder="10 AM – 1 PM" /></label>
                    <label>Collection route<input name="route" maxLength={120} defaultValue={row.operations?.route || ''} /></label>
                </>}
                {['support', 'pickups'].includes(section) && <label>Assigned to<input name="assignee" maxLength={120} defaultValue={row.operations?.assignee || ''} /></label>}
                {section === 'support' && <label>Priority<select name="priority" defaultValue={row.operations?.priority || 'normal'}>
                    {priorities.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select></label>}
                {['waste', 'bulk'].includes(section) && <label>{section === 'bulk' ? 'Quote amount (₹)' : 'Estimated value (₹)'}
                    <input name="estimate" type="number" min="0" max="100000000" step=".01"
                        defaultValue={row.operations?.estimatedPaise == null ? '' : row.operations.estimatedPaise / 100} />
                    {section === 'waste' && row.customer && <small>Shown in My Account once approved or processed.</small>}
                    {section === 'bulk' && row.customer && <small>Shown in My Account once confirmed or closed.</small>}
                </label>}
                {section === 'support' && row.customer && <label className="ops-form-wide">Reply to customer
                    <textarea value={reply} onChange={event => setReply(event.target.value)} rows={3} maxLength={1200}
                        placeholder="Your reply will appear in the customer’s Help & Support ticket." />
                </label>}
                <label className="ops-form-wide">Internal notes<textarea name="notes" rows={3} maxLength={1500} defaultValue={row.operations?.notes || ''} placeholder="Visible only to administrators" /></label>
            </div>
            <AdminButton type="submit" kind="green" disabled={busy}>{busy ? 'Saving…' : reply.trim() ? 'Save & post reply' : 'Save Changes'}</AdminButton>
        </form>}
        {error && <p className="ops-error" role="alert">{error}</p>}
    </div>;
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

function orderTotal(products, fields) {
    const item = products.find(product => product._id === fields.productId);
    const quantity = Number(fields.quantity);
    const shipping = shippingMethods.find(method => method.id === fields.shippingMethod);
    if (!item || !shipping || !Number.isSafeInteger(quantity) || quantity < 1) return null;
    return checkoutAmounts(priceCart([{ item, quantity }]).lines, shipping).totalPaise;
}

function CreateOperation({ section, token, onSaved, customer }) {
    const [products, setProducts] = useState([]);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [accountType, setAccountType] = useState('individual');
    const [total, setTotal] = useState(null);
    const [category, setCategory] = useState(electronicWasteCategories[0]);
    const scrap = scrapCategories.includes(category);
    const orderKey = useRef(null);
    const needsProduct = section === 'orders' || section === 'bulk';
    useEffect(() => {
        if (!needsProduct) return;
        const controller = new AbortController();
        adminRequest(token, 'products', { signal: controller.signal }).then(({ products }) => {
            if (controller.signal.aborted) return;
            const active = products.filter(item => item.active);
            setProducts(section === 'bulk' ? getBulkMaterials(active) :
                active.filter(item => item.stock > 0 && canOrderProduct(item, customer?.accountType)));
        }).catch(failure => { if (!controller.signal.aborted) setError(failure.message); });
        return () => controller.abort();
    }, [needsProduct, section, token, customer?.accountType]);

    async function save(event) {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError('');
        try {
            const fields = Object.fromEntries(new FormData(event.currentTarget));
            if (customer) fields.customerId = customer._id;
            if (section === 'orders') {
                const item = products.find(product => product._id === fields.productId);
                if (!item) throw new Error('Select a product.');
                const quantity = Number(fields.quantity);
                if (quantity > item.stock) throw new Error('Only ' + item.stock + (item.unit === 'kg' ? ' kg' : ' units') + ' available.');
                fields.items = [{ productId: fields.productId, quantity }];
                fields.paymentMethod = 'cod';
                fields.expectedTotalPaise = orderTotal(products, fields);
                orderKey.current ??= crypto.randomUUID().replaceAll('-', '');
                fields.orderKey = orderKey.current;
            }
            const response = await adminRequest(token, 'operations/' + section, { method: 'POST', body: JSON.stringify(fields) });
            onSaved(response.reference ? response.reference + ' created.' : 'Customer account created.');
        } catch (failure) { setError(failure.message); }
        finally { setPending(false); }
    }

    const product = needsProduct && options('productId', 'Product / Material', [['', 'Select product'], ...products.map(item => [item._id, item.name])]);
    const quantity = input('quantity', section === 'bulk' ? 'Quantity (kg)' : 'Quantity', 'number', { min: section === 'bulk' ? .01 : 1, step: section === 'bulk' ? '.01' : '1' });
    return <form className="ops-modal-body ops-form" onSubmit={save}
        onChange={section === 'orders' ? event => setTotal(orderTotal(products, Object.fromEntries(new FormData(event.currentTarget)))) : undefined}>
        {customer && <div className="ops-notice"><strong>{customer.name}</strong> · {customer.email} · {customer.mobile}
            <p>This record will appear in the customer’s account.</p></div>}
        {!customer && writable.includes(section) && <p>For an existing customer, <Link className="ops-record-link" to="/admin/customers">start from their account</Link> to link this record.</p>}
        <div className="ops-form-grid">
            {section === 'orders' && <>{!customer && <>{contact}{phone}</>}{pin}{product}{quantity}
                {options('shippingMethod', 'Shipping', shippingMethods.map(method => [method.id, method.label + ' · ' + money(method.feePaise)]))}{address}</>}
            {section === 'waste' && <>
                <label>Category<select name="material" value={category} onChange={event => setCategory(event.target.value)}>
                    {[...electronicWasteCategories, ...scrapCategories].map(name => <option key={name}>{name}</option>)}
                </select></label>
                {input('productName', 'Product name')}{input('brandModel', 'Brand or model', 'text', { required: false })}
                {scrap ? input('quantity', 'Weight (kg)', 'number', { min: .01, step: '.01' }) :
                    <>{options('deviceCondition', 'Condition', choices(['Working', 'Damaged', 'Not Working']))}{quantity}</>}
                {!customer && phone}{pin}{address}{textArea('message', 'Notes')}
            </>}
            {section === 'bulk' && <>{!customer && contact}{input('organization', 'Company or organization', 'text', { defaultValue: customer?.companyName })}{product}{quantity}{textArea('message', 'Notes')}</>}
            {section === 'pickups' && <>{!customer && <>{contact[0]}{phone}</>}{input('organization', 'Organization', 'text', { required: false, defaultValue: customer?.companyName })}
                {input('material', 'Material')}{input('quantity', 'Quantity and unit')}{input('preferredDate', 'Preferred date', 'date', { min: dayKey(new Date()) })}
                {input('preferredTime', 'Time slot (IST)', 'text', { maxLength: 80, placeholder: '10 AM – 1 PM' })}{address}</>}
            {section === 'support' && <>{!customer && <>{contact}{input('phone', 'Mobile number', 'tel', { required: false })}</>}
                {input('topic', 'Subject')}{input('relatedReference', 'Related reference (optional)', 'text', { required: false, maxLength: 80 })}{textArea('message', 'Description', true)}</>}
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
        {section === 'orders' && <strong aria-live="polite">Cash on delivery · Total including shipping {money(total)}</strong>}
        {error && <p className="ops-error" role="alert">{error}</p>}
        <AdminButton type="submit" kind="green" disabled={pending}>{pending ? 'Saving…' : adminSections[section].action}</AdminButton>
    </form>;
}

export function AdminOperationPage({ section, recordId, back, to, token }) {
    const config = adminSections[section];
    const navigate = useNavigate();
    const { search, state } = useLocation();
    const creating = recordId === 'new';
    const customerId = creating && writable.includes(section) && new URLSearchParams(search).get('customer');
    const destination = customerId ? 'customers/record/' + encodeURIComponent(customerId) : back + search;
    const [saved, setSaved] = useState(null);
    const request = useAdminData(token, customerId ? 'operations/customers/' + encodeURIComponent(customerId) :
        creating ? null : 'operations/' + section + '/' + encodeURIComponent(recordId));
    const record = saved || request.data?.record;
    return <AdminWorkspace title={creating ? config.action : record?.reference || record?.name || record?.email || config.title}
        back={to(destination)} description={creating ? config.description : config.title}>
        <section className="ops-card ops-page-panel">
            {state?.notice && <p className="ops-notice" role="status">{state.notice}</p>}
            {request.loading ? <p className="ops-loading" role="status">Loading record…</p>
                : request.error ? <p className="ops-error" role="alert">{request.error}</p>
                    : customerId && record?.role !== 'user' ? <EmptyState title="Choose a customer account" />
                    : creating ? <CreateOperation section={section} token={token} customer={customerId ? record : null}
                        onSaved={notice => navigate(to(destination), { state: { notice } })} />
                        : record ? <>
                            {saved && <p className="ops-notice" role="status">Changes saved.</p>}
                            <Detail key={record.updatedAt} row={record} section={section} token={token} config={config} onSaved={setSaved} to={to} />
                        </> : <EmptyState title="Record not found" />}
        </section>
    </AdminWorkspace>;
}

const reviewActions = { orders: 'Start processing', waste: 'Start verification', bulk: 'Start discussion', support: 'Mark in progress', pickups: 'Assign pickups' };
function BulkUpdate({ rows, section, token, onClose, onDone }) {
    const [busy, setBusy] = useState(false);
    const assigning = section === 'pickups';
    const status = adminSections[section].names.under_review;
    async function start(event) {
        event.preventDefault();
        if (busy) return;
        const fields = new FormData(event.currentTarget);
        const operations = assigning ? { assignee: fields.get('assignee').trim(), route: fields.get('route').trim() || undefined } : undefined;
        setBusy(true);
        const results = await Promise.allSettled(rows.map(row => adminRequest(token, 'operations/' + section + '/' + row._id, {
            method: 'PATCH', body: JSON.stringify({ status: assigning ? row.status : 'under_review', operations, updatedAt: row.updatedAt }),
        })));
        const failed = rows.filter((_, index) => results[index].status === 'rejected');
        onDone(failed.length ? 'Could not update ' + failed.map(row => row.reference).join(', ') + '. Check the latest status and retry.' : '',
            'Updated ' + (rows.length - failed.length) + ' of ' + rows.length + ' records.');
    }
    return <AdminModal title={reviewActions[section]} onClose={() => { if (!busy) onClose(); }}>
        <form className="ops-form ops-modal-body" onSubmit={start}>
            {assigning ? <>
                <label>Assigned to<input name="assignee" required pattern=".*\S.*" maxLength={120} /></label>
                <label>Collection route<input name="route" maxLength={120} placeholder="Leave blank to keep current routes" /></label>
                <p>Replace the assignee on the selected pickups. Dates and statuses will stay the same.</p>
            </> : <p>Change the selected records to {status}.</p>}
            <ul>{rows.map(row => <li key={row._id}>{row.reference} · {row.organization || row.name || row.productName}
                {assigning && ' · ' + shortDate(row.preferredDate) + ' · ' + (row.operations?.assignee || 'Unassigned')}</li>)}</ul>
            <div className="ops-actions">
                <AdminButton onClick={onClose} disabled={busy}>Cancel</AdminButton>
                <AdminButton type="submit" kind="green" disabled={busy}>{busy ? 'Saving…' : 'Confirm update'}</AdminButton>
            </div>
        </form>
    </AdminModal>;
}

export default function AdminOperations({ section, base = section, mode, token, settings, to }) {
    const config = adminSections[section];
    const navigate = useNavigate();
    const { state, search } = useLocation();
    const { params, page, changeParam, clearFilters, selected, setSelected } = useListParams();
    const status = params.get('status') || '';
    const days = params.get('days') || '';
    const sort = params.get('sort') || '';
    const date = params.get('date');
    const selectedDate = date && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && dayKey(date) === date
        ? date : dayKey(new Date());
    const month = selectedDate.slice(0, 7);
    const [revision, refresh] = useState(0);
    const [review, setReview] = useState(null);
    const [outcome, setOutcome] = useState(null);
    const [data, setData] = useState({ rows: [], total: 0, pageSize: 25 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const q = params.get('q') || '';
    const priority = params.get('priority') || '';
    const method = params.get('method') || '';
    const filters = statusOptions(section, config);
    if (section === 'support') filters.unshift(['open', 'Unresolved']);
    const calendar = section === 'pickups' && !mode;
    const assignments = section === 'pickups' && mode === 'assignments';
    if (assignments) filters.unshift(['unassigned', 'Unassigned'], ['all', 'All pickups']);
    const roles = section === 'customers' && mode === 'roles';
    const calendarData = useAdminData(token, calendar ? 'pickup-calendar?month=' + month + '&revision=' + revision : null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        const query = new URLSearchParams(calendar ? { date: selectedDate, page }
            : { q, status: roles ? 'admin' : assignments && !status ? 'active' : status, days, page, priority, sort, method });
        if (assignments) {
            query.set('schedule', '1');
            if (date) query.set('date', date);
        }
        const timer = window.setTimeout(() => {
            adminRequest(token, 'operations/' + section + '?' + query, { signal: controller.signal })
                .then(result => { if (!controller.signal.aborted) setData(result); })
                .catch(failure => { if (!controller.signal.aborted) setError(failure.message); })
                .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        }, q ? 180 : 0);
        return () => { window.clearTimeout(timer); controller.abort(); };
    }, [token, section, q, status, days, page, calendar, selectedDate, date, roles, assignments, priority, sort, method, revision]);

    const { rows, total, pageSize } = data;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const checked = rows.filter(row => selected.includes(row._id));
    const canReview = reviewActions[section] && checked.length && checked.every(row =>
        section === 'pickups' ? !['cancelled', 'completed'].includes(row.status) : row.status === 'submitted');
    const pagePath = base + (mode ? '/' + mode : '');
    function openRecord(row) {
        if (section === 'activity') return navigate(to(activityPath(row)));
        navigate(to(pagePath + '/record/' + encodeURIComponent(row._id) + search));
    }
    function reload() {
        setSelected([]);
        refresh(n => n + 1);
    }
    const columns = assignments ? [...config.columns, ['Route', row => row.operations?.route], ['Assigned to', row => row.operations?.assignee]] : config.columns;
    const pagination = <div className="ops-record-footer"><span>{number(total)} {total === 1 ? 'record' : 'records'}{selected.length ? ' · ' + selected.length + ' selected' : ''}</span>
        <div><AdminButton aria-label="Previous page" icon="left" disabled={page <= 1 || loading} onClick={() => changeParam('page', Math.min(pageCount, page - 1))} />
            <span>{page} / {pageCount}</span>
            <AdminButton aria-label="Next page" icon="chevronRight" disabled={page >= pageCount || loading} onClick={() => changeParam('page', page + 1)} /></div>
    </div>;
    return <div className="ops-management">
        <SectionHeader title={assignments ? 'Routes & Assignments' : roles ? 'Users & Roles' : config.title} description={config.description}>
            {['marketing', 'content'].includes(section) && <AdminButton icon="left" to={to(section)}>Back</AdminButton>}
            <AdminButton icon="refresh" disabled={loading} onClick={reload}>Refresh</AdminButton>
            <AdminButton icon="download" disabled={!rows.length || loading || !!error}
                onClick={() => exportCsv('recyclo-' + section, columns, checked.length ? checked : rows)}>{checked.length ? 'Export selected' : 'Export page'}</AdminButton>
            {config.action && !roles && <AdminButton icon="plus" kind="green" to={to(pagePath + '/new' + search)}>{config.action}</AdminButton>}
        </SectionHeader>
        {review && <BulkUpdate rows={review} section={section} token={token} onClose={() => setReview(null)}
            onDone={(failure, notice) => { setOutcome({ failure, notice }); setReview(null); reload(); }} />}
        {(outcome?.notice || state?.notice) && <p className="ops-notice" role="status">{outcome?.notice || state.notice}</p>}
        {outcome?.failure && <p className="ops-error" role="alert">{outcome.failure}</p>}
        {error && <p className="ops-error" role="alert">{error}</p>}
        {calendar && calendarData.error && <p className="ops-error" role="alert">{calendarData.error}</p>}
        <section className="ops-card ops-records">
            {section === 'pickups' && <RouteTabs label="Collection views" to={to}
                tabs={[[ 'pickups', 'Calendar View' ], ['pickups/list', 'Pickup List'], ['pickups/assignments', 'Routes & Assignments']]} />}
            {section === 'customers' && <RouteTabs label="User views" to={to}
                tabs={[[ 'customers', 'Customers' ], ['customers/roles', 'Users & Roles']]} />}
            {!calendar && !roles && <AdminTabs tabs={[[ '', (assignments ? 'Active pickups' : config.all) + (status ? '' : ' (' + number(total) + ')') ], ...filters]}
                active={status} onChange={value => changeParam('status', value)} />}
            {!calendar && <div className="ops-record-tools">
                <SearchField placeholder={config.placeholder} value={q} onChange={value => changeParam('q', value)} />
                {['orders', 'payments'].includes(section) && <SelectField label="Payment method" value={method}
                    onChange={value => changeParam('method', value)} options={[['', 'All methods'], ...paymentMethods.map(row => [row.id, row.label])]} />}
                {section === 'support' && <SelectField label="Priority filter" value={priority}
                    onChange={value => changeParam('priority', value)} options={[[ '', 'Priority: All' ], ...priorities]} />}
                {assignments ? <label className="ops-search ops-pickup-date">Pickup date<input type="date" value={date || ''} onChange={event => changeParam('date', event.target.value)} /></label>
                    : <SelectField label="Date filter" value={days} onChange={value => changeParam('days', value)} options={dateFilters} icon="calendar" />}
                {!assignments && <SelectField label="Sort records" value={sort} onChange={value => changeParam('sort', value)}
                    options={[[ '', 'Newest first' ], ['oldest', 'Oldest first'], ...(writable.includes(section) ? [['updated', 'Last updated']] : [])]} />}
                {(q || status || days || priority || method || sort || date) && <AdminButton onClick={clearFilters}>Clear filters</AdminButton>}
            </div>}
            {!!checked.length && !loading && !error && <div className="ops-selection">
                <strong>{checked.length} selected</strong>
                {!!canReview && <AdminButton kind="green" onClick={() => setReview(checked)}>{reviewActions[section]}</AdminButton>}
                <AdminButton onClick={() => setSelected([])}>Clear selection</AdminButton>
            </div>}
            {error ? null : calendar ? <PickupCalendar selected={selectedDate} onChange={value => changeParam('date', value)} month={month}
                rows={rows} days={new Set((calendarData.data?.days || []).map(row => row._id))}
                onOpen={openRecord} total={total} loading={loading} pagination={pageCount > 1 && pagination} />
                : loading ? <p className="ops-loading" role="status">Loading {config.all.toLowerCase()}…</p>
                    : rows.length ? <DataTable columns={columns} rows={rows} checks selected={selected} onSelect={setSelected} onOpen={openRecord} compact={settings.compact} />
                        : <EmptyState title="No records found">Try another search or change the filters.</EmptyState>}
            {!calendar && pagination}
        </section>
    </div>;
}
