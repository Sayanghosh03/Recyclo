import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import AuthDialog from '../features/auth/AuthDialog';
import { formatBulkPrice } from '../features/products/bulkPricing';
import { departments, productPhoto } from '../features/products/shopCatalogue';
import { apiRequest } from '../services/api';
import './admin-catalogue.css';

const endpoint = '/admin/products';
const blank = { name: '', sku: '', department: 'raw-materials', type: 'Copper', brand: '', material: '', badge: '',
    price: '', previousPrice: '', stock: '0', unit: 'kg', description: '', longDescription: '',
    image: '', listingImage: '', featureImage: '', storyImage: '', gallery: '', specifications: '', bulkTiers: '', active: false };
const lines = value => value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);

function draftFrom(item) {
    if (!item) return blank;
    return { ...blank, ...item, previousPrice: item.previousPrice ?? '',
        gallery: (item.gallery || []).join('\n'),
        specifications: (item.specifications || []).map(({ label, value }) => label + ' = ' + value).join('\n'),
        bulkTiers: (item.bulkTiers || []).map(({ minimum, discountPercent }) => minimum + ' = ' + discountPercent).join('\n') };
}

function pairs(text) {
    return lines(text).map(line => {
        const divider = line.indexOf('=');
        if (divider < 1 || !line.slice(divider + 1).trim()) throw new Error('Use one entry per line with an equals sign between its two values.');
        return [line.slice(0, divider).trim(), line.slice(divider + 1).trim()];
    });
}

function productFrom(draft) {
    return { ...draft, price: Number(draft.price), stock: Number(draft.stock),
        previousPrice: draft.previousPrice === '' ? null : Number(draft.previousPrice), gallery: lines(draft.gallery),
        specifications: pairs(draft.specifications).map(([label, value]) => ({ label, value })),
        bulkTiers: pairs(draft.bulkTiers).map(([minimum, discountPercent]) => ({ minimum: Number(minimum), discountPercent: Number(discountPercent) })) };
}

async function encodeImage(file) {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type) || file.size > 12_000_000) {
        throw new Error('Choose a JPEG, PNG, WebP or AVIF image up to 12 MB.');
    }
    const bitmap = await createImageBitmap(file);
    try {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        for (const quality of [.84, .68, .5]) {
            const url = canvas.toDataURL('image/webp', quality);
            if (url.startsWith('data:image/webp;') && url.length < 770_000) return url;
        }
        throw new Error('Choose a smaller image to upload.');
    } finally { bitmap.close(); }
}

function CatalogueEditor({ item, token, onSaved }) {
    const [draft, setDraft] = useState(() => draftFrom(item));
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const department = departments.find(group => group.slug === draft.department);
    const change = (key, value) => setDraft(current => ({ ...current, [key]: value }));
    const field = (label, key, props = {}) => <label>{label}<input value={draft[key] ?? ''}
        onChange={event => change(key, event.target.value)} {...props} /></label>;
    const area = (label, key, rows = 3) => <label>{label}<textarea rows={rows} value={draft[key]}
        onChange={event => change(key, event.target.value)} /></label>;
    const headers = { Authorization: 'Bearer ' + token };

    async function save(event) {
        event.preventDefault();
        setError('');
        setNotice('');
        setBusy(true);
        try {
            const response = await apiRequest(draft._id ? endpoint + '/' + draft._id : endpoint, {
                method: draft._id ? 'PUT' : 'POST', headers, body: JSON.stringify(productFrom(draft)),
            });
            setDraft(draftFrom(response.product));
            onSaved(response.product);
        } catch (failure) {
            setError(failure.message);
        } finally { setBusy(false); }
    }

    async function upload(event) {
        const [file] = event.currentTarget.files;
        event.currentTarget.value = '';
        if (!file) return;
        setError('');
        setNotice('');
        setBusy(true);
        try {
            const image = await encodeImage(file);
            const { path } = await apiRequest(endpoint + '/media', { method: 'POST', headers, body: JSON.stringify({ image }) });
            setDraft(current => current.image ? { ...current, gallery: [...lines(current.gallery), path].join('\n') }
                : { ...current, image: path, listingImage: path });
            setNotice('Photo uploaded. Save the product to publish the change.');
        } catch (failure) {
            setError(failure.message);
        } finally { setBusy(false); }
    }

    return <form className="admin-editor" onSubmit={save} onInvalidCapture={event => {
        const panel = event.target.closest('details');
        if (panel) panel.open = true;
    }}>
        <div className="admin-editor-heading">
            <div><h2>{draft._id ? 'Edit product' : 'New product'}</h2>
                <p>{draft.name || 'Enter the catalogue and pricing details.'}</p></div>
            {draft.id && draft.active && <Link to={`/products/${encodeURIComponent(draft.id)}?reviewPreview=1#pd-reviews`}>Preview review layout <Icon name="arrow" size={16} /></Link>}
        </div>
        <fieldset disabled={busy}>
            <legend>Pricing and inventory</legend>
            <div className="admin-form-grid">
                {field('Price (₹)', 'price', { required: true, type: 'number', min: 0, step: '.01' })}
                {field('Compare-at price (₹)', 'previousPrice', { type: 'number', min: 0, step: '.01' })}
                {field('Stock quantity', 'stock', { required: true, type: 'number', min: 0, step: 1 })}
                <label>Sold by<select value={draft.unit} onChange={event => change('unit', event.target.value)}>
                    <option value="kg">Kilogram</option><option value="each">Individual unit</option>
                </select></label>
            </div>
            {draft.department === 'raw-materials' && draft.unit === 'kg' &&
                area('Bulk tiers (minimum kg = discount %)', 'bulkTiers')}
        </fieldset>
        <fieldset disabled={busy}>
            <legend>Product information</legend>
            <div className="admin-form-grid">
                {field('Product name', 'name', { required: true, maxLength: 160 })}
                {field('SKU', 'sku', { maxLength: 80 })}
                <label>Department<select value={draft.department} onChange={event => {
                    const group = departments.find(group => group.slug === event.target.value);
                    setDraft(current => ({ ...current, department: group.slug, type: group.categories[0][1], unit: group.slug === 'raw-materials' ? 'kg' : 'each' }));
                }}>
                    {departments.map(group => <option key={group.slug} value={group.slug}>{group.title}</option>)}
                </select></label>
                {field('Category', 'type', { required: true, list: 'admin-categories' })}
                <datalist id="admin-categories">{department?.categories.map(([label, value]) => <option key={value} value={value}>{label}</option>)}</datalist>
                {field('Brand', 'brand')}{field('Material', 'material')}{field('Badge', 'badge')}
                <label className="admin-visibility"><input type="checkbox" checked={draft.active} onChange={event => change('active', event.target.checked)} /> Published in the shop</label>
            </div>
            {area('Short description', 'description', 2)}{area('Full description', 'longDescription')}
        </fieldset>
        <details className="admin-editor-panel">
            <summary>Photos and specifications</summary>
            <fieldset disabled={busy}>
                <div className="admin-form-grid">
                    {field('Primary image path', 'image', { required: true })}
                    {field('Listing image path', 'listingImage')}
                    {field('Feature image path', 'featureImage')}
                    {field('Product guide image path', 'storyImage')}
                </div>
                <label>Upload a product photo<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={upload} /></label>
                {area('Gallery (one image path per line)', 'gallery')}
                {area('Specifications (label = value)', 'specifications')}
            </fieldset>
        </details>
        {error && <p className="admin-error" role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        <button className="admin-primary" type="submit" disabled={busy}>{busy ? 'Working…' : 'Save product'}</button>
    </form>;
}

export default function AdminCatalogue() {
    const { user, token, checking, signIn } = useAuth();
    const [login, setLogin] = useState(false);
    const [items, setItems] = useState([]);
    const [selected, setSelected] = useState(null);
    const [filter, setFilter] = useState('');
    const [group, setGroup] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [notice, setNotice] = useState('');
    const [reload, setReload] = useState(0);
    const isAdmin = Boolean(user?.role === 'admin' && token);

    useEffect(() => {
        if (!isAdmin) return;
        const stop = new AbortController();
        setLoading(true);
        setError('');
        apiRequest(endpoint, { headers: { Authorization: 'Bearer ' + token }, signal: stop.signal })
            .then(({ products }) => { if (!stop.signal.aborted) setItems(products); })
            .catch(failure => { if (!stop.signal.aborted) setError(failure.message); })
            .finally(() => { if (!stop.signal.aborted) setLoading(false); });
        return () => stop.abort();
    }, [isAdmin, token, reload]);

    function saved(product) {
        setItems(current => current.some(item => item._id === product._id)
            ? current.map(item => item._id === product._id ? product : item) : [product, ...current]);
        setSelected(product._id);
        setNotice(product.name + ' saved.');
    }

    if (!isAdmin) return <section className="shell admin-access">
        <h1>Catalogue administration</h1>
        <p>{checking ? 'Checking account…' : user ? 'An administrator account is required.' : 'Sign in with your administrator account.'}</p>
        {!user && !checking && <button type="button" className="admin-primary" onClick={() => setLogin(true)}>Sign in</button>}
        {login && <AuthDialog onDismiss={() => setLogin(false)} onSignIn={session => { signIn(session); setLogin(false); }} />}
    </section>;

    const visible = items.filter(item => (!group || item.department === group) &&
        [item.name, item.sku, item.type].join(' ').toLowerCase().includes(filter.trim().toLowerCase()));
    const product = items.find(item => item._id === selected);
    return <section className="shell admin-catalogue">
        <header><div><h1>Catalogue administration</h1><p>{items.length} products · {items.filter(item => item.active).length} published</p></div>
            <button className="admin-primary" type="button" onClick={() => setSelected(null)}><Icon name="boxes" size={18} /> New product</button></header>
        {error && <p className="admin-error" role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        <div className="admin-workspace">
            <aside className="admin-list">
                <div className="admin-list-tools">
                    <input aria-label="Find a catalogue product" type="search" placeholder="Search name, SKU or category" value={filter} onChange={event => setFilter(event.target.value)} />
                    <select aria-label="Filter by department" value={group} onChange={event => setGroup(event.target.value)}>
                        <option value="">All departments</option>{departments.map(entry => <option key={entry.slug} value={entry.slug}>{entry.title}</option>)}
                    </select>
                    <button type="button" disabled={loading} onClick={() => setReload(value => value + 1)}>Refresh</button>
                </div>
                {loading && <p role="status">Loading catalogue…</p>}
                {!loading && visible.length === 0 && <p>There are no matching products.</p>}
                <ul>{visible.map(item => <li key={item._id}><button type="button" aria-pressed={selected === item._id} onClick={() => setSelected(item._id)}>
                    {item.image && <img src={productPhoto(item, 'listing')} alt="" loading="lazy" />}
                    <span><strong>{item.name}</strong><small>{formatBulkPrice(item.price)} · {item.stock} in stock</small></span>
                    <small className="admin-status" data-active={item.active}>{item.active ? 'Published' : 'Hidden'}</small>
                </button></li>)}</ul>
            </aside>
            <CatalogueEditor key={product ? product._id + product.updatedAt : 'new'} item={product} token={token} onSaved={saved} />
        </div>
    </section>;
}
