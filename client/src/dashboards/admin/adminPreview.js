import { dayKey } from './adminData';

const date = (days = 0, hour = 10) => {
    const value = new Date();
    value.setHours(hour, 30, 0, 0);
    value.setDate(value.getDate() - days);
    return value.toISOString();
};
const orderRecords = [
    ['RC1248', 'Arjun Das', 1299000, 'completed', 'Copper Granules', 0],
    ['RC1247', 'Priya Sen', 456000, 'confirmed', 'Recycled Plastic Pellets', 0],
    ['RC1246', 'Rahul Roy', 124000, 'under_review', 'Aluminium Sheets', 1],
    ['RC1245', 'Neha Ghosh', 899000, 'completed', 'Refurbished Laptop', 1],
    ['RC1244', 'Subho Paul', 243000, 'cancelled', 'Copper Wire', 2],
];
const orders = orderRecords.map(([reference, name, totalPaise, status, product, days], index) => ({
    _id: reference, reference, name, status, createdAt: date(days), updatedAt: date(days),
    order: { totalPaise, paymentMethod: index === 3 ? 'cod' : index === 1 ? 'card' : 'upi', paidAt: index === 3 ? null : date(days),
        lines: [{ name: product, quantity: index + 1 }] },
}));
export const previewProducts = [
    ['COP-001', 'Copper Granules', 'Raw Materials', 'Copper', 742, 38, 'kg', 'copper-listing.webp'],
    ['RP-002', 'Recycled Plastic Pellets', 'Raw Materials', 'Plastic', 120, 12, 'kg', 'pp-pellets.webp'],
    ['RF-008', 'Refurbished Laptop', 'Refurbished', 'Computers', 18990, 27, 'each', 'laptop-listing.webp'],
    ['AL-004', 'Aluminium Sheets', 'Raw Materials', 'Aluminium', 290, 8, 'kg', 'aluminium-listing.webp'],
    ['CU-005', 'Copper Wire (Recycled)', 'Raw Materials', 'Copper', 680, 15, 'kg', 'cable-scrap.webp'],
    ['GL-009', 'Clear Glass Cullet', 'Raw Materials', 'Glass', 55, 30, 'kg', 'clear-glass-cullet.webp'],
].map(([sku, name, category, type, price, stock, unit, image], index) => ({
    _id: sku, id: sku, sku, name, category, type, price, stock, unit,
    department: category === 'Refurbished' ? 'refurbished' : 'raw-materials', active: index !== 5,
    image: 'shop/products/' + image, createdAt: date(index), updatedAt: date(index),
}));

const request = (reference, name, product, quantity, status, extra = {}) => ({
    _id: reference, reference, name, material: product, quantity, status, createdAt: date(1), updatedAt: date(1), ...extra,
});
export const previewRows = {
    orders, payments: orders,
    activity: orders.map(row => ({ ...row, type: 'order' })),
    waste: [
        request('WS-0034', 'Arjun Das', 'Computers & Laptops', '3', 'confirmed', { productName: 'Dell Inspiron', deviceCondition: 'Working', operations: { estimatedPaise: 780000 } }),
        request('WS-0033', 'Priya Sen', 'Mobile Devices', '5', 'under_review', { productName: 'Used smartphones', deviceCondition: 'Damaged', operations: { estimatedPaise: 225000 } }),
        request('WS-0032', 'Neha Ghosh', 'Electronic Components', '12', 'submitted', { productName: 'Circuit Boards', deviceCondition: 'Not Working' }),
        request('WS-0031', 'Rahul Roy', 'Other Electronics', '2', 'completed', { productName: 'Old printer', deviceCondition: 'Working' }),
    ],
    bulk: [
        request('BC-0017', 'Riya Chatterjee', 'Mixed Plastics', '500 kg', 'under_review', { organization: 'GreenBuild Corp.', email: 'riya@example.com', operations: { estimatedPaise: 3500000 } }),
        request('BC-0016', 'Arjun Das', 'HDPE', '1,200 kg', 'confirmed', { organization: 'EcoPack Industries', email: 'arjun@example.com', operations: { estimatedPaise: 9100000 } }),
        request('BC-0015', 'Priya Sen', 'Copper Granules', '240 kg', 'submitted', { organization: 'Metro Materials', email: 'priya@example.com' }),
    ],
    pickups: [
        request('PK-0427', 'Anna Lim', 'Cardboard', '80 kg', 'confirmed', { address: 'Park Street, Kolkata', preferredDate: date(0, 8), operations: { route: 'Central Kolkata', assignee: 'Collection Team A' } }),
        request('PK-0428', 'Carlo Reyes', 'PET Plastic', '120 kg', 'confirmed', { address: 'Salt Lake, Kolkata', preferredDate: date(0, 11), operations: { route: 'Salt Lake', assignee: 'Collection Team B' } }),
        request('PK-0429', 'Arjun Das', 'E-Waste', '45 kg', 'submitted', { address: 'New Town, Kolkata', preferredDate: date(0, 15) }),
        request('PK-0430', 'Neha Ghosh', 'Aluminium', '35 kg', 'confirmed', { address: 'Ballygunge, Kolkata', preferredDate: date(-1, 9) }),
    ],
    customers: orderRecords.map(([id, name], index) => ({
        _id: id, name, email: name.toLowerCase().replace(' ', '.') + '@example.com', role: index === 4 ? 'admin' : 'user',
        accountType: index === 3 ? 'business' : 'individual', companyName: index === 3 ? 'EcoPack Industries' : '', createdAt: date(index * 3),
    })),
    support: [
        request('TCK-1064', 'Arjun Das', '', '', 'submitted', { topic: 'Order delivery update', email: 'arjun@example.com', operations: { priority: 'high' } }),
        request('TCK-1063', 'Carlo Reyes', '', '', 'under_review', { topic: 'Pickup reschedule request', email: 'carlo@example.com', operations: { priority: 'normal', assignee: 'Support Team' } }),
        request('TCK-1062', 'Priya Sen', '', '', 'confirmed', { topic: 'Payment confirmation', email: 'priya@example.com', operations: { priority: 'urgent', assignee: 'Accounts Team' } }),
        request('TCK-1061', 'Riya Chatterjee', '', '', 'completed', { topic: 'Material pricing enquiry', email: 'riya@example.com', operations: { priority: 'low' } }),
    ],
    marketing: orderRecords.map(([id, name], index) => ({ _id: id, email: name.toLowerCase().replace(' ', '.') + '@example.com', createdAt: date(index) })),
    content: [
        { _id: 'FB-102', reference: 'FB-102', message: 'Clear updates throughout the pickup process.', rating: 5, reviewerRole: 'seller', createdAt: date(1) },
        { _id: 'FB-101', reference: 'FB-101', message: 'Product condition was described accurately.', rating: 4, reviewerRole: 'buyer', createdAt: date(2) },
    ],
};

export function previewOverview(days) {
    const scale = days / 30;
    const scaled = value => Math.round(value * scale);
    const points = Math.min(9, days + 1);
    const chartDate = index => dayKey(date(Math.round(days * (points - 1 - index) / (points - 1))));
    const orderGroups = [
        ...[['completed', 3986], ['under_review', 648], ['confirmed', 392], ['cancelled', 214], ['submitted', 180]].map(([status, count]) => ({
            _id: { status, current: true }, count: scaled(count),
        })),
        ...[['completed', 903], ['confirmed', 133], ['under_review', 52], ['cancelled', 22]].map(([status, count]) => ({
            _id: { status, current: false }, count: scaled(count),
        })),
    ];
    const revenue = scaled(248632000);
    const chartWeights = [5, 7, 6, 10, 11, 12, 14, 16, 19].slice(-points);
    const weightTotal = chartWeights.reduce((sum, weight) => sum + weight, 0);
    const sold = [
        [previewProducts[4], 6240], [previewProducts[1], 4380], [previewProducts[3], 2160], [previewProducts[0], 1480],
        [previewProducts[2], 642], [{ ...previewProducts[2], _id: 'RF-009', name: 'Refurbished Smartphone', image: 'shop/products/smartphone-listing.webp', price: 9250 }, 388],
        [{ ...previewProducts[2], _id: 'RF-010', name: 'Refurbished Desktop', image: 'shop/products/desktop-listing.webp', price: 15990 }, 186],
    ];
    return {
        start: date(days), end: date(), days, orderGroups,
        revenue: [{ _id: true, total: revenue }, { _id: false, total: Math.round(revenue / 1.184) }],
        chart: chartWeights.map((weight, index) => ({
            _id: chartDate(index), total: Math.round(revenue * weight / weightTotal),
        })),
        orderChart: [49, 98, 87, 115, 94, 148, 140, 219, 298].slice(-points).map((count, index) => ({
            _id: chartDate(index), count: index === points - 1 ? 248 : scaled(count),
        })),
        latest: orders, stock: [previewProducts[1], previewProducts[3], previewProducts[4]],
        latestBulk: previewRows.bulk.map((row, index) => ({ ...row, preferredDate: date(-index - 1) })),
        latestPayments: orders.filter(row => row.order.paidAt),
        top: sold.map(([product, count]) => ({ ...product, sold: scaled(count), totalPaise: scaled(count) * product.price * 100 })),
        activity: [
            { reference: 'RC1248', type: 'order', status: 'submitted', text: 'New order #RC1248 received', ago: '2 minutes ago' },
            { reference: 'WS-0034', type: 'valuation', status: 'confirmed', text: 'Waste submission WS-0034 approved', ago: '15 minutes ago' },
            { reference: 'COP-001', type: 'product', text: 'Product stock updated (Copper)', ago: '28 minutes ago' },
            { reference: 'BC-0017', type: 'quotation', text: 'Bulk collection request BC-0017', ago: '1 hour ago' },
        ],
        customers: [{ _id: true, count: scaled(42380) }, { _id: false, count: scaled(39682) }],
        soldByUnit: [{ _id: 'kg', count: scaled(18740) }, { _id: 'each', count: scaled(1362) }],
        openTickets: 16,
        pendingPayouts: 34256000,
        pickupChange: 9.4,
        weights: { 'E-Waste': scaled(1420), 'Raw Materials': scaled(980), Plastic: scaled(415), Metal: scaled(296) },
        impact: [scaled(1420), scaled(980), scaled(312)], counts: [
            { _id: 'valuation', count: scaled(428) }, { _id: 'quotation', count: scaled(96) }, { _id: 'pickup', count: scaled(184) },
        ],
    };
}
