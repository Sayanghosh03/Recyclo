import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { paymentMethods, shippingMethods } from '../../../../shared/checkout.mjs';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import OrderProgress from '../../components/common/OrderProgress';
import { productPhoto } from '../products/shopCatalogue';
import { AccountForm } from './AccountForm';
import TicketThread from './TicketThread';

export const tabs = [
    ['dashboard','home','Account Overview','Manage your orders, selling requests, pickups and account details in one place.'],
    ['orders','package','My Orders','View and manage your orders, track deliveries, download invoices and buy again.'],
    ['waste','recycle','Waste Submitted','View and manage all your waste collection and recycling requests.'],
    ['electronics','laptop','Electronics Sold','Track device valuations, selling requests and completed sales.'],
    ['pickups','truck','Pickup Requests','Manage and track your waste and electronics pickups, reschedule and view past requests.'],
    ['quotes','file','Bulk Enquiries','Track material requests and view confirmed quotes.'],
    ['address','pin','Saved Addresses','Manage your pickup and delivery addresses for waste collection, item selling and orders.'],
    ['wishlist','heart','My Wishlist','Review your saved products and add them to your cart.'],
    ['payments','paymentCard','Payments & Refunds','Manage your payment methods, refunds and payout records in one place.'],
    ['settings','shieldCheck','Security & Login','Protect your account, manage sign-in methods and review account security settings.'],
    ['support','headset','Help & Support','Get answers, track support tickets and contact the Recyclo support team.'],
];
export const AccountContext = createContext(null);
export const useAccount = () => useContext(AccountContext);
export const pathFor = id => id === 'dashboard' ? '/account' : '/account?view=' + id;
export const date = (value, time = false) => value ? new Date(value).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', ...(time && { hour: 'numeric', minute: '2-digit' }),
}) : 'To be confirmed';
export const money = value => '₹' + (value / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const email = value => value.replace(/^(.{1,4}).*@/, '$1***@');
export const phone = value => value?.replace(/\d{5}$/, '*****');
export const status = r => ({
    order: { submitted: 'Order placed', under_review: 'Processing', confirmed: 'In Transit', completed: 'Delivered' },
    valuation: { submitted: 'Pending Valuation', under_review: 'Pending Valuation',
        confirmed: ({ confirmed: 'Pickup Scheduled', under_review: 'Pickup in Progress', completed: 'Collected' })[r.pickup?.status] || 'Approved' },
    pickup: { submitted: r.rescheduled ? 'Rescheduled' : 'Requested', confirmed: 'Scheduled', under_review: 'In Progress' },
    quotation: { submitted: 'Submitted', under_review: 'In Discussion', confirmed: 'Confirmed', completed: 'Closed' },
    contact: { submitted: 'Open', confirmed: 'Awaiting Your Reply', under_review: 'In Progress', completed: 'Resolved', cancelled: 'Closed' },
}[r.type]?.[r.status] || (r.status === 'cancelled' ? 'Cancelled' : 'Completed'));

export function Go({ to, children, onClick }) {
    const content = <>{children}<Icon name="arrow" size={16} /></>;
    return to ? <Link className="ac-go" to={pathFor(to)}>{content}</Link> :
        <button className="ac-go" onClick={onClick}>{content}</button>;
}
export function Panel({ title, icon, children, action, className = '' }) {
    return <section className={'ac-panel ' + className}>
        <header><h2><Icon name={icon} size={29} />{title}</h2>{action}</header>{children}
    </section>;
}
export function Stats({ items }) {
    return <div className="ac-stats">{items.map(([icon, number, label, tone]) =>
        <div className="ac-stat" data-tone={tone} key={label}><Icon name={icon} size={34} />
            <div><strong>{number}</strong><span>{label}</span></div></div>)}</div>;
}
export function Badge({ children }) {
    const tone = /cancel|declin/i.test(children) ? 'red' : /pending|process|await|request|open|discussion|submitted|progress/i.test(children) ? 'amber' : '';
    return <span className="ac-badge" data-tone={tone}><Icon name={tone === 'red' ? 'crossCircle' : tone ? 'hourglass' : /transit|pickup/i.test(children) ? 'truck' : 'checkCircle'} size={16} />{children}</span>;
}
export function Thumb({ line, item }) {
    const { products } = useAccount();
    const p = line && products.find(p => String(p.id) === line.productId || p._id === line.productId);
    const name = item?.productName || item?.material || line?.name || '';
    const file = [['copper','guide/waste-copper'],['board','circuit-boards'],['plastic','plastics'],['laptop','laptop'],['phone','smartphone'],['desktop','desktop'],['scrap','electronic-scrap']].find(([key]) => name.toLowerCase().includes(key))?.[1];
    return <img className={line ? 'ac-thumb ac-order-thumb' : 'ac-thumb'}
        src={p ? productPhoto(p, 'listing') : '/images/sell/' + (file || 'other-scrap') + '.webp'} alt="" />;
}
export function Empty({ children }) {
    return <p className="ac-empty">{children}</p>;
}

export function download(record, title = 'Receipt') {
    const lines = ['Recyclo', title, record.reference, date(record.date || record.createdAt), record.type ? status(record) : record.status,
        record.relatedReference, record.productName || record.material, record.quantity];
    if (record.order?.totalPaise) {
        for (const line of record.order.lines) lines.push(line.name + ' × ' + line.quantity + ' — ' + money(line.totalPaise));
        lines.push('Shipping ' + money(record.order.shippingPaise || 0), 'Total ' + money(record.order.totalPaise), record.address, record.pinCode);
    }
    if (record.amount) lines.push(record.kind + ' ' + money(record.amount));
    if (record.estimatedPaise != null) lines.push('Estimated value ' + money(record.estimatedPaise));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.filter(Boolean).join('\n')], { type: 'text/plain;charset=utf-8' }));
    a.download = title + '-' + record.reference + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function TicketReply({ record }) {
    const { save, open } = useAccount();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function submit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            const result = await save('tickets/' + record._id + '/replies', { message: form.elements.message.value }, 'POST');
            form.reset();
            open({ type: 'details', title: 'Ticket Details', record: result.record });
        } catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
    }
    return <form onSubmit={submit}>
        <label>Reply to support<textarea name="message" maxLength={1200} rows={3} required /></label>
        {error && <p role="alert">{error}</p>}
        <button className="ac-button primary" disabled={busy}>{busy ? 'Posting…' : 'Post reply'}</button>
    </form>;
}

export function AccountDialog({ dialog }) {
    const ref = useRef();
    const { open, logout } = useAccount();
    const [codes, setCodes] = useState();
    const close = () => codes ? logout() : open(null);
    useEffect(() => {
        const el = ref.current;
        el.showModal();
        return () => el.close();
    }, []);
    const r = dialog.record;
    return <dialog ref={ref} className={'ac-modal' + (r?.type === 'order' ? ' ac-order-modal' : '')} aria-labelledby="ac-title" onCancel={close}>
        <header><h2 id="ac-title">{codes ? 'Save your recovery codes' : dialog.title}</h2>
            <button aria-label="Close" onClick={close}><Icon name="close" /></button></header>
        {codes ? <><p>Keep these single-use codes somewhere safe. You’ll need to sign in again.</p>
            {codes.map(code => <code key={code}>{code}</code>)}<button className="ac-button primary" onClick={close}>I’ve saved the codes</button></> :
            dialog.type === 'details' ? <>
                <strong>{r.reference} · {date(r.createdAt || r.date)}</strong>
                {r.type === 'order' ? <OrderProgress status={r.status} /> : <Badge>{r.type ? status(r) : r.status}</Badge>}
                {r.type !== 'order' && (r.topic || r.kind || r.relatedReference) && <p>{[r.topic || r.kind, r.relatedReference].filter(Boolean).join(' · ')}</p>}
                {r.order?.lines?.map(line => <p key={line.productId}>{line.name} × {line.quantity} · {money(line.totalPaise)}</p>)}
                {r.order?.totalPaise && <>
                    <p>{shippingMethods.find(option => option.id === r.order.shippingMethod)?.label || 'Shipping'} · {money(r.order.shippingPaise || 0)}</p>
                    {r.order.discountPaise > 0 && <p>Saved {money(r.order.discountPaise)} {r.order.couponCode && 'including coupon ' + r.order.couponCode}</p>}
                    <p>Order total {money(r.order.totalPaise)} · {paymentMethods.find(option => option.id === r.order.paymentMethod)?.label || r.order.paymentMethod}</p>
                    {(r.order.paidAt || r.order.upiPaidAt) && <p>Payment received</p>}
                    {r.order.directUpi && !r.order.upiPaidAt && r.status !== 'cancelled' &&
                        <Link className="ac-button primary" to={'/tracking?type=order&code=' + encodeURIComponent(r.reference)}>View UPI payment</Link>}
                </>}
                {r.amount && <p>{money(r.amount)}</p>}
                {(r.productName || r.material) && <p>{r.productName || r.material} {r.quantity}</p>}
                {r.estimatedPaise != null && <strong>{r.type === 'quotation' ? 'Quote' : 'Estimated value'} {money(r.estimatedPaise)}</strong>}
                {r.preferredDate && <p>{date(r.preferredDate)} · {r.preferredTime}</p>}
                {(r.address || r.pinCode) && <p>{r.address} {r.pinCode}</p>}{r.message && <p>{r.message}</p>}
                {r.type === 'contact' && <TicketThread replies={r.replies} />}
                {r.updatedAt && <small>Last updated {date(r.updatedAt, true)}</small>}
                {r.type === 'contact' ? r.canReply && <TicketReply record={r} /> :
                    <button className="ac-button" onClick={() => open({ type: 'ticket', title: 'Raise New Ticket', record: r })}>Ask about this {r.type === 'quotation' ? 'quote' : r.type || 'payment'}</button>}
            </> : <AccountForm dialog={dialog} setCodes={setCodes} />}
    </dialog>;
}
