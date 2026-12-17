export const storefrontPages = [
    ['all', 'All storefront pages', '*'],
    ['sell-guide', 'Sorting guide', '/sell/what-belongs-where'],
    ['home', 'Home', '/'], ['shop', 'Shop', '/shop'], ['products', 'Product details', '/products', true],
    ['sell', 'Sell Waste & Electronics', '/sell'], ['sell-waste', 'Sell Waste', '/sell-waste'], ['sell-electronics', 'Sell Electronics', '/sell-electronics'],
    ['businesses', 'Business', '/businesses'], ['bulk-order', 'Bulk Order', '/businesses/bulk-order'],
    ['process', 'Process', '/process'], ['about', 'About', '/about'], ['pickup', 'Pickup', '/pickup'],
    ['tracking', 'Tracking', '/tracking'], ['account', 'Account', '/account'], ['cart', 'Cart', '/cart'],
    ['checkout', 'Checkout', '/checkout'], ['wishlist', 'Wishlist', '/wishlist'], ['help', 'Help', '/help'],
    ['contact', 'Contact', '/contact'], ['privacy', 'Privacy Policy', '/privacy'], ['terms', 'Terms of Use', '/terms'],
    ['pickup-policy', 'Pickup Policy', '/pickup-policy'],
];

export function storefrontPage(path) {
    return storefrontPages.find(([, , route]) => route === path) ||
        storefrontPages.find(([id, , route, descendants]) => (descendants || id === 'shop') && path.startsWith(route + '/'));
}
