import mongoose from 'mongoose';
import Request from '../models/Request.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import NewsletterSubscription from '../models/NewsletterSubscription.js';

const sections = {
    orders: { model: Request, match: { type: 'order' }, search: ['reference', 'name', 'email', 'order.lines.name'] },
    waste: { model: Request, match: { type: 'valuation' }, search: ['reference', 'name', 'material', 'productName', 'phone'] },
    bulk: { model: Request, match: { type: 'quotation' }, search: ['reference', 'organization', 'name', 'material'] },
    pickups: { model: Request, match: { type: 'pickup' }, search: ['reference', 'name', 'organization', 'material', 'address', 'operations.route', 'operations.assignee'] },
    support: { model: Request, match: { type: 'contact' }, search: ['reference', 'topic', 'name', 'email', 'message', 'operations.assignee'] },
    payments: { model: Request, match: { type: 'order' }, search: ['reference', 'name', 'email', 'order.gatewayPaymentId'] },
    customers: { model: User, match: { localAdmin: { $ne: true } }, search: ['name', 'email', 'mobile', 'companyName'], select: 'name email mobile accountType companyName role createdAt' },
    marketing: { model: NewsletterSubscription, match: {}, search: ['email'], select: 'email createdAt' },
    content: { model: Request, match: { type: 'feedback' }, search: ['reference', 'message', 'reviewerRole', 'organization'] },
    activity: { model: Request, match: { type: { $in: ['order', 'valuation', 'quotation', 'pickup', 'contact'] } },
        search: ['reference', 'name', 'type'], select: 'reference type name status updatedAt createdAt' },
};
const statuses = ['submitted', 'under_review', 'confirmed', 'completed', 'cancelled'];
const paid = { $or: [{ 'order.paidAt': { $type: 'date' } }, { 'order.upiPaidAt': { $type: 'date' } }] };
const day = 86400000;

export async function listOperations(req, res) {
    const section = Object.hasOwn(sections, req.params.section) && sections[req.params.section];
    if (!section) return res.sendStatus(404);
    const { q, status, days, date } = req.query;
    const match = { ...section.match };
    if (typeof q === 'string' && q.trim()) {
        const pattern = q.trim().slice(0, 100).replace(/[.*+?^$\{\}()|[\]\\]/g, '\\$&');
        match.$or = section.search.map(field => ({ [field]: { $regex: pattern, $options: 'i' } }));
    }
    if (section.model === Request && statuses.includes(status)) match.status = status;
    if (section.model === User && ['individual', 'business'].includes(status)) match.accountType = status;
    if (section.model === User && status === 'admin') match.role = 'admin';
    if (req.params.section === 'payments') {
        if (status === 'paid') Object.assign(match, { 'order.paymentMode': { $ne: 'test' }, $and: [paid] });
        if (status === 'test') match['order.paymentMode'] = 'test';
        if (status === 'cod') Object.assign(match, { 'order.paymentMethod': 'cod', $nor: [paid] });
        if (status === 'unpaid') Object.assign(match, { 'order.paymentMethod': { $ne: 'cod' }, $nor: [paid] });
    }
    if (req.params.section === 'support' && ['low', 'normal', 'high', 'urgent'].includes(req.query.priority)) {
        match['operations.priority'] = req.query.priority === 'normal' ? { $in: ['normal', null] } : req.query.priority;
    }
    const period = Number(days);
    const dateField = req.params.section === 'activity' ? 'updatedAt' : 'createdAt';
    if ([7, 30, 90].includes(period)) match[dateField] = { $gte: new Date(Date.now() - period * day) };
    if (req.params.section === 'pickups' && typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date))) {
        const start = new Date(date + 'T00:00:00+05:30');
        match.preferredDate = { $gte: start, $lt: new Date(+start + day) };
    }
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const pageSize = 25;
    const sort = req.params.section === 'pickups' && (date || req.query.schedule === '1')
        ? { preferredDate: 1, _id: 1 } : { [dateField]: -1, _id: -1 };
    if (req.params.section === 'pickups' && req.query.schedule === '1') match.preferredDate ??= { $type: 'date' };
    const query = section.model.find(match).sort(sort).skip((page - 1) * pageSize).limit(pageSize);
    if (section.select) query.select(section.select);
    const [rows, total] = await Promise.all([query.lean(), section.model.countDocuments(match)]);
    res.set('Cache-Control', 'no-store').json({ rows, total, pageSize });
}

export async function readOperation(req, res) {
    const section = Object.hasOwn(sections, req.params.section) && sections[req.params.section];
    if (!section || !mongoose.isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: 'Record not found.' });
    const query = section.model.findOne({ _id: req.params.id, ...section.match });
    if (section.select) query.select(section.select);
    const record = await query.lean();
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    return res.set('Cache-Control', 'no-store').json({ record });
}

export async function pickupCalendar(req, res) {
    const { month } = req.query;
    if (typeof month !== 'string' || !/^\d{4}-(?:0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({ message: 'Choose a valid calendar month.' });
    }
    const [year, number] = month.split('-').map(Number);
    if (year < 1000 || year > 9998) return res.status(400).json({ message: 'Choose a valid calendar year.' });
    const start = new Date(month + '-01T00:00:00+05:30');
    const end = new Date(Date.UTC(year, number, 1) - 330 * 60000);
    const grouped = await Request.aggregate([
        { $match: { type: 'pickup', status: { $ne: 'cancelled' }, preferredDate: { $gte: start, $lt: end } } },
        { $group: { _id: { date: { $dateToString: { date: '$preferredDate', format: '%Y-%m-%d', timezone: 'Asia/Kolkata' } }, status: '$status' }, count: { $sum: 1 } } },
    ]);
    const dates = new Map();
    const totals = { confirmed: 0, under_review: 0, completed: 0, submitted: 0 };
    for (const { _id, count } of grouped) {
        dates.set(_id.date, (dates.get(_id.date) || 0) + count);
        if (Object.hasOwn(totals, _id.status)) totals[_id.status] += count;
    }
    return res.set('Cache-Control', 'no-store').json({ days: Array.from(dates, ([_id, count]) => ({ _id, count })), totals });
}

const workFields = {
    orders: ['notes'], pickups: ['route', 'assignee', 'notes'], support: ['assignee', 'priority', 'notes'],
    waste: ['estimatedPaise', 'notes'], bulk: ['estimatedPaise', 'notes'],
};

export async function updateOperation(req, res) {
    const section = Object.hasOwn(sections, req.params.section) && sections[req.params.section];
    const { status, preferredDate, updatedAt, operations } = req.body ?? {};
    if (!['orders', 'waste', 'bulk', 'pickups', 'support'].includes(req.params.section) ||
        !mongoose.isObjectIdOrHexString(req.params.id) || !statuses.includes(status) ||
        typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt))) {
        return res.status(400).json({ message: 'Choose a current request and a valid status.' });
    }
    const changes = { status };
    if (req.params.section === 'pickups' && preferredDate) {
        if (typeof preferredDate !== 'string' || !Number.isFinite(Date.parse(preferredDate))) {
            return res.status(400).json({ message: 'Enter a valid pickup date.' });
        }
        changes.preferredDate = new Date(preferredDate);
    }
    for (const field of workFields[req.params.section]) {
        if (operations?.[field] === undefined) continue;
        const value = operations[field];
        const valid = field === 'estimatedPaise' ? value === null || Number.isSafeInteger(value) && value >= 0 && value <= 10_000_000_000
            : field === 'priority' ? ['low', 'normal', 'high', 'urgent'].includes(value)
                : typeof value === 'string' && value.trim().length <= (field === 'notes' ? 1500 : 120);
        if (!valid) return res.status(400).json({ message: 'Check the operations fields before saving.' });
        changes['operations.' + field] = typeof value === 'string' ? value.trim() : value;
    }
    const record = await Request.findOneAndUpdate({ _id: req.params.id, ...section.match, updatedAt: new Date(updatedAt) },
        { $set: changes }, { returnDocument: 'after', runValidators: true }).lean();
    if (!record) return res.status(409).json({ message: 'This record changed. Reload it before saving.' });
    return res.json({ record });
}

export async function overview(req, res) {
    const days = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
    const end = new Date();
    const start = new Date(+end - days * day);
    const prior = new Date(+start - days * day);
    const inRange = { $gte: start, $lte: end };
    const sales = [{ $match: { type: 'order', status: { $in: ['confirmed', 'completed'] }, createdAt: inRange } }, { $unwind: '$order.lines' }];
    const [orderGroups, revenue, chart, orderChart, latest, activity, stock, popular, customers, volume, counts,
        latestBulk, latestPayments, soldByUnit, openTickets, outOfStock] = await Promise.all([
        Request.aggregate([{ $match: { type: 'order', createdAt: { $gte: prior, $lte: end } } },
            { $group: { _id: { status: '$status', current: { $gte: ['$createdAt', start] } }, count: { $sum: 1 } } }]),
        Request.aggregate([{ $match: { type: 'order', 'order.paymentMode': { $ne: 'test' }, ...paid } }, { $set: { received: { $ifNull: ['$order.paidAt', '$order.upiPaidAt'] } } },
            { $match: { received: { $gte: prior, $lte: end } } },
            { $group: { _id: { $gte: ['$received', start] }, total: { $sum: '$order.totalPaise' } } }]),
        Request.aggregate([{ $match: { type: 'order', 'order.paymentMode': { $ne: 'test' }, ...paid } }, { $set: { received: { $ifNull: ['$order.paidAt', '$order.upiPaidAt'] } } },
            { $match: { received: inRange } },
            { $group: { _id: { $dateToString: { date: '$received', format: '%Y-%m-%d', timezone: 'Asia/Kolkata' } }, total: { $sum: '$order.totalPaise' } } },
            { $sort: { _id: 1 } }]),
        Request.aggregate([{ $match: { type: 'order', createdAt: inRange } },
            { $group: { _id: { $dateToString: { date: '$createdAt', format: '%Y-%m-%d', timezone: 'Asia/Kolkata' } }, count: { $sum: 1 } } }]),
        Request.find({ type: 'order', createdAt: inRange }).select('reference name status order.lines order.totalPaise createdAt').sort({ createdAt: -1 }).limit(5).lean(),
        Request.find({ type: { $in: ['order', 'valuation', 'quotation', 'pickup', 'contact'] }, updatedAt: inRange })
            .select('reference type status updatedAt').sort({ updatedAt: -1 }).limit(4).lean(),
        Product.find({ active: true, stock: { $gt: 0, $lte: 15 } }).select('slug name sku stock unit image listingImage').sort({ stock: 1 }).limit(3).lean(),
        Request.aggregate([...sales, { $group: { _id: '$order.lines.productId', name: { $first: '$order.lines.name' },
            unit: { $first: '$order.lines.unit' }, sold: { $sum: '$order.lines.quantity' }, totalPaise: { $sum: '$order.lines.totalPaise' } } },
            { $sort: { sold: -1 } }, { $limit: 60 }]),
        User.aggregate([{ $match: { role: { $ne: 'admin' }, createdAt: { $gte: prior, $lte: end } } },
            { $group: { _id: { $gte: ['$createdAt', start] }, count: { $sum: 1 } } }]),
        Request.find({ type: 'pickup', status: 'completed', updatedAt: inRange }).select('quantity material').lean(),
        Request.aggregate([{ $match: { type: { $in: ['valuation', 'quotation', 'pickup', 'contact'] }, createdAt: inRange } },
            { $group: { _id: '$type', count: { $sum: 1 } } }]),
        Request.find({ type: 'quotation', createdAt: inRange }).select('reference organization name material quantity preferredDate status')
            .sort({ createdAt: -1 }).limit(5).lean(),
        Request.aggregate([{ $match: { type: 'order', 'order.paymentMode': { $ne: 'test' }, ...paid } },
            { $set: { received: { $ifNull: ['$order.paidAt', '$order.upiPaidAt'] } } },
            { $match: { received: inRange } }, { $sort: { received: -1 } }, { $limit: 4 },
            { $project: { reference: 1, 'order.paymentMethod': 1, 'order.totalPaise': 1, 'order.paidAt': 1, 'order.upiPaidAt': 1 } }]),
        Request.aggregate([...sales, { $group: { _id: '$order.lines.unit', count: { $sum: '$order.lines.quantity' } } }]),
        Request.countDocuments({ type: 'contact', status: { $in: ['submitted', 'under_review', 'confirmed'] } }),
        Product.countDocuments({ active: true, stock: 0 }),
    ]);
    const products = popular.length ? await Product.find({ $or: [
        { slug: { $in: popular.map(item => item._id) } },
        { _id: { $in: popular.map(item => item._id).filter(id => mongoose.isObjectIdOrHexString(id)) } },
    ] }).select('slug name price type department unit image listingImage').lean() : [];
    const top = popular.map(item => ({ ...products.find(product => product.slug === item._id || String(product._id) === item._id), ...item }));
    const weights = Object.create(null);
    for (const { quantity, material } of volume) {
        const kilograms = /^\s*(\d+(?:\.\d+)?)\s*kg\s*$/i.exec(quantity ?? '');
        if (kilograms && material) weights[material] = (weights[material] || 0) + Number(kilograms[1]);
    }
    res.set('Cache-Control', 'no-store').json({ start, end, days, orderGroups, revenue, chart, orderChart, latest, activity, stock, top, customers,
        weights, counts, latestBulk, latestPayments, soldByUnit, openTickets, outOfStock });
}
