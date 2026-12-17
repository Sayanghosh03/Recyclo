import mongoose from 'mongoose';
import Request from '../models/Request.js';
import Product from '../models/Product.js';
import ProductReview from '../models/ProductReview.js';
import { catalogueReviewKeys } from '../services/catalogueProducts.js';
import User from '../models/User.js';
import NewsletterSubscription from '../models/NewsletterSubscription.js';
import { reference } from '../utils/requestReference.js';
import { indiaDate, pickupDate } from '../../shared/indiaDate.mjs';
import { paymentMethods } from '../../shared/checkout.mjs';

const sections = {
    reviews: { model: ProductReview, match: {}, search: ['productKey', 'displayName', 'title', 'body'],
        select: 'productKey displayName title body stars photoCount hidden moderationReason createdAt updatedAt' },
    orders: { model: Request, match: { type: 'order' }, search: ['reference', 'name', 'email', 'order.lines.name'] },
    waste: { model: Request, match: { type: 'valuation' }, search: ['reference', 'name', 'material', 'productName', 'brandModel', 'phone'] },
    bulk: { model: Request, match: { type: 'quotation' }, search: ['reference', 'organization', 'name', 'material'] },
    pickups: { model: Request, match: { type: 'pickup' }, search: ['reference', 'name', 'organization', 'material', 'address', 'operations.route', 'operations.assignee'] },
    support: { model: Request, match: { type: 'contact' }, search: ['reference', 'relatedReference', 'topic', 'name', 'email', 'message', 'replies.body', 'operations.assignee'] },
    payments: { model: Request, match: { type: 'order' }, search: ['reference', 'name', 'email', 'order.gatewayPaymentId'] },
    customers: { model: User, match: { localAdmin: { $ne: true } }, search: ['name', 'email', 'mobile', 'companyName'], select: 'name email mobile accountType companyName role createdAt' },
    marketing: { model: NewsletterSubscription, match: {}, search: ['email'], select: 'email createdAt' },
    content: { model: Request, match: { type: 'feedback' }, search: ['reference', 'message', 'reviewerRole', 'organization'] },
    activity: { model: Request, match: { type: { $in: ['order', 'valuation', 'quotation', 'pickup', 'contact'] } },
        search: ['reference', 'name', 'type', 'organization', 'productName', 'topic'], select: 'reference type name status updatedAt createdAt' },
};
const statuses = ['submitted', 'under_review', 'confirmed', 'completed', 'cancelled'];
const paid = { $or: [{ 'order.paidAt': { $type: 'date' } }, { 'order.upiPaidAt': { $type: 'date' } }] };
const day = 86400000;
const periodStart = (days, now) => new Date(indiaDate(1 - days, now) + 'T00:00:00+05:30');
const activeStatuses = ['submitted', 'under_review', 'confirmed'];

function searchConditions(fields, text) {
    const pattern = text.trim().slice(0, 100).replace(/[.*+?^$\{\}()|[\]\\]/g, '\\$&');
    return fields.map(field => ({ [field]: { $regex: pattern, $options: 'i' } }));
}

export async function searchAdmin(req, res) {
    const { q } = req.query;
    if (typeof q !== 'string' || q.trim().length < 2) return res.status(400).json({ message: 'Enter at least two characters.' });
    const [requests, products, customers] = await Promise.all([
        Request.find({ ...sections.activity.match, $or: searchConditions([...sections.activity.search, 'order.lines.name', 'email', 'phone', 'material', 'relatedReference'], q) })
            .select('reference type name organization productName').sort('-updatedAt').limit(5).lean(),
        Product.find({ $or: searchConditions(['name', 'sku', 'type'], q) }).select('name type sku').limit(3).lean(),
        User.find({ ...sections.customers.match, $or: searchConditions(sections.customers.search, q) })
            .select('name email companyName').limit(3).lean(),
    ]);
    res.set('Cache-Control', 'no-store').json({ requests, products, customers });
}

// Only admin creation routes can explicitly select an existing customer's account.
export async function attachCustomer(req, res, next) {
    const id = req.body?.customerId;
    if (id === undefined) return next();
    const user = mongoose.isObjectIdOrHexString(id) && await User.findOne({ _id: id, role: 'user', localAdmin: { $ne: true } })
        .select('name email mobile accountType').lean();
    if (!user) return res.status(400).json({ message: 'Choose a current customer account.' });
    req.customerId = user._id;
    req.customerName = user.name;
    req.customerAccountType = user.accountType;
    Object.assign(req.body, { name: user.name, email: user.email, phone: user.mobile });
    next();
}

async function reviewProducts() {
    const products = await Product.find().select('name slug reviewKey').lean();
    return new Map(products.flatMap(item => catalogueReviewKeys(item).map(key => [key, item])));
}

export async function moderateReview(req, res) {
    const { hidden, updatedAt, reason } = req.body || {};
    if (!mongoose.isObjectIdOrHexString(req.params.id) || typeof hidden !== 'boolean' ||
        typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt)) ||
        (hidden && (typeof reason !== 'string' || !reason.trim() || reason.length > 250))) {
        return res.status(400).json({ message: 'Check the review and enter a reason before hiding it.' });
    }
    const result = await ProductReview.updateOne({ _id: req.params.id, updatedAt: new Date(updatedAt), hidden: hidden ? { $ne: true } : true },
        { $set: { hidden, moderationReason: hidden ? reason.trim() : '' } }, { timestamps: false });
    if (!result.matchedCount) return res.status(409).json({ message: 'This review changed. Reload the page to check it.' });
    return readOperation(req, res);
}

export async function listOperations(req, res) {
    const section = Object.hasOwn(sections, req.params.section) && sections[req.params.section];
    if (!section) return res.sendStatus(404);
    const { q, status, days, date } = req.query;
    const match = { ...section.match };
    if (typeof q === 'string' && q.trim()) {
        match.$or = searchConditions(section.search, q);
    }
    const byKey = section.model === ProductReview ? await reviewProducts() : null;
    if (byKey) {
        if (status === 'visible') match.hidden = { $ne: true };
        if (status === 'hidden') match.hidden = true;
        if (status === 'low') match.stars = { $lte: 2 };
        if (status === 'photos') match.photoCount = { $gt: 0 };
        if (match.$or) {
            const term = q.trim().toLowerCase();
            match.$or.push({ productKey: { $in: [...byKey.keys()].filter(key => byKey.get(key).name.toLowerCase().includes(term)) } });
        }
    }
    if (section.model === Request && statuses.includes(status)) match.status = status;
    if (req.params.section === 'support' && status === 'open') match.status = { $in: activeStatuses };
    if (req.params.section === 'pickups' && ['active', 'unassigned'].includes(status)) {
        match.status = { $in: activeStatuses };
        if (status === 'unassigned') match['operations.assignee'] = { $in: [null, ''] };
    }
    if (section.model === User && ['individual', 'business'].includes(status)) match.accountType = status;
    if (section.model === User && status === 'admin') match.role = 'admin';
    if (req.params.section === 'payments') {
        if (status === 'paid') Object.assign(match, { 'order.paymentMode': { $ne: 'test' }, $and: [paid] });
        if (status === 'test') match['order.paymentMode'] = 'test';
        if (status === 'cod') Object.assign(match, { 'order.paymentMode': { $ne: 'test' }, 'order.paymentMethod': 'cod', $nor: [paid] });
        if (status === 'unpaid') Object.assign(match, { status: { $ne: 'cancelled' }, 'order.paymentMode': { $ne: 'test' }, 'order.paymentMethod': { $ne: 'cod' }, $nor: [paid] });
    }
    if (match.type === 'order' && paymentMethods.some(row => row.id === req.query.method)) {
        (match.$and ??= []).push({ 'order.paymentMethod': req.query.method });
    }
    if (req.params.section === 'support' && ['low', 'normal', 'high', 'urgent'].includes(req.query.priority)) {
        match['operations.priority'] = req.query.priority === 'normal' ? { $in: ['normal', null] } : req.query.priority;
    }
    const period = Number(days);
    const dateField = req.params.section === 'activity' ? 'updatedAt' : 'createdAt';
    if ([7, 30, 90].includes(period)) match[dateField] = { $gte: periodStart(period) };
    if (req.params.section === 'pickups' && typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date))) {
        const start = new Date(date + 'T00:00:00+05:30');
        match.preferredDate = { $gte: start, $lt: new Date(+start + day) };
        if (req.query.schedule !== '1') match.status = { $ne: 'cancelled' };
    }
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const pageSize = 25;
    const direction = req.query.sort === 'oldest' ? 1 : -1;
    const sortBy = req.query.sort === 'updated' && section.model === Request ? 'updatedAt' : dateField;
    const sort = req.params.section === 'pickups' && (date || req.query.schedule === '1')
        ? { preferredDate: 1, _id: 1 } : { [sortBy]: direction, _id: direction };
    if (req.params.section === 'pickups' && req.query.schedule === '1') match.preferredDate ??= { $type: 'date' };
    const query = section.model.find(match).sort(sort).skip((page - 1) * pageSize).limit(pageSize);
    if (section.select) query.select(section.select);
    else query.select('-replies -operations.notes');
    const [rows, total] = await Promise.all([query.lean(), section.model.countDocuments(match)]);
    if (byKey) for (const row of rows) row.name = byKey.get(row.productKey)?.name;
    res.set('Cache-Control', 'no-store').json({ rows, total, pageSize });
}

async function operationDetail(query, section) {
    if (section.match.type === 'valuation') query.select('+photos');
    if (section.select) query.select(section.select);
    if (section.model === ProductReview) query.select('photos');
    const record = await query.lean();
    if (record && section.model === ProductReview) {
        const product = (await reviewProducts()).get(record.productKey);
        record.name = product?.name;
        record.productId = product?.slug || product?._id;
        record.photos = record.photos?.map(photo => 'data:image/webp;base64,' + Buffer.from(photo.value()).toString('base64'));
    }
    if (record?.type === 'valuation') {
        record.photos = record.photos?.map(photo => 'data:image/webp;base64,' + Buffer.from(photo.value()).toString('base64'));
        record.pickup = await Request.findOne({ type: 'pickup', relatedReference: record.reference }).select('reference status').lean();
        if (record.customer && !record.name) record.name = (await User.findById(record.customer).select('name').lean())?.name;
    }
    if (record?.relatedReference && ['pickup', 'contact'].includes(record.type)) {
        record.related = await Request.findOne({ reference: record.relatedReference.toUpperCase(), ...sections.activity.match,
            ...(record.customer && { customer: record.customer }) })
            .select('reference type').lean();
    }
    return record;
}

export async function scheduleValuationPickup(req, res) {
    const { preferredDate, preferredTime, name, address, updatedAt } = req.body ?? {};
    const date = pickupDate(preferredDate);
    if (!mongoose.isObjectIdOrHexString(req.params.id) || typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt)) ||
        !date ||
        typeof preferredTime !== 'string' || !preferredTime.trim() || preferredTime.length > 80 ||
        typeof name !== 'string' || !name.trim() || name.length > 160 || typeof address !== 'string' || !address.trim() || address.length > 500) {
        return res.status(400).json({ message: 'Check the contact, address, pickup date and time slot.' });
    }
    const valuation = await Request.findOne({
        _id: req.params.id, type: 'valuation', status: 'confirmed', updatedAt: new Date(updatedAt),
    }).lean();
    if (!valuation) return res.status(409).json({ message: 'Reload the request and check that the valuation is approved.' });
    try {
        const pickup = await Request.findOneAndUpdate({ type: 'pickup', relatedReference: valuation.reference }, {
            $setOnInsert: {
                customer: valuation.customer, reference: reference('PU'), status: 'confirmed',
                material: valuation.productName || valuation.material, quantity: valuation.quantity,
                phone: valuation.phone, pinCode: valuation.pinCode, name, address, preferredTime, preferredDate: date,
                createdAt: new Date(), updatedAt: new Date(),
            },
        }, { upsert: true, timestamps: false, returnDocument: 'after', runValidators: true }).select('reference').lean();
        res.set('Cache-Control', 'no-store').json({ pickup });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: 'A pickup was just scheduled. Refresh to view it.' });
        throw error;
    }
}

export async function readOperation(req, res) {
    const section = Object.hasOwn(sections, req.params.section) && sections[req.params.section];
    if (!section || !mongoose.isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: 'Record not found.' });
    const query = section.model.findOne({ _id: req.params.id, ...section.match });
    const record = await operationDetail(query, section);
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    if (section.model === User && record.role === 'user') {
        record.recent = await Request.find({ customer: record._id, ...sections.activity.match })
            .select(sections.activity.select).sort('-updatedAt').limit(10).lean();
    }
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

async function verifyDirectUpi(req, res) {
    const { updatedAt, receipt, amountPaise } = req.body || {};
    if (!mongoose.isObjectIdOrHexString(req.params.id) || typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt)) ||
        typeof receipt !== 'string' || !/^\d{12}$/.test(receipt) || !Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
        return res.status(400).json({ message: 'Enter the credited amount and 12-digit UPI reference from your bank.' });
    }
    try {
        const record = await Request.findOneAndUpdate({
            _id: req.params.id, updatedAt: new Date(updatedAt), type: 'order', status: { $in: activeStatuses },
            'order.paymentMethod': 'upi', 'order.directUpi': true, 'order.totalPaise': amountPaise,
            'order.paidAt': null, 'order.upiPaidAt': null,
        }, { $set: { 'order.upiReceipt': receipt, 'order.upiPaidAt': new Date(), 'order.upiVerifiedBy': req.user.id } },
        { returnDocument: 'after', runValidators: true }).lean();
        if (!record) return res.status(409).json({ message: 'Check the credited amount and reload the latest payment status.' });
        return res.set('Cache-Control', 'no-store').json({ record });
    } catch (error) {
        if (error.code !== 11000) throw error;
        return res.status(409).json({ message: 'This bank reference is already recorded.' });
    }
}

export async function updateOperation(req, res) {
    if (req.params.section === 'payments') return verifyDirectUpi(req, res);
    if (req.params.section === 'reviews') return moderateReview(req, res);
    const section = Object.hasOwn(sections, req.params.section) && sections[req.params.section];
    const { status, preferredDate, preferredTime, updatedAt, operations, reply } = req.body ?? {};
    if (!['orders', 'waste', 'bulk', 'pickups', 'support'].includes(req.params.section) ||
        !mongoose.isObjectIdOrHexString(req.params.id) || !statuses.includes(status) ||
        typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt))) {
        return res.status(400).json({ message: 'Choose a current request and a valid status.' });
    }
    const changes = { status };
    if (req.params.section === 'pickups' && preferredDate !== undefined) {
        changes.preferredDate = pickupDate(preferredDate);
        if (!changes.preferredDate) return res.status(400).json({ message: 'Choose a valid pickup date from today onwards.' });
    }
    if (req.params.section === 'pickups' && preferredTime !== undefined) {
        if (typeof preferredTime !== 'string' || preferredTime.length > 80) return res.status(400).json({ message: 'Enter a valid time slot.' });
        changes.preferredTime = preferredTime.trim();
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
    const filter = { _id: req.params.id, ...section.match, updatedAt: new Date(updatedAt) };
    if (req.params.section === 'orders' && ['confirmed', 'completed'].includes(status)) {
        filter.$or = [{ 'order.directUpi': { $ne: true } }, { 'order.upiPaidAt': { $type: 'date' } }];
    }
    const update = { $set: changes };
    if (reply !== undefined) {
        if (req.params.section !== 'support' || typeof reply !== 'string' || !reply.trim() || reply.trim().length > 1200) {
            return res.status(400).json({ message: 'Enter a ticket reply of up to 1,200 characters.' });
        }
        filter.customer = { $type: 'objectId' };
        update.$push = { replies: { sender: 'support', body: reply.trim(), sentAt: new Date() } };
    }
    const record = await operationDetail(Request.findOneAndUpdate(filter, update,
        { returnDocument: 'after', runValidators: true }), section);
    if (!record) return res.status(409).json({ message: req.params.section === 'orders'
        ? 'Refresh the order and verify any outstanding UPI credit before shipping.' : 'This record changed. Reload it before saving.' });
    return res.set('Cache-Control', 'no-store').json({ record });
}

export async function overview(req, res) {
    const days = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
    const end = new Date();
    const start = periodStart(days, end);
    const prior = new Date(+start - days * day);
    const inRange = { $gte: start, $lte: end };
    const sales = [{ $match: { type: 'order', 'order.paymentMode': { $ne: 'test' }, status: { $in: ['confirmed', 'completed'] }, createdAt: inRange } }, { $unwind: '$order.lines' }];
    const [orderGroups, revenue, chart, orderChart, latest, activity, stock, popular, customers, volume, counts,
        latestBulk, latestPayments, soldByUnit, pending, outOfStock, lowStock] = await Promise.all([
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
        Request.find({ type: 'order', createdAt: inRange }).select('reference name status order.lines order.totalPaise order.paymentMode createdAt').sort({ createdAt: -1 }).limit(5).lean(),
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
        Request.find({ type: 'quotation', createdAt: inRange }).select('reference organization name material quantity createdAt status')
            .sort({ createdAt: -1 }).limit(5).lean(),
        Request.aggregate([{ $match: { type: 'order', 'order.paymentMode': { $ne: 'test' }, ...paid } },
            { $set: { received: { $ifNull: ['$order.paidAt', '$order.upiPaidAt'] } } },
            { $match: { received: inRange } }, { $sort: { received: -1 } }, { $limit: 4 },
            { $project: { reference: 1, 'order.paymentMethod': 1, 'order.totalPaise': 1, 'order.paidAt': 1, 'order.upiPaidAt': 1 } }]),
        Request.aggregate([...sales, { $group: { _id: '$order.lines.unit', count: { $sum: '$order.lines.quantity' } } }]),
        Request.aggregate([
            { $match: { $or: [
                { type: { $in: ['order', 'valuation', 'quotation', 'pickup'] }, status: 'submitted' },
                { type: 'contact', status: { $in: activeStatuses } },
            ] } },
            { $group: { _id: '$type', count: { $sum: 1 } } },
        ]),
        Product.countDocuments({ active: true, stock: 0 }),
        Product.countDocuments({ active: true, stock: { $gt: 0, $lte: 15 } }),
    ]);
    const products = popular.length ? await Product.find({ $or: [
        { slug: { $in: popular.map(item => item._id) } },
        { _id: { $in: popular.map(item => item._id).filter(id => mongoose.isObjectIdOrHexString(id)) } },
    ] }).select('slug name price type department unit image listingImage').lean() : [];
    const top = popular.map(item => {
        const product = products.find(product => product.slug === item._id || String(product._id) === item._id);
        return { ...product, ...item, catalogueId: product?._id };
    });
    const workload = Object.fromEntries(pending.map(({ _id, count }) => [_id, count]));
    const weights = Object.create(null);
    for (const { quantity, material } of volume) {
        const kilograms = /^\s*(\d+(?:\.\d+)?)\s*kg\s*$/i.exec(quantity ?? '');
        if (kilograms && material) weights[material] = (weights[material] || 0) + Number(kilograms[1]);
    }
    res.set('Cache-Control', 'no-store').json({ start, end, days, orderGroups, revenue, chart, orderChart, latest, activity, stock, top, customers,
        weights, collected: volume.length, counts, latestBulk, latestPayments, soldByUnit, workload, openTickets: workload.contact || 0, outOfStock, lowStock });
}
