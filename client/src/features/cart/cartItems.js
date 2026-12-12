export function getMinimumQuantity(item) {
    const candidates = [item?.minimumQuantity, item?.minimumOrderQuantity, item?.minimum, item?.minQuantity, item?.moq];
    const minimum = candidates.find(value => Number.isFinite(Number(value)) && Number(value) >= 1);
    return minimum == null ? 1 : Math.floor(Number(minimum));
}

export function updateCartQuantity(entries, item, delta, { remove = false } = {}) {
    const keys = [item.id, item._id].filter(value => value != null).map(String);
    const matches = entry => [entry.item.id, entry.item._id].some(value => keys.includes(String(value)));
    if (remove) return entries.filter(entry => !matches(entry));

    const firstMatch = entries.findIndex(matches);
    if (firstMatch === -1 && delta <= 0) return entries;

    const minimum = getMinimumQuantity(item);
    if (firstMatch === -1) return [...entries, { item, quantity: Math.max(minimum, delta) }];

    const currentQuantity = entries.filter(matches).reduce((total, entry) => total + entry.quantity, 0);
    const quantity = Math.max(minimum, currentQuantity + delta);
    return entries.flatMap((entry, index) => {
        if (index === firstMatch) return [{ item, quantity }];
        return matches(entry) ? [] : [entry];
    });
}

export function resolveCartEntries(entries, productsById) {
    const currentCart = new Map();
    for (const { item: saved, quantity } of entries) {
        const item = productsById.get(String(saved.id)) ?? productsById.get(String(saved._id));
        if (!item) continue;
        const currentQuantity = currentCart.get(item.id)?.quantity ?? 0;
        currentCart.set(item.id, { item, quantity: currentQuantity + quantity });
    }
    return [...currentCart.values()];
}
