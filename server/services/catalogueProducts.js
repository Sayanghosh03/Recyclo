export function catalogueProduct(product) {
    return { ...product, id: product.slug || String(product._id), reviewKey: product.reviewKey || String(product._id) };
}
