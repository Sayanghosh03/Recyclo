export default function CatalogueStats({ products, refurbishedCount, recoveryStepCount }) {
    const stats = [
        ['Catalogue listings', products.length + refurbishedCount],
        ['Recovered material categories', new Set(products.map(item => item.category)).size],
        ['Refurbished options', refurbishedCount],
        ['Recovery steps', recoveryStepCount],
    ];

    return <section className="home-stats" aria-labelledby="home-stats-title">
        <div className="shell">
            <h2 id="home-stats-title">Recyclo at Glance</h2>
            <dl className="home-stats-list">
                {stats.map(([label, value]) => <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}<span className="home-stats-plus" aria-hidden="true">+</span></dd>
                </div>)}
            </dl>
        </div>
        <div className="home-landscape" aria-hidden="true">
            <div className="home-landscape-leaves"><span /><span /><span /></div>
        </div>
    </section>;
}
