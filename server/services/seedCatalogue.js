import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import Product from '../models/Product.js';
import ProductMedia from '../models/ProductMedia.js';
import catalogue from '../data/catalogue.json' with { type: 'json' };

const photoFields = ['image', 'listingImage', 'featureImage', 'storyImage'];
const cataloguePaths = new Set(catalogue.flatMap(item =>
    [...photoFields.map(field => item[field]), ...item.gallery].filter(Boolean)));

async function importCataloguePhotos() {
    const products = await Product.find({ slug: { $in: catalogue.map(item => item.slug) } })
        .select([...photoFields, 'gallery', 'updatedAt']).lean();
    const paths = new Set(products.flatMap(item =>
        [...photoFields.map(field => item[field]), ...(item.gallery || [])].filter(path => cataloguePaths.has(path))));
    if (!paths.size) return;

    // Use stable content IDs so duplicate paths and interrupted imports reuse the same images.
    const urls = new Map();
    const uploads = new Map();
    for (const path of paths) {
        const relative = path.replace(/^\/?images\//, '');
        const bytes = await readFile(new URL('../../client/public/images/' + relative, import.meta.url));
        const id = createHash('sha256').update(bytes).digest('hex').slice(0, 24);
        urls.set(path, '/api/product-media/' + id);
        uploads.set(id, { updateOne: {
            filter: { _id: id },
            update: { $setOnInsert: { type: 'image/webp', bytes } },
            upsert: true,
        } });
    }
    await ProductMedia.bulkWrite([...uploads.values()]);

    const changes = [];
    for (const item of products) {
        const fields = {};
        for (const field of photoFields) {
            if (urls.has(item[field])) fields[field] = urls.get(item[field]);
        }
        if (item.gallery?.some(path => urls.has(path))) {
            fields.gallery = item.gallery.map(path => urls.get(path) || path);
        }
        if (Object.keys(fields).length) {
            changes.push({ updateOne: {
                filter: { _id: item._id, updatedAt: item.updatedAt },
                update: { $set: fields },
            } });
        }
    }
    await Product.bulkWrite(changes);
}

export default async function seedCatalogue() {
    await Product.init();

    for (const item of catalogue.filter(item => item.reviewKey.startsWith('material-'))) {
        if (await Product.exists({ slug: item.slug })) continue;
        const legacy = await Product.findOne({ image: item.image, name: item.name, slug: { $exists: false } }).lean();
        if (!legacy) continue;
        const metadata = Object.fromEntries(Object.entries(item).filter(([key]) => legacy[key] === undefined));
        await Product.collection.updateOne({ _id: legacy._id, slug: { $exists: false } }, { $set: metadata });
    }

    const now = new Date();
    await Product.bulkWrite(catalogue.map(item => ({
        updateOne: {
            filter: { slug: item.slug },
            update: { $setOnInsert: { ...item, createdAt: now, updatedAt: now } },
            upsert: true,
        },
    })), { timestamps: false });
    await importCataloguePhotos();
}
