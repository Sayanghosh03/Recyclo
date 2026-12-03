import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api';
import PageHero from './PageHero';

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

export default function Account({ user, checkingSession, onSignIn, onSignOut, onSaveAddress }) {
    const [params, setParams] = useSearchParams();
    const showAddress = params.get('view') === 'address';
    const mode = params.get('mode') === 'register' ? 'register' : 'login';
    const [pending, setPending] = useState(false);
    const [error, setError] = useState(null);
    const request = useRef(null);

    useEffect(() => () => request.current?.abort(), []);

    async function submit(event) {
        event.preventDefault();
        if (request.current || checkingSession) return;
        const values = Object.fromEntries(new FormData(event.currentTarget));
        const controller = new AbortController();
        request.current = controller;
        setError(null);
        setPending(true);
        try {
            const result = await apiRequest('/auth/' + mode, {
                signal: controller.signal,
                method: 'POST',
                body: JSON.stringify(values),
            });
            if (!controller.signal.aborted) onSignIn(result);
        } catch (err) {
            if (!controller.signal.aborted) setError({ mode, message: err.message });
        } finally {
            if (request.current === controller) {
                request.current = null;
                if (!controller.signal.aborted) setPending(false);
            }
        }
    }

    function signOut() {
        request.current?.abort();
        request.current = null;
        setPending(false);
        onSignOut();
        setParams({}, { replace: true });
    }

    return <div className="account-page">
        <PageHero eyebrow="Account" title={showAddress ? 'My Address' : user ? 'Welcome, ' + user.name + '.' : 'Your Recyclo account.'} />
        <section className="shell page-section">
            {checkingSession ? <p role="status">Checking your account…</p> : user && showAddress ? (
                <AddressForm key={user.id} address={user.address} onSave={onSaveAddress} />
            ) : user ? <div className="account-card">
                <h2>{user.email}</h2>
                <button className="outline-green" onClick={signOut}>Sign out</button>
            </div> : <>
                <div className="hero-actions">
                    {['login', 'register'].map(option => <button type="button" className={mode === option ? 'lime' : 'outline-green'}
                        key={option} disabled={pending} aria-pressed={mode === option}
                        onClick={() => {
                            setParams(current => {
                                const next = new URLSearchParams(current);
                                if (option === 'register') next.set('mode', 'register');
                                else next.delete('mode');
                                return next;
                            }, { replace: true });
                            setError(null);
                        }}>{option === 'login' ? 'Sign in' : 'Create account'}</button>)}
                </div>
                <form className="site-form" onSubmit={submit}>
                    {mode === 'register' && <label>Name<input name="name" autoComplete="name" required /></label>}
                    <label>Email<input name="email" type="email" autoComplete="email" required /></label>
                    <label>Password<input name="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength={8} required /></label>
                    {error?.mode === mode && <p className="demo-note" role="alert">{error.message}</p>}
                    <button className="lime" disabled={pending} type="submit">{pending ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
                </form>
            </>}
        </section>
    </div>;
}
