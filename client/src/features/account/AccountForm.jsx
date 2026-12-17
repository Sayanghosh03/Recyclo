import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { indiaDate } from '../../../../shared/indiaDate.mjs';
import { pathFor, useAccount } from './AccountUI';
import DeliveryAddressFields from '../checkout/DeliveryAddressFields';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export function AccountForm({ dialog, setCodes }) {
    const { type, record, action } = dialog;
    const { user, data, save, open, logout, reload } = useAccount();
    const { token } = useAuth();
    const navigate = useNavigate();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [setup, setSetup] = useState();
    const [kind, setKind] = useState(record?.kind || 'UPI');
    async function submit(event) {
        event.preventDefault();
        if (pending) return;
        const body = Object.fromEntries(new FormData(event.currentTarget));
        setPending(true);
        setError('');
        try {
            if (type === 'ticket') {
                const result = await apiRequest('/requests/contact', { token, method: 'POST', body: JSON.stringify({
                    ...body, name: user.name, email: user.email, phone: user.mobile,
                }) });
                reload();
                navigate(pathFor('support'), { state: { createdTicket: result.reference } });
            } else if (type === 'security') {
                if (!data.password) {
                    const { signInWithGoogle } = await import('../auth/providerAuth');
                    body.idToken = (await signInWithGoogle()).idToken;
                }
                if (body.newPassword && body.newPassword !== body.repeat) throw new Error('Passwords do not match.');
                if (setup) body.setup = setup.setup;
                const result = await save('security/' + action, body, action === 'delete' ? 'DELETE' : 'POST');
                if (result.setup) return setSetup(result);
                if (result.codes) return setCodes(result.codes);
                if (result.signOut) return logout();
            } else if (type === 'reschedule') {
                await save('pickups/' + encodeURIComponent(record.reference), body);
            } else {
                await save(type, { ...body, action, id: record?._id });
            }
            open(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setPending(false);
        }
    }
    const destructive = action === 'delete' || action === 'remove';
    return <form onSubmit={submit}>
        {action === 'remove' ? <p>Remove {record.label || record.kind} from your saved {type === 'methods' ? 'payment methods' : 'addresses'}?</p> : <>
            {type === 'addresses' && <>
                <label>Address type<select name="label" defaultValue={record?.label}><option>Home</option><option>Office</option><option>Other</option></select></label>
                <DeliveryAddressFields address={{ name: user.name, phone: user.mobile, email: user.email, ...record }} />
            </>}
            {type === 'profile' && <>
                <label>Full name<input name="name" defaultValue={user.name} required maxLength={160} /></label>
                <label>Email<input value={user.email} readOnly /></label>
                <label>Mobile number<input type="tel" name="mobile" defaultValue={user.mobile} required readOnly={!data.password} /></label>
                {data.password && <label>Current password to change mobile number<input name="password" type="password" autoComplete="current-password" /></label>}
                {user.accountType === 'business' && <label>Company<input name="companyName" defaultValue={user.companyName} maxLength={160} required /></label>}
            </>}
            {type === 'methods' && <>
                <p>Save a payment reference for your records. Enter only masked details. Payments are authorised at checkout.</p>
                <label>Method<select name="kind" value={kind} onChange={e => setKind(e.target.value)}>
                    <option>UPI</option><option>Visa</option><option>Mastercard</option><option>Bank Account</option></select></label>
                <label>{kind === 'UPI' ? 'Masked UPI ID' : 'Last four digits'}<input name="ending" key={kind} autoComplete="off"
                    defaultValue={record?.kind === kind ? record.ending : ''} maxLength={kind === 'UPI' ? 33 : 4}
                    placeholder={kind === 'UPI' ? 'abc***@bank' : '1234'} required /></label>
            </>}
            {type === 'ticket' && <>
                <label>Subject<input name="topic" required maxLength={120} defaultValue={dialog.topic} /></label>
                <label>Order or request ID (optional)<input name="relatedReference" maxLength={80} defaultValue={record?.type ? record.reference : record?.relatedReference || record?.reference} /></label>
                <label>How can we help?<textarea name="message" required maxLength={1200} rows={5} /></label>
            </>}
            {type === 'reschedule' && <>
                <p>We’ll review your new pickup time and confirm availability.</p>
                <label>Preferred date<input type="date" name="date" required min={indiaDate(1)} /></label>
                <label>Time slot (IST)<select name="time"><option>10 AM – 1 PM</option><option>2 PM – 5 PM</option></select></label>
            </>}
            {type === 'security' && <>
                {action === 'delete' ? <p>This permanently deletes your account, saved details, private history and reviews. Submitted orders and service requests are retained for fulfilment. This cannot be undone.</p> :
                    <p>For your protection, you’ll be signed out on all devices after this change.</p>}
                {data.password ? <label>Current password<input type="password" name="password" autoComplete="current-password" required /></label>
                    : <p>Confirm your identity with Google to continue.</p>}
                {action === 'password' && <>
                    <label>New password<input type="password" name="newPassword" autoComplete="new-password" required minLength={8} /></label>
                    <label>Confirm password<input type="password" name="repeat" autoComplete="new-password" required /></label>
                </>}
                {setup && <><p>Scan with your authenticator app or enter this key manually.</p>
                    <img src={setup.qr} alt="Authenticator setup QR code" /><code>{setup.secret}</code></>}
                {(data.twoStep || setup) && <label>{setup ? 'Authenticator code' : 'Authenticator or recovery code'}<input name="code" autoComplete="one-time-code" required /></label>}
                {action === 'delete' && <label>Type DELETE to confirm<input name="confirmation" pattern="DELETE" required autoComplete="off" /></label>}
            </>}
        </>}
        {error && <p role="alert">{error}</p>}
        <div className="ac-actions"><button type="button" className="ac-button" onClick={() => open(null)}>Cancel</button>
            <button disabled={pending} className={'ac-button ' + (destructive ? 'danger' : 'primary')}>
                {pending ? 'Saving…' : action === 'delete' ? 'Delete Account' : action === 'remove' ? 'Remove' :
                    type === 'ticket' ? 'Submit Ticket' : action === 'enable' && !setup ? 'Set up authenticator' : 'Save Changes'}
            </button></div>
    </form>;
}
