// Demo catalogue: replace these illustrative prices with verified inventory from the future Express API.
export const products = [
 { id: 1, name: 'Recovered Copper', category: 'Copper', description: 'Sorted, clean and ready for use', price: 820, image: 'copper.webp' },
 { id: 2, name: 'Recycled Plastic (Pellets)', category: 'Plastic', description: 'Processed plastic for manufacturing', price: 62, image: 'plastic.webp' },
 { id: 3, name: 'Recovered Aluminium', category: 'Aluminium', description: 'Aluminium scrap, sorted by grade', price: 210, image: 'aluminium.webp' },
 { id: 4, name: 'Electronic Components', category: 'E-Waste', description: 'Selected boards and reusable parts', price: 78, image: 'electronics.webp' },
];

export const refurbishedProducts = [
    { id: 'refurbished-laptop', name: 'Refurbished Laptop', category: 'Refurbished', description: '14-inch laptop for study and everyday work', price: 14990, unit: 'each', image: 'refurbished/laptop.webp' },
    { id: 'refurbished-smartphone', name: 'Refurbished Smartphone', category: 'Refurbished', description: 'Unlocked mobile phone with 128 GB storage', price: 7490, unit: 'each', image: 'refurbished/smartphone.webp' },
    { id: 'refurbished-usb-c-charger', name: 'Refurbished USB-C Charger', category: 'Refurbished', description: 'Compact 20 W USB-C wall charger', price: 590, unit: 'each', image: 'refurbished/usb-c-charger.webp' },
    { id: 'refurbished-monitor', name: 'Refurbished Monitor', category: 'Refurbished', description: '22-inch full HD desktop display', price: 4490, unit: 'each', image: 'refurbished/monitor.webp' },
];

const metalCategories = ['Copper', 'Aluminium', 'Other Metals'];

const cleanProductImages = new Map([
    ['copper.webp', 'promo-copper.webp'],
    ['plastic.webp', 'promo-plastic.webp'],
    ['aluminium.webp', 'promo-aluminium.webp'],
    ['electronics.webp', 'promo-electronics.webp'],
]);

export function productImageUrl(image) {
    return '/images/' + (cleanProductImages.get(image) ?? image);
}

export function matchesMaterialCategory(category, filter) {
    return !filter || category === filter || (filter === 'Metals' && metalCategories.includes(category));
}

export function getBulkMaterials(products) {
    return products.filter(item => (item.unit ?? 'kg') === 'kg' &&
        (item.category === 'Plastic' || matchesMaterialCategory(item.category, 'Metals')));
}

export function materialsUrl({ query = '', category = '', anchor = 'materials', path = '/' } = {}) {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category) params.set('category', category);
    return `${path}${params.size ? '?' + params : ''}#${anchor}`;
}

const categoryOrder = ['E-Waste', 'Plastic', 'Aluminium', 'Copper'];

/*export function filterCatalogue(products, query, category) {
    const searchTerm = query.toLowerCase().trim();
    const matches = item => matchesMaterialCategory(item.category, category) &&
        (!searchTerm || `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(searchTerm));
    function rank(name) {
        const position = categoryOrder.indexOf(name);
        return position === -1 ? categoryOrder.length : position;
    }

    return {
        items: products.filter(matches).sort((first, second) => rank(first.category) - rank(second.category)),
        refurbishedItems: refurbishedProducts.filter(matches),
    };
}*/


export function filterCatalogue(products, query, category, accountType = 'individual') {
    const searchTerm = query.toLowerCase().trim();

    const matches = item => matchesMaterialCategory(item.category, category) &&
        (!searchTerm || `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(searchTerm));

    function rank(name) {
        const position = categoryOrder.indexOf(name);
        return position === -1 ? categoryOrder.length : position;
    }

    return {
        items: products.filter(matches).sort(
            (first, second) => rank(first.category) - rank(second.category)
        ),

        refurbishedItems: accountType === 'business'
            ? []
            : refurbishedProducts.filter(matches),
    };
}

