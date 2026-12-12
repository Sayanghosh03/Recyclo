export function bulkPrices(item) {
    const basePaise = Math.round(item.price * 100);
    const tiers = [{ minimum: 1, discountPercent: 0 }, ...(item.bulkTiers || [])];
    return tiers.map(({ minimum, discountPercent }, index) => {
        const next = tiers[index + 1];
        const unitPaise = Math.round(basePaise * (1 - discountPercent / 100));
        return {
            minimum,
            maximum: next ? next.minimum - 1 : Infinity,
            unitPrice: unitPaise / 100,
            unitPaise,
            savings: basePaise ? (basePaise - unitPaise) / basePaise * 100 : 0,
        };
    });
}

export function bulkPriceFor(item, quantity) {
    const tier = bulkPrices(item).find(({ maximum }) => quantity <= maximum);
    return { ...tier, total: tier.unitPaise * quantity / 100 };
}
