import { shopDepartment } from './shopCatalogue';

const referenceUnitPrice = 78;
const bulkTiers = [
    { minimum: 1, referencePrice: referenceUnitPrice },
    { minimum: 500, referencePrice: 75 },
    { minimum: 2000, referencePrice: 72 },
    { minimum: 5000, referencePrice: 68 },
];

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export function isBulkPriced(item) {
    return shopDepartment(item) === 'raw-materials' && (item.unit ?? 'kg') === 'kg';
}

export function formatBulkPrice(price) {
    return currency.format(price);
}

export function bulkPrices(basePrice) {
    const basePaise = Math.round(basePrice * 100);
    return bulkTiers.map(({ minimum, referencePrice }, index) => {
        const next = bulkTiers[index + 1];
        const unitPaise = Math.round(basePaise * referencePrice / referenceUnitPrice);
        return {
            minimum,
            maximum: next ? next.minimum - 1 : Infinity,
            unitPrice: unitPaise / 100,
            unitPaise,
            savings: basePaise ? (basePaise - unitPaise) / basePaise * 100 : 0,
        };
    });
}

export function bulkPriceFor(basePrice, quantity) {
    const tier = bulkPrices(basePrice).find(({ maximum }) => quantity <= maximum);
    return { ...tier, total: tier.unitPaise * quantity / 100 };
}
