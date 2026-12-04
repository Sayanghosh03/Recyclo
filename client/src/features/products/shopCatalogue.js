import { matchesMaterialCategory, productImageUrl, products as rawSamples, refurbishedProducts } from './catalogue';
import { extendedCatalogue, sampleListing } from './sampleCatalogue';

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

function sampleItem(photo, name, category, description, price, department, type = category) {
    return {
        id: `${department}-${photo}`, name, category, description, price, department, type, photo,
        unit: 'each', image: `shop/products/${photo}-listing.webp`,
    };
}

const additionalDevices = [
    sampleItem('tablet', 'Refurbished Wi-Fi Tablet', 'Refurbished', '10-inch tablet with Wi-Fi and 64 GB storage.', 6990, 'refurbished', 'Tablets'),
    sampleItem('desktop', 'Refurbished Mini Desktop', 'Refurbished', 'Compact office PC with 8 GB RAM and a 256 GB SSD.', 10990, 'refurbished', 'Desktops'),
];

const recycledProducts = [
    sampleItem('notebooks', 'Recycled Paper Notebook Set', 'Recycled Paper', 'Three A5 spiral notebooks with recycled kraft covers.', 299, 'recycled-products'),
    sampleItem('glass-jars', 'Recycled Glass Storage Jars', 'Recycled Glass', 'Set of three jars with bamboo lids for dry storage.', 749, 'recycled-products'),
    sampleItem('planter', 'Recycled Plastic Planter', 'Recycled Plastic', 'A speckled planter molded from recovered plastic.', 399, 'recycled-products'),
    sampleItem('desk-organizer', 'Recycled Paper Desk Organizer', 'Recycled Paper', 'Three paperboard compartments for pens and supplies.', 349, 'recycled-products'),
    sampleItem('storage-bin', 'Recycled Plastic Storage Crate', 'Recycled Plastic', 'Stackable polypropylene crate with a fitted lid.', 649, 'recycled-products'),
    sampleItem('wood-shelf', 'Reclaimed Wood Wall Shelf', 'Reclaimed Wood', 'A hexagonal shelf made from reclaimed timber.', 1199, 'recycled-products'),
];

const rawPhotoKeys = new Map([
    ['copper.webp', 'copper'],
    ['plastic.webp', 'plastic'],
    ['aluminium.webp', 'aluminium'],
    ['electronics.webp', 'boards'],
]);

const deviceInfo = new Map([
    ['refurbished/laptop.webp', ['laptop', 'Laptops']],
    ['refurbished/smartphone.webp', ['smartphone', 'Phones']],
    ['refurbished/usb-c-charger.webp', ['charger', 'Accessories']],
    ['refurbished/monitor.webp', ['monitor', 'Monitors']],
]);

const baseMaterials = new Map([
    ['Copper', 'Copper'], ['Plastic', 'Plastic'], ['Aluminium', 'Aluminium'], ['E-Waste', 'Mixed Metals'],
    ['Laptops', 'Computers'], ['Phones', 'Mobile Devices'], ['Tablets', 'Mobile Devices'], ['Desktops', 'Computers'],
    ['Monitors', 'Displays'], ['Accessories', 'Peripherals'], ['Recycled Paper', 'Paper'], ['Recycled Glass', 'Glass'],
    ['Recycled Plastic', 'Plastic'], ['Reclaimed Wood', 'Wood'],
]);

function extendedItems(department) {
    return extendedCatalogue[department].map(([photo, name, type, description, price, material]) => ({
        id: `${department}-${photo}`, name, type, description, price, department, material,
        category: department === 'refurbished' ? 'Refurbished' : type,
        unit: department === 'raw-materials' ? 'kg' : 'each',
        image: `shop/products/${photo}.webp`,
    }));
}

export function shopDepartment(item) {
    return item.department || (item.category === 'Refurbished' ? 'refurbished' : 'raw-materials');
}

export function shopProducts(products) {
    const missingRawSamples = rawSamples.filter(sample => !products.some(item => item.image === sample.image));
    const raw = [...products, ...missingRawSamples, ...extendedItems('raw-materials')];
    const devices = [...refurbishedProducts, ...additionalDevices, ...extendedItems('refurbished')];
    const recycled = [...recycledProducts, ...extendedItems('recycled-products')];
    return [raw, devices, recycled].flatMap(group => group.map((item, index) => {
        if (group === raw && !item.department && !rawPhotoKeys.has(item.image)) return item;
        const type = item.type || deviceInfo.get(item.image)?.[1] || item.category;
        return sampleListing({ ...item, type, material: item.material || baseMaterials.get(type) }, index);
    }));
}

export function availableToOrder(item) {
    return item.stock !== 0;
}

export function productDiscount(item) {
    return item.previousPrice > item.price ? Math.floor((item.previousPrice - item.price) * 100 / item.previousPrice) : 0;
}

export function productPhoto(item, view) {
    const key = item.photo || rawPhotoKeys.get(item.image) || deviceInfo.get(item.image)?.[0];
    return view && key ? `/images/shop/products/${key}-${view}.webp` : productImageUrl(item.image);
}

export function matchesShopCategory(item, category) {
    if (!category || category === shopDepartment(item)) return true;
    return matchesMaterialCategory(item.category, category) ||
        (item.type || deviceInfo.get(item.image)?.[1]) === category;
}

export function shopUrl(department = '', category = '') {
    const pathname = department ? `/shop/${department}` : '/shop';
    return category ? `${pathname}?${new URLSearchParams({ category })}` : pathname;
}
