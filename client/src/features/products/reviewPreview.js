import { detailGallery, detailKey } from './productDetailContent';
import { productImageUrl } from './catalogue';
import { productPhoto, shopDepartment } from './shopCatalogue';

const counts = [12, 18, 36, 82, 145, 238, 482, 716];
const authors = ['Aditi R.', 'Neel P.', 'Meera S.', 'Kunal V.', 'Riya M.', 'Arjun D.', 'Isha K.', 'Dev A.'];
const newPhotos = new Set(['copper', 'laptop', 'planter']);
const inUsePhotos = new Set(['copper', 'laptop', 'planter', 'notebooks', 'glass-jars', 'metal-bicycle', 'fabric-basket']);
const featuredCounts = { notebooks: 328, 'glass-jars': 214, 'metal-bicycle': 89, 'fabric-basket': 176 };
const profiles = [
    [.10, .20, .25, .30],
    [.07, .15, .24, .30],
    [.05, .11, .16, .35],
    [.03, .08, .15, .33],
    [.02, .06, .11, .30],
    [.02, .03, .07, .22],
    [.01, .01, .03, .16],
    [0, .01, .01, .15],
    [.01, .03, .08, .27],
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
const mixedCopy = {
    'raw-materials': [
        ['Too little information on grade', 'I could not tell what grade variation to expect between lots, so I would not commit to a bulk order.'],
        ['Packing details could be clearer', 'I needed more information on the packing and piece sizes to decide whether this lot would work.'],
        ['Helpful photos, a few open questions', 'The material is easy to see in the photos. I still had questions about acceptable variation and delivery.'],
        ['Clear enough to plan an order', 'The grade and quantity table were useful. A clearer packing summary would make repeat orders easier.'],
    ],
    refurbished: [
        ['Condition details fell short', 'The listing did not give me enough detail about wear and what was included to choose this for my setup.'],
        ['Hard to compare the condition', 'I could check the model and ports, but wanted clearer photos and more detail on the included accessories.'],
        ['Specifications are clear', 'The main specs were easy to compare. A more detailed condition checklist would have helped.'],
        ['Good detail on the device', 'The photos and specifications were useful. It would be even better to see the included accessories in one place.'],
    ],
    'recycled-products': [
        ['Difficult to judge the size', 'I was looking for a clearer view of the dimensions and finish. The listing left too much room for guessing.'],
        ['Wanted a clearer finish close-up', 'The main photo gave me the overall shape, but it was hard to judge how much variation to expect in the finish.'],
        ['Good concept, more detail would help', 'The recycled material appealed to me. A photo alongside a familiar object would make the scale easier to judge.'],
        ['Nice finish and helpful photos', 'The extra angles showed the texture well. Putting the dimensions closer to the photos would make comparison easier.'],
    ],
};

export function previewRatingSummary(item) {
    const seed = [...String(item.id ?? item._id)].reduce((total, character) => total + character.charCodeAt(0), 0);
    const count = featuredCounts[detailKey(item)] ?? counts[seed % counts.length];
    let cumulativeShare = 0;
    let allocated = 0;
    const distribution = profiles[seed % profiles.length].map(share => {
        cumulativeShare += share;
        const cumulativeCount = Math.round(count * cumulativeShare);
        const amount = cumulativeCount - allocated;
        allocated = cumulativeCount;
        return amount;
    });
    distribution.push(count - allocated);
    const rating = distribution.reduce((total, value, index) => total + value * (index + 1), 0) / count;
    return { seed, count, distribution, rating };
}

export function displayRating(item) {
    return item.reviewCount > 0
        ? { rating: item.rating, count: item.reviewCount }
        : previewRatingSummary(item);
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
    const department = shopDepartment(item);
    const examples = copy[department] ?? copy['raw-materials'];
    const mixed = mixedCopy[department] ?? mixedCopy['raw-materials'];
    const reviews = Array.from({ length: count }, (_, index) => {
        const stars = starsByIndex[index];
        const [title, body] = stars === 5 ? examples[(seed + index) % examples.length] : mixed[stars - 1];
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
