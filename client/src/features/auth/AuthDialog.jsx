import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/common/Icon';
import { submitCredentials } from '../../services/authService';
import './auth-dialog.css';

export default function AuthDialog({ initialMode, onDismiss, onSignIn }) {
    const [mode, setMode] = useState(initialMode);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const dialogRef = useRef(null);
    const request = useRef(null);
    const backdropPressed = useRef(false);
    const registering = mode === 'register';

    useEffect(() => {
        const dialog = dialogRef.current;
        const opener = document.activeElement;
        const { style } = document.body;
        const originalOverflow = style.overflow;
        dialog.showModal();
        style.overflow = 'hidden';

        return () => {
            request.current?.abort();
            dialog.close();
            style.overflow = originalOverflow;
            const returnTarget = opener?.isConnected ? opener : document.querySelector('.site-account-trigger');
            returnTarget?.focus({ preventScroll: true });
        };
    }, []);

    async function submit(event) {
        event.preventDefault();
        if (request.current) return;
        const controller = new AbortController();
        request.current = controller;
        setError('');
        setPending(true);

        try {
            const values = Object.fromEntries(new FormData(event.currentTarget));
            const result = await submitCredentials(mode, values, controller.signal);
            if (!controller.signal.aborted) onSignIn(result);
        } catch (err) {
            if (!controller.signal.aborted) setError(err.message);
        } finally {
            request.current = null;
            if (!controller.signal.aborted) setPending(false);
        }
    }

    return <dialog ref={dialogRef} className="auth-dialog" aria-labelledby="auth-title"
        onCancel={event => {
            event.preventDefault();
            onDismiss();
        }}
        onPointerDown={event => { backdropPressed.current = event.target === event.currentTarget; }}
        onClick={event => {
            if (backdropPressed.current && event.target === event.currentTarget) onDismiss();
        }}>
        <button className="auth-close" type="button" aria-label="Close sign-in" onClick={onDismiss}>
            <Icon name="close" size={21} />
        </button>
        <div className="auth-card">
            <div className="auth-form-panel">
                <div className="brand"><img src="/logo.svg" alt="" /> Recyclo</div>
                <h2 id="auth-title">{registering ? 'Create your account' : 'Welcome back'}</h2>
                <p>{registering ? 'Buy or sell with a Recyclo account.' : 'Sign in to your Recyclo account.'}</p>
                <div className="auth-modes" role="group" aria-label="Account options">
                    {['login', 'register'].map(option => <button type="button" key={option}
                        disabled={pending} aria-pressed={mode === option}
                        onClick={() => { setMode(option); setError(''); }}>
                        {option === 'login' ? 'Sign in' : 'Create account'}
                    </button>)}
                </div>
                <form className="site-form auth-form" data-mode={mode} aria-busy={pending} onSubmit={submit}>
                    {registering && <label>Name<input name="name" autoComplete="name" placeholder="Your name" required /></label>}
                    <label>Email address<input name="email" type="email" autoComplete="email" placeholder="Your email address" required /></label>
                    <label>Password<input name="password" type="password" autoComplete={registering ? 'new-password' : 'current-password'}
                        placeholder={registering ? 'At least 8 characters' : 'Your password'} minLength={8} required /></label>
                    {error && <p className="demo-note" role="alert">{error}</p>}
                    <button className="auth-submit" disabled={pending} type="submit">
                        {pending ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
                        <Icon name="arrow" size={18} />
                    </button>
                </form>
            </div>
            <aside className="auth-story">
                <h3>Give electronics a second life.</h3>
                <p>Trade in old equipment, buy refurbished devices, or source recovered materials.</p>
                <img src="/images/account/recycling-popup.webp" alt="Two recycling workers collecting used electronics"
                    width="1536" height="1024" decoding="async" />
            </aside>
        </div>
    </dialog>;
}
