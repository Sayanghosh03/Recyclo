import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { indiaDate, pickupDate } from '../../shared/indiaDate.mjs';

// This suite owns a fresh loopback database and never uses the application's configured URI.
const dbName = 'recyclo_checks_' + randomUUID().replaceAll('-', '');
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/' + dbName;
process.env.NODE_ENV = 'test';
process.env.RAZORPAY_KEY_ID = '';
process.env.RAZORPAY_KEY_SECRET = '';
process.env.UPI_DIRECT_ENABLED = 'true';
process.env.UPI_MERCHANT_ID = 'recyclo@local';
process.env.UPI_MERCHANT_NAME = 'Recyclo';
process.env.JWT_SECRET = randomUUID();
const { default: app } = await import('../app.js');
const { default: User } = await import('../models/User.js');
const { default: Request } = await import('../models/Request.js');
const { default: Product } = await import('../models/Product.js');
let server, admin, customer, other, customerId, product;

async function call(token, path, method = 'GET', data, expected = 200) {
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
        method, body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    });
    const body = await response.json().catch(() => ({}));
    assert.equal(response.status, expected, method + ' ' + path + ' ' + (body.message || response.status));
    return body;
}
async function records(token) {
    return (await call(token, 'auth/account')).records;
}
before(async () => {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    await Promise.all([User.init(), Request.init(), Product.init()]);
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const password = randomUUID();
    const passwordHash = await bcrypt.hash(password, 4);
    async function login(name, mobile, role = 'user') {
        const email = name + '@recyclo.local';
        await User.create({ name, email, mobile, role, passwordHash });
        return call(null, (role === 'admin' ? 'admin' : 'auth') + '/login', 'POST', { email, password });
    }
    admin = (await login('operations', '0000000001', 'admin')).token;
    const owner = await login('customer', '0000000002');
    customer = owner.token;
    customerId = owner.user.id;
    other = (await login('another', '0000000003')).token;
    product = await Product.create({ name: 'Copper', category: 'Copper', department: 'raw-materials', unit: 'kg',
        description: 'Sorted copper', image: '/images/copper.webp', price: 750, stock: 10 });
});
after(async () => {
    server?.close();
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
});

test('ticket ownership, private notes, reply history and stale updates', async () => {
    const path = 'admin/operations/support';
    await call(customer, path, 'GET', undefined, 403);
    await call(admin, path, 'POST', { customerId, topic: 'Delivery', message: 'When is delivery?' }, 201);
    const ticket = (await records(customer)).find(row => row.type === 'contact');
    assert.ok(ticket.canReply);
    const url = path + '/' + ticket._id;
    const reply = 'auth/account/tickets/' + ticket._id + '/replies';
    const patch = { updatedAt: ticket.updatedAt, status: 'confirmed', reply: 'Please confirm the day.',
        operations: { notes: 'For staff', priority: 'high', assignee: 'Dispatch' } };
    await call(admin, url, 'PATCH', patch);
    await call(admin, url, 'PATCH', patch, 409);
    await call(other, reply, 'POST', { message: 'Hello' }, 404);
    const { record } = await call(customer, reply, 'POST', { message: 'Monday works.' });
    assert.equal(record.status, 'submitted');
    assert.equal(record.operations, undefined);
    assert.deepEqual(record.replies.map(row => row.sender), ['support', 'customer']);
    const queue = await call(admin, path + '?priority=high&status=open&q=Monday');
    assert.equal(queue.total, 1);
    assert.equal(queue.rows[0].operations.notes, undefined);
    assert.equal((await call(admin, url)).record.operations.notes, 'For staff');
    const tracking = await call(null, 'tracking/' + record.reference);
    assert.equal(tracking.replies, undefined);
    assert.equal(tracking.operations, undefined);
    await call(admin, url, 'PATCH', { updatedAt: record.updatedAt, status: 'completed' });
    await call(customer, reply, 'POST', { message: 'Monday' }, 404);
});

test('only confirmed quote totals reach the customer who made the enquiry', async () => {
    const data = { name: 'Buyer', email: 'buyer@recyclo.local', organization: 'Copper Works', productId: product.id, quantity: 20 };
    const { reference } = await call(customer, 'requests/bulk-quote', 'POST', data, 201);
    const quote = (await records(customer)).find(row => row.reference === reference);
    const path = 'admin/operations/bulk/' + quote._id;
    const { record } = await call(admin, path, 'PATCH', { updatedAt: quote.updatedAt, status: 'under_review',
        operations: { estimatedPaise: 1450000, notes: 'Freight pending' } });
    const pending = (await records(customer)).find(row => row.reference === reference);
    assert.equal(pending.estimatedPaise, undefined);
    assert.equal(pending.operations, undefined);
    await call(admin, path, 'PATCH', { updatedAt: record.updatedAt, status: 'confirmed' });
    assert.equal((await records(customer)).find(row => row.reference === reference).estimatedPaise, 1450000);
    assert.equal((await records(other)).length, 0);
    const guest = await call(null, 'requests/bulk-quote', 'POST', { ...data, customerId }, 201);
    assert.ok(!(await records(customer)).some(row => row.reference === guest.reference));
});

test('approved valuations schedule one linked pickup and preserve its date on retry', async () => {
    const path = 'admin/operations/waste';
    await call(admin, path, 'POST', { customerId, material: 'Metals', productName: 'Wire', quantity: '8',
        address: 'Lake Road', pinCode: '700029' }, 201);
    const row = (await records(customer)).find(item => item.type === 'valuation');
    const url = path + '/' + row._id;
    const { record } = await call(admin, url, 'PATCH', { updatedAt: row.updatedAt, status: 'confirmed', operations: { estimatedPaise: 300000 } });
    const data = { name: 'Buyer', address: 'Lake Road', preferredDate: indiaDate(1), preferredTime: 'Morning', updatedAt: record.updatedAt };
    await call(admin, url + '/pickup', 'POST', { ...data, preferredDate: indiaDate(-1) }, 400);
    const first = await call(admin, url + '/pickup', 'POST', data);
    const second = await call(admin, url + '/pickup', 'POST', { ...data, preferredDate: indiaDate(2) });
    assert.equal(first.pickup._id, second.pickup._id);
    const pickups = (await records(customer)).filter(r => r.type === 'pickup');
    assert.equal(pickups.length, 1);
    assert.equal(pickups[0].relatedReference, row.reference);
    assert.equal(pickups[0].preferredDate.slice(0, 10), data.preferredDate);
    assert.equal((await call(admin, 'admin/operations/pickups?date=' + data.preferredDate)).total, 1);
    assert.equal(pickupDate('2099-02-30'), null);
    assert.equal(indiaDate(0, Date.parse('2026-12-31T18:30:00Z')), '2027-01-01');
});

test('stock edits require a current version, and search and overview reflect stored data', async () => {
    const path = 'admin/products/' + product.id + '/stock';
    const update = { stock: 0, updatedAt: product.updatedAt };
    await call(customer, path, 'PATCH', update, 403);
    await call(admin, path, 'PATCH', { ...update, stock: -1 }, 400);
    await call(admin, path, 'PATCH', update);
    await call(admin, path, 'PATCH', update, 409);
    assert.equal((await call(admin, 'admin/search?q=copper')).products[0]._id, product.id);
    const overview = await call(admin, 'admin/overview?days=7');
    assert.equal(overview.outOfStock, 1);
    assert.equal(indiaDate(0, Date.parse(overview.start)), indiaDate(-6));
});

test('admin orders use the selected account and enforce the business catalogue', async () => {
    const business = await User.create({ name: 'Buyer', email: 'buyer@recyclo.local', mobile: '0000000004',
        accountType: 'business', passwordHash: await bcrypt.hash(randomUUID(), 4) });
    const notebook = await Product.create({ name: 'Notebook', category: 'Office', department: 'recycled-products',
        unit: 'each', description: 'Paper notebook', image: '/images/notebook.webp', price: 100, stock: 5 });
    const data = { customerId: business.id, items: [{ productId: notebook.id, quantity: 1 }],
        address: 'Lake Road', pinCode: '700029', shippingMethod: 'standard', paymentMethod: 'cod',
        orderKey: randomUUID().replaceAll('-', ''), expectedTotalPaise: 14900 };
    await call(admin, 'admin/operations/orders', 'POST', data, 409);
    const { reference } = await call(admin, 'admin/operations/orders', 'POST', { ...data, customerId }, 201);
    const order = (await records(customer)).find(row => row.reference === reference);
    assert.equal(order.order.totalPaise, 14900);
    assert.equal((await records(other)).length, 0);
});

test('assigning a pickup preserves the appointment, status and customer privacy', async () => {
    const path = 'admin/operations/pickups';
    const preferredDate = indiaDate(3);
    const data = { customerId, address: 'Lake Road', material: 'Paper', quantity: '4 kg', preferredDate, preferredTime: 'Morning' };
    const { reference } = await call(admin, path, 'POST', data, 201);
    const filter = path + '?schedule=1&status=unassigned&date=' + preferredDate;
    const { rows } = await call(admin, filter);
    assert.equal(rows.length, 1);
    const { _id, status, updatedAt } = rows[0];
    await call(admin, path + '/' + _id, 'PATCH', { status, updatedAt, operations: { assignee: 'Dispatcher', route: 'South' } });
    assert.equal((await call(admin, filter)).total, 0);
    const row = (await records(customer)).find(item => item.reference === reference);
    assert.equal(row.status, 'confirmed');
    assert.equal(row.preferredDate.slice(0, 10), preferredDate);
    assert.equal(row.operations, undefined);
});

test('administrator preferences persist and checkout settings reject stale writes', async () => {
    const settings = { name: 'Recyclo', email: '', phone: '', compact: true, impact: false, stock: true, orders: true, tickets: false, pickups: true };
    await call(customer, 'admin/preferences', 'PUT', settings, 403);
    await call(admin, 'admin/preferences', 'PUT', settings);
    assert.deepEqual((await call(admin, 'admin/preferences')).settings, settings);
    const path = 'admin/checkout-settings';
    const initial = await call(admin, path);
    assert.ok(initial.methods.includes('emi') && initial.methods.includes('wallet'));
    await call(admin, path, 'PUT', { ...initial, methods: ['anything'] }, 400);
    const coupon = { enabled: true, code: 'SPRING10', percent: 10 };
    const saved = await call(admin, path, 'PUT', { ...initial, methods: ['upi', 'card'], coupon });
    await call(admin, path, 'PUT', initial, 409);
    assert.deepEqual((await call(admin, path)).methods, ['upi', 'card']);
    await call(null, 'checkout/coupon', 'POST', { code: 'wrong' }, 400);
    assert.equal((await call(null, 'checkout/coupon', 'POST', { code: 'spring10' })).coupon.percent, 10);
    const item = await Product.create({ name: 'Paper', category: 'Office', department: 'recycled-products',
        unit: 'each', description: 'Paper set', image: '/images/paper.webp', price: 100, previousPrice: 120, stock: 2 });
    const body = { items: [{ productId: item.id, quantity: 2 }], shippingMethod: 'standard', paymentMethod: 'cod',
        name: 'Buyer', email: 'buyer@workspace.invalid', phone: '0000000011', address: 'Lake Road', pinCode: '700029',
        orderKey: randomUUID().replaceAll('-', ''), expectedTotalPaise: 22900, couponCode: 'SPRING10' };
    await call(customer, 'requests/order', 'POST', { ...body, expectedTotalPaise: 1 }, 409);
    await call(customer, 'requests/order', 'POST', { ...body, items: [{ productId: item.id, quantity: 3 }], expectedTotalPaise: 31900 }, 409);
    const { reference } = await call(customer, 'requests/order', 'POST', body, 201);
    assert.equal((await call(customer, 'requests/order', 'POST', body)).reference, reference);
    const { order } = await Request.findOne({ reference });
    assert.equal(order.couponPaise, 2000);
    assert.equal(order.discountPaise, 6000);
    assert.equal(order.totalPaise, 22900);
    assert.equal((await call(admin, 'admin/operations/orders?method=card')).total, 0);
    assert.ok((await call(admin, 'admin/operations/orders?method=cod')).total > 0);
    await call(admin, path, 'PUT', { ...initial, version: saved.version });
    await call(customer, 'requests/order', 'POST', { ...body, orderKey: randomUUID().replaceAll('-', '') }, 409);
});

test('title-free notices support global and page-specific publication, drafts and removal', async () => {
    const path = 'admin/content/all';
    const publish = { version: null, body: 'Free collection this week', intent: 'publish' };
    await call(admin, path, 'PUT', { ...publish, body: '  ' }, 400);
    const { item } = await call(admin, path, 'PUT', publish);
    const { item: draft } = await call(admin, path, 'PUT', { version: item.version, intent: 'draft', body: 'Later' });
    await call(admin, 'admin/content/shop', 'PUT', { ...publish, body: 'New arrivals' });
    assert.deepEqual((await call(null, 'content/shop')).notices.map(n => n.body), [publish.body, 'New arrivals']);
    assert.equal((await call(null, 'content/home')).notice.title, '');
    await call(admin, path, 'PUT', { version: draft.version, intent: 'unpublish' });
    assert.equal((await call(null, 'content/home')).notice, null);
    assert.equal((await call(null, 'content/shop')).notices.length, 1);
});

test('profile photo removal persists and address edits stay scoped to the owner', async () => {
    await User.updateOne({ _id: customerId }, { profilePhoto: 'old-photo' });
    const result = await call(customer, 'auth/account/profile-photo', 'PATCH', { action: 'remove' });
    assert.equal(result.user.profilePhoto, '');
    assert.equal((await User.findById(customerId)).profilePhoto, undefined);
    const address = { label: 'Office', name: 'Buyer', email: 'buyer@workspace.invalid', phone: '0000000011', address: 'Lake Road', pinCode: '700029' };
    const path = 'auth/account/addresses';
    const { addresses } = await call(customer, path, 'PATCH', address);
    await call(customer, path, 'PATCH', { ...address, label: 'Home', id: addresses[0]._id });
    assert.equal((await call(customer, path)).addresses[0].label, 'Home');
    assert.equal((await call(other, path)).addresses.length, 0);
});

test('development records are absent from regular queries, reports and shop ratings', async () => {
    const { default: ProductReview } = await import('../models/ProductReview.js');
    await ProductReview.create({ developmentOnly: true, account: customerId, productKey: product.id,
        displayName: 'Customer', stars: 4, body: 'Condition matched the listing.' });
    await Request.create({ developmentOnly: true, type: 'order', reference: 'OR-PRIVATE' });
    assert.equal(await ProductReview.countDocuments(), 0);
    assert.equal(await Request.findOne({ reference: 'OR-PRIVATE' }), null);
    assert.deepEqual(await Request.aggregate([{ $match: { reference: 'OR-PRIVATE' } }]), []);
    assert.equal((await call(null, 'products')).products.find(row => row.id === product.id).reviewCount, 0);
});

test('review moderation updates the shop, highlights and ratings without deleting or rewriting the review', async () => {
    const { default: ProductReview } = await import('../models/ProductReview.js');
    const review = await ProductReview.create({ account: (await User.findOne({ email: 'another@recyclo.local' }))._id,
        productKey: product.id, stars: 3, displayName: 'Buyer', body: 'Packaging was torn on arrival.', photos: [Buffer.from('image')], photoCount: 1 });
    const path = 'admin/operations/reviews';
    const link = path + '/' + review.id;
    const hide = { hidden: true, reason: 'Contains private contact details', updatedAt: review.updatedAt };
    assert.equal((await call(admin, path + '?q=Copper&status=photos')).total, 1);
    await call(customer, link, 'PATCH', hide, 403);
    await call(admin, link, 'PATCH', { ...hide, reason: '' }, 400);
    const { record } = await call(admin, link, 'PATCH', hide);
    assert.equal(record.hidden, true);
    assert.equal(record.photos.length, 1);
    assert.equal(record.account, undefined);
    assert.equal((await call(null, 'products/' + product.id + '/reviews')).count, 0);
    assert.equal((await call(null, 'products/review-highlights')).reviews.length, 0);
    assert.equal((await call(null, 'products')).products.find(row => row.id === product.id).reviewCount, 0);
    await call(admin, link, 'PATCH', { hidden: false, updatedAt: record.updatedAt });
    const restored = (await call(null, 'products/' + product.id + '/reviews')).reviews[0];
    assert.equal(restored.body, review.body);
    assert.equal(restored.updatedAt, review.updatedAt.toISOString());
});

test('direct UPI links match server pricing and only unique verified bank credits release orders', async () => {
    const options = await call(null, 'payments/options');
    assert.deepEqual(options.methods, ['cod', 'upi']);
    const item = await Product.create({ name: 'Tray', category: 'Home', department: 'recycled-products',
        description: 'Tray', unit: 'each', image: '/tray.webp', price: 200, stock: 4 });
    const checkout = { items: [{ productId: item.id, quantity: 1 }], shippingMethod: 'standard', paymentMethod: 'upi',
        directUpi: true, upiRecipient: options.directUpi.id, name: 'Buyer', email: 'buyer@workspace.invalid',
        phone: '0000000011', address: 'Lake Road', pinCode: '700029', orderKey: randomUUID().replaceAll('-', ''), expectedTotalPaise: 24900 };
    await call(customer, 'requests/order', 'POST', { ...checkout, upiRecipient: 'other@local' }, 409);
    await call(customer, 'requests/order', 'POST', { ...checkout, directUpi: false }, 400);
    const { reference } = await call(customer, 'requests/order', 'POST', checkout, 201);
    assert.equal((await call(customer, 'requests/order', 'POST', checkout)).reference, reference);
    const path = 'tracking/' + reference;
    const before = await call(null, path);
    assert.equal(before.paidAt, undefined);
    const params = new URL(before.upiPayment.url).searchParams;
    assert.equal(params.get('pa'), 'recyclo@local');
    assert.equal(params.get('tr'), reference);
    assert.equal(params.get('am'), '249.00');
    assert.match(before.upiPayment.qr, /^data:image\/png;base64,/);
    const row = await Request.findOne({ reference });
    const verify = 'admin/operations/payments/' + row.id;
    const ship = 'admin/operations/orders/' + row.id;
    const body = { receipt: '123456789012', amountPaise: 24900, updatedAt: row.updatedAt };
    await call(admin, ship, 'PATCH', { status: 'confirmed', updatedAt: row.updatedAt }, 409);
    await call(customer, verify, 'PATCH', body, 403);
    await call(admin, verify, 'PATCH', { ...body, amountPaise: 100 }, 409);
    const { record } = await call(admin, verify, 'PATCH', body);
    assert.ok(record.order.upiPaidAt);
    await call(admin, verify, 'PATCH', { ...body, updatedAt: record.updatedAt }, 409);
    await call(admin, ship, 'PATCH', { status: 'confirmed', updatedAt: record.updatedAt });
    const after = await call(null, path);
    assert.ok(after.paidAt);
    assert.equal(after.upiPayment, undefined);
    assert.equal(after.status, 'confirmed');
    assert.equal(JSON.stringify(after).includes(body.receipt), false);
    const second = await call(customer, 'requests/order', 'POST', { ...checkout, orderKey: randomUUID().replaceAll('-', '') }, 201);
    const otherOrder = await Request.findOne({ reference: second.reference });
    await call(admin, 'admin/operations/payments/' + otherOrder.id, 'PATCH', { ...body, updatedAt: otherOrder.updatedAt }, 409);
});

test('wallet and EMI require a matching signed capture and tolerate a repeated confirmation', async t => {
    const originalFetch = globalThis.fetch;
    const secret = randomUUID();
    const original = { id: process.env.RAZORPAY_KEY_ID, secret: process.env.RAZORPAY_KEY_SECRET };
    process.env.RAZORPAY_KEY_ID = 'rzp_test_local';
    process.env.RAZORPAY_KEY_SECRET = secret;
    t.after(() => {
        if (original.id === undefined) delete process.env.RAZORPAY_KEY_ID;
        else process.env.RAZORPAY_KEY_ID = original.id;
        if (original.secret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
        else process.env.RAZORPAY_KEY_SECRET = original.secret;
    });
    let current;
    t.mock.method(globalThis, 'fetch', (url, options) => {
        if (url.startsWith('http://127.0.0.1:')) return originalFetch(url, options);
        assert.ok(url.startsWith('https://api.razorpay.com/v1/'));
        if (url.endsWith('/orders')) return Response.json({ ...JSON.parse(options.body), id: current.order_id });
        assert.ok(url.endsWith('/payments/' + current.id));
        return Response.json(current);
    });
    const item = await Product.create({ name: 'Desk', category: 'Office', department: 'recycled-products',
        unit: 'each', description: 'Wood desk', image: '/images/desk.webp', price: 2000, stock: 2 });
    const options = await call(null, 'payments/options');
    assert.equal(options.mode, 'test');
    assert.equal(options.directUpi, null);
    for (const paymentMethod of ['wallet', 'emi']) {
        assert.ok(options.methods.includes(paymentMethod));
        current = { id: 'pay_' + paymentMethod, order_id: 'order_' + paymentMethod, method: paymentMethod,
            status: 'captured', amount: 204900, amount_refunded: 0, currency: 'INR' };
        const orderKey = randomUUID().replaceAll('-', '');
        const checkout = { items: [{ productId: item.id, quantity: 1 }], shippingMethod: 'standard', paymentMethod,
            name: 'Buyer', email: 'buyer@workspace.invalid', phone: '0000000011', address: 'Lake Road', pinCode: '700029',
            orderKey, expectedTotalPaise: current.amount };
        const started = await call(customer, 'payments/start', 'POST', checkout);
        assert.equal(started.gatewayId, current.order_id);
        const signature = createHmac('sha256', secret).update(current.order_id + '|' + current.id).digest('hex');
        const proof = { orderKey, razorpay_order_id: current.order_id, razorpay_payment_id: current.id, razorpay_signature: signature };
        await call(null, 'payments/verify', 'POST', { ...proof, razorpay_signature: '' }, 400);
        current.method = 'card';
        await call(null, 'payments/verify', 'POST', proof, 409);
        current.method = paymentMethod;
        const result = await call(null, 'payments/verify', 'POST', proof);
        assert.equal(result.mode, 'test');
        assert.equal(result.state, 'placed');
        assert.equal((await call(null, 'payments/verify', 'POST', proof)).reference, result.reference);
        assert.equal(await Request.countDocuments({ 'order.gatewayPaymentId': current.id }), 1);
    }
});
