import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storefrontPages } from '../../../../shared/storefrontPages.mjs';
import { NoticeStrip } from '../../components/layout/StorefrontNotice';
import { adminRequest, shortDate } from './adminData';
import { AdminButton, AdminWorkspace, Card, CardLink, DataTable, EmptyState, SearchField, useAdminData } from './AdminUI';

export function AdminMarketing({ to }) {
    return <AdminWorkspace title="Marketing" description="Manage storefront discounts and newsletter subscriptions.">
        <div className="ops-content-columns">
            <Card title="Product Promotions" icon="megaphone" className="ops-page-panel" action={<CardLink to={to('marketing/promotions')}>Manage</CardLink>}>
                <p>Set promotional prices for marketplace products and restore regular prices when an offer ends.</p>
            </Card>
            <Card title="Newsletter Subscribers" icon="mail" className="ops-page-panel" action={<CardLink to={to('marketing/subscribers')}>View</CardLink>}>
                <p>Search subscribers and export the email addresses shown in the table.</p>
            </Card>
        </div>
    </AdminWorkspace>;
}

export function AdminContentIndex({ to, token, settings }) {
    const [search, setSearch] = useState('');
    const navigate = useNavigate();
    const request = useAdminData(token, 'content');
    const entries = Object.fromEntries((request.data?.entries || []).map(item => [item._id, item]));
    const rows = storefrontPages.filter(([, name, path]) => (name + ' ' + path).toLowerCase().includes(search.trim().toLowerCase()))
        .map(([_id, name, path]) => ({ _id, name, path, entry: entries[_id] }));
    const columns = [
        ['Page', row => row.name], ['Path', row => row.path], ['Notice', row => {
            const text = row.entry?.published || row.entry?.draft;
            return text?.title || text?.body?.slice(0, 72);
        }],
        ['Status', row => row.entry?.published ? 'Published' : row.entry?.draft ? 'Draft' : 'No Notice', 'status'],
        ['Updated', row => shortDate(row.entry?.updatedAt)],
    ];
    return <AdminWorkspace title="Content (CMS)" description="Publish a scrolling notice across the storefront or choose one page."
        action={<AdminButton icon="file" to={to('content/feedback')}>Storefront Feedback</AdminButton>}>
        {request.error && <p className="ops-error" role="alert">{request.error}</p>}
        <section className="ops-records ops-card">
            <div className="ops-record-tools"><SearchField placeholder="Search by page name or path…" value={search} onChange={setSearch} /></div>
            {request.loading ? <p className="ops-loading" role="status">Loading page content…</p>
                : rows.length ? <DataTable columns={columns} rows={rows} compact={settings.compact}
                    onOpen={row => navigate(to('content/pages/' + row._id))} />
                    : <EmptyState title="No pages found" />}
        </section>
    </AdminWorkspace>;
}

function ContentEditor({ page, firstVersion, token }) {
    const [item, setItem] = useState(firstVersion);
    const [title, setTitle] = useState(firstVersion?.draft?.title || '');
    const [body, setBody] = useState(firstVersion?.draft?.body || '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    async function save(event) {
        event.preventDefault();
        const intent = event.nativeEvent.submitter?.value || 'draft';
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const { item: saved } = await adminRequest(token, 'content/' + page, {
                method: 'PUT', body: JSON.stringify({ title, body, intent, version: item?.version ?? null }),
            });
            setItem(saved);
            if (intent !== 'draft' && window.BroadcastChannel) {
                const channel = new BroadcastChannel('recyclo-notices');
                channel.postMessage(page);
                channel.close();
            }
            setNotice({ draft: 'Draft saved.', publish: 'Notice published on the storefront.', unpublish: 'Notice removed from the storefront.' }[intent]);
        } catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
    }
    return <div className="ops-content-columns">
        <section className="ops-card ops-page-panel">
            <form className="ops-form ops-modal-body" onSubmit={save}>
                <label>Notice title (optional)<input value={title} onChange={event => setTitle(event.target.value)} maxLength={120} /></label>
                <label>Message<textarea value={body} onChange={event => setBody(event.target.value)} maxLength={1500} rows={7} required /></label>
                {error && <p className="ops-error" role="alert">{error}</p>}
                {notice && <p className="ops-notice" role="status">{notice}</p>}
                <div className="ops-actions">
                    <AdminButton type="submit" value="draft" disabled={busy}>Save Draft</AdminButton>
                    <AdminButton type="submit" value="publish" kind="green" disabled={busy}>Publish Notice</AdminButton>
                    {item?.published && <AdminButton type="submit" value="unpublish" formNoValidate disabled={busy}>Unpublish</AdminButton>}
                </div>
            </form>
        </section>
        <article className="ops-card ops-page-panel">
            <h2>Preview</h2>
            {body.trim() ? <NoticeStrip notices={[{ title, body }]} /> : <p>Enter a message to preview the scrolling notice.</p>}
            <h2>Published Notice</h2>
            {item?.published ? <><strong>{item.published.title}</strong><p>{item.published.body}</p></> : <p>This page has no live notice.</p>}
        </article>
    </div>;
}

export function AdminContentPage({ page, to, token }) {
    const [, name, route, productDetail] = storefrontPages.find(([id]) => id === page);
    const request = useAdminData(token, 'content/' + page);
    return <AdminWorkspace title={name} description={page === 'all' ? 'Appears alongside each page’s own notice.' : 'Storefront notice for ' + route + (productDetail ? '/…' : '')} back={to('content')}
        action={!productDetail && <AdminButton to={page === 'all' ? '/' : route} target="_blank" rel="noopener noreferrer" icon="arrow">View Storefront Page</AdminButton>}>
        {request.loading ? <p className="ops-loading" role="status">Loading page content…</p>
            : request.error ? <p className="ops-error" role="alert">{request.error}</p>
                : <ContentEditor page={page} firstVersion={request.data?.item} token={token} />}
    </AdminWorkspace>;
}
