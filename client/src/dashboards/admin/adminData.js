import { apiRequest } from '../../services/api';
import { paymentMethods } from '../../../../shared/checkout.mjs';

export const adminNavGroups = [
    ['', [['', 'Overview', 'home']]],
    ['Store', [
        ['orders', 'Orders', 'cart'], ['products', 'Products', 'package'], ['inventory', 'Inventory', 'warehouse'],
        ['customers', 'Customers', 'users'], ['payments', 'Payments', 'paymentCard'],
        ['reviews', 'Product Reviews', 'message'],
    ]],
    ['Collection services', [
        ['pickups', 'Pickups', 'layers'], ['waste', 'Waste Submissions', 'recycle'], ['bulk', 'Bulk & B2B', 'truck'],
    ]],
    ['Administration', [
        ['reports', 'Reports', 'chart'], ['marketing', 'Marketing', 'megaphone'], ['content', 'Storefront Content', 'file'],
        ['support', 'Support Tickets', 'headset'], ['settings', 'Settings', 'settings'],
    ]],
];

export const statuses = {
    submitted: ['Pending', 'amber'], under_review: ['Processing', 'blue'], confirmed: ['Confirmed', 'mint'],
    completed: ['Completed', 'green'], cancelled: ['Cancelled', 'red'],
};
const titleCase = value => value.charAt(0).toUpperCase() + value.slice(1);
export const dayKey = value => new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date(value));
export const shortDate = value => formatDate(value, { day: '2-digit', month: 'short', year: 'numeric' });
export function formatDate(value, options = { day: 'numeric', month: 'short' }) {
    if (!value || !Number.isFinite(+new Date(value))) return '—';
    return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...options }).format(new Date(value));
}
export const number = value => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 }).format(value ?? 0);
export const money = value => value == null ? '—' : new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: value % 100 ? 2 : 0, minimumFractionDigits: 0,
}).format(value / 100);
export const paymentName = method => paymentMethods.find(option => option.id === method)?.label || '—';
export const paymentState = row => row.order?.paymentMode === 'test' ? 'test'
    : row.order?.paidAt || row.order?.upiPaidAt ? 'paid' : row.order?.paymentMethod === 'cod' ? 'cod' : 'unpaid';
const paymentLabel = { paid: 'Paid', cod: 'Due on delivery', unpaid: 'Awaiting Payment', test: 'Test Payment' };
const paymentStatus = row => row.status === 'cancelled' && ['cod', 'unpaid'].includes(paymentState(row)) ? 'Cancelled' : paymentLabel[paymentState(row)];
const amount = row => money(row.operations?.estimatedPaise);
export const activityTypes = { order: 'Order', valuation: 'Valuation', quotation: 'Bulk enquiry', pickup: 'Pickup', contact: 'Support ticket' };
const sectionsByType = { order: 'orders', valuation: 'waste', quotation: 'bulk', pickup: 'pickups', contact: 'support' };
export const activityPath = row => sectionsByType[row.type] + '/record/' + row._id;
export const activityStatus = row => state(row, adminSections[sectionsByType[row.type]]?.names);
export const pickupTime = row => row.preferredTime || (row.preferredDate && !row.preferredDate.endsWith('T00:00:00.000Z')
    ? formatDate(row.preferredDate, { hour: 'numeric', minute: '2-digit' }) : 'Time to confirm');
const material = row => [row.productName || row.material, row.quantity].filter(Boolean).join(' · ');
const customer = row => row.name || row.organization || row.phone || '—';
const items = row => row.order?.lines?.map(line => line.name + ' (' + line.quantity + (line.unit === 'kg' ? ' kg' : '') + ')').join(', ');
const state = (row, names = {}) => names[row.status] || statuses[row.status]?.[0];
export const adminSections = {
    orders: {
        title: 'Orders', description: 'Manage marketplace orders, approvals, and fulfillment.', action: 'Create Order',
        all: 'All Orders', placeholder: 'Search by order ID, customer, or product…',
        names: { submitted: 'Pending', under_review: 'Processing', confirmed: 'Shipped', completed: 'Delivered' },
        columns: [['Order ID', r => r.reference], ['Customer', customer], ['Items', items], ['Amount', r => money(r.order?.totalPaise)],
            ['Status', r => activityStatus(r), 'status'], ['Method', r => r.order?.paymentMethod === 'cod' ? 'COD' : paymentName(r.order?.paymentMethod)], ['Payment', paymentStatus, 'status'],
            ['Date', r => shortDate(r.createdAt)]],
    },
    waste: {
        title: 'Waste & Electronics', description: 'Review submitted items, assess their condition and record a valuation.', action: 'Add Request',
        all: 'All Requests', placeholder: 'Search by request ID, user, or material…',
        names: { under_review: 'For Verification', confirmed: 'Approved', completed: 'Processed', cancelled: 'Rejected' },
        columns: [['Request ID', r => r.reference], ['User', customer], ['Material & Quantity', material], ['Condition', r => r.deviceCondition],
            ['Est. Value', amount], ['Status', r => state(r, { under_review: 'For Verification', confirmed: 'Approved', completed: 'Processed', cancelled: 'Rejected' }), 'status'], ['Date', r => shortDate(r.createdAt)]],
    },
    bulk: {
        title: 'Bulk Orders / B2B Enquiries', description: 'Manage large-scale orders, enterprise enquiries, and partnership requests.', action: 'Add Enquiry',
        all: 'All Enquiries', placeholder: 'Search by company, enquiry ID, or material…',
        names: { submitted: 'New', under_review: 'In Discussion', confirmed: 'Confirmed', completed: 'Closed' },
        columns: [['Enquiry ID', r => r.reference], ['Company / Organization', r => r.organization || customer(r)], ['Materials / Volume', material],
            ['Quote', amount], ['Status', r => state(r, { submitted: 'New', under_review: 'In Discussion', completed: 'Closed' }), 'status'], ['Date', r => shortDate(r.createdAt)]],
    },
    pickups: {
        title: 'Pickup & Collection Scheduling', description: 'Manage pickup requests, collection routes, and schedules.', action: 'Schedule Pickup',
        all: 'All Pickups', placeholder: 'Search by pickup ID, name, or address…',
        names: { under_review: 'In Progress', confirmed: 'Scheduled', completed: 'Collected' },
        columns: [['Pickup ID', r => r.reference], ['Customer', customer], ['Collection', material], ['Address', r => r.address], ['Scheduled (IST)', r => shortDate(r.preferredDate) + ' · ' + pickupTime(r)], ['Status', r => activityStatus(r), 'status']],
    },
    customers: {
        title: 'Customers / Users', description: 'Manage registered individuals, businesses, and administrators on Recyclo.', action: 'Add User',
        all: 'All Users', placeholder: 'Search by name, email, or company…',
        columns: [['User / Company', r => r.companyName || r.name, 'person'], ['Type', r => titleCase(r.accountType || 'individual')], ['Email / Contact', r => r.email || r.mobile], ['Joined', r => shortDate(r.createdAt)], ['Role', r => r.role === 'admin' ? 'Admin' : 'Customer', 'status']],
    },
    support: {
        title: 'Support Tickets / Help Center', description: 'Manage customer enquiries, issues, and platform support requests.', action: 'Create Ticket',
        all: 'Ticket Queue', placeholder: 'Search by ticket ID, user, or subject…',
        names: { submitted: 'Open', under_review: 'In Progress', confirmed: 'Waiting on User', completed: 'Resolved', cancelled: 'Closed' },
        columns: [['Ticket ID', r => r.reference], ['Subject', r => r.topic || r.message], ['Customer', customer],
            ['Priority', r => titleCase(r.operations?.priority || 'normal'), 'status'], ['Status', r => state(r, { submitted: 'Open', under_review: 'In Progress', confirmed: 'Waiting on User', completed: 'Resolved', cancelled: 'Closed' }), 'status'],
            ['Assigned To', r => r.operations?.assignee || 'Unassigned'], ['Updated', r => shortDate(r.updatedAt)]],
    },
    payments: {
        title: 'Payments', description: 'Review captured payments and cash-on-delivery orders.', all: 'All Payments',
        placeholder: 'Search by order, customer, or payment ID…',
        columns: [['Order ID', r => r.reference], ['Customer', customer], ['Amount', r => money(r.order?.totalPaise)], ['Payment Method', r => paymentName(r.order?.paymentMethod)], ['Payment Status', paymentStatus, 'status'], ['Paid On', r => shortDate(r.order?.paidAt || r.order?.upiPaidAt)]],
    },
    reviews: {
        title: 'Product Reviews', description: 'Find shop reviews, inspect photos and manage storefront visibility.', all: 'All Reviews',
        placeholder: 'Search by product, reviewer or review text…',
        columns: [['Product', r => r.name || r.productKey], ['Reviewer', r => r.displayName], ['Rating', r => r.stars + ' / 5'],
            ['Headline', r => r.title || r.body.slice(0, 68)], ['Visibility', r => r.hidden ? 'Hidden' : 'Visible', 'status'],
            ['Submitted', r => shortDate(r.createdAt)]],
    },
    marketing: {
        title: 'Newsletter Subscribers', description: 'Review and export Recyclo newsletter subscribers.', all: 'Subscribers', placeholder: 'Search by email address…',
        columns: [['Email', r => r.email], ['Subscribed', r => shortDate(r.createdAt)]],
    },
    content: {
        title: 'Storefront Feedback', description: 'Review feedback submitted through the storefront.', all: 'Storefront Feedback', placeholder: 'Search by reference, feedback, or reviewer type…',
        columns: [['Reference', r => r.reference], ['Feedback', r => r.message], ['Reviewer', r => r.organization || titleCase(r.reviewerRole || 'customer')], ['Rating', r => r.rating ? r.rating + ' / 5' : '—'], ['Submitted', r => shortDate(r.createdAt)]],
    },
    activity: {
        title: 'Recent Activity', description: 'Review recent updates across orders, pickups, waste requests, and support.',
        all: 'Activity', placeholder: 'Search by reference, customer, or type…',
        columns: [['Reference', r => r.reference], ['Type', r => activityTypes[r.type]], ['Customer', customer],
            ['Status', activityStatus, 'status'], ['Updated', r => shortDate(r.updatedAt)]],
    },
};

export function adminRequest(token, path, options = {}) {
    return apiRequest('/admin/' + path, { ...options, headers: { Authorization: 'Bearer ' + token, ...options.headers } });
}

export function exportCsv(filename, columns, rows) {
    const cell = value => {
        const raw = String(value ?? '');
        const safe = typeof value !== 'number' && /^\s*[=+@-]|^[\t\r\n]/.test(raw) ? "'" + raw : raw;
        return '"' + safe.replaceAll('"', '""') + '"';
    };
    const content = [columns.map(([heading]) => cell(heading)), ...rows.map(row => columns.map(([, value]) => cell(value(row))))];
    const url = URL.createObjectURL(new Blob(['\uFEFF', content.map(row => row.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename + '.csv';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export const preferences = { name: 'Recyclo', email: '', phone: '', compact: false, stock: true, impact: true, orders: true, tickets: true, pickups: true };
export function loadPreferences(id) {
    try { return { ...preferences, ...JSON.parse(localStorage.getItem('recyclo-admin:' + id)) }; }
    catch { return preferences; }
}
