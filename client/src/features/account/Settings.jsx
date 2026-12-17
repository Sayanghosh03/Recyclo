import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { Badge, date, download, email, Empty, Go, money, Panel, pathFor, phone, Stats, status, useAccount } from './AccountUI';
import { checkDelivery } from '../checkout/delivery';

export function Addresses() {
    const { data, open, save } = useAccount();
    const [message, setMessage] = useState('');
    const [pin, setPin] = useState('');
    function edit(record, action) {
        open({ type: 'addresses', record, action, title: action ? 'Remove Address' : record ? 'Edit Address' : 'Add New Address' });
    }
    return <>
        <section className="ac-banner">
            <span className="ac-avatar"><Icon name="pin" size={33} /></span>
            <div className="ac-grow"><h2>Your Saved Addresses</h2><p>Add, edit or remove addresses. Set a default for faster checkout.</p></div>
            <button className="ac-button primary" onClick={() => edit()}><Icon name="plus" />Add New Address</button>
        </section>
        <div className="ac-grid">{data.addresses.map((a,i) => <section className="ac-panel ac-address" key={a._id}>
            <header><span className="ac-avatar"><Icon name={a.label === 'Home' ? 'home' : a.label === 'Office' ? 'buildings' : 'pin'} size={32} /></span>
                <div className="ac-grow"><h2>{a.name}</h2><span><Icon name="phone" size={17} />{a.phone}</span></div>
                <Badge>{i ? a.label : 'Default (' + a.label + ')'}</Badge></header>
            <p><Icon name="pin" />{a.address} {a.pinCode}</p>
            <div className="ac-row"><button className="ac-button" onClick={() => edit(a)}><Icon name="pencil" size={18} />Edit</button>
                <button className="ac-button" onClick={() => edit(a,'remove')}><Icon name="trash" size={18} />Remove</button>
                <button className="ac-button" disabled={!i} onClick={async () => {
                    try { await save('addresses',{ id:a._id, action:'default' }); setMessage('Default address updated.'); }
                    catch (error) { setMessage(error.message); }
                }}><Icon name="checkCircle" size={18} />{i ? 'Set as Default' : 'Default Address'}</button>
            </div>
        </section>)}</div>
        <div className="ac-banner ac-info"><Icon name="truck" size={32} />
            <div className="ac-grow"><h2>Delivery &amp; Pickup Coverage</h2>
                <p>Check shop delivery below. For collections, request a pickup to confirm your area and time slot.</p></div>
            <Link className="ac-go" to="/pickup">Request Pickup <Icon name="arrow" size={16} /></Link>
        </div>
        <form className="ac-actions" onSubmit={async e => {
            e.preventDefault();
            try { setMessage((await checkDelivery(pin)).message); } catch (error) { setMessage(error.message); }
        }}>
            <input aria-label="Check delivery PIN" placeholder="6-digit Indian PIN" value={pin} onChange={e => setPin(e.target.value)} inputMode="numeric" required pattern="[1-9][0-9]{5}" />
            <button className="ac-button">Check Delivery</button><span role="status">{message}</span>
        </form>
    </>;
}

export function Payments() {
    const { data, open, orders } = useAccount();
    const activity = [...data.transactions, ...orders.filter(r => r.order.paidAt || r.order.upiPaidAt).map(r => ({
        kind: 'Purchase', amount: r.order.totalPaise, date: r.order.paidAt || r.order.upiPaidAt, reference: r.reference, status: 'Completed',
    }))].sort((a,b) => new Date(b.date) - new Date(a.date));
    const sum = kind => money(activity.filter(r => r.kind === kind && r.status === 'Completed').reduce((s,r) => s + r.amount,0));
    function edit(record, action) {
        open({ type:'methods', record, action, title:action ? 'Remove Payment Method' : record ? 'Edit Payment Method' : 'Add Payment Method' });
    }
    return <>
        <div className="ac-grid">
            <Panel title="Saved Payment Methods" icon="paymentCard" action={<button className="ac-button" onClick={() => edit()}><Icon name="plus" size={16} />Add Payment Method</button>}>
                {!data.methods.length && <Empty>No payment methods saved</Empty>}
                {data.methods.map(r => <div className="ac-row" key={r._id}>
                    <span className="ac-brand">{r.kind === 'Bank Account' ? <Icon name="buildings" /> : r.kind}</span>
                    <div className="ac-grow"><b>{r.kind}</b><small>{r.kind === 'UPI' ? r.ending : 'Ending in ' + r.ending}</small></div>
                    <button className="ac-go" onClick={() => edit(r)}><Icon name="pencil" size={16} />Edit</button>
                    <button className="ac-go" onClick={() => edit(r,'remove')}><Icon name="trash" size={16} />Remove</button>
                </div>)}
            </Panel>
            <Panel title="Refund & Payout Summary" icon="rupee" className="ac-pay">
                <Stats items={[[ 'refresh',sum('Refund'),'Refunded'],['paymentCard',sum('Device Payout'),'Payout Received'],
                    ['hourglass',activity.filter(r => r.kind === 'Refund' && r.status === 'Pending').length,'Pending Refunds','amber']]} />
            </Panel>
        </div>
        <Panel title="Recent Payment Activity" icon="file">
            {!activity.length ? <Empty>No payment activity yet</Empty> :
                <div className="ac-table"><table><thead><tr>{['Date','Type','Reference','Order / Request','Amount','Status','Action'].map(t => <th key={t}>{t}</th>)}</tr></thead>
                    <tbody>{activity.map(r => <tr key={r.reference}>
                        <td data-label="Date">{date(r.date)}</td><td data-label="Type">{r.kind}</td><td data-label="Reference">{r.reference}</td><td data-label="Related to">{r.relatedReference || r.reference}</td>
                        <td data-label="Amount"><b>{money(r.amount)}</b></td><td data-label="Status"><Badge>{r.status}</Badge></td>
                        <td><div className="ac-actions">
                            {r.status === 'Completed' ? <button className="ac-button" onClick={() => download(r)}>Download Receipt</button> :
                                <button className="ac-button" onClick={() => open({ type:'ticket', title:'Raise Query', topic:'Refund status', record:r })}>Raise Query</button>}
                            <button className="ac-button" onClick={() => open({ type:'details',title:'Payment Details',record:r })}>View Details</button>
                        </div></td></tr>)}</tbody></table></div>}
        </Panel>
    </>;
}

export function Security() {
    const { user, data, open, save } = useAccount();
    const [all, setAll] = useState(false);
    const [error, setError] = useState('');
    const manage = (action,title) => open({ type:'security', action, title });
    const twoStep = data.twoStep ? 'Enabled' : 'Disabled';
    async function update(path, body) {
        try { setError(''); await save(path,body,body ? 'PATCH' : 'DELETE'); }
        catch (err) { setError(err.message); }
    }
    return <>
        <div className="ac-security-summary">{[
            ['lock',data.password ? 'Password' : 'Google Sign-In', date(data.passwordDate)],
            ['shieldCheck','2-Step Verification',data.password ? twoStep : 'Managed by Google'],
            ['laptop',data.sessions.length + ' Active Session' + (data.sessions.length === 1 ? '' : 's'),'Signed-in devices'],
            ['bell','Security Activity',data.events.length ? date(data.events[0].date,true) : 'No recent events'],
        ].map(([icon,name,desc]) => <div className="ac-banner" key={name}><span className="ac-avatar"><Icon name={icon} size={28} /></span>
            <div><b>{name}</b><small>{desc}</small></div></div>)}</div>
        {error && <p role="alert">{error}</p>}
        <div className="ac-grid ac-security">
            <div>
                <Panel title="Sign-in & Verification" icon="key">
                    {[
                        ['lock',data.password ? 'Password' : 'Google Sign-In',data.password ? 'Use a strong, unique password.' : 'Manage sign-in through Google.',
                            data.password && <button className="ac-button" onClick={() => manage('password','Change Password')}>Change Password</button>],
                        ['mail','Email address',email(user.email)],
                        ['mobile','Mobile number',phone(user.mobile),<button className="ac-button" onClick={() => open({ type:'profile', title:'Edit Profile' })}>Edit Profile</button>],
                        ['shieldCheck','2-Step Verification',data.password ? 'Confirm sign-in using an authenticator app.' : 'Managed by Google',
                            data.password && <button className="ac-button" onClick={() => manage(data.twoStep ? 'disable' : 'enable','2-Step Verification')}>{data.twoStep ? 'Disable' : 'Enable'}</button>],
                        ['key','Backup Recovery Options',data.twoStep ? 'Generate new single-use codes.' : 'Recovery codes are available with two-step verification.',
                            data.twoStep && <button className="ac-button" onClick={() => manage('recovery','Replace recovery codes')}>Manage</button>],
                    ].map(([icon,title,subtitle,action]) => <div className="ac-row" key={title}><span className="ac-avatar"><Icon name={icon} size={26} /></span>
                        <div className="ac-grow"><b>{title}</b><small>{subtitle}</small></div>{action}</div>)}
                </Panel>
                {user.role === 'user' && <section className="ac-panel"><h2>Delete Account</h2><p>Permanently remove your account and saved details.</p>
                    <button className="ac-button danger" onClick={() => manage('delete','Delete Account')}>Delete Account</button></section>}
            </div>
            <div>
                <Panel title="Active Sessions" icon="laptop" action={data.sessions.length > 1 &&
                    <button className="ac-button" onClick={() => update('sessions/others')}>Sign Out All Other Devices</button>}>
                    {data.sessions.map(s => <div className="ac-row" key={s.id || 'current'}><Icon name={/Android|iPhone/.test(s.device) ? 'mobile' : 'laptop'} />
                        <div className="ac-grow"><b>{s.device}</b><small>{date(s.date,true)}</small></div>
                        {s.current ? <Badge>Current Session</Badge> : <button className="ac-button" onClick={() => update('sessions/' + s.id)}>Log Out</button>}</div>)}
                </Panel>
                <Panel title="Recent Security Activity" icon="shieldCheck" action={data.events.length > 3 && <Go onClick={() => setAll(!all)}>{all ? 'Show Less' : 'View All Activity'}</Go>}>
                    {!data.events.length && <Empty>New sign-ins and security changes will appear here.</Empty>}
                    {data.events.slice(0,all ? 20 : 3).map(r => <div key={r._id} className="ac-row"><Icon name="lock" size={18} />
                        <b className="ac-grow">{r.title}</b><small>{date(r.date,true)}</small></div>)}
                </Panel>
                <Panel title="Privacy Preferences" icon="settings">
                    {[['offers','Promotional Email','Offers and Recyclo news'],['orders','Order Updates','Order and delivery status'],['pickups','Pickup Notifications','Scheduled collection reminders']].map(([key,title,desc]) =>
                        <label className="ac-row" key={key}><Icon name={key === 'offers' ? 'mail' : key === 'orders' ? 'package' : 'truck'} />
                            <span className="ac-grow"><b>{title}</b><small>{desc}</small></span>
                            <input type="checkbox" role="switch" checked={data.preferences[key] ?? (key !== 'offers')} onChange={e => update('preferences',{ key,value:e.target.checked })} /></label>)}
                </Panel>
            </div>
        </div>
    </>;
}

const help = [
    ['package','Orders','Order tracking, status and related issues','orders','How do I track an order?','Open My Orders, select your purchase and choose Track Order to see its current status.'],
    ['recycle','Waste Submission','Request approvals and guidelines','waste','How can I check a waste valuation?','Find your request under Waste Submitted. The valuation status changes when the team reviews it.'],
    ['laptop','Electronics Selling','Valuations and device payouts','electronics','When will I receive a device payout?','Check your agreed terms after inspection. For a missing payout, raise a ticket with your selling request ID.'],
    ['truck','Pickups','Schedule or reschedule a pickup','pickups','Can I change my pickup time?','Under Pickup Requests choose Reschedule, then submit your preferred date and time for confirmation.'],
    ['paymentCard','Payments','Invoices, payouts and refunds','payments','How do I report a payment issue?','Raise a ticket with the order reference. Never share card numbers, PINs or one-time passwords.'],
    ['shieldCheck','Account & Security','Profile, password and security','settings','How can I secure my account?','Use Security & Login to update your password, enable two-step verification or sign out another device.'],
];
export function Support() {
    const { tickets, open, reload } = useAccount();
    const { state } = useLocation();
    const [search, setSearch] = useState('');
    const [all, setAll] = useState(false);
    const matches = value => value.toLowerCase().includes(search.trim().toLowerCase());
    const topics = help.filter(row => matches(row.join(' ')));
    const visible = tickets.filter(r => matches([r.reference,r.relatedReference,r.topic,r.message,...(r.replies || []).map(reply => reply.body)].join(' ')))
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    const ticket = topic => open({ type:'ticket',title:'Raise New Ticket',topic });
    return <>
        {state?.createdTicket && <p className="ac-banner" role="status">Ticket {state.createdTicket} submitted. Replies will appear here.</p>}
        <div className="ac-banner ac-help">
            <label className="ac-search"><Icon name="search" /><input type="search" aria-label="Search support" placeholder="Search help articles, tickets, orders and pickups…" value={search} onChange={e => setSearch(e.target.value)} /></label>
            <a className="ac-button" href="https://wa.me/919000056789" target="_blank" rel="noreferrer"><Icon name="message" />Chat with Support</a>
            <button className="ac-button primary" onClick={() => ticket('')}><Icon name="plus" />Raise New Ticket</button>
        </div>
        <div className="ac-security-summary">{[0,3,2,4].map(i =>
            <button className="ac-banner" key={i} onClick={() => ticket(help[i][1])}><Icon name={help[i][0]} size={30} />
                <div className="ac-grow"><b>{help[i][1]} Help</b><small>{help[i][2]}</small></div><Icon name="arrow" size={17} /></button>)}</div>
        <div className="ac-grid ac-wide">
            <Panel title="Your Support Tickets" icon="headset" action={<div className="ac-actions">
                <button className="ac-go" onClick={reload}><Icon name="refresh" size={15} />Refresh</button>
                {visible.length > 4 && <Go onClick={() => setAll(!all)}>{all ? 'Show Less' : 'View All Tickets'}</Go>}
            </div>}>
                {!visible.length ? <Empty>No matching tickets</Empty> : <div className="ac-table"><table><thead><tr>
                    {['Ticket ID','Subject','Related Item','Last Updated','Status'].map(t => <th key={t}>{t}</th>)}</tr></thead>
                    <tbody>{visible.slice(0,all ? visible.length : 4).map(r => <tr key={r.reference}>
                        <td><button className="ac-go" onClick={() => open({ type:'details',title:'Ticket Details',record:r })}>{r.reference}</button></td>
                        <td data-label="Subject">{r.topic}</td><td data-label="Related to">{r.relatedReference || '—'}</td><td data-label="Updated">{date(r.updatedAt,true)}</td><td data-label="Status"><Badge>{status(r)}</Badge></td></tr>)}</tbody></table></div>}
            </Panel>
            <Panel title="Help Center Topics" icon="layers">
                {topics.map(([icon,label,desc,path]) => <Link className="ac-topic" key={label} to={pathFor(path)}><Icon name={icon} />
                    <div className="ac-grow"><b>{label}</b><small>{desc}</small></div><Icon name="chevronRight" size={15} /></Link>)}
                {!topics.length && <Empty>No matching topics</Empty>}
            </Panel>
            <Panel title="Frequently Asked Questions" icon="help" action={<Link className="ac-go" to="/help">View All FAQs →</Link>}>
                {topics.map(([,,,id,q,a]) => <details key={id}><summary>{q}</summary><p>{a}</p></details>)}
            </Panel>
            <Panel title="Contact Options" icon="headset"><div className="ac-options">
                {[['mail','Email','support@recyclo.in','mailto:support@recyclo.in'],['message','WhatsApp','+91 90000 56789','https://wa.me/919000056789'],['phone','Call','1800 120 3727','tel:+9118001203727']].map(([icon,title,value,url]) =>
                    <a key={icon} href={url}><Icon name={icon} size={30} /><b>{title} Support</b><small>{value}</small></a>)}
            </div></Panel>
        </div>
    </>;
}
