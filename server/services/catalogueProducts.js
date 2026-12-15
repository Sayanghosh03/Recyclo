export function catalogueProduct(product) {
    return { ...product, id: product.slug || String(product._id), reviewKey: product.reviewKey || String(product._id) };
}

export function catalogueReviewKeys(product) {
    return [...new Set([product.reviewKey, product.slug, String(product._id)].filter(Boolean))];
}
