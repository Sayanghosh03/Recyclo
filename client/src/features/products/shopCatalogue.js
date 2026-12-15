import { matchesMaterialCategory, productImageUrl } from './catalogue';

export const departments = [
    {
        slug: 'raw-materials',
        title: 'Raw Materials',
        description: 'Sorted metals, plastics, and electronic scrap for manufacturing and material recovery.',
        banner: 'raw-banner',
        cover: 'raw-materials-display',
        icon: 'metal',
        tag: 'Recovered',
        categories: [
            ['Copper', 'Copper', 'coil'],
            ['Plastic pellets', 'Plastic', 'layers'],
            ['Aluminium', 'Aluminium', 'metal'],
            ['Circuit boards', 'E-Waste', 'chip'],
            ['Other metals', 'Other Metals', 'metal'],
            ['Glass cullet', 'Glass', 'bottle'],
            ['Paper feedstock', 'Paper', 'file'],
            ['Recovered wood', 'Wood', 'layers'],
        ],
    },
    {
        slug: 'refurbished',
        title: 'Refurbished',
        description: 'Give repairable electronics a second life with devices for work, study, and everyday use.',
        banner: 'refurbished-banner',
        cover: 'refurbished-display',
        icon: 'chip',
        tag: 'Refurbished',
        categories: [
            ['Laptops', 'Laptops', 'laptop'],
            ['Phones', 'Phones', 'mobile'],
            ['Tablets', 'Tablets', 'mobile'],
            ['Desktops', 'Desktops', 'chip'],
            ['Monitors', 'Monitors', 'monitor'],
            ['Accessories', 'Accessories', 'boxes'],
            ['Office equipment', 'Office Equipment', 'boxes'],
            ['Networking', 'Networking', 'chip'],
        ],
    },
    {
        slug: 'recycled-products',
        title: 'Recycled Products',
        description: 'Practical goods for home and work made from recycled glass, paper, plastics, and reclaimed wood.',
        banner: 'recycled-banner',
        cover: 'recycled-goods-display',
        icon: 'recycle',
        tag: 'Recycled',
        categories: [
            ['Paper goods', 'Recycled Paper', 'file'],
            ['Glassware', 'Recycled Glass', 'bottle'],
            ['Plastic goods', 'Recycled Plastic', 'boxes'],
            ['Reclaimed wood', 'Reclaimed Wood', 'layers'],
            ['Recycled textiles', 'Recycled Textile', 'leaf'],
            ['Recycled metal', 'Recycled Metal', 'metal'],
        ],
    },
];

export function shopDepartment(item) {
    return item.department || (item.category === 'Refurbished' ? 'refurbished' : 'raw-materials');
}

export function availableToOrder(item) {
    return item.stock !== 0;
}

export function stockStatus(item) {
    if (!availableToOrder(item)) return 'out';
    return item.stock <= 15 ? 'low' : 'in';
}

export function stockLabel(item) {
    if (!Number.isFinite(item.stock)) return 'Available to Order';
    return { out: 'Out of Stock', low: 'Low Stock', in: 'In Stock' }[stockStatus(item)];
}

export function productDiscount(item) {
    return item.previousPrice > item.price ? Math.floor((item.previousPrice - item.price) * 100 / item.previousPrice) : 0;
}

export function productBadge(item) {
    const badge = item.badge?.trim().toLowerCase().replace(/[\s-]/g, '');
    if (badge === 'bestseller') return 'Bestseller';
    return badge === 'new' ? 'New' : '';
}

export function productPhoto(item, view) {
    const path = (view === 'feature' ? item.featureImage : item.listingImage) || item.listingImage || item.image;
    return productImageUrl(path);
}

export function productUrl(item) {
    return `/products/${encodeURIComponent(item.id ?? item._id)}`;
}

export function matchesShopCategory(item, category) {
    if (!category || category === shopDepartment(item)) return true;
    return matchesMaterialCategory(item.category, category) ||
        item.type === category;
}

export function shopUrl(department = '', category = '') {
    const pathname = department ? `/shop/${department}` : '/shop';
    return category ? `${pathname}?${new URLSearchParams({ category })}` : pathname;
}
