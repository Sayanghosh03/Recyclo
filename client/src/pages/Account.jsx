import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/common/Icon';
import './account.css';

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

    return <form className="account-address-form" onSubmit={submit}>
        <label htmlFor="account-address">Delivery address</label>
        <textarea id="account-address" name="address" autoComplete="street-address" rows={5} maxLength={500}
            placeholder="Enter your delivery address" defaultValue={address} disabled={pending}
            onChange={() => { setSaved(false); setError(''); }} />
        <p className="account-form-hint">Use the address where you’d like your orders delivered.</p>
        <div className="account-form-actions">
            <button type="submit" className="account-primary-button" disabled={pending}>
                {pending ? 'Saving address…' : saved ? 'Address saved' : 'Save address'}
            </button>
            <Link to="/account">Cancel</Link>
        </div>
        {saved && <p className="account-form-success" role="status">Your delivery address has been saved.</p>}
        {error && <p className="account-form-error" role="alert">{error}</p>}
    </form>;
}

function Detail({ label, value }) {
    return <div className="account-detail">
        <dt>{label}</dt>
        <dd>{value || <span className="account-not-provided">Not provided</span>}</dd>
    </div>;
}

export default function Account({ user, checkingSession, onSignOut, onSaveAddress }) {
    const [params, setParams] = useSearchParams();
    const showAddress = params.get('view') === 'address';

    if (!checkingSession && !user) {
        const authMode = params.get('mode') === 'register' ? 'register' : 'login';
        return <Navigate to="/" replace state={{ authMode, accountView: params.get('view') }} />;
    }

    const initials = user?.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'U';
    const accountType = user?.accountType === 'business' ? 'Business account' : 'Individual account';

    function signOut() {
        onSignOut();
        setParams({}, { replace: true });
    }

    return <div className="account-page">
        <div className="shell account-shell">
            <nav className="account-breadcrumb" aria-label="Breadcrumb">
                <Link to="/">Home</Link>
                <span aria-hidden="true">/</span>
                {showAddress ? <>
                    <Link to="/account">My Accounts</Link>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">Address</span>
                </> : <span aria-current="page">My Accounts</span>}
            </nav>

            {checkingSession ? <div className="account-loading" role="status">Loading your account…</div> : showAddress ? (
                <section className="account-address-view" aria-labelledby="account-address-title">
                    <header className="account-page-heading">
                        <Link className="account-back-link" to="/account"><Icon name="arrow" size={16} /> My Accounts</Link>
                        <span className="account-eyebrow">ACCOUNT SETTINGS</span>
                        <h1 id="account-address-title">Delivery address</h1>
                        <p>Keep your saved address up to date for order requests.</p>
                    </header>
                    <div className="account-address-card">
                        <div className="account-address-card-heading">
                            <span className="account-card-icon"><Icon name="pin" size={19} /></span>
                            <div><h2>Saved address</h2><p>Used when our team confirms your order delivery.</p></div>
                        </div>
                        <AddressForm key={user?.id ?? user?.email} address={user?.address || ''} onSave={onSaveAddress} />
                    </div>
                </section>
            ) : (
                <>
                    <header className="account-page-heading account-overview-heading">
                        <div>
                            <span className="account-eyebrow">ACCOUNT CENTER</span>
                            <h1>My Accounts</h1>
                            <p>Manage your profile, delivery address, and orders in one place.</p>
                        </div>
                        <span className="account-heading-avatar" aria-hidden="true">{initials}</span>
                    </header>

                    <div className="account-dashboard">
                        <section className="account-profile-card" aria-labelledby="account-profile-title">
                            <div className="account-profile-intro">
                                <span className="account-profile-avatar" aria-hidden="true">{initials}</span>
                                <div>
                                    <h2>{user?.name || 'Account holder'}</h2>
                                    <p>{accountType}</p>
                                </div>
                                <span className="account-status"><span /> Active</span>
                            </div>
                            <div className="account-profile-details">
                                <div className="account-card-title">
                                    <div><h3 id="account-profile-title">Personal details</h3><p>Your account information</p></div>
                                </div>
                                <dl>
                                    <Detail label="Full name" value={user?.name} />
                                    <Detail label="Email address" value={user?.email} />
                                    <Detail label="Mobile number" value={user?.mobile} />
                                    {user?.accountType === 'business' && <Detail label="Company" value={user.companyName} />}
                                </dl>
                            </div>
                            <button className="account-signout" type="button" onClick={signOut}>
                                <Icon name="logout" size={17} /> Sign out
                            </button>
                        </section>

                        <aside className="account-shortcuts" aria-label="Account shortcuts">
                            <section className="account-shortcut-card">
                                <span className="account-card-icon"><Icon name="pin" size={19} /></span>
                                <div className="account-shortcut-copy">
                                    <h2>Delivery address</h2>
                                    <p className={user?.address ? 'account-saved-address' : undefined}>
                                        {user?.address || 'Add an address to make order requests easier.'}
                                    </p>
                                </div>
                                <Link className="account-shortcut-link" to="/account?view=address">
                                    {user?.address ? 'Edit address' : 'Add address'} <Icon name="arrow" size={16} />
                                </Link>
                            </section>

                            <section className="account-shortcut-card">
                                <span className="account-card-icon"><Icon name="truck" size={19} /></span>
                                <div className="account-shortcut-copy">
                                    <h2>Orders</h2>
                                    <p>View updates and track your orders.</p>
                                </div>
                                <Link className="account-shortcut-link" to="/tracking?type=order">
                                    Track orders <Icon name="arrow" size={16} />
                                </Link>
                            </section>
                        </aside>
                    </div>
                </>
            )}
        </div>
    </div>;
}
