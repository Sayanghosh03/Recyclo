export default function CatalogueStats({ products, refurbishedCount }) {
    const stats = [
        ['Catalogue listings', products.length + refurbishedCount],
        ['Recovered material categories', new Set(products.map(item => item.category)).size],
        ['Refurbished options', refurbishedCount],
    ];

    return <section className="home-stats" aria-labelledby="home-stats-title">
        <div className="shell">
            <h2 id="home-stats-title" data-home-reveal>Recyclo at a glance</h2>
            <dl className="home-stats-list">
                {stats.map(([label, value], index) => <div key={label} data-home-reveal style={{ '--reveal-delay': `${index * 55}ms` }}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                </div>)}
            </dl>
        </div>
        <div className="home-landscape" aria-hidden="true">
            <div className="home-landscape-leaves"><span /><span /><span /></div>
        </div>
    </section>;
}
