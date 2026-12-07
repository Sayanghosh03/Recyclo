import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import BrandMark from '../../components/layout/BrandMark';
import { submitCredentials } from '../../services/authService';
import './auth-dialog.css';

const providerConfigured = Boolean(import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN && import.meta.env.VITE_FIREBASE_PROJECT_ID);
const shortLayout = '(max-width: 760px) and (max-height: 725px), (max-height: 710px)';

function Field({ label, className = '', icon, ...props }) {
    return <label className={`auth-field ${className}`}>
        <span>{icon && <Icon name={icon} size={17} />}{label}</span>
        <input required {...props} />
    </label>;
}

function Password({ confirmation = false, registering }) {
    const [visible, setVisible] = useState(false);
    const label = confirmation ? 'Confirm password' : 'Password';
    return <div className="auth-password">
        <Field label={label} icon="lock" name={confirmation ? 'confirmPassword' : 'password'}
            type={visible ? 'text' : 'password'} autoComplete={registering ? 'new-password' : 'current-password'}
            placeholder={confirmation ? 'Repeat password' : registering ? 'At least 8 characters' : 'Enter your password'}
            minLength={registering ? 8 : undefined} maxLength={registering ? 72 : undefined} />
        <button type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            onClick={() => setVisible(value => !value)}><Icon name={visible ? 'eye' : 'eyeOff'} size={19} /></button>
    </div>;
}

function RegistrationFields({ accountType, setAccountType, identity, profileOnly, credentialsOnly, onBack }) {
    return <>
        <div className="auth-profile-fields" hidden={credentialsOnly}>
            <fieldset className="auth-account-types">
                <legend>I want to register as</legend>
                <div>{[['individual', 'Individual Customer', 'user'], ['business', 'Business Association', 'buildings']].map(([type, label, icon]) =>
                    <label key={type} className="auth-account-choice">
                        <input type="radio" name="accountType" value={type} checked={accountType === type}
                            onChange={() => setAccountType(type)} />
                        <Icon name={icon} size={18} /><span>{label}</span>
                    </label>)}</div>
            </fieldset>
            <div className="auth-fields">
                <Field label="First name" icon="user" name="firstName" autoComplete="given-name" placeholder="First name" maxLength={80} />
                <Field label="Last name" icon="user" name="lastName" autoComplete="family-name" placeholder="Last name" maxLength={80} />
                {accountType === 'business' && <Field className="auth-wide" label="Company / Association Name" icon="buildings"
                    name="companyName" autoComplete="organization" placeholder="Company or association name" maxLength={160} />}
                <Field key={identity?.email || 'account-email'} label="Email address" icon="mail" name="email" type="email" autoComplete="email"
                    placeholder="Your email address" maxLength={254} defaultValue={identity?.email} readOnly={Boolean(identity?.email)} />
                <Field label="Mobile number" icon="phone" name="mobile" type="tel" autoComplete="tel"
                    placeholder="Your mobile number" maxLength={25} defaultValue={identity?.phoneNumber} readOnly={Boolean(identity?.phoneNumber)} />
            </div>
        </div>
        {!profileOnly && <>
            {credentialsOnly && <button className="auth-edit-details" type="button" onClick={onBack}>← Edit account details</button>}
            {!identity && <div className="auth-fields"><Password registering /><Password registering confirmation />
                <small className="auth-wide auth-password-hint">Use at least 8 characters, including a letter and a number.</small></div>}
            <label className="auth-checkbox">
                <input type="checkbox" name="terms" required />
                <span>I agree to the <Link to="/terms" target="_blank">Terms and Conditions</Link> and <Link to="/privacy" target="_blank">Privacy Policy</Link>.</span>
            </label>
        </>}
    </>;
}

export default function AuthDialog({ initialMode = 'login', onDismiss, onSignIn }) {
    const [mode, setMode] = useState(initialMode);
    const [accountType, setAccountType] = useState('individual');
    const [rememberMe, setRememberMe] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [identity, setIdentity] = useState(null);
    const [short, setShort] = useState(() => window.matchMedia(shortLayout).matches);
    const [detailsComplete, setDetailsComplete] = useState(false);
    const dialogRef = useRef(null);
    const formScrollRef = useRef(null);
    const requestRef = useRef(null);
    const registering = mode === 'register';
    const profileOnly = registering && short && !detailsComplete;
    const credentialsOnly = registering && short && detailsComplete;
    const title = registering ? 'Create Your Account' : 'Welcome back';

    useEffect(() => {
        const dialog = dialogRef.current;
        const previousOverflow = document.body.style.overflow;
        const layout = window.matchMedia(shortLayout);
        const resize = event => setShort(event.matches);
        layout.addEventListener('change', resize);
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        return () => {
            requestRef.current?.abort();
            layout.removeEventListener('change', resize);
            dialog.close();
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    useEffect(() => {
        formScrollRef.current.scrollTop = 0;
    }, [mode, detailsComplete]);

    function showMode(nextMode) {
        if (nextMode === mode) return;
        setMode(nextMode);
        setError('');
        setIdentity(null);
        setDetailsComplete(false);
    }

    async function run(action) {
        if (requestRef.current) return;
        const controller = new AbortController();
        requestRef.current = controller;
        setPending(true);
        setError('');
        try {
            await action(controller.signal);
        } catch (failure) {
            if (!controller.signal.aborted) setError(failure.message || 'Please try again.');
        } finally {
            requestRef.current = null;
            if (!controller.signal.aborted) setPending(false);
        }
    }

    function finish(result) {
        onSignIn({ ...result, rememberMe });
    }

    async function exchange(providerIdentity, signal) {
        const result = await submitCredentials('provider', { idToken: providerIdentity.idToken }, signal);
        if (signal.aborted) return;
        if (result.needsProfile) {
            setIdentity(providerIdentity);
            setDetailsComplete(false);
            setMode('register');
        } else {
            finish(result);
        }
    }

    function continueWithGoogle() {
        run(async signal => {
            if (!providerConfigured) throw new Error('Google sign-in is currently unavailable. Use your email or phone and password.');
            const { signInWithGoogle } = await import('./providerAuth');
            const providerIdentity = await signInWithGoogle();
            if (!signal.aborted) await exchange(providerIdentity, signal);
        });
    }

    function submit(event) {
        event.preventDefault();
        if (profileOnly) {
            setError('');
            setDetailsComplete(true);
            return;
        }
        const fields = Object.fromEntries(new FormData(event.currentTarget));
        if (registering && !identity &&
            (!/[a-z]/i.test(fields.password) || !/\d/.test(fields.password) || fields.password !== fields.confirmPassword)) {
            setError(fields.password === fields.confirmPassword ? 'Use a letter and a number in your password.' : 'Passwords do not match.');
            return;
        }
        delete fields.confirmPassword;
        run(async signal => {
            const method = identity ? 'provider' : registering ? 'register' : 'login';
            if (identity) fields.idToken = identity.idToken;
            const result = await submitCredentials(method, fields, signal);
            if (!signal.aborted) finish(result);
        });
    }

    return <dialog ref={dialogRef} className="auth-dialog" aria-labelledby="auth-title"
        onCancel={event => { event.preventDefault(); onDismiss(); }}
        onClick={event => { if (event.target === dialogRef.current) onDismiss(); }}>
        <div className="auth-content">
            <button className="auth-close" type="button" aria-label="Close account dialog" onClick={onDismiss}><Icon name="close" size={18} /></button>
            <section className="auth-form-panel" data-mode={mode}>
                <header className="auth-header">
                    <div className="auth-brand"><BrandMark /><span>Recyclo</span></div>
                    <div className="auth-heading">
                        <h2 id="auth-title">{title}<Icon name="leaf" size={25} /></h2>
                        <p>{registering ? 'Join Recyclo and give electronics a second life.' : 'Sign in to continue your journey with Recyclo.'}</p>
                    </div>
                    <div className="auth-mode-tabs" role="group" aria-label="Account access">
                        <button type="button" disabled={pending} aria-pressed={!registering} onClick={() => showMode('login')}>
                            <Icon name="signIn" size={16} /> Sign In
                        </button>
                        <button type="button" disabled={pending} aria-pressed={registering} onClick={() => showMode('register')}>
                            <Icon name="user" size={16} /> Create Account
                        </button>
                    </div>
                </header>
                <div className="auth-form-scroll" ref={formScrollRef}>
                    <div className="auth-main" key={mode}>
                        <form className="auth-form" onSubmit={submit}>
                            {registering ? <RegistrationFields accountType={accountType} setAccountType={setAccountType} identity={identity}
                                profileOnly={profileOnly} credentialsOnly={credentialsOnly} onBack={() => { setError(''); setDetailsComplete(false); }} />
                                : <>
                                    <Field label="Email or phone number" name="identifier" icon="mail" type="text"
                                        autoComplete="username" autoCapitalize="none" spellCheck={false}
                                        placeholder="Enter your email or phone number" />
                                    <Password />
                                    <div className="auth-form-options">
                                        <label className="auth-checkbox"><input type="checkbox" checked={rememberMe}
                                            onChange={event => setRememberMe(event.target.checked)} /><span>Remember me</span></label>
                                        <Link to="/contact#support-contact-form" state={{ message: 'I need help recovering my Recyclo account.' }}
                                            onClick={onDismiss}>Forgot password?</Link>
                                    </div>
                                </>}
                            {error && <p className="auth-error" role="alert">{error}</p>}
                            <button className="auth-submit-button" disabled={pending}>
                                {!pending && <Icon name={profileOnly ? 'arrow' : registering ? 'user' : 'signIn'} size={19} />}
                                {pending ? 'Please wait…' : profileOnly ? 'Continue' : registering ? 'Create Account' : 'Sign In'}
                            </button>
                        </form>
                        {!identity && !credentialsOnly && <>
                            <div className="auth-divider">or</div>
                            <button type="button" className="auth-google-button" disabled={pending} onClick={continueWithGoogle}>
                                <img src="/images/account/google-signin.svg" alt="" />Continue with Google
                            </button>
                        </>}
                    </div>
                </div>
            </section>
            <aside className="auth-image-panel">
                <img src="/images/account/recycling-popup.webp" alt="Recyclo electronic recycling" />
                <div className="auth-image-overlay">
                    <h2>Give Electronics a Second Life.</h2>
                    <p>Repair, reuse, recycle, and make a positive difference with Recyclo.</p>
                </div>
            </aside>
        </div>
    </dialog>;
}
