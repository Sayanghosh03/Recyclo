import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import OrderProgress from '../../components/common/OrderProgress';
import encodePhoto from '../../utils/encodePhoto';
import { Badge, date, download, email, Empty, Go, money, Panel, pathFor, phone, Stats, status, Thumb, useAccount } from './AccountUI';

const count = (rows, state) => rows.filter(r => status(r) === state).length;
const openDetails = (open, record, title) => open({ type: 'details', title, record });
const name = r => r.productName || r.material;
function NextPickup({ next }) {
    if (!next) return <Empty>No upcoming pickups</Empty>;
    return <div className="ac-row">
        <div className="ac-grow"><b><Icon name="calendar" size={19} />{date(next.preferredDate)} {next.preferredTime}</b>
            <span><Icon name="pin" size={19} />{next.address} {next.pinCode}</span></div>
        <Badge>{status(next)}</Badge>
    </div>;
}

function ProfileSummary() {
    const { user, open, save } = useAccount();
    const picker = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const photoAction = user.profilePhoto ? 'Change profile photo' : 'Add profile photo';

    async function updatePhoto(file) {
        if (uploading) return;
        setConfirming(false);
        setUploading(true);
        setMessage(file ? 'Uploading profile photo…' : 'Removing profile photo…');
        setError('');
        try {
            const change = file ? { photo: await encodePhoto(file, { maxDimension: 320 }) } : { action: 'remove' };
            await save('profile-photo', change);
            setMessage(file ? 'Profile photo updated.' : 'Profile photo removed.');
        } catch (error) {
            setMessage('');
            setError(error instanceof DOMException ? 'This photo could not be opened. Choose another image.' : error.message);
        } finally {
            setUploading(false);
        }
    }

    return <section className="ac-banner">
        <div className="ac-avatar ac-profile-avatar">
            {user.profilePhoto ? <img src={user.profilePhoto} alt="" /> : <Icon name="user" size={44} />}
            <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={event => {
                const file = event.target.files[0];
                event.target.value = '';
                if (file) updatePhoto(file);
            }} />
            <button className="ac-profile-camera" type="button" aria-label={photoAction} title={photoAction}
                aria-disabled={uploading} onClick={() => { if (!uploading) picker.current.click(); }}>
                <Icon name="camera" size={18} />
            </button>
        </div>
        <div className="ac-grow"><h2>Hello, {user.name}</h2>
            <div className="ac-contact"><span><Icon name="mail" size={19} />{email(user.email)}</span>
                <span><Icon name="phone" size={19} />{phone(user.mobile)}</span></div>
            {user.profilePhoto && <div className="ac-photo-actions">
                {confirming ? <>Remove profile photo?
                    <button type="button" onClick={() => updatePhoto(null)}>Remove</button>
                    <button type="button" onClick={() => setConfirming(false)}>Cancel</button>
                </> : <button type="button" disabled={uploading} onClick={() => setConfirming(true)}><Icon name="trash" size={15} />Remove photo</button>}
            </div>}
            <p className="ac-photo-feedback" role="status">{message}</p>
            {error && <p className="ac-photo-feedback" role="alert">{error}</p>}
        </div>
        <button className="ac-button" onClick={() => open({ type: 'profile', title: 'Edit Profile' })}><Icon name="pencil" size={18} />Edit Profile</button>
    </section>;
}

export function Overview() {
    const { orders, waste, electronics, upcoming, open, sections } = useAccount();
    const latest = electronics[0];
    return <>
        <ProfileSummary />
        <div className="ac-grid ac-overview">
            <Panel title="My Orders" icon="cart" action={<Go to="orders">View Orders</Go>}>
                <Stats items={[[ 'package', orders.length, 'Total Orders'], ['refresh', count(orders,'Order placed') + count(orders,'Processing') + count(orders,'In Transit'), 'Active Orders','amber'],
                    ['checkCircle', count(orders,'Delivered'), 'Delivered']]} />
            </Panel>
            <Panel title="Waste Submitted" icon="recycle" action={<Go to="waste">View Requests</Go>}>
                <Stats items={[[ 'file', waste.length, 'Total requests'], ['hourglass', count(waste,'Pending Valuation'), 'Pending valuation','amber'],
                    ['truck', count(waste,'Pickup Scheduled'), 'Pickup scheduled'], ['checkCircle', count(waste,'Completed'), 'Completed']]} />
            </Panel>
            <Panel title="Electronics Sold / Selling Requests" icon="laptop" action={<Go to="electronics">View Details</Go>}>
                {latest ? <div className="ac-row"><Thumb item={latest} /><div className="ac-grow"><b>{name(latest)}</b>
                    <small>Request ID {latest.reference}</small></div><Badge>{status(latest)}</Badge></div> : <Empty>No selling requests yet</Empty>}
            </Panel>
            <Panel title="Next Pickup" icon="truck" action={<Go to="pickups">View Pickup Details</Go>}><NextPickup next={upcoming[0]} /></Panel>
        </div>
        <div className="ac-grid ac-wide">
            <Panel title="Recent Purchases" icon="package" action={<Go to="orders">View All Orders</Go>}>
                {!orders.length && <Empty>No purchases yet</Empty>}
                {orders.slice(0,3).map(r => <button key={r.reference} className="ac-row" onClick={() => openDetails(open, r, 'Order details')}>
                    <Thumb line={r.order.lines[0]} /><div className="ac-grow"><b>{r.order.lines[0]?.name}</b>
                        <small>Order #{r.reference}　 |　 {date(r.createdAt)}</small></div>
                    <strong>{money(r.order.totalPaise)}</strong><Badge>{status(r)}</Badge><Icon name="more" size={17} />
                </button>)}
            </Panel>
            <Panel title="Quick Links" icon="grid">
                <div className="ac-quick">{sections.slice(5).map(([id,icon,label]) => <Link key={id} to={pathFor(id)}>
                    <Icon name={icon} />{label}<Icon name="chevronRight" size={16} /></Link>)}</div>
            </Panel>
        </div>
    </>;
}

export function Quotes() {
    const { quotes, open, reload } = useAccount();
    return <Panel title="Material quotes" icon="file" action={<div className="ac-actions">
        <Go onClick={reload}>Refresh</Go>
        <Link className="ac-button primary" to="/businesses/bulk-order">Request a quote</Link>
    </div>}>
        {!quotes.length ? <Empty>No enquiries yet</Empty> : <div className="ac-table">
            <table>
                <thead><tr><th>Reference</th><th>Material</th><th>Quantity</th><th>Quote</th><th>Status</th><th>Updated</th></tr></thead>
                <tbody>{quotes.map(row => <tr key={row.reference}>
                    <td><button className="ac-go" onClick={() => openDetails(open, row, 'Enquiry details')}>{row.reference}</button></td>
                    <td data-label="Material">{row.material}</td><td data-label="Quantity">{row.quantity}</td>
                    <td data-label="Quote">{row.estimatedPaise == null ? '—' : money(row.estimatedPaise)}</td>
                    <td data-label="Status"><Badge>{status(row)}</Badge></td><td data-label="Updated">{date(row.updatedAt)}</td>
                </tr>)}</tbody>
            </table>
        </div>}
    </Panel>;
}

function Filters({ rows, labels, selected, set }) {
    return <div className="ac-filters">{labels.map((label, i) =>
        <button key={label} aria-pressed={selected === i} onClick={() => set(i)}>
            {label} ({i ? count(rows, label) : rows.length})
        </button>)}</div>;
}
export function Orders() {
    const { orders, products, open, onAdd } = useAccount();
    const [search, setSearch] = useState('');
    const [days, setDays] = useState('');
    const [sort, setSort] = useState('recent');
    const [filter, setFilter] = useState(0);
    const labels = ['All Orders','Order placed','Processing','In Transit','Delivered','Cancelled'];
    const rows = orders.filter(r => (!days || Date.now() - new Date(r.createdAt) < Number(days) * 86400000) &&
        [r.reference, ...r.order.lines.map(l => l.name)].join(' ').toLowerCase().includes(search.toLowerCase().trim()));
    const visible = rows.filter(r => !filter || status(r) === labels[filter]);
    if (sort === 'old') visible.reverse();
    if (sort === 'total') visible.sort((a,b) => b.order.totalPaise - a.order.totalPaise);
    return <>
        <div className="ac-toolbar">
            <label className="ac-search"><Icon name="search" /><input type="search" aria-label="Search orders" placeholder="Search by order ID, product or keyword…" value={search} onChange={e => setSearch(e.target.value)} /></label>
            <select aria-label="Order dates" value={days} onChange={e => setDays(e.target.value)}><option value="">All Dates</option>
                <option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last year</option></select>
            <select aria-label="Sort orders" value={sort} onChange={e => setSort(e.target.value)}>
                <option value="recent">Most Recent</option><option value="old">Oldest First</option><option value="total">Highest Total</option></select>
        </div>
        <Filters rows={rows} labels={labels} selected={filter} set={setFilter} />
        {!visible.length && <Empty>No orders found</Empty>}
        {visible.map(r => {
            const first = r.order.lines[0];
            const product = products.find(p => String(p.id) === first?.productId || p._id === first?.productId);
            return <section className="ac-panel ac-order" key={r.reference}>
                <header><h2><Icon name="package" />Order #{r.reference}</h2><span>{date(r.createdAt)}</span>
                    <strong>{money(r.order.totalPaise)}</strong>
                    <div className="ac-actions">
                        {r.order.directUpi && !r.order.upiPaidAt && r.status !== 'cancelled' &&
                            <Link className="ac-button" to={'/tracking?type=order&code=' + encodeURIComponent(r.reference)}>View UPI payment</Link>}
                        <button className="ac-button primary" onClick={() => openDetails(open,r,'Track Order')}><Icon name="pin" size={16} />Track Order</button>
                        <button className="ac-button" onClick={() => openDetails(open,r,'Order details')}>View Details</button>
                        {r.status === 'completed' && <button className="ac-button" onClick={() => download(r,'Invoice')}><Icon name="download" size={16} />Invoice</button>}
                        {product?.stock > 0 && r.order.lines.length === 1 && <button className="ac-button" onClick={() => onAdd(product, Math.min(first.quantity, product.stock))}>Buy Again</button>}
                    </div>
                </header>
                <OrderProgress status={r.status} />
                {r.order.lines.map(line => <div className="ac-row" key={line.productId}><Thumb line={line} />
                    <div className="ac-grow"><b>{line.name}</b><small>Qty {line.quantity} {line.unit === 'each' ? '' : line.unit}　 |　 Sold by Recyclo</small></div>
                    <strong>{money(line.totalPaise)}</strong></div>)}
            </section>;
        })}
    </>;
}

export function Selling() {
    const { view, waste, electronics, open } = useAccount();
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState(0);
    const scrap = view === 'waste';
    const rows = scrap ? waste : electronics;
    const labels = ['All Requests','Pending Valuation','Pickup Scheduled','Completed','Cancelled'];
    for (const label of ['Approved','Pickup in Progress','Collected']) {
        if (rows.some(r => status(r) === label)) labels.push(label);
    }
    const visible = rows.filter(r => (!filter || status(r) === labels[filter]) &&
        [r.reference,name(r),r.material].join(' ').toLowerCase().includes(search.toLowerCase().trim()));
    return <>
        <Stats items={labels.map((label, i) => [['recycle','hourglass','truck','checkCircle','crossCircle'][i],
            i ? count(rows, label) : rows.length, i ? label : 'Total Requests', i === 1 ? 'amber' : i === 4 ? 'red' : '']).slice(0, 5)} />
        {scrap && <div className="ac-banner ac-info"><Icon name="help" size={30} />
            <p><strong>Non-recoverable waste</strong> is sent for appropriate treatment and disposal when repair, refurbishment and recycling are unavailable.</p></div>}
        <div className="ac-actions"><Filters rows={rows} labels={labels} selected={filter} set={setFilter} />
            <label className="ac-search"><Icon name="search" size={18} /><input type="search" aria-label="Search requests" placeholder="Search by request ID or item…" value={search} onChange={e => setSearch(e.target.value)} /></label>
        </div>
        {!visible.length ? <Empty>No matching requests. <Link className="ac-go" to={scrap ? '/sell-waste' : '/sell#electronics-valuation'}>Get a valuation</Link></Empty> :
            <div className="ac-panel ac-table"><table><thead><tr><th>{scrap ? 'Waste Item' : 'Device'} / Request Details</th>
                <th>Submitted Date</th><th>{scrap ? 'Est. Weight' : 'Quantity'}</th><th>Valuation Status</th><th>Pickup Status</th><th>Action</th></tr></thead>
                <tbody>{visible.map(r => {
                    const approved = r.status === 'confirmed';
                    const track = approved && r.pickup;
                    const complete = r.status === 'completed';
                    return <tr key={r.reference}><td><div className="ac-item"><Thumb item={r} /><div><b>{name(r)}</b><small>Request ID {r.reference}</small></div></div></td>
                        <td data-label="Submitted">{date(r.createdAt)}</td><td data-label="Quantity">{r.quantity}</td><td data-label="Valuation"><Badge>{approved ? 'Approved' : complete ? 'Valuation Completed' : r.status === 'cancelled' ? 'Cancelled' : 'Pending Valuation'}</Badge>
                            {r.estimatedPaise != null && <small>Estimate {money(r.estimatedPaise)}</small>}</td>
                        <td data-label="Pickup">{r.pickup ? <Badge>{status(r.pickup)}</Badge> : !complete && r.status !== 'cancelled' ? 'Not Scheduled' : <Badge>{status(r)}</Badge>}</td>
                        <td><button className={'ac-button' + (track ? ' primary' : '')} onClick={() => complete ? download(r) :
                            openDetails(open, track || r, track ? 'Track Pickup' : 'Request details')}>
                            {complete ? 'Download Receipt' : track ? 'Track Pickup' : 'View Request'}</button></td></tr>;
                })}</tbody></table></div>}
    </>;
}

function PickupList({ rows, past }) {
    const { open } = useAccount();
    const [all, setAll] = useState(false);
    return <Panel title={(past ? 'Past' : 'Upcoming') + ' Pickup Requests (' + rows.length + ')'} icon={past ? 'clock' : 'calendar'}
        action={rows.length > 3 && <Go onClick={() => setAll(!all)}>{all ? 'Show Less' : 'View All'}</Go>}>
        {!rows.length ? <Empty>No pickups here</Empty> : <div className="ac-table"><table>
            <thead><tr>{['#','Request Type','Pickup Date & Time','Address','Status','Actions'].map(t => <th key={t}>{t}</th>)}</tr></thead>
            <tbody>{rows.slice(0,all ? rows.length : 3).map(r => <tr key={r.reference}><td data-label="Request ID">{r.reference}</td>
                <td data-label="Items"><b>{r.material}</b><small>{r.quantity}</small></td><td data-label="Date">{date(r.preferredDate)}<small>{r.preferredTime}</small></td>
                <td data-label="Address">{r.address} {r.pinCode}</td><td data-label="Status"><Badge>{status(r)}</Badge></td>
                <td><div className="ac-actions"><button className="ac-button" onClick={() => openDetails(open,r,past ? 'Pickup details' : 'Track Pickup')}>{past ? 'View Details' : 'Track Pickup'}</button>
                    {past ? <Link className="ac-button" to={pathFor('support')}>Contact Support</Link> :
                        <button className="ac-button" onClick={() => open({ title:'Reschedule Pickup',type:'reschedule',record:r })}>Reschedule</button>}</div></td>
            </tr>)}</tbody></table></div>}
    </Panel>;
}
export function Pickups() {
    const { pickups, upcoming, open, reload } = useAccount();
    const next = upcoming[0];
    const past = pickups.filter(r => !upcoming.includes(r)).sort((a,b) => new Date(b.preferredDate) - new Date(a.preferredDate));
    return <>
        <Stats items={[[ 'calendar',upcoming.length,'Upcoming Pickups'],['checkCircle',count(past,'Completed'),'Completed Pickups'],
            ['refresh',pickups.filter(p => p.rescheduled).length,'Rescheduled','amber'],['crossCircle',count(past,'Cancelled'),'Cancelled','red']]} />
        <div className="ac-grid">
            <Panel icon="truck" title="Next Pickup"><NextPickup next={next} /></Panel>
            <Panel icon="pin" title="Pickup Route" action={<Go onClick={reload}>Refresh Status</Go>}>
                {next ? <button className="ac-route" onClick={() => openDetails(open,next,'Track Pickup')}>
                    {['Requested','Pickup Scheduled','In Progress','Completed'].map((step,i) =>
                        <span key={step} data-active={i <= ({ submitted:0, confirmed:1, under_review:2 }[next.status])}><Icon name="checkCircle" />{step}</span>)}
                </button> : <Link to="/pickup" className="ac-button">Request a pickup</Link>}
            </Panel>
        </div>
        <PickupList rows={upcoming} /><PickupList rows={past} past />
    </>;
}
