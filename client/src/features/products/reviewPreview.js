import { detailGallery, detailKey } from './productDetailContent';
import { productImageUrl } from './catalogue';
import { productPhoto, shopDepartment } from './shopCatalogue';

const counts = [7, 18, 36, 82, 145, 238, 482, 716];
const authors = ['Aditi R.', 'Neel P.', 'Meera S.', 'Kunal V.', 'Riya M.', 'Arjun D.', 'Isha K.', 'Dev A.'];
const newPhotos = new Set(['copper', 'laptop', 'planter']);
const inUsePhotos = new Set(['copper', 'notebooks', 'glass-jars', 'metal-bicycle', 'fabric-basket']);
const featuredCounts = { notebooks: 328, 'glass-jars': 214, 'metal-bicycle': 89, 'fabric-basket': 176 };
const profiles = [
    [.01, .01, .04, .14],
    [.01, .02, .05, .21],
    [.00, .01, .02, .12],
    [.02, .03, .07, .22],
];
const copy = {
    'raw-materials': [
        ['Useful photos of the material', 'The close-up makes it easier to see the form of the material before arranging a larger order.'],
        ['Easy to compare order sizes', 'I used the quantity table and description to compare what would work for my project.'],
        ['Helpful grade information', 'I would confirm grade and packing details with the team for a repeat order.'],
        ['The size looks suitable', 'The close-up gives a useful sense of how the pieces would fit into a small sorting tray.'],
    ],
    refurbished: [
        ['Good view of the condition', 'The close-up angles helped me check the finish and connectors before choosing a device for my setup.'],
        ['Clear device specifications', 'The details made it easier to compare this model with other products in the same department.'],
        ['Useful for planning a setup', 'I would check the included accessories and support options before placing the order.'],
        ['Good angle on the details', 'The extra product photo makes it easier to see the finish than the main gallery image alone.'],
    ],
    'recycled-products': [
        ['The finish is easy to see', 'The different angles helped me picture the colour and texture in my space.'],
        ['A practical choice for my space', 'I compared the product details with the space I had available before choosing an item.'],
        ['Good material detail', 'The close-up is useful for seeing the variation in the material and finish.'],
        ['Looks right for a small space', 'I liked that the pictures show the product next to everyday objects and give a better sense of its scale.'],
    ],
};

export function previewRatingSummary(item) {
    const seed = [...String(item.id ?? item._id)].reduce((total, character) => total + character.charCodeAt(0), 0);
    const count = featuredCounts[detailKey(item)] ?? counts[seed % counts.length];
    const distribution = profiles[seed % profiles.length].map(share => Math.round(count * share));
    distribution.push(count - distribution.reduce((total, value) => total + value, 0));
    const rating = distribution.reduce((total, value, index) => total + value * (index + 1), 0) / count;
    return { seed, count, distribution, rating };
}

export function displayRating(item) {
    return item.reviewCount > 0
        ? { rating: item.rating, count: item.reviewCount, illustrative: false }
        : { ...previewRatingSummary(item), illustrative: true };
}

export function previewReviewFeed(item, query) {
    const { seed, count, distribution, rating } = previewRatingSummary(item);
    const key = detailKey(item);
    const images = [...new Set([
        inUsePhotos.has(key) && '/images/shop/review-previews/in-use/' + key + '.webp',
        newPhotos.has(key) && '/images/shop/review-previews/' + key + '.webp',
        ...detailGallery(item), productImageUrl(item.storyImage), productPhoto(item, 'feature'),
    ].filter(Boolean))];
    const gallery = images.slice(0, 4);
    while (gallery.length < 4 && images.length) {
        gallery.push(images[gallery.length % images.length] + '?previewCrop=' + (gallery.length + 1));
    }

    const starsByIndex = distribution.flatMap((amount, index) => Array(amount).fill(index + 1));
    let order = seed;
    for (let index = starsByIndex.length - 1; index > 0; index--) {
        order = (Math.imul(order, 1664525) + 1013904223) >>> 0;
        const swap = order % (index + 1);
        [starsByIndex[index], starsByIndex[swap]] = [starsByIndex[swap], starsByIndex[index]];
    }
    const reviews = Array.from({ length: count }, (_, index) => {
        const stars = starsByIndex[index];
        const examples = copy[shopDepartment(item)] || copy['raw-materials'];
        const [title, body] = stars < 3
            ? ['I wanted more detail', 'I would have liked another close-up and more information about what comes with the product.']
            : examples[(seed + index) % examples.length];
        return { id: 'preview-' + index, displayName: authors[index % authors.length], stars, title, body,
            createdAt: new Date(Date.UTC(2026, 0, 28 - index)).toISOString(), photos: gallery[index] ? [gallery[index]] : [],
            helpfulCount: (seed + 11 * index) % 29 };
    });
    const matching = reviews.filter(review => (!query.stars || review.stars === query.stars) && (!query.photos || review.photos.length));
    if (query.sort === 'highest') matching.sort((a, b) => b.stars - a.stars);
    if (query.sort === 'lowest') matching.sort((a, b) => a.stars - b.stars);
    if (query.sort === 'helpful') matching.sort((a, b) => b.helpfulCount - a.helpfulCount);
    return { count, rating, distribution, gallery, photoReviewCount: gallery.length, page: query.page,
        pages: Math.max(1, Math.ceil(matching.length / 8)), reviews: matching.slice((query.page - 1) * 8, query.page * 8) };
}
