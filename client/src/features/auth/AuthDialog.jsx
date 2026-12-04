import { useEffect, useRef, useState } from 'react';
import BrandMark from '../../components/layout/BrandMark';
import { submitCredentials } from '../../services/authService';
import './auth-dialog.css';

export default function AuthDialog({ initialMode, onDismiss, onSignIn }) {
    const [mode, setMode] = useState(initialMode || 'login');
    const [accountType, setAccountType] = useState('individual');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');

    const dialogRef = useRef(null);
    const requestRef = useRef(null);

    const registering = mode === 'register';

    useEffect(() => {
        const dialog = dialogRef.current;
        const previousOverflow = document.body.style.overflow;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        document.body.style.overflow = 'hidden';

        return () => {
            requestRef.current?.abort();

            if (dialog?.open) {
                dialog.close();
            }

            document.body.style.overflow = previousOverflow;
        };
    }, []);

    function showMode(nextMode) {
        setMode(nextMode);
        setError('');
        setShowPassword(false);
        setShowConfirmPassword(false);
    }

    function handleSocialLogin(provider) {
        setError(
            `${provider} sign-in is not connected yet. Please sign in using your email or mobile number.`
        );
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (pending) return;

        const form = event.currentTarget;
        const formData = new FormData(form);
        const values = Object.fromEntries(formData.entries());

        setError('');

        if (registering) {
            if (values.password !== values.confirmPassword) {
                setError('Passwords do not match.');
                return;
            }

            if (!values.terms) {
                setError('Please accept the Terms and Conditions.');
                return;
            }

            // Keep the original form fields and also provide common
            // name/email fields for the existing authentication service.
            values.name = `${values.firstName} ${values.lastName}`.trim();
            values.email = values.identifier;
            values.accountType = accountType;

            if (accountType === 'individual') {
                delete values.companyName;
            }
        } else {
            // Keep identifier for services that support email/mobile login,
            // and also provide email for services expecting the old field.
            values.email = values.identifier;
        }

        const controller = new AbortController();
        requestRef.current = controller;

        try {
            setPending(true);

            const result = await submitCredentials(
                mode,
                values,
                controller.signal
            );

            if (!controller.signal.aborted) {
                onSignIn({
                    ...result,
                    rememberMe,
                });
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                setError(
                    err.message || 'Something went wrong. Please try again.'
                );
            }
        } finally {
            if (requestRef.current === controller) {
                requestRef.current = null;
            }

            if (!controller.signal.aborted) {
                setPending(false);
            }
        }
    }

    return (
        <dialog
            className="auth-dialog"
            ref={dialogRef}
            aria-labelledby="auth-title"
            onCancel={(event) => {
                event.preventDefault();
                onDismiss();
            }}
            onClick={(event) => {
                if (event.target === dialogRef.current) {
                    onDismiss();
                }
            }}
        >
            <div className="auth-modal">
                <button
                    type="button"
                    className="auth-close"
                    aria-label="Close"
                    onClick={onDismiss}
                >
                    ×
                </button>

                <div className="auth-content">
                    <section className="auth-form-panel">
                        <div className="auth-brand">
                            <BrandMark />
                            <span>Recyclo</span>
                        </div>

                        <div className="auth-heading">
                            <h2 id="auth-title">
                                {registering
                                    ? 'Create Your Account'
                                    : 'Welcome Back!'}
                            </h2>

                            <p>
                                {registering
                                    ? 'Join Recyclo and be a part of a smarter electronic future.'
                                    : 'Sign in to continue your journey with Recyclo.'}
                            </p>
                        </div>

                        <div className="auth-mode-tabs">
                            <button
                                type="button"
                                className={!registering ? 'active' : ''}
                                aria-pressed={!registering}
                                disabled={pending}
                                onClick={() => showMode('login')}
                            >
                                Sign In
                            </button>

                            <button
                                type="button"
                                className={registering ? 'active' : ''}
                                aria-pressed={registering}
                                disabled={pending}
                                onClick={() => showMode('register')}
                            >
                                Create Account
                            </button>
                        </div>

                        {registering && (
                            <div className="auth-account-types">
                                <p className="auth-section-label">
                                    I want to register as
                                </p>

                                <div className="auth-account-options">
                                    <button
                                        type="button"
                                        className={
                                            accountType === 'individual'
                                                ? 'selected'
                                                : ''
                                        }
                                        aria-pressed={accountType === 'individual'}
                                        onClick={() =>
                                            setAccountType('individual')
                                        }
                                    >
                                        <span className="account-type-icon">
                                            👤
                                        </span>
                                        <span>Individual Customer</span>
                                    </button>

                                    <button
                                        type="button"
                                        className={
                                            accountType === 'business'
                                                ? 'selected'
                                                : ''
                                        }
                                        aria-pressed={accountType === 'business'}
                                        onClick={() =>
                                            setAccountType('business')
                                        }
                                    >
                                        <span className="account-type-icon">
                                            🏢
                                        </span>
                                        <span>Business Association</span>
                                    </button>
                                </div>
                            </div>
                        )}

                        {!registering && (
                            <>
                                <div className="auth-social-section">
                                    <button
                                        type="button"
                                        className="auth-social-button"
                                        onClick={() =>
                                            handleSocialLogin('Google')
                                        }
                                    >
                                        <img
                                            className="auth-google-symbol"
                                            src="/images/account/google-signin.svg"
                                            alt=""
                                        />
                                        <span>Continue with Google</span>
                                    </button>

                                    <button
                                        type="button"
                                        className="auth-social-button"
                                        onClick={() =>
                                            handleSocialLogin('Facebook')
                                        }
                                    >
                                        <img
                                            className="auth-facebook-symbol"
                                            src="/images/account/facebook-signin.png"
                                            alt=""
                                        />
                                        <span>Continue with Facebook</span>
                                    </button>
                                </div>

                                <div className="auth-divider">
                                    <span>OR SIGN IN WITH EMAIL</span>
                                </div>
                            </>
                        )}

                        <form
                            className="auth-form"
                            onSubmit={handleSubmit}
                            aria-busy={pending}
                        >
                            {registering && (
                                <>
                                    <div className="auth-name-row">
                                        <label>
                                            First Name *
                                            <input
                                                type="text"
                                                name="firstName"
                                                placeholder="First name"
                                                autoComplete="given-name"
                                                required
                                            />
                                        </label>

                                        <label>
                                            Last Name *
                                            <input
                                                type="text"
                                                name="lastName"
                                                placeholder="Last name"
                                                autoComplete="family-name"
                                                required
                                            />
                                        </label>
                                    </div>

                                    {accountType === 'business' && (
                                        <label>
                                            Company / Association Name *
                                            <input
                                                type="text"
                                                name="companyName"
                                                placeholder="Enter company or association name"
                                                required
                                            />
                                        </label>
                                    )}
                                </>
                            )}

                            <label>
                                {registering
                                    ? 'Email Address *'
                                    : 'Email or Mobile Number *'}

                                <input
                                    type={registering ? 'email' : 'text'}
                                    name="identifier"
                                    placeholder={
                                        registering
                                            ? 'Enter your email address'
                                            : 'Enter email or mobile number'
                                    }
                                    autoComplete="username"
                                    required
                                />
                            </label>

                            {registering && (
                                <label>
                                    Mobile Number *
                                    <input
                                        type="tel"
                                        name="mobile"
                                        placeholder="Enter mobile number"
                                        autoComplete="tel"
                                        required
                                    />
                                </label>
                            )}

                            <label>
                                Password *
                                <div className="auth-password-field">
                                    <input
                                        name="password"
                                        type={
                                            showPassword ? 'text' : 'password'
                                        }
                                        autoComplete={
                                            registering
                                                ? 'new-password'
                                                : 'current-password'
                                        }
                                        placeholder={
                                            registering
                                                ? 'At least 8 characters'
                                                : 'Your password'
                                        }
                                        minLength={8}
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        aria-label={
                                            showPassword
                                                ? 'Hide password'
                                                : 'Show password'
                                        }
                                        onClick={() =>
                                            setShowPassword((value) => !value)
                                        }
                                    >
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                            </label>

                            {registering && (
                                <label>
                                    Confirm Password *
                                    <div className="auth-password-field">
                                        <input
                                            name="confirmPassword"
                                            type={
                                                showConfirmPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            autoComplete="new-password"
                                            placeholder="Confirm your password"
                                            minLength={8}
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="auth-password-toggle"
                                            aria-label={
                                                showConfirmPassword
                                                    ? 'Hide confirm password'
                                                    : 'Show confirm password'
                                            }
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    (value) => !value
                                                )
                                            }
                                        >
                                            {showConfirmPassword
                                                ? 'Hide'
                                                : 'Show'}
                                        </button>
                                    </div>
                                </label>
                            )}

                            {!registering && (
                                <div className="auth-form-options">
                                    <label className="auth-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={rememberMe}
                                            onChange={(event) =>
                                                setRememberMe(
                                                    event.target.checked
                                                )
                                            }
                                        />
                                        <span>Remember Me</span>
                                    </label>

                                    <button
                                        type="button"
                                        className="auth-forgot-password"
                                        onClick={() =>
                                            setError(
                                                'Password recovery is not available yet. Please contact support.'
                                            )
                                        }
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            )}

                            {registering && (
                                <label className="auth-checkbox auth-terms">
                                    <input
                                        type="checkbox"
                                        name="terms"
                                        value="accepted"
                                        required
                                    />
                                    <span>
                                        I agree to the Terms and Conditions and
                                        Privacy Policy.
                                    </span>
                                </label>
                            )}

                            {error && (
                                <div className="auth-error" role="alert">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="auth-submit-button"
                                disabled={pending}
                            >
                                {pending
                                    ? 'Please wait...'
                                    : registering
                                      ? 'Create Account'
                                      : 'Sign In'}
                            </button>
                        </form>

                        <p className="auth-switch-text">
                            {registering
                                ? 'Already have an account?'
                                : "Don't have an account?"}

                            <button
                                type="button"
                                disabled={pending}
                                onClick={() =>
                                    showMode(
                                        registering ? 'login' : 'register'
                                    )
                                }
                            >
                                {registering ? 'Sign In' : 'Create Account'}
                            </button>
                        </p>

                        <div className="auth-security-note">
                            <span className="auth-security-symbol">✓</span>
                            <p>
                                Your information is safe and secure with
                                Recyclo.
                            </p>
                        </div>
                    </section>

                    <aside className="auth-image-panel">
                        <img
                            src="/images/account/recycling-popup.webp"
                            alt="Recyclo electronic recycling"
                        />

                        <div className="auth-image-overlay">
                            <h2>Give Electronics a Second Life.</h2>
                            <p>
                                Repair, reuse, recycle, and make a positive
                                difference with Recyclo.
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </dialog>
    );
}
