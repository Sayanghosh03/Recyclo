const raw = [
    ['copper-tube', 'Copper Tube Offcuts', 'Copper', 'Bare copper pipe offcuts for remelting.', 645, 'Copper'],
    ['brass-scrap', 'Sorted Yellow Brass Scrap', 'Other Metals', 'Separated brass plumbing fittings for alloy recovery.', 445, 'Brass'],
    ['steel-offcuts', 'Mild Steel Offcuts', 'Other Metals', 'Clean fabrication offcuts for ferrous scrap processing.', 34, 'Steel'],
    ['stainless-scrap', 'Stainless Steel Sheet Scrap', 'Other Metals', 'Segregated stainless steel sheet cuttings for remelting.', 118, 'Steel'],
    ['cast-aluminium', 'Cast Aluminium Scrap', 'Aluminium', 'Sorted casting fragments with steel inserts removed.', 158, 'Aluminium'],
    ['zinc-castings', 'Zinc Die-Cast Scrap', 'Other Metals', 'Sorted zinc sprues and casting offcuts for alloy recovery.', 105, 'Zinc'],
    ['cable-scrap', 'Insulated Copper Cable Scrap', 'E-Waste', 'Cable offcuts for mechanical copper separation.', 245, 'Copper'],
    ['motor-scrap', 'Electric Motor Stator Scrap', 'E-Waste', 'Separated stators for industrial copper and steel recovery.', 82, 'Mixed Metals'],
    ['pet-flakes', 'Washed Clear PET Flakes', 'Plastic', 'Shredded clear bottle flakes for non-food-grade reprocessing.', 74, 'PET'],
    ['hdpe-flakes', 'Mixed Colour HDPE Flakes', 'Plastic', 'Washed rigid container flakes for compounding.', 58, 'HDPE'],
    ['pp-pellets', 'Reprocessed PP Pellets', 'Plastic', 'Grey polypropylene granules for moulded goods.', 86, 'Polypropylene'],
    ['abs-regrind', 'Recovered ABS Regrind', 'Plastic', 'Sorted black ABS from rigid non-electronic plastic housings.', 79, 'ABS'],
    ['clear-glass-cullet', 'Clear Glass Cullet', 'Glass', 'Clean clear container-glass fragments for remelting.', 21, 'Glass'],
    ['amber-glass-cullet', 'Amber Glass Cullet', 'Glass', 'Colour-sorted brown bottle glass for furnace feedstock.', 18, 'Glass'],
    ['kraft-bale', 'Baled Corrugated Cardboard', 'Paper', 'Dry, sorted kraft cardboard for pulp recovery.', 16, 'Paper'],
    ['wood-offcuts', 'Clean Pallet Wood Offcuts', 'Wood', 'Untreated wood pieces for reclaimed wood projects.', 24, 'Wood'],
];

const refurbished = [
    ['business-laptop', 'Refurbished 13-inch Business Laptop', 'Laptops', '13-inch laptop with 8 GB memory and a 256 GB SSD.', 18990, 'Computers'],
    ['workstation', 'Refurbished Desktop Tower', 'Desktops', 'Office desktop with 16 GB memory and SSD storage.', 16490, 'Computers'],
    ['android-phone', 'Refurbished Android Phone', 'Phones', '6.4-inch unlocked Android phone with 128 GB storage.', 9290, 'Mobile Devices'],
    ['e-reader', 'Refurbished 6-inch E-reader', 'Tablets', 'Wi-Fi e-reader with an e-ink display and 8 GB storage.', 3990, 'Mobile Devices'],
    ['office-printer', 'Refurbished Laser Printer', 'Office Equipment', 'Monochrome laser printer for A4 documents.', 6990, 'Peripherals'],
    ['document-scanner', 'Refurbished Document Scanner', 'Office Equipment', 'USB sheet-feed scanner for multipage A4 documents.', 8190, 'Peripherals'],
    ['wifi-router', 'Refurbished Dual-Band Router', 'Networking', 'Dual-band Wi-Fi router with Ethernet ports.', 1590, 'Networking'],
    ['gigabit-switch', 'Refurbished 8-Port Network Switch', 'Networking', 'Unmanaged gigabit Ethernet switch with eight ports.', 1290, 'Networking'],
    ['mechanical-keyboard', 'Refurbished Mechanical Keyboard', 'Accessories', 'Wired mechanical keyboard with replaceable keycaps.', 1790, 'Peripherals'],
    ['wired-mouse', 'Refurbished USB Optical Mouse', 'Accessories', 'Wired optical mouse with two buttons and a scroll wheel.', 390, 'Peripherals'],
    ['usb-webcam', 'Refurbished 1080p Webcam', 'Accessories', 'USB webcam with an adjustable monitor mount.', 990, 'Peripherals'],
    ['wired-headset', 'Refurbished Office Headset', 'Accessories', 'Wired headset with replaceable cushions and boom mic.', 890, 'Peripherals'],
    ['wide-monitor', 'Refurbished 24-inch IPS Monitor', 'Monitors', '24-inch Full HD IPS display with an adjustable stand.', 5890, 'Displays'],
    ['mini-projector', 'Refurbished Classroom Projector', 'Monitors', 'Compact HDMI projector for classrooms and meetings.', 9490, 'Displays'],
];

const recycled = [
    ['kraft-bags', 'Recycled Kraft Gift Bags', 'Recycled Paper', 'Pack of six kraft paper bags with twisted paper handles.', 229, 'Paper'],
    ['mailing-boxes', 'Recycled Corrugated Mailers', 'Recycled Paper', 'Five fold-flat corrugated boxes for small parcels.', 379, 'Paper'],
    ['paper-pencils', 'Recycled Newspaper Pencils', 'Recycled Paper', 'A set of ten pencils with tightly rolled paper casings.', 149, 'Paper'],
    ['glass-vase', 'Recycled Glass Bud Vase', 'Recycled Glass', 'A ribbed green-glass vase for dried stems and flowers.', 449, 'Glass'],
    ['glass-bottle', 'Recycled Glass Water Bottle', 'Recycled Glass', 'A 500 ml recycled-glass bottle with a screw cap.', 499, 'Glass'],
    ['glass-tumblers', 'Recycled Glass Tumbler Pair', 'Recycled Glass', 'Two thick-walled drinking glasses with a light green tint.', 549, 'Glass'],
    ['bench', 'Recycled Plastic Garden Bench', 'Recycled Plastic', 'Outdoor bench built with speckled recycled plastic slats.', 6490, 'Plastic'],
    ['deck-tile', 'Recycled Composite Deck Tiles', 'Recycled Plastic', 'Four interlocking tiles made with recovered plastic.', 1190, 'Plastic'],
    ['canvas-tote', 'Recycled Cotton Canvas Tote', 'Recycled Textile', 'A reusable canvas tote made with recovered cotton fibre.', 339, 'Textile'],
    ['fabric-basket', 'Upcycled Fabric Storage Basket', 'Recycled Textile', 'A braided basket made from reclaimed fabric strips.', 599, 'Textile'],
    ['wood-coasters', 'Reclaimed Wood Coaster Set', 'Reclaimed Wood', 'Four square coasters made from reclaimed timber.', 329, 'Wood'],
    ['wood-tray', 'Reclaimed Wood Serving Tray', 'Reclaimed Wood', 'A wood tray with two metal handles and a sealed finish.', 899, 'Wood'],
    ['metal-pen-cup', 'Recycled Steel Pen Cup', 'Recycled Metal', 'A steel mesh cup for stationery and small tools.', 279, 'Steel'],
    ['metal-bicycle', 'Upcycled Steel Bicycle Sculpture', 'Recycled Metal', 'A decorative bicycle assembled from reclaimed steel parts.', 1299, 'Steel'],
];

export const extendedCatalogue = {
    'raw-materials': raw,
    refurbished,
    'recycled-products': recycled,
};

export function sampleListing(item, index) {
    const discount = [20, 15, 25, 10, 18, 0][index % 6];
    return {
        ...item,
        isSample: true,
        rating: (43 + index % 7) / 10,
        reviewCount: 8 + index * 4,
        previousPrice: discount ? Math.ceil(item.price / (1 - discount / 100)) : undefined,
        badge: ['Bestseller', 'New', '', 'Bestseller', '', ''][index % 6],
        brand: index % 3 === 1 ? 'Unbranded' : 'Recyclo',
        stock: item.stock ?? (index % 7 === 5 ? 0 : 20),
    };
}
