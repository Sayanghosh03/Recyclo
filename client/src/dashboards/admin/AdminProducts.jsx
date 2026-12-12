import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { CatalogueEditor } from '../../pages/AdminCatalogue';
import { departments, productDiscount, productPhoto } from '../../features/products/shopCatalogue';
import { adminRequest, exportCsv, money, number } from './adminData';
import { previewProducts } from './adminPreview';
import { AdminButton, AdminTabs, AdminWorkspace, DataTable, EmptyState, SearchField, SectionHeader, SelectField, useAdminData } from './AdminUI';

const names = [['Product / Material', row => row.name], ['SKU', row => row.sku], ['Category', row => row.type || row.category],
    ['Price', row => money(Math.round(row.price * 100))], ['Stock', row => row.stock], ['Status', row => row.active ? 'Active' : 'Inactive']];
const stockLabel = row => !row.stock ? 'Out of Stock' : row.stock <= 15 ? 'Low Stock' : 'In Stock';
const isPromoted = row => row.previousPrice > row.price;
const shown = row => <div className="ops-table-product"><span className="ops-thumb">
    {row.image ? <img src={productPhoto(row, 'listing')} alt="" loading="lazy" /> : <Icon name="package" size={20} />}
</span><span><strong>{row.name}</strong>{row.sku && <small>{row.sku}</small>}</span></div>;

export default function AdminProducts({ token, preview, inventory, promotions, settings, to, base }) {
    const [params, setParams] = useSearchParams();
    const { state } = useLocation();
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const [group, setGroup] = useState('');
    const [status, setStatus] = useState('');
    const [selected, setSelected] = useState([]);
    const [loading, setLoading] = useState(!preview);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const q = params.get('q') || '';
    const stock = params.get('stock') || '';
    const catalogue = preview ? previewProducts : items;

    function param(key, value) {
        setParams(current => {
            const next = new URLSearchParams(current);
            if (value) next.set(key, value);
            else next.delete(key);
            return next;
        }, { replace: true });
    }

    useEffect(() => {
        if (preview) return;
        const controller = new AbortController();
        setLoading(true);
        adminRequest(token, 'products', { signal: controller.signal })
            .then(({ products }) => { if (!controller.signal.aborted) setItems(products); })
            .catch(error => { if (!controller.signal.aborted) setError(error.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [preview, token]);

    const rows = catalogue.filter(row => (!group || group === row.department) && (!stock || (stock === 'low' ? row.stock <= 15 : row.stock > 15)) &&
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
    function reset() { setPage(1); setSelected([]); }
    return <div className="ops-management">
        <SectionHeader title={promotions ? 'Product Promotions' : inventory ? 'Inventory' : 'Products & Materials'}
            description={promotions ? 'Manage the discounted prices shown on the storefront.' : inventory ? 'Track stock levels and update marketplace inventory.' : 'Manage marketplace listings, recyclable materials, and pricing.'}>
            <AdminButton icon="download" disabled={!rows.length}
                onClick={() => exportCsv(promotions ? 'recyclo-promotions' : 'recyclo-products', promotions ? [names[0], ...offerColumns] : names, selected.length ? rows.filter(row => selected.includes(row._id)) : rows)}>Export</AdminButton>
            {promotions ? <AdminButton icon="left" to={to('marketing')}>Marketing</AdminButton>
                : <AdminButton icon="plus" kind="orange" to={to(base + '/new')}>Add Product</AdminButton>}
        </SectionHeader>
        {error && <p className="ops-error" role="alert">{error}</p>}
        {state?.notice && <p className="ops-notice" role="status">{state.notice}</p>}
        <section className="ops-card ops-records">
            <AdminTabs tabs={inventory
                ? [['', 'All Stock (' + catalogue.length + ')'], ['low', 'Low Stock'], ['in', 'In Stock']]
                : promotions ? [['', 'All Products'], ['discounted', 'Discounted'], ['standard', 'Regular Price']]
                : [['', 'All Products (' + catalogue.length + ')'], ['active', 'Active (' + catalogue.filter(row => row.active).length + ')'],
                    ['inactive', 'Inactive (' + catalogue.filter(row => !row.active).length + ')']]}
                active={inventory ? stock : status} onChange={value => { reset(); if (inventory) param('stock', value); else setStatus(value); }} />
            <div className="ops-record-tools">
                <SearchField placeholder="Search by product name, material, or SKU…" value={q} onChange={value => { reset(); param('q', value); }} />
                <SelectField label="Department" value={group} onChange={value => { reset(); setGroup(value); }}
                    options={[[ '', 'Category: All' ], ...departments.map(item => [item.slug, item.title])]} />
                {!inventory && !promotions && <SelectField label="Publication status" value={status} onChange={value => { reset(); setStatus(value); }}
                    options={[[ '', 'Status: All' ], ['active', 'Active'], ['inactive', 'Inactive']]} />}
            </div>
            {loading ? <p className="ops-loading" role="status">Loading products…</p> : visible.length
                ? <DataTable columns={tableColumns} rows={visible} checks selected={selected} onSelect={setSelected}
                    onOpen={row => navigate(to(base + '/record/' + encodeURIComponent(row._id)))} compact={settings.compact} />
                : <EmptyState title="No products found">Try another search or change the filters.</EmptyState>}
            <div className="ops-record-footer"><span>{number(rows.length)} products{selected.length ? ' · ' + selected.length + ' selected' : ''}</span>
                <div><AdminButton aria-label="Previous page" icon="left" disabled={currentPage === 1} onClick={() => { setPage(currentPage - 1); setSelected([]); }} />
                    <span>{currentPage} / {pageCount}</span>
                    <AdminButton aria-label="Next page" icon="chevronRight" disabled={currentPage === pageCount} onClick={() => { setPage(currentPage + 1); setSelected([]); }} /></div>
            </div>
        </section>
    </div>;
}

function PromotionEditor({ item, token, preview, onSaved }) {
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
            <label>Regular price (₹)<input name="regular" type="number" min="0" max="100000000" step=".01" required defaultValue={regularPrice} readOnly={preview} /></label>
            <label>Promotional price (₹)<input name="price" type="number" min="0" max="100000000" step=".01" required defaultValue={discounted ? item.price : ''} readOnly={preview} /></label>
        </div>
        <p>Saving updates the product’s displayed price and the price used for new orders.</p>
        {error && <p className="ops-error" role="alert">{error}</p>}
        <div className="ops-actions">
            <AdminButton type="submit" kind="green" disabled={busy || preview}>Save Promotion</AdminButton>
            {discounted && <AdminButton type="submit" value="remove" formNoValidate disabled={busy || preview}>Restore Regular Price</AdminButton>}
        </div>
    </form>;
}

export function AdminProductPage({ token, preview, to, base, recordId, promotions }) {
    const navigate = useNavigate();
    const creating = recordId === 'new';
    const result = useAdminData(token, creating || preview ? null : 'products/' + encodeURIComponent(recordId));
    const item = preview ? previewProducts.find(entry => entry._id === recordId) : result.data?.product;
    function saved(product) { navigate(to(base), { state: { notice: product.name + ' saved.' } }); }
    return <AdminWorkspace title={creating ? 'Add Product' : item?.name || (promotions ? 'Product Promotion' : 'Product Details')} back={to(base)}
        description={promotions ? 'Set the regular and promotional prices for this product.' : 'Manage catalogue details, pricing, inventory, and photos.'}>
        <section className="ops-card ops-page-panel">
            {result.loading ? <p className="ops-loading" role="status">Loading product…</p>
                : result.error ? <p className="ops-error" role="alert">{result.error}</p>
                    : !item && !creating ? <EmptyState title="Product not found" />
                        : promotions ? <PromotionEditor item={item} token={token} preview={preview} onSaved={saved} />
                            : preview ? <p>Switch to live data to save product changes.</p>
                                : <CatalogueEditor item={item} token={token} onSaved={saved} />}
        </section>
    </AdminWorkspace>;
}
