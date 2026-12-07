import Product from '../models/Product.js';
import catalogue from '../data/catalogue.json' with { type: 'json' };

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
}
