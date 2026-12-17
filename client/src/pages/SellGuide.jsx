import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import { sellGuideGroups } from '../features/waste-listings/sellGuideItems';
import './sell.css';
import './sell-guide.css';

const images = '/images/sell/guide/';

const tabIcons = {
    'personal-electronics': 'laptop',
    'home-office-equipment': 'home',
    'scrap-materials': 'recycle',
    'handling-checks': 'layers',
};

export default function SellGuide() {
    const [activeId, setActiveId] = useState('personal-electronics');
    const [query, setQuery] = useState('');
    const activeGroup = sellGuideGroups.find(group => group.id === activeId) || sellGuideGroups[0];
    const normalizedQuery = query.trim().toLowerCase();

    const visibleItems = useMemo(() => activeGroup.items.filter(([, label, examples, reuse, recycling]) =>
        [label, examples, reuse, recycling].some(value => String(value || '').toLowerCase().includes(normalizedQuery))
    ), [activeGroup, normalizedQuery]);

    return <main className="sell-page">
        <div className="shell sell-guide-page">
            <nav className="sell-guide-breadcrumb" aria-label="Breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <Link to="/sell">Sell Waste &amp; Electronics</Link>
                <span>/</span>
                <span aria-current="page">Selling Guide</span>
            </nav>

            <h1 className="sell-guide-title">Selling guide</h1>

            <div className="sell-guide-toolbar">
                <nav className="sell-guide-tabs" aria-label="Selling guide categories">
                    {sellGuideGroups.map(group => <button key={group.id} type="button"
                        className={group.id === activeId ? 'active' : ''}
                        aria-pressed={group.id === activeId}
                        onClick={() => setActiveId(group.id)}>
                        <Icon name={tabIcons[group.id]} size={19} />
                        {group.id === 'personal-electronics' ? 'Personal electronics'
                            : group.id === 'home-office-equipment' ? 'Home & office'
                            : group.id === 'scrap-materials' ? 'Scrap & recyclables'
                            : 'Special handling'}
                    </button>)}
                </nav>
                <label className="sell-guide-search">
                    <span className="sr-only">Find an item</span>
                    <Icon name="search" size={19} />
                    <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find an item" />
                </label>
            </div>

            <div className="sell-guide-table-wrap">
                <table className="selling-guide-table">
                    <thead>
                        <tr>
                            <th scope="col">Item or material</th>
                            <th scope="col">
                                <span className="selling-guide-table-heading"><Icon name="check" size={20} /> Sell for reuse</span>
                            </th>
                            <th scope="col">
                                <span className="selling-guide-table-heading"><Icon name="recycle" size={20} /> Sell for recycling</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {visibleItems.map(([photo, label, examples, reuse, recycling]) => <tr key={label}>
                            <th scope="row">
                                <span className="selling-guide-item">
                                    <img src={images + photo + '.webp'} alt="" width="60" height="48" loading="lazy" decoding="async" />
                                    <span>{label}</span>
                                </span>
                            </th>
                            <td>
                                {reuse ? <span className="selling-guide-choice"><Icon name="check" size={17} /><span>{reuse}</span></span> : <span className="selling-guide-dash">—</span>}
                            </td>
                            <td>
                                {recycling ? <span className="selling-guide-choice"><Icon name="recycle" size={17} /><span>{recycling}</span></span> : <span className="selling-guide-dash">—</span>}
                            </td>
                        </tr>)}
                        {!visibleItems.length && <tr className="selling-guide-empty">
                            <td colSpan={3}>No items match “{query}”.</td>
                        </tr>}
                    </tbody>
                </table>
            </div>
        </div>
    </main>;
}
