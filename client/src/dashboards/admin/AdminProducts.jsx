import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { CatalogueEditor } from '../../pages/AdminCatalogue';
import { departments, productDiscount, productPhoto, stockLabel, stockStatus } from '../../features/products/shopCatalogue';
import { adminRequest, exportCsv, money, number } from './adminData';
import { AdminButton, AdminModal, AdminTabs, AdminWorkspace, DataTable, EmptyState, SearchField, SectionHeader, SelectField, useAdminData, useListParams } from './AdminUI';

const names = [['Product / Material', row => row.name], ['SKU', row => row.sku], ['Category', row => row.type || row.category],
    ['Price', row => money(Math.round(row.price * 100))], ['Stock', row => row.stock], ['Status', row => row.active ? 'Active' : 'Inactive']];
const isPromoted = row => row.previousPrice > row.price;
const shown = row => <span className="ops-table-product"><span className="ops-thumb">
    {row.image ? <img src={productPhoto(row, 'listing')} alt="" loading="lazy" /> : <Icon name="package" size={20} />}
</span><span><strong>{row.name}</strong>{row.sku && <small>{row.sku}</small>}</span></span>;

function StockEditor({ item, token, close, onSaved }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [stock, setStock] = useState(String(item.stock));
    const unit = item.unit === 'kg' ? 'kg' : 'units';
    async function save(event) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            const { product } = await adminRequest(token, 'products/' + item._id + '/stock', {
                method: 'PATCH', body: JSON.stringify({ stock: Number(stock), updatedAt: item.updatedAt }),
            });
            onSaved(product);
        } catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
    }
    return <AdminModal title="Adjust stock" onClose={() => { if (!busy) close(); }}>
        <form className="ops-form ops-modal-body" onSubmit={save}>
            {shown(item)}
            <p>Current stock · {number(item.stock)} {unit}</p>
            <label>New stock ({unit})<input type="number" min="0" step="1" required autoFocus value={stock}
                onChange={event => setStock(event.target.value)} /></label>
            {stock === '0' && <p>This product will be out of stock.</p>}
            {error && <p className="ops-error" role="alert">{error}</p>}
            <div className="ops-actions">
                <AdminButton onClick={close} disabled={busy}>Cancel</AdminButton>
                <AdminButton kind="green" type="submit" disabled={busy || !stock || Number(stock) === item.stock}>{busy ? 'Saving…' : 'Save stock'}</AdminButton>
            </div>
        </form>
    </AdminModal>;
}

export default function AdminProducts({ token, inventory, promotions, settings, to, base }) {
    const { params, page, changeParam, clearFilters, selected, setSelected } = useListParams();
    const { state, search } = useLocation();
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const group = params.get('group') || '';
    const status = params.get('status') || '';
    const [editing, setEditing] = useState(null);
    const [notice, setNotice] = useState(state?.notice);
    const [revision, refresh] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const q = params.get('q') || '';
    const stock = params.get('stock') || '';
    const catalogue = items;

    function saved(product) {
        setItems(current => current.map(row => row._id === product._id ? product : row));
        setNotice(product.name + ' · Stock updated to ' + number(product.stock) + (product.unit === 'kg' ? ' kg.' : ' units.'));
        setEditing(null);
        setSelected([]);
    }

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        adminRequest(token, 'products', { signal: controller.signal })
            .then(({ products }) => { if (!controller.signal.aborted) setItems(products); })
            .catch(error => { if (!controller.signal.aborted) setError(error.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [token, revision]);

    const rows = catalogue.filter(row => (!group || group === row.department) && (!stock || stockStatus(row) === stock) &&
        (!status || (promotions ? isPromoted(row) === (status === 'discounted') : row.active === (status === 'active'))) &&
        [row.name, row.sku, row.type, row.category].join(' ').toLowerCase().includes(q.toLowerCase().trim()));
    const columns = [['Product / Material', shown, 'custom'], names[2], names[3],
        ['Stock', row => number(row.stock) + (row.unit === 'kg' ? ' kg' : ' units')],
        inventory ? ['Stock Status', stockLabel, 'status'] : ['Status', names[5][1], 'status']];
    const offerColumns = [['Regular Price', row => money(Math.round((row.previousPrice ?? row.price) * 100))],
        ['Current Price', names[3][1]], ['Discount', row => productDiscount(row) + '%'],
        ['Publication', names[5][1], 'status']];
    const tableColumns = promotions ? [columns[0], ...offerColumns] : columns;
    const pageCount = Math.max(1, Math.ceil(rows.length / 15));
    const currentPage = Math.min(page, pageCount);
    const visible = rows.slice((currentPage - 1) * 15, currentPage * 15);
    return <div className="ops-management">
        <SectionHeader title={promotions ? 'Product Promotions' : inventory ? 'Inventory' : 'Products & Materials'}
            description={promotions ? 'Manage the discounted prices shown on the storefront.' : inventory ? 'Track stock levels and update marketplace inventory.' : 'Manage marketplace listings, recyclable materials, and pricing.'}>
            <AdminButton icon="refresh" disabled={loading} onClick={() => { setSelected([]); refresh(n => n + 1); }}>Refresh</AdminButton>
            <AdminButton icon="download" disabled={loading || !rows.length || !!error}
                onClick={() => exportCsv(promotions ? 'recyclo-promotions' : 'recyclo-products', promotions ? [names[0], ...offerColumns] : names, selected.length ? rows.filter(row => selected.includes(row._id)) : rows)}>Export</AdminButton>
            {promotions ? <AdminButton icon="left" to={to('marketing')}>Marketing</AdminButton>
                : <AdminButton icon="plus" kind="green" to={to(base + '/new' + search)}>Add Product</AdminButton>}
        </SectionHeader>
        {error && <p className="ops-error" role="alert">{error}</p>}
        {notice && <p className="ops-notice" role="status">{notice}</p>}
        {editing && <StockEditor item={editing} token={token} onSaved={saved} close={() => setEditing(null)} />}
        <section className="ops-card ops-records">
            <AdminTabs tabs={inventory
                ? [['', 'All Stock (' + catalogue.length + ')'], ['low', 'Low Stock'], ['out', 'Out of Stock'], ['in', 'In Stock']]
                : promotions ? [['', 'All Products'], ['discounted', 'Discounted'], ['standard', 'Regular Price']]
                : [['', 'All Products (' + catalogue.length + ')'], ['active', 'Active (' + catalogue.filter(row => row.active).length + ')'],
                    ['inactive', 'Inactive (' + catalogue.filter(row => !row.active).length + ')']]}
                active={inventory ? stock : status} onChange={value => changeParam(inventory ? 'stock' : 'status', value)} />
            <div className="ops-record-tools">
                <SearchField placeholder="Search by product name, material, or SKU…" value={q} onChange={value => changeParam('q', value)} />
                <SelectField label="Department" value={group} onChange={value => changeParam('group', value)}
                    options={[[ '', 'Category: All' ], ...departments.map(item => [item.slug, item.title])]} />
                {inventory && <SelectField label="Publication status" value={status} onChange={value => changeParam('status', value)}
                    options={[[ '', 'Status: All' ], ['active', 'Active'], ['inactive', 'Inactive']]} />}
                {(q || group || stock || status) && <AdminButton onClick={clearFilters}>Clear filters</AdminButton>}
            </div>
            {error ? null : loading ? <p className="ops-loading" role="status">Loading products…</p> : visible.length
                ? <DataTable columns={tableColumns} rows={visible} checks selected={selected} onSelect={setSelected}
                    action={inventory ? row => <AdminButton onClick={() => setEditing(row)}>Adjust stock</AdminButton> : undefined}
                    onOpen={row => navigate(to(base + '/record/' + encodeURIComponent(row._id) + search))} compact={settings.compact} />
                : <EmptyState title="No products found">Try another search or change the filters.</EmptyState>}
            <div className="ops-record-footer"><span>{number(rows.length)} {rows.length === 1 ? 'product' : 'products'}{selected.length ? ' · ' + selected.length + ' selected' : ''}</span>
                <div><AdminButton aria-label="Previous page" icon="left" disabled={currentPage === 1} onClick={() => changeParam('page', currentPage - 1)} />
                    <span>{currentPage} / {pageCount}</span>
                    <AdminButton aria-label="Next page" icon="chevronRight" disabled={currentPage === pageCount} onClick={() => changeParam('page', currentPage + 1)} /></div>
            </div>
        </section>
    </div>;
}

function PromotionEditor({ item, token, onSaved }) {
    const discounted = isPromoted(item);
    const regularPrice = discounted ? item.previousPrice : item.price;
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function save(event) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const remove = event.nativeEvent.submitter?.value === 'remove';
        const price = remove ? regularPrice : Number(fields.get('price'));
        const previousPrice = remove ? null : Number(fields.get('regular'));
        setBusy(true);
        setError('');
        try {
            const { product } = await adminRequest(token, 'products/' + item._id + '/promotion', {
                method: 'PATCH', body: JSON.stringify({ price, previousPrice, updatedAt: item.updatedAt }),
            });
            onSaved(product);
        } catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
    }
    return <form className="ops-form ops-modal-body" onSubmit={save}>
        <div className="ops-form-grid">
            <label>Regular price (₹)<input name="regular" type="number" min="0" max="100000000" step=".01" required defaultValue={regularPrice} /></label>
            <label>Promotional price (₹)<input name="price" type="number" min="0" max="100000000" step=".01" required defaultValue={discounted ? item.price : ''} /></label>
        </div>
        <p>Saving updates the product’s displayed price and the price used for new orders.</p>
        {error && <p className="ops-error" role="alert">{error}</p>}
        <div className="ops-actions">
            <AdminButton type="submit" kind="green" disabled={busy}>Save Promotion</AdminButton>
            {discounted && <AdminButton type="submit" value="remove" formNoValidate disabled={busy}>Restore Regular Price</AdminButton>}
        </div>
    </form>;
}

export function AdminProductPage({ token, to, base, recordId, promotions }) {
    const navigate = useNavigate();
    const { search } = useLocation();
    const creating = recordId === 'new';
    const result = useAdminData(token, creating ? null : 'products/' + encodeURIComponent(recordId));
    const item = result.data?.product;
    function saved(product) { navigate(to(base + search), { state: { notice: product.name + ' saved.' } }); }
    return <AdminWorkspace title={creating ? 'Add Product' : item?.name || (promotions ? 'Product Promotion' : 'Product Details')} back={to(base + search)}
        description={promotions ? 'Set the regular and promotional prices for this product.' : 'Manage catalogue details, pricing, inventory, and photos.'}>
        <section className="ops-card ops-page-panel">
            {result.loading ? <p className="ops-loading" role="status">Loading product…</p>
                : result.error ? <p className="ops-error" role="alert">{result.error}</p>
                    : !item && !creating ? <EmptyState title="Product not found" />
                        : promotions ? <PromotionEditor item={item} token={token} onSaved={saved} />
                            : <CatalogueEditor item={item} token={token} onSaved={saved} />}
        </section>
    </AdminWorkspace>;
}
