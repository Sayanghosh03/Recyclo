import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import PageHero from '../components/layout/PageHero';

function AddressForm({ address, onSave }) {
    const [pending, setPending] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');

    async function submit(event) {
        event.preventDefault();
        if (pending) return;
        const addressValue = new FormData(event.currentTarget).get('address');
        setPending(true);
        setError('');
        setSaved(false);
        try {
            await onSave(addressValue);
            setSaved(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setPending(false);
        }
    }

    return <form className="site-form" onSubmit={submit}>
        <label>Address<textarea name="address" autoComplete="street-address" rows={4} maxLength={500}
            defaultValue={address} disabled={pending} onChange={() => { setSaved(false); setError(''); }} /></label>
        <button className="lime" type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save address'}</button>
        {saved && <p role="status">Address saved.</p>}
        {error && <p role="alert">{error}</p>}
    </form>;
}

export default function Account({ user, checkingSession, onSignOut, onSaveAddress }) {
    const [params, setParams] = useSearchParams();
    const showAddress = params.get('view') === 'address';

    if (!checkingSession && !user) {
        const authMode = params.get('mode') === 'register' ? 'register' : 'login';
        return <Navigate to="/" replace state={{ authMode, accountView: params.get('view') }} />;
    }

    function signOut() {
        onSignOut();
        setParams({}, { replace: true });
    }

    return <div className="account-page">
        <PageHero eyebrow="Account" title={showAddress ? 'My Address' : user ? 'Welcome, ' + user.name + '.' : 'Your Recyclo account.'} />
        <section className="shell page-section">
            {checkingSession ? <p role="status">Checking your account…</p> : showAddress ? (
                <AddressForm key={user.id} address={user.address} onSave={onSaveAddress} />
            ) : <div className="account-card">
                <h2>{user.email}</h2>
                <button className="outline-green" onClick={signOut}>Sign out</button>
            </div>}
        </section>
    </div>;
}
