import { createHash, randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Request from '../models/Request.js';
import ProductReview from '../models/ProductReview.js';
import { bulkPriceFor } from '../../shared/bulkPricing.mjs';
import { checkoutAmounts, shippingMethods } from '../../shared/checkout.mjs';
import { indiaDate } from '../../shared/indiaDate.mjs';

const key = name => createHash('sha256').update('recyclo-workspace-v1/' + name).digest('hex').slice(0, 24);
const ago = hours => new Date(Date.now() - hours * 3600000);
const at = (values, index) => values[index % values.length];
const locations = [
    ['Kolkata', '700029', 'Lake Road'], ['Howrah', '711101', 'Station Road'], ['Delhi', '110001', 'Barakhamba Road'],
    ['Mumbai', '400001', 'Fort'], ['Chennai', '600001', 'George Town'], ['Bengaluru', '560001', 'Church Street'],
    ['Pune', '411001', 'Camp'], ['Hyderabad', '500001', 'Abids'],
];
const firstNames = 'Aarav Trisha Veer Sana Jay Nisha Dev Tara Raj Meera Kunal Rhea Ira Aditya Neel Diya'.split(' ');
const lastNames = 'Dutta Khan Iyer Joshi Kapoor Nair'.split(' ');
async function people() {
    const passwordHash = await bcrypt.hash(randomBytes(40).toString('hex').slice(0, 64), 12);
    return Array.from({ length: 96 }, (_, i) => {
        const name = at(firstNames, i) + ' ' + lastNames[Math.floor(i / firstNames.length)];
        const email = name.toLowerCase().replace(' ', '.') + '@workspace.invalid';
        const mobile = '000018' + String(i).padStart(4, '0');
        const [city, pinCode, street] = at(locations, i + Math.floor(i / 8));
        const address = (12 + i) + ', ' + street + ', ' + city;
        const business = i % 4 === 0;
        const companyName = business ? at(['Circular Works', 'Material Supply', 'Packaging Co.', 'Fabrication'], Math.floor(i / 4)) : '';
        const deliveryContact = { name, email, phone: mobile, pinCode };
        return { _id: key(email), name, email, mobile, passwordHash, address, deliveryContact,
            addresses: [{ ...deliveryContact, label: business ? 'Office' : 'Home', address }],
            companyName: business ? name.split(' ')[1] + ' ' + companyName : '',
            accountType: business ? 'business' : 'individual', createdAt: ago(5000 + i * 10) };
    });
}

const topics = {
    'raw-materials': [
        'The weight matched our receiving scale.', 'The material was dry when we opened the outer bag.',
        'We separated the batch for two workshop projects.', 'The grade was close to our previous supply.',
        'One batch was enough for our small production run.', 'The material arrived in manageable lots.',
        'The label made it easy to record the weight.', 'Very little extra sorting was needed.',
    ],
    refurbished: [
        'The casing had a light mark on one side.', 'Setup was quicker than expected.',
        'I have used this at my desk for two weeks.', 'It worked with the rest of our office equipment.',
        'The finish looks better than I expected for a used unit.', 'The unit arrived clean and ready to use.',
        'I checked the basic functions on arrival.', 'The condition lined up with the listing.',
    ],
    'recycled-products': [
        'The finish feels smooth.', 'There is a slight variation in colour from the photo.',
        'The size matched the measurements on the page.', 'I bought this for a housewarming.',
        'The texture is a little more visible in daylight.', 'It feels sturdier than it looks.',
        'The proportions worked well for my space.', 'The simple design is what I liked best.',
    ],
};
const experiences = [
    ['Delivery missed twice', 'The courier missed two agreed delivery windows and I had to follow up again.'],
    ['Packing needs attention', 'The outer carton split on arrival. I would like stronger protection at the corners.'],
    ['More detail would help', 'I had to ask for another photo before deciding. A closer view would help.'],
    ['Good with a small delay', 'The tracking link took a day to update, but the delivery window was accurate.'],
    ['Well packed', 'The paper wrapping stayed in place and was easy to recycle after unpacking.'],
    ['Quick delivery', 'It reached us a day early, and the courier called before arriving.'],
    ['Easy to order', 'The invoice was clear. I was able to find the order reference straight away.'],
    ['As expected', 'The package arrived intact and the contents matched my order.'],
    ['Clear updates', 'I could follow the shipment right through to the handover.'],
];
function reviews(products, customers) {
    return products.flatMap(product => {
        const productKey = product.reviewKey || product.slug || String(product._id);
        const index = Number.parseInt(key(productKey).slice(0, 6), 16);
        const details = topics[product.department] || topics['recycled-products'];
        return Array.from({ length: 24 }, (_, i) => {
            const person = at(customers, index * 13 + i * 17);
            const variant = i < 3 ? (i + index % 2) : 3 + (index + i) % 6;
            const [title, closing] = experiences[variant];
            const stars = [1, 2, 3, 4, 4, 5, 4, 5, 5][variant];
            const detail = at(details, Math.floor(i / 6) + index + variant);
            const city = person.address.split(', ').at(-1);
            const opening = at(['My order arrived in ' + city + '.', 'Ordered from ' + city + ' for our team.',
                'I placed this order from ' + city + '.', 'This was my first delivery to ' + city + '.'], index + i);
            const body = at([detail + ' ' + closing, closing + ' ' + detail, opening + ' ' + detail + ' ' + closing,
                opening + ' ' + closing], Math.floor(i / 6) + index);
            return { _id: key('review/' + productKey + '/' + i), productKey, account: person._id, displayName: person.name,
                title: i % 4 === 0 ? title + ' · ' + product.name : title, body, stars, createdAt: ago(2 + (i * 173 + index * 47) % 3840) };
        });
    });
}

const materials = [
    ['Paper & Cardboard', 'Cardboard cartons', 1200], ['Metals', 'Aluminium sheets', 11800],
    ['Paper & Cardboard', 'Newspapers', 1600], ['Plastics', 'PET bottles', 1900], ['Metals', 'Steel offcuts', 3400],
];
const tickets = [
    ['Delivery instructions', 'Can the courier call me before coming to the gate?'],
    ['Collection receipt', 'Could you send the weight slip by email after collection?'],
    ['Product availability', 'When can I order another batch of the same grade?'],
    ['Invoice', 'Please help me download the invoice for our records.'],
    ['Pickup timing', 'Can we move the collection to an afternoon slot?'],
];
function order(item, i) {
    const quantity = Math.max(1, Math.min(item.stock, 1 + (i * 7) % (item.unit === 'kg' ? 28 : 4)));
    const unitPricePaise = item.department === 'raw-materials' && item.unit === 'kg'
        ? bulkPriceFor(item, quantity).unitPaise : Math.round(item.price * 100);
    const totalPaise = unitPricePaise * quantity;
    const shipping = at(shippingMethods, Math.floor(i / 2));
    return { ...checkoutAmounts([{ item, quantity, total: totalPaise / 100 }], shipping),
        paymentMethod: 'cod', shippingMethod: shipping.id, lines: [
            { productId: item.slug || String(item._id), name: item.name, unit: item.unit, quantity, unitPricePaise, totalPaise },
        ] };
}
function requests(products, customers) {
    const bulk = products.filter(item => item.department === 'raw-materials' && item.unit === 'kg');
    const business = customers.filter(person => person.accountType === 'business');
    const types = [['order', 'OR', 240], ['valuation', 'VAL', 120], ['pickup', 'PU', 144], ['quotation', 'QT', 96], ['contact', 'CT', 120]];
    return types.flatMap(([type, prefix, count], group) => Array.from({ length: count }, (_, i) => {
        const person = at(type === 'quotation' ? business : customers, i * 13 + group * 11);
        const { _id: customer, name, email, mobile: phone, companyName: organization, address, deliveryContact } = person;
        const status = at(['submitted', 'under_review', 'confirmed', 'completed', 'completed', 'completed', 'cancelled', 'completed'], i + group);
        const closed = ['completed', 'cancelled'].includes(status);
        const hours = closed ? 120 + (i * 59 + group * 47) % 2040 : 1 + (i * 31 + group * 7) % 116;
        const _id = key(type + '/' + i);
        const row = { _id, reference: prefix + '-' + _id.toUpperCase(), customer, name, phone, email, organization, type, status,
            createdAt: ago(hours), updatedAt: ago(status === 'submitted' ? hours : hours * .72) };
        const position = { address, pinCode: deliveryContact.pinCode, city: address.split(', ').at(-1) };
        const [material, productName, rate] = at(materials, i);
        const kg = 5 + (i * 13) % 96;
        if (type === 'order') return { ...row, ...position, topic: 'Customer order',
            order: order(at(organization ? bulk : products, i * 11 + Math.floor(i / 60)), i) };
        if (type === 'valuation') return { ...row, ...position, topic: 'Sell Waste & Scrap', material, productName,
            quantity: kg + ' kg', operations: status === 'submitted' ? {} : { estimatedPaise: kg * rate } };
        if (type === 'pickup') return { ...row, ...position, material: productName, quantity: kg + ' kg',
            preferredDate: new Date(indiaDate(closed ? 2 - Math.floor(hours / 24) : (i * 5 + group) % 14) + 'T00:00:00Z'),
            preferredTime: at(['10 AM – 1 PM', '2 PM – 5 PM'], Math.floor(i / 3)),
            operations: status === 'submitted' ? {} : { route: position.city, assignee: at(['Arjun Das', 'Shreya Pal', 'Ishaan Roy'], i) } };
        if (type === 'quotation') {
            const item = at(bulk, i);
            const weight = at([100, 250, 500, 750, 1000], Math.floor(i / 3));
            return { ...row, material: item.name, quantity: weight + ' kg', message: 'Please include freight to ' + position.city + '.',
                operations: status === 'submitted' ? {} : { estimatedPaise: weight * bulkPriceFor(item, weight).unitPaise } };
        }
        const [topic, message] = at(tickets, i);
        return { ...row, topic, message, preferredContact: 'email',
            operations: { priority: at(['low', 'normal', 'normal', 'high', 'urgent'], Math.floor(i / 5)), assignee: at(['Mira Paul', 'Rahul Bose', 'Aditi Singh'], i) } };
    }));
}

async function addMissing(Model, records) {
    const present = await Model.find({ _id: { $in: records.map(row => row._id) } }).select('+developmentOnly _id').lean();
    if (present.some(row => !row.developmentOnly)) throw new Error('A record already exists outside this import.');
    const existing = new Set(present.map(row => String(row._id)));
    const missing = records.filter(row => !existing.has(row._id))
        .map(row => ({ updatedAt: row.createdAt, ...row, developmentOnly: true }));
    if (missing.length) await Model.insertMany(missing, { timestamps: false });
    return missing.length;
}

try {
    if (process.env.NODE_ENV !== 'development') throw new Error('Only available in development.');
    await connectDatabase();
    const catalogue = await Product.find({ active: true }).sort({ position: 1, _id: 1 }).lean();
    const inStock = catalogue.filter(item => item.stock > 0);
    if (!inStock.some(item => item.department === 'raw-materials' && item.unit === 'kg')) throw new Error('Import the catalogue first.');
    const accounts = await people();
    const added = await addMissing(User, accounts);
    const activities = await addMissing(Request, requests(inStock, accounts));
    const ratings = await addMissing(ProductReview, reviews(catalogue, accounts));
    console.log('Added %d customers, %d requests and %d product reviews to %s.', added, activities, ratings, mongoose.connection.name);
} catch (error) {
    console.error('Marketplace import failed.', error.name, error.code || (error.name === 'Error' ? error.message : ''));
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
