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

export default function Account({ user, checkingSession, onSignOut, onSaveAddress, cartCount = 0, savedItemCount = 0 }) {
    const [params, setParams] = useSearchParams();
    const requestedView = params.get('view') || 'dashboard';
    const activeView = ['dashboard', 'waste', 'profile', 'address', 'settings'].includes(requestedView)
        ? requestedView : 'dashboard';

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
                <span aria-hidden="true">›</span>
                <span aria-current="page">My Account</span>
            </nav>

            {checkingSession ? <div className="account-loading" role="status">Loading your account…</div> : (
                <div className="account-workspace">
                    <aside className="account-sidebar">
                        <div className="account-sidebar-profile">
                            <span className="account-profile-avatar" aria-hidden="true"><Icon name="user" size={22} /></span>
                            <div>
                                <h1>My Account</h1>
                                <p>Manage your orders, waste submissions and account details.</p>
                            </div>
                        </div>
                        <nav className="account-side-nav" aria-label="Account navigation">
                            <Link to="/account" className={activeView === 'dashboard' ? 'is-active' : undefined}
                                aria-current={activeView === 'dashboard' ? 'page' : undefined}><Icon name="grid" size={17} /> Dashboard</Link>
                            <Link to="/account?view=waste" className={activeView === 'waste' ? 'is-active' : undefined}
                                aria-current={activeView === 'waste' ? 'page' : undefined}><Icon name="leaf" size={17} /> Waste Submitted</Link>
                            <Link to="/tracking?type=order"><Icon name="bag" size={17} /> My Orders</Link>
                            <Link to="/account?view=profile" className={activeView === 'profile' ? 'is-active' : undefined}
                                aria-current={activeView === 'profile' ? 'page' : undefined}><Icon name="user" size={17} /> Profile Details</Link>
                            <Link to="/account?view=address" className={activeView === 'address' ? 'is-active' : undefined}
                                aria-current={activeView === 'address' ? 'page' : undefined}><Icon name="pin" size={17} /> Addresses</Link>
                            <Link to="/wishlist"><Icon name="heart" size={17} /> Wishlist</Link>
                            <Link to="/wishlist"><Icon name="file" size={17} /> Saved Items</Link>
                            <Link to="/account?view=settings" className={activeView === 'settings' ? 'is-active' : undefined}
                                aria-current={activeView === 'settings' ? 'page' : undefined}><Icon name="wrench" size={17} /> Account Settings</Link>
                            <button type="button" onClick={signOut}><Icon name="logout" size={17} /> Logout</button>
                        </nav>
                    </aside>

                    <div className="account-main">
                        <header className="account-welcome">
                            <div>
                                <h2>Welcome back, {user?.name || 'there'}! <span aria-hidden="true">👋</span></h2>
                                <p>Here’s a quick overview of your activity on Recyclo.</p>
                            </div>
                            <svg className="account-welcome-art" viewBox="0 0 220 130" aria-hidden="true">
                                <path className="account-art-leaf" d="M25 92C14 63 29 37 62 25c-1 32-13 54-37 67Zm147 2c4-30 20-49 42-58-2 30-15 49-42 58ZM48 110c9-22 25-32 44-35-6 22-20 34-44 35Z" />
                                <path className="account-art-screen" d="m93 22 78 8-11 60-80-9 13-59Z" />
                                <path className="account-art-display" d="m99 29 64 7-9 46-66-7 11-46Z" />
                                <path className="account-art-base" d="m79 84 81 8 24 11-105-6 0-13Z" />
                                <path className="account-art-recycle" d="m119 42 5-7 5 8h-4l-3 5m-10 4-5 1 4-8 9 1-3 3 2 4m15-1 3 4-9 1-4-8 4 1 3-4" />
                                <path className="account-art-ground" d="M23 118c46-9 106-9 177 0" />
                            </svg>
                        </header>

                        <nav className="account-section-nav" aria-label="Account sections">
                            <Link to="/account" className={activeView === 'dashboard' ? 'is-active' : undefined}
                                aria-current={activeView === 'dashboard' ? 'page' : undefined}>Overview</Link>
                            <Link to="/account?view=waste" className={activeView === 'waste' ? 'is-active' : undefined}
                                aria-current={activeView === 'waste' ? 'page' : undefined}>Waste Submitted</Link>
                            <Link to="/tracking?type=order">My Orders</Link>
                            <Link to="/wishlist">Saved Items</Link>
                        </nav>

                        {activeView === 'address' ? <section className="account-content-panel" aria-labelledby="account-address-title">
                            <header className="account-panel-heading">
                                <div><h2 id="account-address-title">Addresses</h2><p>Keep your delivery address up to date.</p></div>
                            </header>
                            <div className="account-address-card">
                                <div className="account-address-card-heading">
                                    <span className="account-card-icon"><Icon name="pin" size={19} /></span>
                                    <div><h2>Saved address</h2><p>Used when our team confirms your order delivery.</p></div>
                                </div>
                                <AddressForm key={user?.id ?? user?.email} address={user?.address || ''} onSave={onSaveAddress} />
                            </div>
                        </section> : activeView === 'profile' || activeView === 'settings' ? (
                            <section className="account-content-panel" aria-labelledby="account-profile-title">
                                <header className="account-panel-heading">
                                    <div><h2 id="account-profile-title">{activeView === 'settings' ? 'Account Settings' : 'Profile Details'}</h2>
                                        <p>Review the information connected to your Recyclo account.</p></div>
                                </header>
                                <dl className="account-profile-details account-profile-list">
                                    <Detail label="Full name" value={user?.name} />
                                    <Detail label="Email address" value={user?.email} />
                                    <Detail label="Mobile number" value={user?.mobile} />
                                    <Detail label="Account type" value={accountType} />
                                    {user?.accountType === 'business' && <Detail label="Company" value={user.companyName} />}
                                </dl>
                                <button className="account-signout" type="button" onClick={signOut}>
                                    <Icon name="logout" size={17} /> Sign out
                                </button>
                            </section>
                        ) : activeView === 'waste' ? (
                            <section className="account-content-panel" aria-labelledby="account-waste-title">
                                <header className="account-panel-heading">
                                    <div><h2 id="account-waste-title">Recent Waste Submissions</h2>
                                        <p>Track a submission using the reference shared after you send your request.</p></div>
                                    <Link className="account-outline-link" to="/pickup">Submit Waste <Icon name="arrow" size={15} /></Link>
                                </header>
                                <div className="account-activity-empty">
                                    <span><Icon name="leaf" size={24} /></span>
                                    <h3>No submission history available</h3>
                                    <p>Use your request reference to check the latest status of a waste submission.</p>
                                    <Link to="/tracking">Track a submission <Icon name="arrow" size={15} /></Link>
                                </div>
                            </section>
                        ) : (
                            <>
                                <div className="account-summary-grid" aria-label="Account summary">
                                    <article className="account-summary-card account-summary-saved">
                                        <span><Icon name="bag" size={20} /></span>
                                        <div><p>Items in Cart</p><strong>{cartCount}</strong><small>Ready when you are</small></div>
                                    </article>
                                    <article className="account-summary-card account-summary-wishlist">
                                        <span><Icon name="heart" size={20} /></span>
                                        <div><p>Saved Items</p><strong>{savedItemCount}</strong><small>Products in your wishlist</small></div>
                                    </article>
                                    <article className="account-summary-card account-summary-profile">
                                        <span><Icon name="user" size={20} /></span>
                                        <div><p>Account Status</p><strong>Active</strong><small>{accountType}</small></div>
                                    </article>
                                </div>

                                <section className="account-content-panel account-recent-panel" aria-labelledby="account-recent-title">
                                    <header className="account-panel-heading">
                                        <div><h2 id="account-recent-title">Recent Waste Submissions</h2>
                                            <p>Requests you’ve sent to Recyclo</p></div>
                                        <Link className="account-outline-link" to="/account?view=waste">View All Submissions <Icon name="arrow" size={15} /></Link>
                                    </header>
                                    <div className="account-activity-empty">
                                        <span><Icon name="leaf" size={22} /></span>
                                        <h3>Your submission history will appear here</h3>
                                        <p>Submit a waste collection request or track one using its reference number.</p>
                                        <div>
                                            <Link to="/pickup">Submit Waste</Link>
                                            <Link to="/tracking">Track a Request</Link>
                                        </div>
                                    </div>
                                </section>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    </div>;
}
