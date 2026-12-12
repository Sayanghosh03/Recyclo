import { shopDepartment } from './shopCatalogue';
export { bulkPrices, bulkPriceFor } from '../../../../shared/bulkPricing.mjs';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export function isBulkPriced(item) {
    return shopDepartment(item) === 'raw-materials' && (item.unit ?? 'kg') === 'kg';
}

export function formatBulkPrice(price) {
    return currency.format(price);
}
