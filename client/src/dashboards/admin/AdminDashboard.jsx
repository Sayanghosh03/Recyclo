import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { productPhoto } from '../../features/products/shopCatalogue';
import { activityPath, activityStatus, activityTypes, adminRequest, adminSections, dayKey, exportCsv, formatDate, money, number, paymentName } from './adminData';
import { AdminButton, Card, CardLink, DataTable, EmptyState, SectionHeader, SelectField, useAdminData } from './AdminUI';

const colors = ['#1d9e33', '#efcf35', '#4fa5ec', '#ee757f', '#9ba7b0'];
const orderLabels = [['completed', 'Completed'], ['under_review', 'Processing'], ['confirmed', 'Shipped'], ['cancelled', 'Cancelled'], ['submitted', 'Pending']];
const ranges = [['7', 'Last 7 Days'], ['30', 'Last 30 Days'], ['90', 'Last 90 Days']];
const blank = { orderGroups: [], revenue: [], chart: [], orderChart: [], latest: [], activity: [], stock: [], top: [], customers: [], weights: {}, counts: [] };
const reportColumns = [['Date (IST)', row => row._id], ['Captured revenue (INR)', row => row.total / 100], ['Orders', row => row.orders]];
const orderColumns = adminSections.orders.columns.filter(([label]) => !['Date', 'Payment', 'Method'].includes(label))
    .map(([label, value, type]) => [label, value, label === 'Amount' ? 'numeric' : type]);
const bulkColumns = [
    ...adminSections.bulk.columns.filter(([label]) => !['Quote', 'Date'].includes(label))
        .map(([label, ...column]) => [{
            'Company / Organization': 'Company', 'Materials / Volume': 'Materials & volume',
        }[label] || label, ...column]),
    ['Received', row => formatDate(row.createdAt)],
];
const paymentColumns = [
    ['Order ID', row => row.reference], ['Method', row => paymentName(row.order?.paymentMethod)],
    ['Amount', row => money(row.order?.totalPaise), 'numeric'], ['Status', () => 'Paid', 'status'],
];
const productColumn = ['Product', row => <SummaryProduct item={row} />, 'custom'];
const stockColumns = [productColumn,
    ['Stock', row => <b className="ops-stock-count">{number(row.stock)} {row.unit === 'each' ? 'units' : 'kg'}</b>, 'custom']];
const salesColumns = [productColumn,
    ['Sold', row => number(row.sold) + (row.unit === 'kg' ? ' kg' : ''), 'numeric'], ['Sales value', row => money(row.totalPaise), 'numeric']];
const metricColors = { green: '#33a852', lime: '#62b84d', blue: '#4198e5', purple: '#a677da', amber: '#e5a031', red: '#ea5b61' };

function smoothLine(points) {
    return points.map(([x, y], index) => {
        if (!index) return 'M' + x + ',' + y;
        const [previousX, previousY] = points[index - 1];
        const mid = (previousX + x) / 2;
        return 'C' + mid + ',' + previousY + ' ' + mid + ',' + y + ' ' + x + ',' + y;
    }).join(' ');
}

function Sparkline({ values, color }) {
    const id = useId();
    const peak = Math.max(...values, 1);
    const points = values.map((value, index) => [index * 100 / (values.length - 1), 42 - value * 35 / peak]);
    const line = smoothLine(points);
    return <svg className="ops-sparkline" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor={color} stopOpacity=".39" /><stop offset="100%" stopColor={color} stopOpacity=".05" /></linearGradient></defs>
        <path d={line + ' L100,44 L0,44 Z'} fill={'url(#' + id + ')'} />
        <path d={line} fill="none" stroke={color} strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
    </svg>;
}

function Change({ value }) {
    if (value == null) return null;
    return <span className="ops-change" data-down={value < 0}>{value < 0 ? '↓' : '↑'} {value >= 0 ? '+' : '−'}{Math.abs(value).toFixed(1)}%</span>;
}
const changeFrom = (current, previous) => previous > 0 ? (current - previous) * 100 / previous : null;

export function Metrics({ metrics }) {
    return <div className="ops-metrics">{metrics.map(([label, value, change, icon, tone, series]) =>
        <article className="ops-metric" data-tone={tone} key={label}>
            <span className="ops-metric-icon"><Icon name={icon} size={25} /></span>
            <div><h2>{label}</h2><strong>{value}</strong><Change value={change} /></div>
            {series?.length > 1 && <Sparkline values={series} color={metricColors[tone]} />}
        </article>)}</div>;
}

function dailyRows(data) {
    if (!data.start) return [];
    const source = new Map(data.chart.map(row => [row._id, row.total]));
    const orders = new Map((data.orderChart || []).map(row => [row._id, row.count]));
    return Array.from({ length: data.days }, (_, index) => {
        const date = dayKey(+new Date(data.start) + index * 86400000);
        return { _id: date, total: source.get(date) || 0, orders: orders.get(date) || 0 };
    });
}

function graphRows(daily) {
    const interval = Math.max(1, Math.ceil(daily.length / 8));
    return Array.from({ length: Math.ceil(daily.length / interval) }, (_, index) => {
        const days = daily.slice(index * interval, (index + 1) * interval);
        return { _id: days.at(-1)._id, range: days.length === 1 ? formatDate(days[0]._id) : formatDate(days[0]._id) + ' – ' + formatDate(days.at(-1)._id),
            total: days.reduce((sum, day) => sum + day.total, 0), orders: days.reduce((sum, day) => sum + day.orders, 0) };
    });
}

function RevenueChart({ rows, mode }) {
    const id = useId();
    if (!rows.length) return <EmptyState title="No revenue yet" />;
    const ordersOnly = mode === 'orders';
    const amounts = rows.map(row => ordersOnly ? row.orders : row.total / 100);
    const max = Math.max(...amounts, 0);
    const magnitude = Math.pow(10, Math.floor(Math.log10(Math.max(max / 4, 1))));
    const step = Math.ceil(Math.max(max, 5) / (magnitude * 5)) * magnitude;
    const ticks = Array.from({ length: 6 }, (_, index) => (5 - index) * step);
    const positions = amounts.map((amount, index) => [6 + index * 488 / Math.max(1, amounts.length - 1), 135 - amount * 130 / ticks[0]]);
    const line = smoothLine(positions);
    const orderStep = Math.max(1, Math.ceil(Math.max(...rows.map(row => row.orders), 0) / 5));
    const orderPositions = positions.map(([x], index) => [x, 135 - rows[index].orders * 130 / (orderStep * 5)]);
    const label = n => n >= 100000 ? (n / 100000).toLocaleString('en-IN') + 'L' : n >= 1000 ? (n / 1000).toLocaleString('en-IN') + 'K' : n;
    return <div className="ops-graph" data-combined={mode === 'combined'} role="img" aria-label={ordersOnly ? 'Orders by date' : mode === 'combined' ? 'Captured revenue and order count by date' : 'Captured revenue by date'}>
        <div className="ops-graph-axis">{ticks.map(tick => <span key={tick}>{label(tick)}</span>)}</div>
        <div className="ops-graph-plot">
            <svg viewBox="0 0 500 136" preserveAspectRatio="none" aria-hidden="true">
                <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor="#36ba58" stopOpacity=".58" /><stop offset="100%" stopColor="#8ada99" stopOpacity=".10" /></linearGradient></defs>
                {ticks.map((tick, index) => <path key={tick} d={'M0 ' + (5 + index * 26) + ' H500'} stroke="#e5ebed" fill="none" vectorEffect="non-scaling-stroke" />)}
                {mode !== 'line' ? positions.map(([x, y], index) => <rect key={index} x={Math.min(482, Math.max(0, x - 11))} y={y} width="18" height={135 - y} rx="3" fill="#38ad56">
                    <title>{rows[index].range} · {ordersOnly ? rows[index].orders + ' orders' : money(rows[index].total) + ' captured'}</title></rect>)
                    : <><path d={line + ' L494,135 L6,135 Z'} fill={'url(#' + id + ')'} /><path d={line} fill="none" stroke="#078317" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                        {positions.map(([x, y], index) => <circle key={index} cx={x} cy={y} r="3" stroke="#087d1a" strokeWidth="2" fill="#fff" vectorEffect="non-scaling-stroke">
                            <title>{rows[index].range} · {money(rows[index].total)}</title></circle>)}</>}
                {mode === 'combined' && <><path d={smoothLine(orderPositions)} fill="none" stroke="#eb800e" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                    {orderPositions.map(([x, y], index) => <circle key={index} cx={x} cy={y} r="3" fill="#eb800e"><title>{rows[index].range} · {rows[index].orders} orders</title></circle>)}</>}
            </svg>
            <div className="ops-graph-dates" style={{ '--ops-date-count': rows.length }}>
                {rows.map(row => <span key={row._id}>{formatDate(row._id)}</span>)}
            </div>
        </div>
        {mode === 'combined' && <div className="ops-graph-axis ops-graph-right">{ticks.map((tick, index) => <span key={tick}>{(5 - index) * orderStep}</span>)}</div>}
    </div>;
}

function Breakdown({ entries, total, label }) {
    let start = 0;
    const segments = entries.map(([, count, color]) => {
        const previous = start;
        start += total ? count * 100 / total : 0;
        return color + ' ' + previous + '% ' + start + '%';
    });
    return <div className="ops-breakdown">
        <div className="ops-ring" style={{ background: total ? 'conic-gradient(' + segments.join(',') + ')' : '#e6eee8' }}>
            <div><strong>{number(total)}</strong><span>{label}</span></div>
        </div>
        <ul>{entries.map(([name, count, color]) => <li key={name}>
            <i style={{ background: color }} /><span>{name}</span><div><b>{(total ? count * 100 / total : 0).toFixed(1)}%</b><small>({number(count)})</small></div>
        </li>)}</ul>
    </div>;
}

function SummaryProduct({ item }) {
    return <span className="ops-summary-product">
        <span className="ops-thumb">{item.image ? <img src={productPhoto(item, 'listing')} alt="" /> : <Icon name="package" size={23} />}</span>
        <span>{item.name}</span>
    </span>;
}

function Impact({ data }) {
    const weight = Object.values(data.weights).reduce((sum, value) => sum + value, 0);
    const entries = [
        ['recycle', weight, 'Weight recorded', 'kg'],
        ['layers', Object.keys(data.weights).length, 'Materials weighed'],
        ['truck', data.collected, 'Completed pickups'],
    ];
    return <section className="ops-impact ops-card">
        <div className="ops-impact-title"><Icon name="leaf" size={46} /><div><h2>Recycling Impact</h2><p>(Last {data.days || 30} Days)</p></div></div>
        {entries.map(([icon, count, label, unit]) => <div className="ops-impact-stat" key={label}>
            <Icon name={icon} size={37} /><div><strong>{number(count)} {unit && <small>{unit}</small>}</strong><span>{label}</span></div>
        </div>)}
        <img src="/images/admin/impact-globe.png" alt="" />
    </section>;
}

function PickupSummary({ token, to }) {
    const today = dayKey(new Date());
    const [month, setMonth] = useState(today.slice(0, 7));
    const result = useAdminData(token, 'pickup-calendar?month=' + month);
    const [year, numberOfMonth] = month.split('-').map(Number);
    const first = new Date(Date.UTC(year, numberOfMonth - 1, 1));
    const lastDay = new Date(Date.UTC(year, numberOfMonth, 0)).getUTCDate();
    const dateKeys = new Set(result.data?.days.map(row => row._id));
    const totals = result.data?.totals;
    const total = totals && Object.values(totals).reduce((sum, count) => sum + count, 0);

    function step(direction) {
        setMonth(dayKey(new Date(Date.UTC(year, numberOfMonth - 1 + direction, 1))).slice(0, 7));
    }

    return <Card title="Pickup Calendar Summary" icon="calendar" className="ops-pickup-summary" action={
        <div className="ops-pickup-month">
            <button type="button" aria-label="Previous pickup month" onClick={() => step(-1)}><Icon name="left" size={15} /></button>
            <time dateTime={month}>{formatDate(first, { month: 'short', year: 'numeric' })}</time>
            <button type="button" aria-label="Next pickup month" onClick={() => step(1)}><Icon name="chevronRight" size={15} /></button>
        </div>}>
        {result.error && <p className="ops-error" role="alert">{result.error}</p>}
        <div className="ops-pickup-body" aria-busy={result.loading}>
            <div className="ops-pickup-grid" aria-label="Pickup dates">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <small key={day}>{day}</small>)}
                {Array.from({ length: first.getUTCDay() }, (_, index) => <span key={'blank-' + index} />)}
                {Array.from({ length: lastDay }, (_, index) => {
                    const code = month + '-' + String(index + 1).padStart(2, '0');
                    return <Link key={code} to={to('pickups?date=' + code)} aria-label={formatDate(code) + (dateKeys.has(code) ? ', pickups scheduled' : '')}
                        aria-current={code === today ? 'date' : undefined} data-booked={dateKeys.has(code)}>{index + 1}</Link>;
                })}
            </div>
            <ul>
                {[
                    ['truck', 'Total Pickups', total, 'neutral'], ['calendar', 'Scheduled', totals?.confirmed, 'blue'],
                    ['activity', 'In Progress', totals?.under_review, 'amber'], ['checkCircle', 'Completed', totals?.completed, 'green'],
                    ...(totals?.submitted ? [['hourglass', 'Pending', totals.submitted, 'neutral']] : []),
                ].map(([icon, label, count, tone]) => <li key={label} data-tone={tone}>
                    <Icon name={icon} size={16} /><span>{label}</span><b>{count == null ? '—' : number(count)}</b>
                </li>)}
            </ul>
        </div>
    </Card>;
}

function OverviewTable({ title, icon, href, rows, columns, empty, className = '' }) {
    function detail(row) {
        const base = href.split('?')[0];
        const id = columns === salesColumns ? row.catalogueId : row._id;
        return id && base + '/record/' + id;
    }
    return <Card title={title} icon={icon} action={<CardLink to={href} />} className={className}>
        {rows.length ? <DataTable rows={rows} columns={columns} recordLink={detail} compact /> : <EmptyState title={empty} />}
    </Card>;
}

function WorkQueue({ data, to, stock }) {
    const { workload, outOfStock } = data;
    const links = [
        ['orders?status=submitted', 'Pending orders', workload.order],
        ['waste?status=submitted', 'New valuations', workload.valuation],
        ['pickups/list?status=submitted', 'Pickup requests', workload.pickup],
        ['bulk?status=submitted', 'New enquiries', workload.quotation],
        ['support?status=open&sort=updated', 'Unresolved tickets', workload.contact],
        ...(stock ? [['inventory?stock=out&status=active', 'Out of stock', outOfStock]] : []),
    ];
    return <nav className="ops-queue" aria-label="Needs attention across all dates">
        <strong><Icon name="activity" size={18} />Needs attention<small>All dates</small></strong>
        {links.map(([path, label, count]) => <Link key={path} to={to(path)}>
            <b data-empty={!count}>{number(count)}</b>{label}<Icon name="chevronRight" size={14} />
        </Link>)}
    </nav>;
}

export default function AdminDashboard({ token, to, settings, reports = false }) {
    const [days, setDays] = useState('30');
    const [dashboard, setData] = useState(blank);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [chartChoice, setChartChoice] = useState('');
    const [revision, refresh] = useState(0);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        adminRequest(token, 'overview?days=' + days, { signal: controller.signal })
            .then(result => { if (!controller.signal.aborted) setData(result); })
            .catch(error => { if (!controller.signal.aborted) setError(error.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [days, token, revision]);
    const current = status => dashboard.orderGroups.filter(row => row._id.current && (!status || row._id.status === status)).reduce((sum, row) => sum + row.count, 0);
    const previous = status => dashboard.orderGroups.filter(row => !row._id.current && (!status || row._id.status === status)).reduce((sum, row) => sum + row.count, 0);
    const revenue = dashboard.revenue.find(row => row._id)?.total || 0;
    const mode = reports ? 'combined' : chartChoice || (revenue ? 'line' : 'orders');
    const change = changeFrom(revenue, dashboard.revenue.find(row => !row._id)?.total);
    const customers = dashboard.customers.find(row => row._id)?.count || 0;
    const counts = key => dashboard.counts.find(row => row._id === key)?.count || 0;
    const sold = unit => dashboard.soldByUnit?.find(row => row._id === unit)?.count || 0;
    const today = dayKey(dashboard.end || new Date());
    const ordersToday = dashboard.orderChart.find(row => row._id === today)?.count || 0;
    const daily = dailyRows(dashboard);
    const trend = graphRows(daily);
    const metrics = reports ? [
        ['Total Revenue', money(revenue), change, 'rupee', 'blue', trend.map(row => row.total)],
        ['Total Orders', number(current()), changeFrom(current(), previous()), 'cart', 'green'],
        ['Sell Waste Requests', number(counts('valuation')), null, 'recycle', 'lime'],
        ['B2B Enquiries', number(counts('quotation')), null, 'truck', 'purple'],
    ] : [
        ['Total Revenue', money(revenue), change, 'coil', 'green', trend.map(row => row.total)],
        ['Orders Today', number(ordersToday), null, 'cart', 'green'],
        ['Pickup Requests', number(counts('pickup')), null, 'truck', 'lime'],
        ['New Customers', number(customers), changeFrom(customers, dashboard.customers.find(row => !row._id)?.count), 'users', 'green'],
        ['Materials Sold', number(sold('kg')) + ' kg', null, 'layers', 'green'],
        ['Units Sold', number(sold('each')) + ' units', null, 'laptop', 'green'],
        ['Valuation Requests', number(counts('valuation')), null, 'recycle', 'green'],
        ['Total Orders', number(current()), changeFrom(current(), previous()), 'paymentCard', 'amber'],
    ];
    const statusEntries = orderLabels.map(([key, label], index) => [label, current(key), colors[index]]);
    const materialEntries = Object.entries(dashboard.weights).sort((a, b) => b[1] - a[1])
        .map(([name, count], index) => [name, count, colors[index % colors.length]]);
    if (materialEntries.length > 6) {
        const rest = materialEntries.splice(5);
        materialEntries.push(['Other materials', rest.reduce((sum, entry) => sum + entry[1], 0), '#8969c2']);
    }
    const dateOptions = ranges.map(([value, label]) => [value, value === days && dashboard.start ? label + ' (' + formatDate(dashboard.start) + ' – ' + formatDate(dashboard.end, { day: 'numeric', month: 'short', year: 'numeric' }) + ')' : label]);
    const download = () => exportCsv('recyclo-report', reportColumns, daily);
    const revenuePanel = <Card title={reports ? 'Revenue & Orders' : mode === 'orders' ? 'Order Trend' : 'Revenue Trend'} icon="chart" className="ops-revenue"
        action={reports ? <div className="ops-report-legend"><span>Revenue (₹)</span><span>Orders</span></div>
            : <SelectField label="Chart type" value={mode} onChange={setChartChoice} options={[[ 'orders', 'Orders' ], [ 'line', 'Revenue' ], ['bars', 'Revenue bars']]} />}>
        <div className="ops-revenue-summary"><strong>{mode === 'orders' ? number(current()) + (current() === 1 ? ' order' : ' orders') : money(revenue)}</strong>
            {mode !== 'orders' && change != null && <span><Change value={change} /> from previous {days} days</span>}</div>
        <RevenueChart rows={trend} mode={mode} />
    </Card>;
    return <div className={'ops-dashboard' + (reports ? ' ops-reports' : ' ops-executive')}>
        <SectionHeader title={reports ? 'Reports' : 'Store overview'}
            description={reports ? 'Track sales, collection activity and recycling impact.' : 'Track orders, inventory and collection requests.'}>
            <SelectField label="Reporting period" value={days} onChange={setDays} options={dateOptions} icon="calendar" />
            <AdminButton icon="refresh" disabled={loading} onClick={() => refresh(n => n + 1)}>Refresh</AdminButton>
            {reports && <AdminButton icon="download" kind="orange" disabled={loading || !!error || !daily.length} onClick={download}>Export Report</AdminButton>}
        </SectionHeader>
        {error && <p className="ops-error" role="alert">{error}</p>}
        {loading && !dashboard.start && <p className="ops-loading" role="status">Loading dashboard…</p>}
        {!reports && dashboard.workload && <WorkQueue data={dashboard} to={to} stock={settings.stock} />}
        <Metrics metrics={metrics} />
        <div className="ops-dashboard-row ops-dashboard-upper">
            {revenuePanel}
            <Card title={reports ? 'Materials Collected (by Weight)' : 'Order Status'} icon="layers">
                {reports && !materialEntries.length ? <EmptyState title="No collection weight logged" />
                    : <Breakdown entries={reports ? materialEntries : statusEntries}
                        total={reports ? materialEntries.reduce((sum, entry) => sum + entry[1], 0) : current()}
                        label={reports ? 'Kilograms' : 'Total Orders'} />}
            </Card>
            {!reports && <PickupSummary key={revision} token={token} to={to} />}
        </div>
        {!reports && <>
            <div className="ops-dashboard-row ops-executive-pair">
                <Card title="Quick Actions" icon="bolt" className="ops-quick">
                    <div>
                        <AdminButton kind="quick" icon="plus" to={to('products/new')}><span>Add Product<small>List a new material or device</small></span></AdminButton>
                        <AdminButton kind="quick" icon="truck" to={to('pickups/assignments')}><span>Assign Pickup<small>Allocate a pickup request</small></span></AdminButton>
                        <AdminButton kind="quick" icon="users" to={to('customers')}><span>Manage Customers<small>Find accounts and requests</small></span></AdminButton>
                        <AdminButton kind="quick" icon="download" disabled={loading || !!error || !daily.length} onClick={download}><span>Export Report<small>Daily orders and revenue</small></span></AdminButton>
                    </div>
                </Card>
                <Card title="Recent Activity" icon="activity" action={<CardLink to={to('activity')} />}>
                    {dashboard.activity.length ? <ul className="ops-timeline">{dashboard.activity.map(item => <li key={item.reference}>
                        <Icon name={({ order: 'cart', product: 'alert', quotation: 'truck', valuation: 'recycle', pickup: 'truck', contact: 'headset' })[item.type] || 'bell'} size={18} />
                        <div><Link className="ops-record-link" to={to(activityPath(item))}>{[activityTypes[item.type], item.reference, activityStatus(item)].join(' · ')}</Link>
                            <small>{formatDate(item.updatedAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></div>
                    </li>)}</ul> : <EmptyState title="No recent activity" />}
                </Card>
            </div>
            <div className="ops-dashboard-row ops-executive-pair ops-executive-recent">
                <OverviewTable title="Recent Orders" icon="cart" href={to('orders')} rows={dashboard.latest} columns={orderColumns} empty="No orders in this period" />
                <OverviewTable title="Recent Bulk Enquiries" icon="truck" href={to('bulk')} rows={dashboard.latestBulk || []} columns={bulkColumns} empty="No enquiries in this period" />
            </div>
            <div className="ops-dashboard-row ops-executive-tables" data-stock={settings.stock}>
                {settings.stock && <OverviewTable title="Low Inventory Alerts" icon="alert" href={to('inventory?stock=low&status=active')} rows={dashboard.stock} columns={stockColumns} empty="No low stock items" />}
                <OverviewTable title="Top Selling Recycled Materials" icon="leaf" href={to('products')} rows={dashboard.top.filter(item => item.unit === 'kg').slice(0, 4)} columns={salesColumns} empty="No material sales yet" />
                <OverviewTable title="Top Refurbished Products" icon="laptop" href={to('products')} rows={dashboard.top.filter(item => item.department === 'refurbished').slice(0, 4)} columns={salesColumns} empty="No refurbished sales yet" />
                <OverviewTable title="Recent Payments" icon="paymentCard" href={to('payments')} rows={dashboard.latestPayments || []} columns={paymentColumns} empty="No payments captured" />
            </div>
        </>}
        {reports && settings.impact && <Impact data={dashboard} />}
    </div>;
}

