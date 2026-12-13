const metalCategories = ['Copper', 'Aluminium', 'Other Metals'];

export function productImageUrl(image) {
    if (!image) return undefined;
    return image.startsWith('/images/') || image.startsWith('/api/product-media/') ? image : '/images/' + image.replace(/^images\//, '');
}

export function matchesMaterialCategory(category, filter) {
    return !filter || category === filter || (filter === 'Metals' && metalCategories.includes(category));
}

export function getBulkMaterials(products) {
    return products.filter(item => (item.unit ?? 'kg') === 'kg' &&
        (item.department === 'raw-materials' || !item.department) &&
        (item.category === 'Plastic' || matchesMaterialCategory(item.category, 'Metals')));
}

function searchText(value) {
    return String(value ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function searchCatalogue(products, query) {
    const phrase = searchText(query);
    if (!phrase) return query.trim() ? [] : products;

    const words = phrase.split(' ');
    return products.map(item => {
        const name = searchText(item.name);
        if (name === phrase) return { item, rank: 4 };
        if (name.startsWith(phrase)) return { item, rank: 3 };
        if (words.every(word => name.includes(word))) return { item, rank: 2 };

        const details = searchText([name, item.category, item.type, item.brand, item.material, item.sku, item.description].join(' '));
        return { item, rank: words.every(word => details.includes(word)) ? 1 : 0 };
    }).filter(match => match.rank)
        .sort((first, second) => second.rank - first.rank)
        .map(match => match.item);
}

export function filterCatalogue(products, query, category, accountType = 'individual') {
    const term = query.trim().toLowerCase();
    const matched = searchCatalogue(products, term).filter(item => matchesMaterialCategory(item.type || item.category, category));
    const raw = matched.filter(item => item.department === 'raw-materials');
    const devices = matched.filter(item => item.department === 'refurbished');
    const limit = term || category ? undefined : 4;
    return { items: raw.slice(0, limit), refurbishedItems: accountType === 'business' ? [] : devices.slice(0, limit) };
}
