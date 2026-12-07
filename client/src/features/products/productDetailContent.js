import { productPhoto, shopDepartment } from './shopCatalogue';
import photoKeys from './productDetailPhotos.json';

const productPhotoPath = '/images/shop/products/';
const extraViews = new Set(photoKeys);
const studioViews = new Set(['laptop', 'plastic']);

export function detailKey(item) {
    const image = item.image?.split('/').at(-1) ?? '';
    const key = image.replace(/(?:-listing)?\.[^.]+$/, '');
    return item.photo || ({ electronics: 'boards', 'usb-c-charger': 'charger' }[key] || key);
}

export function detailGallery(item) {
    const key = detailKey(item);
    return [...new Set([
        studioViews.has(key) && `${productPhotoPath}${key}-studio.webp`,
        productPhoto(item, 'listing'),
        extraViews.has(key) && `${productPhotoPath}detail-angles/${key}.webp`,
        productPhoto(item, 'feature'), productPhoto(item, 'detail'),
    ].filter(Boolean))];
}

export function detailEditorialPhotos(item) {
    const key = detailKey(item);
    return [
        extraViews.has(key) && `${productPhotoPath}detail-angles/${key}.webp`,
        item.image && productPhoto(item, 'listing'),
        item.image && productPhoto(item),
    ].filter(Boolean);
}

export function productReviewKey(item) {
    const seedNames = { 'copper.webp': 'Recovered Copper', 'plastic.webp': 'Recycled Plastic (Pellets)',
        'aluminium.webp': 'Recovered Aluminium', 'electronics.webp': 'Electronic Components' };
    return seedNames[item.image] === item.name ? `material-${detailKey(item)}` : String(item.id ?? item._id);
}

const material = {
    badge: 'Recovered material', icon: 'layers',
    guide: 'For a production order, include your material grade, accepted variation, required quantity and delivery location. This helps Recyclo confirm the appropriate lot, packing and price.',
    qualityTitle: 'Recycling standards',
    quality: 'Material handling and acceptance depend on the grade and the intended application. Ask for the product’s available lot information and specify any standards your process requires before ordering.',
    about: [
        ['How do I order a larger quantity?', 'Enter your quantity to see the applicable bulk rate, then request a quote with the grade, packing and destination you need.'],
        ['Can I confirm the grade before ordering?', 'Yes. Include your required composition, finish or processing limits in the quote request so the team can confirm what is available.'],
        ['What are the delivery options?', 'Enter your delivery PIN code and contact Recyclo to confirm shipping, packing and transit time for the quantity you need.'],
    ],
};

export const detailDepartments = {
    'raw-materials': material,
    refurbished: {
        badge: 'Refurbished', icon: 'shieldCheck',
        guide: 'Confirm the configuration, included accessories and cosmetic condition if you need to match an existing setup. Recyclo can also confirm coverage and service terms for the device offered.',
        qualityTitle: 'Quality check',
        quality: 'Before ordering, ask Recyclo about the unit’s cosmetic condition and functional checks. For battery-powered devices, check battery health and charging accessories. For mains-powered equipment, check inputs, outputs and power accessories.',
        about: [
            ['What does refurbished mean for this device?', 'It is a previously owned device offered for reuse. Ask the team about its specific condition, work carried out and any visible wear.'],
            ['What is included with the device?', 'Confirm the listed unit, power adapter, cables and other accessories with Recyclo before your order is confirmed.'],
            ['How do I check the warranty?', 'Open the Warranty tab or use the product support link to ask about the coverage and service options available for this device.'],
        ],
    },
    'recycled-products': {
        badge: 'Made with recovered materials', icon: 'leaf',
        guide: 'Recovered materials can vary in grain, colour and surface finish. Check the dimensions and care guidance before ordering, especially if you need several pieces to fit or match.',
        qualityTitle: 'Materials & care',
        quality: 'Choose care methods suitable for the material and finish. Ask for the dimensions, intended use and cleaning instructions if you need to use this product in a setting with specific care requirements.',
        about: [
            ['Can the finish vary between pieces?', 'Yes. Recovered and reclaimed materials can show variation in tone, pattern or texture.'],
            ['How should I look after this product?', 'Refer to Materials & care or ask our team for care instructions for its material and finish.'],
            ['Can I order several units together?', 'Use the quantity selector for available stock. For a larger order or matching pieces, contact Recyclo with the required quantity.'],
        ],
    },
};

const specifications = {
    copper: [['Form', 'Wire and offcuts'], ['Preparation', 'Sorted and cleaned']],
    plastic: [['Form', 'Pellets'], ['Use', 'Manufacturing feedstock']],
    aluminium: [['Form', 'Recovered aluminium scrap'], ['Preparation', 'Sorted by grade']],
    boards: [['Contents', 'Circuit boards and reusable components']],
    laptop: [['Display', '14-inch'], ['Condition', 'Refurbished']],
    'business-laptop': [['Display', '13-inch'], ['Memory', '8 GB'], ['Storage', '256 GB SSD']],
    smartphone: [['Network', 'Unlocked'], ['Storage', '128 GB']],
    'android-phone': [['Display', '6.4-inch'], ['Network', 'Unlocked'], ['Storage', '128 GB']],
    tablet: [['Display', '10-inch'], ['Connectivity', 'Wi-Fi'], ['Storage', '64 GB']],
    charger: [['Connector', 'USB-C'], ['Output', '20 W']],
    desktop: [['Memory', '8 GB'], ['Storage', '256 GB SSD']],
    workstation: [['Memory', '16 GB'], ['Storage type', 'SSD']],
    monitor: [['Display', '22-inch Full HD']],
    'wide-monitor': [['Display', '24-inch Full HD IPS'], ['Stand', 'Adjustable']],
    'office-printer': [['Print format', 'A4 monochrome']],
    'document-scanner': [['Feed', 'Sheet-fed'], ['Connectivity', 'USB']],
    'gigabit-switch': [['Ports', '8'], ['Connection', 'Gigabit Ethernet']],
    'glass-jars': [['Pack', '3 jars'], ['Lids', 'Bamboo']],
    notebooks: [['Pack', '3 notebooks'], ['Size', 'A5']],
    'glass-bottle': [['Capacity', '500 ml'], ['Closure', 'Screw cap']],
    'deck-tile': [['Pack', '4 tiles'], ['Installation', 'Interlocking']],
    'wood-coasters': [['Pack', '4 coasters'], ['Shape', 'Square']],
};

const usageNotes = {
    copper: 'The segregated copper feedstock is intended for material recovery and remelting. Confirm your acceptable form, purity and limits on attachments when sourcing a repeat lot.',
    plastic: 'The pellet form makes the material straightforward to weigh and meter into compatible processing equipment. Confirm the polymer type, lot consistency and suitability for your manufacturing process before planning a run.',
    aluminium: 'This grade-sorted aluminium is intended for recovery or remelting. Specify your accepted alloys and the largest piece size your equipment can handle when you ask for a quote.',
    boards: 'Selected boards and components can support dismantling, specialist e-waste recovery or parts intake. Describe the board family you need and check the condition and electrical compatibility of any component before reuse.',
    'copper-tube': 'The tubular form is straightforward to identify when segregating a remelt charge. Ask about accepted dimensions, oxidation and traces of solder when sourcing against a specific intake requirement.',
    'brass-scrap': 'These yellow brass fittings are offered for alloy recovery. Check which fittings are included and whether seals, inserts or other attachments need to be removed for your process.',
    'steel-offcuts': 'Flat mild steel offcuts are suited to ferrous scrap processing. Confirm dimensions and limits on coatings or mixed metals before arranging delivery to your facility.',
    'stainless-scrap': 'The sheet-cutting form suits buyers preparing a stainless remelt charge. Ask about thickness and alloy grade if your process separates stainless by composition.',
    'cast-aluminium': 'This listing is for casting fragments with steel inserts removed. Confirm fragment dimensions and the alloy mix if you keep cast feedstock separate from extrusion or wrought material.',
    'zinc-castings': 'Sorted zinc sprues and offcuts provide a recognisable input for alloy recovery. Share your permitted constituents and piece-size limits when requesting a supply lot.',
    'cable-scrap': 'The insulation and cable sizes affect separation settings and material yield. Check the lot’s cable mix against what your wire recovery equipment accepts.',
    'motor-scrap': 'Separated motor stators contain recoverable steel and copper windings. Ask for typical diameters and weights to plan unloading, sorting and dismantling.',
    'pet-flakes': 'Clear washed PET flakes are offered for non-food processing. Confirm flake size, moisture tolerance and contamination limits if these affect your production settings.',
    'hdpe-flakes': 'The mixed colours suit applications where the incoming feedstock can vary in tone. Confirm the particle size and desired compound appearance before committing to a batch.',
    'pp-pellets': 'Grey polypropylene pellets provide a granular input for compatible moulding processes. Request lot-specific processing information if your product requires controlled colour, strength or flow.',
    'abs-regrind': 'The irregular regrind comes from sorted rigid, non-electronic housings. Check particle size and processing data if the material will be blended with a particular ABS formulation.',
    'clear-glass-cullet': 'Clear container-glass cullet is offered for remelting. Tell Recyclo what glass composition, particle size and limits on non-glass material your furnace intake requires.',
    'amber-glass-cullet': 'Colour-sorted amber cullet can be considered when planning an amber glass charge. Confirm the colour tolerance and maximum fragment size for your handling equipment.',
    'kraft-bale': 'Dry baled corrugated cardboard is intended for pulp recovery. Verify bale dimensions, weight and your mill’s tolerance for tape or other packaging residues before arranging a larger order.',
    'wood-offcuts': 'Untreated pallet wood is useful when a reclaimed project can accommodate varied lengths and grain. Specify minimum usable dimensions and inspect pieces for old fixings before cutting or finishing.',
    laptop: 'The 14-inch format gives you a built-in screen and keyboard in a compact footprint for coursework, documents and browser-based work.',
    'business-laptop': 'The compact 13-inch chassis fits smaller desks and is easy to carry. Its 8 GB memory and 256 GB SSD suit everyday document and browser workflows.',
    smartphone: 'The unlocked handset provides 128 GB of local storage for photos and apps. Confirm your mobile network bands, supported software version and charging accessories before purchase.',
    charger: 'The compact 20 W USB-C wall adapter suits a desk or travel bag. Check your device’s power requirements and whether a compatible cable is included.',
    monitor: 'The 22-inch Full HD display works as a main screen or as a second screen alongside a laptop. Confirm the supplied stand, video inputs and cable against your workspace.',
    tablet: 'The 10-inch touchscreen is suited to reading, video and browsing over Wi-Fi, with 64 GB for apps and local files. Check the operating system and battery condition for your intended use.',
    desktop: 'The compact chassis fits a smaller workstation and combines 8 GB of memory with a 256 GB SSD. Check the display connectors and included power accessories before setup.',
    workstation: 'The tower’s 16 GB memory and SSD are suited to a permanent desk setup. Confirm the processor, storage capacity and connectors you need before matching it with peripherals.',
    'android-phone': 'The 6.4-inch screen provides room for maps, reading and video, and 128 GB stores apps and files. Check network, software and battery details for the handset offered.',
    'e-reader': 'A compact 6-inch e-ink screen suits reading on a commute or in limited space. Confirm supported book formats and whether it works with your existing reading service.',
    'office-printer': 'This monochrome laser printer is intended for everyday A4 forms and documents. Confirm the toner type, supported connection and consumables included with the unit.',
    'document-scanner': 'The USB sheet-feed layout is useful for multi-page paperwork. Check supported page sizes, operating systems and scanning software if it will join a particular office workflow.',
    'wifi-router': 'Dual-band Wi-Fi and Ethernet ports make this a candidate for a small wired and wireless setup. Confirm compatibility with your internet connection and any provider setup requirements.',
    'gigabit-switch': 'Eight Gigabit Ethernet ports can extend a compatible wired network for printers, computers and other devices. Check power requirements and whether your setup requires management features or PoE.',
    'mechanical-keyboard': 'The replaceable keycaps can be useful for a shared desk or an existing custom set. Confirm layout, switch type and cable connection to suit your preferences.',
    'wired-mouse': 'This wired optical mouse is designed for a fixed desk or spare workstation. Confirm the connector and cable reach when connecting through a hub or docking station.',
    'usb-webcam': 'The 1080p camera and monitor mount suit video calls and classroom sessions. Check software compatibility, the fit of the clip and microphone support for your setup.',
    'wired-headset': 'A boom microphone and replaceable cushions make this wired headset suited to calls or shared workspaces. Verify the plug type and compatible replacement cushions.',
    'wide-monitor': 'The 24-inch Full HD IPS screen leaves room for viewing two documents side by side. Check the adjustable stand’s range, the display connectors and the cable included.',
    'mini-projector': 'The compact HDMI projector can be considered for a classroom or meeting space with a projection surface. Confirm brightness, throw distance and power accessories for your room.',
    notebooks: 'Three compact A5 spiral notebooks work well for lists, project notes or classroom use. The kraft covers and spiral binding create a simple format that is easy to carry and open on a small desk.',
    'glass-jars': 'Three capacities make it easier to group dry goods while keeping the contents visible. Check each jar’s dimensions for your shelf and follow the care guidance for the bamboo lids.',
    planter: 'The speckled recycled plastic gives the pot an individual finish. Check the base size and drainage for the plant and surface where it will sit.',
    'desk-organizer': 'Three paperboard compartments let you group pens, notes and light stationery within reach. Check the overall dimensions before putting it under a monitor stand or inside a drawer.',
    'storage-bin': 'The fitted lid and stackable polypropylene form suit organising supplies on a shelf. Check the crate’s external dimensions, internal capacity and load guidance before stacking or carrying it.',
    'wood-shelf': 'The hexagonal shelf frames a small wall display and shows variation in the reclaimed timber grain. Check its weight limit and the mounting hardware required for your wall.',
    'kraft-bags': 'The six kraft bags are a coordinated option for small gifts or event packs. Measure the item to allow room for the base, handles and any wrapping before choosing a bag size.',
    'mailing-boxes': 'The five flat-packed mailers save shelf space until you fold them into use. Check the internal measurements, inserts and carrier requirements for the items you plan to send.',
    'paper-pencils': 'The newspaper casings give individual pencils their own pattern. These can be used for everyday writing or shared stationery supplies. Confirm lead grade if you need a particular drawing finish.',
    'glass-vase': 'The ribbed green-glass vase is suited to a few stems on a shelf or small table. Check the opening and height for your arrangement and follow the glass care guidance.',
    'glass-bottle': 'The 500 ml screw-cap bottle is easy to identify at a glance through its blue glass. Check guidance for temperatures, suitable drinks and cleaning before use.',
    'glass-tumblers': 'Two light-green tumblers make a matching pair for everyday drinks. Confirm capacity and care requirements if they will go in a dishwasher or be used with hot liquids.',
    bench: 'The speckled slats give the outdoor bench a visibly recycled finish. Check the footprint, assembly details and load guidance for the space where it will be placed.',
    'deck-tile': 'The four interlocking tiles provide modular coverage for a compatible surface. Measure the installation area, consider edges and drainage, and check the coverage per tile before ordering.',
    'canvas-tote': 'The recovered cotton canvas tote offers a reusable bag for daily errands. Check the handle length, bag dimensions and washing guidance before choosing it for heavier items.',
    'fabric-basket': 'Braided reclaimed fabric gives this storage basket its texture and varied colour. Check the dimensions against the shelf and use it for objects appropriate for a flexible container.',
    'wood-coasters': 'Four square coasters show natural variation in the reclaimed timber grain. Check the finish’s care instructions and wipe spills before moisture sits on the wood.',
    'wood-tray': 'The sealed reclaimed wood tray has two metal handles and can organise items or carry a serving arrangement. Confirm the dimensions for your table and follow the finish care instructions.',
    'metal-pen-cup': 'The steel mesh makes pencils and pens visible while keeping them upright. Check the base diameter and height if the cup needs to fit inside a specific shelf or desk space.',
    'metal-bicycle': 'The reclaimed steel bicycle is intended as a decorative object. Its visible construction shows the materials that went into it. Check the overall dimensions for your display surface.',
};

export function detailContent(item, category) {
    const department = shopDepartment(item);
    const theme = detailDepartments[department] ?? material;
    const description = item.description?.trim() || '';
    const overview = description && !/[.!?]$/.test(description) ? `${description}.` : description;
    const rows = [
        ['Category', category || item.type || item.category],
        ...(item.material && department !== 'refurbished' ? [['Material', item.material]] : []),
        ...(specifications[detailKey(item)] || []),
        ['Sold by', item.unit === 'each' ? 'Individual unit' : item.unit || 'kg'],
    ];
    return { theme, overview, use: item.longDescription || usageNotes[detailKey(item)], rows,
        questions: [[`What should I know about ${item.name}?`, overview || theme.guide], ...theme.about] };
}
