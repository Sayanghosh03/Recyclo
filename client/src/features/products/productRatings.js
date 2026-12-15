export function displayRating(item) {
    const count = Number(item.reviewCount) || 0;
    return { count, rating: count ? Number(item.rating) || 0 : 0 };
}
