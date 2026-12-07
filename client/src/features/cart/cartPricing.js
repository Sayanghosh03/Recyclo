import { bulkPriceFor, isBulkPriced } from '../products/bulkPricing';

export function priceCart(entries) {
    let subtotalPaise = 0;
    let totalPaise = 0;
    const lines = entries.map(({ item, quantity }) => {
        const basePaise = Math.round(item.price * 100);
        const tier = isBulkPriced(item) ? bulkPriceFor(item, quantity) : null;
        const unitPaise = tier?.unitPaise ?? basePaise;
        const linePaise = unitPaise * quantity;
        subtotalPaise += basePaise * quantity;
        totalPaise += linePaise;
        return { item, quantity, unitPrice: unitPaise / 100, total: linePaise / 100, bulkRate: unitPaise < basePaise };
    });
    return { lines, subtotal: subtotalPaise / 100, savings: (subtotalPaise - totalPaise) / 100, total: totalPaise / 100 };
}
