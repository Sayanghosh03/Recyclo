import { createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import Product from '../models/Product.js';
import Request from '../models/Request.js';
import User from '../models/User.js';
import { bulkPriceFor } from '../../shared/bulkPricing.mjs';
import { checkoutAmounts, shippingMethods } from '../../shared/checkout.mjs';
import { indiaDate } from '../../shared/indiaDate.mjs';

const now = Date.now();
const ago = hours => new Date(now - hours * 3600000);
const date = offset => new Date(indiaDate(offset, now));
const key = name => createHash('sha256').update('recyclo:activity:v1:' + name).digest('hex').slice(0, 24);
const ref = (prefix, name) => prefix + '-' + key(name).slice(0, prefix === 'OR' ? 24 : 12).toUpperCase();
const people = [
    { name: 'Ananya Roy', email: 'ananya.roy@recyclo.local', mobile: '0000000181', accountType: 'individual',
        address: 'Flat 4B, Lake View Apartments, Kolkata', pinCode: '700029' },
    { name: 'Kabir Sen', email: 'kabir.sen@recyclo.local', mobile: '0000000182', accountType: 'business',
        companyName: 'Riverbend Packaging', address: 'Unit 12, Industrial Estate, Howrah', pinCode: '711101' },
];

function buildActivity(catalogue) {
    const rows = [];
    function add(person, type, reference, status, hours, details) {
        const { name, email, mobile, companyName } = people[person];
        rows.push({ customer: key(email), name, email, phone: mobile, organization: companyName,
            type, reference, status, createdAt: ago(hours), updatedAt: ago(hours), ...details });
        return reference;
    }
    function location(person) {
        const { address, pinCode } = people[person];
        return { address, pinCode };
    }
    function product(slug) {
        const item = catalogue.find(p => p.slug === slug);
        if (!item) throw new Error('Import the product catalogue first. Missing ' + slug);
        return item;
    }
    function order(person, slug, quantity, status, hours) {
        const item = product(slug);
        const shipping = shippingMethods.find(method => method.id === 'standard');
        const unitPricePaise = item.unit === 'kg' ? bulkPriceFor(item, quantity).unitPaise : Math.round(item.price * 100);
        const totalPaise = quantity * unitPricePaise;
        const amounts = checkoutAmounts([{ item, quantity, total: totalPaise / 100 }], shipping);
        return add(person, 'order', ref('OR', slug), status, hours, {
            ...location(person), topic: 'Customer order',
            order: { ...amounts, shippingMethod: shipping.id, paymentMethod: 'cod',
                lines: [{ productId: slug, name: item.name, unit: item.unit, quantity, unitPricePaise, totalPaise }] },
        });
    }
    const stationery = order(0, 'recycled-products-notebooks', 2, 'submitted', 1);
    order(0, 'refurbished-mechanical-keyboard', 1, 'confirmed', 77);
    order(0, 'recycled-products-planter', 3, 'completed', 350);
    order(1, 'raw-materials-steel-offcuts', 15, 'confirmed', 52);
    order(0, 'refurbished-monitor', 2, 'under_review', 28);
    order(1, 'raw-materials-hdpe-flakes', 10, 'submitted', 2);

    const laptop = add(0, 'valuation', ref('EL', 'laptop'), 'confirmed', 50, {
        ...location(0), topic: 'Sell electronics', material: 'Laptop', productName: 'ThinkPad T480',
        deviceCondition: 'Working', quantity: '1', operations: { estimatedPaise: 865000 },
    });
    add(0, 'pickup', ref('PU', 'laptop-collection'), 'confirmed', 30, {
        ...location(0), relatedReference: laptop, material: 'ThinkPad T480', quantity: '1',
        preferredDate: date(1), preferredTime: '10 AM – 1 PM', operations: { route: 'Kolkata South', assignee: 'Arjun Das' },
    });
    add(0, 'valuation', ref('VAL', 'paper'), 'submitted', 4, {
        ...location(0), topic: 'Sell Waste & Scrap', material: 'Paper & Cardboard', productName: 'Newspapers', quantity: '9 kg',
    });
    add(1, 'valuation', ref('VAL', 'aluminium'), 'confirmed', 25, {
        ...location(1), topic: 'Sell Waste & Scrap', material: 'Metals', productName: 'Aluminium sheets', quantity: '24 kg',
        operations: { estimatedPaise: 288000, notes: 'Confirm the weight at collection.' },
    });
    add(1, 'pickup', ref('PU', 'film'), 'submitted', 5, {
        ...location(1), material: 'Plastic film', quantity: '65 kg', preferredDate: date(2), preferredTime: '2 PM – 5 PM',
    });
    add(1, 'pickup', ref('PU', 'paper-trimmings'), 'confirmed', 41, {
        ...location(1), material: 'Kraft paper trimmings', quantity: '45 kg', preferredDate: date(0), preferredTime: '2 PM – 5 PM',
        operations: { route: 'Howrah East', assignee: 'Riya Bose' },
    });
    add(1, 'pickup', ref('PU', 'cartons'), 'completed', 240, {
        ...location(1), material: 'Cardboard', quantity: '128 kg', preferredDate: date(-7), preferredTime: '10 AM – 1 PM',
        operations: { route: 'Howrah East', assignee: 'Riya Bose' }, updatedAt: ago(164),
    });
    add(1, 'quotation', ref('QT', 'hdpe'), 'confirmed', 90, {
        material: product('raw-materials-hdpe-flakes').name, quantity: '250 kg', message: 'Please include delivery to Howrah.',
        operations: { estimatedPaise: 1375000 }, updatedAt: ago(12),
    });
    add(1, 'quotation', ref('QT', 'steel'), 'under_review', 24, {
        material: product('raw-materials-steel-offcuts').name, quantity: '500 kg', message: 'Can we arrange two equal consignments?',
        operations: { estimatedPaise: 1620000, notes: 'Check the freight allowance before confirming.' },
    });
    add(0, 'contact', ref('CT', 'delivery'), 'confirmed', 0.8, {
        topic: 'Delivery instructions', relatedReference: stationery, message: 'Can the parcel be left with reception?',
        operations: { assignee: 'Mira Paul', priority: 'normal', notes: 'Confirm the recipient name before dispatch.' },
        replies: [{ sender: 'support', body: 'Who should the courier ask for at reception?', sentAt: ago(0.5) }], updatedAt: ago(0.5),
    });
    add(1, 'contact', ref('CT', 'carton-weight'), 'submitted', 6, {
        topic: 'Collection weight slip', relatedReference: ref('PU', 'cartons'), message: 'Please share a copy of the weight slip.',
        operations: { priority: 'high', assignee: 'Mira Paul' },
        replies: [
            { sender: 'support', body: 'Do you need the vehicle number included?', sentAt: ago(4) },
            { sender: 'customer', body: 'Yes, please include it for our dispatch register.', sentAt: ago(3) },
        ], updatedAt: ago(3),
    });
    return rows;
}

async function importActivity() {
    if (process.env.NODE_ENV !== 'development') throw new Error('Activity import requires the development environment.');
    await connectDatabase();
    const rows = buildActivity(await Product.find().select('slug name price previousPrice bulkTiers unit').lean());
    const users = [];
    for (const person of people) {
        const { email, mobile, name, pinCode, address, accountType, companyName } = person;
        const _id = key(email);
        const existing = await User.findOne({ $or: [{ _id }, { email }, { mobile }] }).lean();
        if (existing) {
            if (String(existing._id) !== _id || existing.email !== email || existing.role !== 'user') {
                throw new Error('An account already uses these details. No accounts were changed.');
            }
            continue;
        }
        const envKey = 'ACTIVITY_' + accountType.toUpperCase() + '_PASSWORD';
        const password = process.env[envKey];
        if (!password || password.length < 12 || Buffer.byteLength(password) > 72) throw new Error('Set ' + envKey + ' to a unique password of 12 to 72 bytes.');
        const deliveryContact = { name, email, phone: mobile, pinCode };
        users.push(new User({ _id, name, email, mobile, accountType, companyName, address, deliveryContact,
            addresses: [{ ...deliveryContact, address, label: companyName ? 'Office' : 'Home' }],
            passwordHash: await bcrypt.hash(password, 12), createdAt: ago(500), updatedAt: ago(500) }));
    }
    const existing = await Request.find({ reference: { $in: rows.map(row => row.reference) } }).select('reference customer').lean();
    const requests = [];
    for (const row of rows) {
        const found = existing.find(item => item.reference === row.reference);
        if (found && String(found.customer) !== row.customer) throw new Error('Reference already in use.');
        if (!found) requests.push(new Request(row));
    }
    await Promise.all([...users, ...requests].map(doc => doc.validate()));
    if (users.length) await User.insertMany(users, { timestamps: false });
    if (requests.length) await Request.insertMany(requests, { timestamps: false });
    console.log('Added %d customers and %d requests to %s.', users.length, requests.length, mongoose.connection.name);
}

try {
    await importActivity();
} catch (error) {
    console.error(error.message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[MongoDB URI]'));
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
