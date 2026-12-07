import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';

export default function AccountMenu({ user, onSignOut }) {
    const [open, setOpen] = useState(false);
    const container = useRef(null);
    const trigger = useRef(null);
    const firstName = user.name?.trim().split(/\s+/)[0];
    const greeting = firstName ? `Hello, ${firstName}` : 'Hello';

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
            {user.role === 'admin' && <Link to="/admin" onClick={() => setOpen(false)}><Icon name="boxes" size={21} /> Manage catalogue</Link>}
            <Link to="/tracking?type=order" onClick={() => setOpen(false)}><Icon name="truck" size={21} /> Orders</Link>
            <Link to="/account?view=address" onClick={() => setOpen(false)}><Icon name="pin" size={21} /> My Address</Link>
            <button type="button" onClick={onSignOut}><Icon name="logout" size={21} /> Logout</button>
        </div>
    </div>;
}
