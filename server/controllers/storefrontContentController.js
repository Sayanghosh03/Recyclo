import StorefrontContent from '../models/StorefrontContent.js';
import { storefrontPages } from '../../shared/storefrontPages.mjs';

const isPage = id => storefrontPages.some(([key]) => key === id);
const clean = value => typeof value === 'string' ? value.trim() : '';

export async function publishedContent(req, res) {
    if (!isPage(req.params.page)) return res.status(404).json({ message: 'Page not found.' });
    const items = await StorefrontContent.find({ _id: { $in: ['all', req.params.page] } }).select('published').lean();
    const notices = items.sort((a, b) => a._id === 'all' ? -1 : 1).map(item => item.published).filter(Boolean);
    res.set('Cache-Control', 'no-cache').json({ notices, notice: notices.at(-1) ?? null });
}

export async function contentIndex(req, res) {
    const entries = await StorefrontContent.find().select('draft published updatedAt').lean();
    res.set('Cache-Control', 'no-store').json({ entries });
}

export async function readContent(req, res) {
    if (!isPage(req.params.page)) return res.status(404).json({ message: 'Page not found.' });
    const item = await StorefrontContent.findById(req.params.page).lean();
    res.set('Cache-Control', 'no-store').json({ item });
}

export async function saveContent(req, res) {
    const page = req.params.page;
    if (!isPage(page)) return res.status(404).json({ message: 'Page not found.' });
    const { intent, version } = req.body ?? {};
    const title = clean(req.body?.title);
    const body = clean(req.body?.body);
    if (!['draft', 'publish', 'unpublish'].includes(intent) ||
        (intent !== 'unpublish' && (title.length > 120 || !body || body.length > 1500)) ||
        (version !== null && (!Number.isSafeInteger(version) || version < 1))) {
        return res.status(400).json({ message: 'Enter a message of up to 1,500 characters. The optional title can be up to 120 characters.' });
    }
    if (version === null && intent === 'unpublish') return res.status(409).json({ message: 'There is no live notice to unpublish.' });

    const draft = { title, body };
    const changes = intent === 'unpublish' ? { published: null }
        : intent === 'publish' ? { draft, published: draft } : { draft };
    try {
        const item = version === null ? await StorefrontContent.create({ _id: page, ...changes })
            : await StorefrontContent.findOneAndUpdate({ _id: page, version },
                { $set: changes, $inc: { version: 1 } }, { returnDocument: 'after', runValidators: true }).lean();
        if (item) return res.json({ item });
    } catch (error) {
        if (error.code !== 11000) throw error;
    }
    return res.status(409).json({ message: 'This page changed. Reload it before saving.' });
}
