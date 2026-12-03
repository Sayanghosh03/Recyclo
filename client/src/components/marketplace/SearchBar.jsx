import Icon from '../common/Icon';

export default function SearchBar({ filters, categories, onSearch }) {
    function submit(event) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        onSearch(fields.get('query'), fields.get('category'));
    }

    return <form className="site-search" role="search" onSubmit={submit}>
        <label className="site-search-category">
            <span className="sr-only">Search category</span>
            <select name="category" defaultValue={filters.get('category') || ''}>
                <option value="">All materials</option>
                {categories.map(([label, category]) => <option value={category} key={category}>{label}</option>)}
                <option value="Copper">Copper</option>
                <option value="Aluminium">Aluminium</option>
                <option value="Refurbished">Refurbished</option>
            </select>
            <Icon name="down" size={13} />
        </label>
        <label className="sr-only" htmlFor="site-search">Search materials</label>
        <input id="site-search" name="query" defaultValue={filters.get('q') || ''} placeholder="Search materials" />
        <button type="submit" aria-label="Search"><Icon name="search" size={19} /></button>
    </form>;
}
