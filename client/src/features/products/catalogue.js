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

export function filterCatalogue(products, query, category, accountType = 'individual') {
    const term = query.trim().toLowerCase();
    const matches = item => (!category || matchesMaterialCategory(item.type || item.category, category)) &&
        (!term || [item.name, item.type, item.description].join(' ').toLowerCase().includes(term));
    const raw = products.filter(item => item.department === 'raw-materials' && matches(item));
    const devices = products.filter(item => item.department === 'refurbished' && matches(item));
    const limit = term || category ? undefined : 4;
    return { items: raw.slice(0, limit), refurbishedItems: accountType === 'business' ? [] : devices.slice(0, limit) };
}
