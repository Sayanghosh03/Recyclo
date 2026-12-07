import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';

export default function AccountMenu({ user, onSignOut }) {
    const [open, setOpen] = useState(false);
    const container = useRef(null);
    const trigger = useRef(null);
    const firstName = user.name?.trim().split(/\s+/)[0];
    const greeting = firstName ? `Hello, ${firstName}` : 'Hello';
    const initials = user.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'U';

    useEffect(() => {
        if (!open) return;
        function dismiss(event) {
            if (!container.current?.contains(event.target)) setOpen(false);
        }
        document.addEventListener('pointerdown', dismiss);
        return () => document.removeEventListener('pointerdown', dismiss);
    }, [open]);

    return <div className="site-account-menu" ref={container}
        onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
        onKeyDown={event => {
            if (open && event.key === 'Escape') {
                setOpen(false);
                trigger.current?.focus();
            }
        }}>
        <button className="site-account-trigger" type="button" ref={trigger} title={greeting} aria-label={`${greeting}. Account menu`}
            aria-expanded={open} aria-controls="site-account-options" onClick={() => setOpen(value => !value)}>
            <span className="site-account-avatar"><Icon name="user" size={19} /></span>
            <span className="site-account-name">{greeting}</span>
            <Icon name="down" size={16} />
        </button>
        <div className="site-account-options" id="site-account-options" hidden={!open}>
            <div className="site-account-summary">
                <span className="site-account-summary-avatar" aria-hidden="true">{initials}</span>
                <span className="site-account-summary-copy">
                    <strong>{user.name || greeting}</strong>
                    <small>{user.email}</small>
                </span>
            </div>
            <div className="site-account-links">
                {user.role === 'admin' && <Link className="site-account-option" to="/admin" onClick={() => setOpen(false)}>
                    <span className="site-account-option-icon"><Icon name="boxes" size={18} /></span>
                    <span className="site-account-option-copy"><strong>Manage catalogue</strong><small>Products and inventory</small></span>
                </Link>}
                <Link className="site-account-option" to="/tracking?type=order" onClick={() => setOpen(false)}>
                    <span className="site-account-option-icon"><Icon name="truck" size={18} /></span>
                    <span className="site-account-option-copy"><strong>Orders</strong><small>Track your orders</small></span>
                </Link>
                <Link className="site-account-option" to="/account" onClick={() => setOpen(false)}>
                    <span className="site-account-option-icon"><Icon name="user" size={18} /></span>
                    <span className="site-account-option-copy"><strong>My Accounts</strong><small>Profile and saved address</small></span>
                </Link>
            </div>
            <div className="site-account-footer">
                <button type="button" onClick={() => { setOpen(false); onSignOut(); }}>
                    <Icon name="logout" size={18} /> Sign out
                </button>
            </div>
        </div>
    </div>;
}
