import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useSearchParams } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { adminRequest, statuses } from './adminData';

export function AdminButton({ children, icon, to, kind = 'outline', ...props }) {
    const className = 'ops-button ops-button-' + kind;
    const content = <>{icon && <Icon name={icon} size={17} />}{children}</>;
    return to ? <Link className={className} to={to} {...props}>{content}</Link>
        : <button className={className} type="button" {...props}>{content}</button>;
}

export function SectionHeader({ title, description, children }) {
    return <header className="ops-section-head">
        <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
        {children && <div className="ops-actions">{children}</div>}
    </header>;
}

export function SearchField({ label = 'Search', placeholder, value, onChange }) {
    return <label className="ops-search">
        <Icon name="search" size={18} /><span className="sr-only">{label}</span>
        <input type="search" value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} />
    </label>;
}

export function SelectField({ label, value, onChange, options, icon }) {
    return <label className="ops-select">
        {icon && <Icon name={icon} size={18} />}<span className="sr-only">{label}</span>
        <select value={value} onChange={event => onChange(event.target.value)}>
            {options.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select>
        <Icon name="down" size={15} />
    </label>;
}

export function StatusPill({ status, children }) {
    const tones = { Approved: 'green', Review: 'amber', Active: 'green', Inactive: 'grey', Paid: 'green', Admin: 'mint', Customer: 'grey',
        'Cash on Delivery': 'amber', 'Awaiting Payment': 'amber', 'Low Stock': 'red', 'In Stock': 'green', 'Out of Stock': 'red',
        'Due on delivery': 'amber', Visible: 'green', Hidden: 'grey',
        Low: 'green', Normal: 'grey', High: 'amber', Urgent: 'red', Published: 'green', Draft: 'amber' };
    return <span className="ops-pill" data-tone={tones[children] || statuses[status]?.[1] || 'grey'}>{children || statuses[status]?.[0] || '—'}</span>;
}

export function AdminTabs({ tabs, active, onChange }) {
    return <>
        <div className="ops-tabs ops-filter-tabs" role="group" aria-label="Filter records">
            {tabs.map(([id, label]) => <button type="button" key={id} aria-pressed={active === id}
                onClick={() => onChange(id)}>{label}</button>)}
        </div>
        {tabs.length > 1 && <div className="ops-mobile-filter">
            <SelectField label="Filter records" value={active} options={tabs} onChange={onChange} />
        </div>}
    </>;
}

export function RouteTabs({ label, tabs, to }) {
    return <nav className="ops-tabs" aria-label={label}>
        {tabs.map(([path, text]) => <NavLink end key={path} to={to(path)}>{text}</NavLink>)}
    </nav>;
}

export function useListParams() {
    const [params, setParams] = useSearchParams();
    const [selected, setSelected] = useState([]);
    const page = Math.max(1, Math.min(10000, parseInt(params.get('page'), 10) || 1));
    function changeParam(key, value) {
        const next = new URLSearchParams(params);
        next.delete('page');
        if (value && value !== 1) next.set(key, value);
        else next.delete(key);
        setParams(next, { replace: true });
        setSelected([]);
    }
    function clearFilters() {
        setParams({}, { replace: true });
        setSelected([]);
    }
    return { params, page, selected, setSelected, changeParam, clearFilters };
}

export function AdminWorkspace({ title, description, back, action, children }) {
    return <div className="ops-management">
        <SectionHeader title={title} description={description}>
            {back && <AdminButton to={back} icon="left">Back</AdminButton>}{action}
        </SectionHeader>
        {children}
    </div>;
}

export function useAdminData(token, path) {
    const [state, setState] = useState({ data: null, error: '', loading: Boolean(path) });
    useEffect(() => {
        if (!path) return;
        const controller = new AbortController();
        setState({ data: null, error: '', loading: true });
        adminRequest(token, path, { signal: controller.signal })
            .then(data => { if (!controller.signal.aborted) setState({ data, error: '', loading: false }); })
            .catch(error => { if (!controller.signal.aborted) setState({ data: null, error: error.message, loading: false }); });
        return () => controller.abort();
    }, [token, path]);
    return state;
}

export function Card({ title, icon, action, className = '', children }) {
    return <section className={'ops-card ' + className}>
        <header><h2>{icon && <Icon name={icon} size={22} />}{title}</h2>{action}</header>
        {children}
    </section>;
}

export function CardLink({ to, children = 'View All' }) {
    return <Link className="ops-card-link" to={to}>{children}<Icon name="arrow" size={17} /></Link>;
}

export function EmptyState({ title = 'No records found', children }) {
    return <div className="ops-empty"><Icon name="file" size={27} /><strong>{title}</strong>{children && <p>{children}</p>}</div>;
}

export function AdminAccessSteps() {
    return <div className="ops-access-steps">
        <p>Ask the person who manages the server to set up or reset your account.</p>
        <ol>
            <li>Open a terminal at the project root and run <code>npm run admin:credentials</code>.</li>
            <li>Enter the admin email address.</li>
            <li>Enter and confirm your password at the hidden prompts, then sign in with that email and password.</li>
        </ol>
        <p>To reset a password, repeat the steps with the same email.</p>
    </div>;
}

export function AdminModal({ title, onClose, children }) {
    const ref = useRef(null);
    const titleId = useId();
    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);
    return <dialog className="ops-modal" ref={ref} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose(); }}>
        <header><h2 id={titleId}>{title}</h2>
            <button className="ops-icon-button" type="button" onClick={onClose} aria-label="Close dialog"><Icon name="close" size={21} /></button>
        </header>
        {children}
    </dialog>;
}

export function DataTable({ columns, rows, onOpen, checks, selected = [], onSelect, rowStatus, compact, recordLink, action }) {
    const ids = rows.map(row => row._id);
    const all = ids.length > 0 && ids.every(id => selected.includes(id));
    return <div className="ops-table-scroll"><table className={compact ? 'ops-table ops-table-compact' : 'ops-table'}>
        <thead><tr>
            {checks && <th className="ops-check-cell"><input type="checkbox" aria-label="Select all visible rows" checked={all}
                ref={element => { if (element) element.indeterminate = !all && ids.some(id => selected.includes(id)); }}
                onChange={() => onSelect(all ? [] : ids)} /></th>}
            {columns.map(([label]) => <th key={label} scope="col">{label}</th>)}
            {(onOpen || action) && <th className="ops-row-actions" scope="col">Actions</th>}
        </tr></thead>
        <tbody>{rows.map(row => <tr key={row._id || row.reference} data-selected={selected.includes(row._id)}>
            {checks && <td className="ops-check-cell"><input type="checkbox" aria-label={'Select ' + (row.reference || row.name || row.email)}
                checked={selected.includes(row._id)}
                onChange={() => onSelect(selected.includes(row._id) ? selected.filter(id => id !== row._id) : [...selected, row._id])} /></td>}
            {columns.map(([label, get, type], index) => {
                const value = get(row);
                const href = index === 0 && recordLink?.(row);
                return <td key={label} data-label={label} data-type={type === 'numeric' ? type : undefined}>
                    {href ? <Link className="ops-record-link" to={href}>{value}</Link> :
                    index === 0 && onOpen && type !== 'person' ? <button type="button" className="ops-record-link" onClick={() => onOpen(row)}>{value}</button> :
                    type === 'status' ? <StatusPill status={rowStatus ? rowStatus(row) : row.status}>{value}</StatusPill>
                        : type === 'person' ? <span className="ops-person"><span>{(value || '?').charAt(0)}</span>{value}</span>
                        : type === 'custom' ? value : index === 0 ? <strong>{value || '—'}</strong> : value || '—'}
                </td>;
            })}
            {(onOpen || action) && <td className="ops-row-actions"><div className="ops-row-buttons">{action?.(row)}
                {onOpen && <button className="ops-icon-button" type="button" title="View record"
                    aria-label={'View ' + (row.reference || row.name || row.email)} onClick={() => onOpen(row)}><Icon name="eye" size={18} /></button>}
            </div></td>}
        </tr>)}</tbody>
    </table></div>;
}
