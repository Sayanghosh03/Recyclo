import Icon from '../common/Icon';

export default function SearchBar({ query, onSearch }) {
    function submit(event) {
        event.preventDefault();
        onSearch(new FormData(event.currentTarget).get('query'));
    }

    return <form className="site-search" role="search" onSubmit={submit}>
        <label className="sr-only" htmlFor="site-search">Search marketplace</label>
        <input id="site-search" name="query" type="search" defaultValue={query} placeholder="Search materials, devices, and recycled products" />
        <button type="submit" aria-label="Search"><Icon name="search" size={19} /></button>
    </form>;
}
