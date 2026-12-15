import { productImageUrl } from './catalogue';
import { productPhoto, shopDepartment } from './shopCatalogue';

export function detailKey(item) {
    if (item.reviewKey) {
        const key = item.reviewKey.replace(/^(?:material|raw-materials|refurbished|recycled-products)-/, '');
        return key === 'usb-c-charger' ? 'charger' : key;
    }
    const image = item.image?.split('/').at(-1) ?? '';
    const key = image.replace(/(?:-listing)?\.[^.]+$/, '');
    return ({ electronics: 'boards', 'usb-c-charger': 'charger' }[key] || key);
}

export function detailGallery(item) {
    return [...new Set([...(item.gallery || []).map(productImageUrl), productPhoto(item, 'listing')].filter(Boolean))];
}

export function detailEditorialPhotos(item) {
    return [...new Set([productImageUrl(item.storyImage), ...detailGallery(item).reverse()].filter(Boolean))];
}

export function productReviewKey(item) {
    return item.reviewKey || String(item.id ?? item._id);
}

const material = {
    icon: 'layers',
    guide: 'For a production order, include your material grade, accepted variation, required quantity and delivery location. This helps Recyclo confirm the appropriate lot, packing and price.',
    qualityTitle: 'Recycling standards',
    quality: 'Material handling and acceptance depend on the grade and the intended application. Ask for the product’s available lot information and specify any standards your process requires before ordering.',
    about: [
        ['How do I order a larger quantity?', 'Enter your quantity to see the applicable bulk rate, then request a quote with the grade, packing and destination you need.'],
        ['Can I confirm the grade before ordering?', 'Yes. Include your required composition, finish or processing limits in the quote request so the team can confirm what is available.'],
        ['What are the delivery options?', 'Enter your delivery PIN code and contact Recyclo to confirm shipping, packing and transit time for the quantity you need.'],
    ],
};

export const detailDepartments = {
    'raw-materials': material,
    refurbished: {
        icon: 'shieldCheck',
        guide: 'Confirm the configuration, included accessories and cosmetic condition if you need to match an existing setup. Recyclo can also confirm coverage and service terms for the device offered.',
        qualityTitle: 'Quality check',
        quality: 'Before ordering, ask Recyclo about the unit’s cosmetic condition and functional checks. For battery-powered devices, check battery health and charging accessories. For mains-powered equipment, check inputs, outputs and power accessories.',
        about: [
            ['What does refurbished mean for this device?', 'It is a previously owned device offered for reuse. Ask the team about its specific condition, work carried out and any visible wear.'],
            ['What is included with the device?', 'Confirm the listed unit, power adapter, cables and other accessories with Recyclo before your order is confirmed.'],
            ['How do I check the warranty?', 'Open the Warranty tab or use the product support link to ask about the coverage and service options available for this device.'],
        ],
    },
    'recycled-products': {
        icon: 'leaf',
        guide: 'Recovered materials can vary in grain, colour and surface finish. Check the dimensions and care guidance before ordering, especially if you need several pieces to fit or match.',
        qualityTitle: 'Materials & care',
        quality: 'Choose care methods suitable for the material and finish. Ask for the dimensions, intended use and cleaning instructions if you need to use this product in a setting with specific care requirements.',
        about: [
            ['Can the finish vary between pieces?', 'Yes. Recovered and reclaimed materials can show variation in tone, pattern or texture.'],
            ['How should I look after this product?', 'Refer to Materials & care or ask our team for care instructions for its material and finish.'],
            ['Can I order several units together?', 'Use the quantity selector for available stock. For a larger order or matching pieces, contact Recyclo with the required quantity.'],
        ],
    },
};

export function detailContent(item, category) {
    const department = shopDepartment(item);
    const theme = detailDepartments[department] ?? material;
    const description = item.description?.trim() || '';
    const overview = description && !/[.!?]$/.test(description) ? description + '.' : description;
    const rows = [
        ['Category', category || item.type || item.category],
        ...(item.material && department !== 'refurbished' ? [['Material', item.material]] : []),
        ...(item.specifications || []).map(({ label, value }) => [label, value]),
        ['Sold by', item.unit === 'each' ? 'Individual unit' : item.unit || 'kg'],
    ];
    return { theme, overview, use: item.longDescription, rows,
        questions: [['What should I know about ' + item.name + '?', overview || theme.guide], ...theme.about] };
}
