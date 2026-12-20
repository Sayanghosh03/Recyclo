import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/common/Icon';
import SellCatalogue from './SellCatalogue';
import SellHero from './SellHero';
import ElectronicsValuationDialog from '../features/waste-listings/ElectronicsValuationDialog';
import SellWaste from './SellWaste';
import { reusableDevices } from '../../../shared/sellMaterials.mjs';
import './sell.css';

const images = '/images/sell/guide/';
const reuseUrl = '/sell#electronics-valuation';
const scrapUrl = '/sell#waste-valuation';
const guideUrl = '/sell/what-belongs-where';

const devices = [
    ['Laptops & Computers', 'device-laptop'],
    ['Smartphones', 'device-smartphone'],
    ['Tablets', 'device-tablet'],
    ['Televisions', 'device-television'],
    ['Cameras & Drones', 'device-camera'],
    ['Gaming Consoles', 'device-console'],
    ['Printers & Scanners', 'device-printer'],
    ['Home Appliances', 'device-appliance'],
    ['Audio & AV Equipment', 'device-audio'],
    ['Networking Devices', 'device-networking'],
    ['Tools & Lab Equipment', 'device-lab'],
    ['Circuit Assemblies', 'device-other'],
    ['Desktop Towers', 'device-desktop'],
    ['LED Tube Lights', 'device-lighting'],
    ['SMPS & Power Supplies', 'device-smps'],
    ['Adapters & Chargers', 'device-chargers'],
    ['Headphones', 'device-headphones'],
    ['Table Fans', 'device-fan'],
    ['UPS Power Backups', 'device-ups'],
    ['Smartwatches', 'device-watches'],
];

const materials = [
    ['Newspapers', 'recyclable-newspaper'],
    ['Plastic Bottles', 'waste-plastics'],
    ['Cardboard Boxes', 'recyclable-cardboard'],
    ['Glass Bottles', 'recyclable-glass-bottles'],
    ['Clothing & Textiles', 'recyclable-textiles'],
    ['Metal Cans', 'recyclable-cans'],
    ['Wood & Pallets', 'recyclable-wood'],
    ['Rigid Plastic Containers', 'recyclable-containers'],
    ['Glass Jars', 'recyclable-glass-jars'],
    ['Office Paper', 'recyclable-office-paper'],
    ['Rubber Tyres', 'recyclable-tyres'],
    ['Packaging Films', 'recyclable-film'],
    ['Jute Sacks', 'recyclable-jute'],
    ['Mixed Metals', 'waste-metals', 'Copper, aluminium and more'],
    ['Circuit Boards', 'waste-boards'],
    ['Cables & Wires', 'waste-wires'],
    ['Used Batteries', 'waste-batteries', 'Confirm handling and pickup'],
    ['Mixed E-Waste', 'waste-electronics'],
    ['Toner Cartridges', 'waste-cartridges'],
    ['Hard Drives', 'waste-drives'],
    ['Aluminium Heat Sinks', 'waste-heatsinks'],
    ['Metal Hardware', 'waste-hardware'],
    ['Copper Granules', 'waste-copper'],
    ['Plastic Flakes', 'waste-flakes'],
    ['Plastic Housings', 'waste-housings'],
    ['Connectors & Ports', 'waste-connectors'],
    ['Aluminium Offcuts', 'waste-aluminium'],
    ['Power Cords', 'waste-cords'],
    ['Memory Chips & RAM', 'waste-memory'],
    ['Electric Motors', 'waste-motors'],
];

const recommendations = [
    ['A working or repairable electronic device', 'laptop', 'Sell Used Electronics', 'Your item may have more value if it can be reused or refurbished.', reuseUrl],
    ['A device beyond repair', 'recycle', 'Sell Waste & Scrap', 'Get a recycling quote for the device and its recoverable materials.', scrapUrl],
    ['Electronic parts or e-waste scrap', 'recycle', 'Sell Waste & Scrap', 'Choose a material and share the quantity or estimated weight.', scrapUrl],
    ['Paper, glass, plastics or other recoverable waste', 'boxes', 'Sell Waste & Scrap', 'Choose a material category and share the estimated weight.', scrapUrl],
    ['I’m not sure', 'help', 'Compare Selling Options', 'Use the item guide to check which route fits what you have.', guideUrl],
];

const recovery = [
    ['process-collection', 'Collection', 'We arrange pickup for eligible items at your location.'],
    ['process-sorting', 'Sorting & Repair', 'We sort the items and test suitable devices for repair and reuse.'],
    ['process-recovery', 'Material Recovery', 'Recoverable copper, aluminium, plastics and other materials are separated.'],
    ['process-disposal', 'Responsible Disposal', 'Remaining waste is routed for appropriate treatment or disposal.'],
];

const sellingRoutes = [
    {
        title: 'Sell for Reuse', icon: 'laptop', to: reuseUrl,
        description: 'Working or repairable electronics, including laptops, phones and appliances.',
        photo: images + 'used-electronics-banner.webp', width: 1080, height: 600,
    },
    {
        title: 'Sell for Recycling', icon: 'recycle', to: scrapUrl,
        description: 'Electronics beyond repair, loose parts and materials such as paper, glass, plastics and metals.',
        photo: '/images/sell/recoverable-scrap.webp', width: 800, height: 800,
    },
];

const faqs = [
    ['What’s the difference between selling electronics and selling scrap?', 'Use Sell Used Electronics for working or repairable items that could be reused, including tube lights, SMPS units, adapters and appliances. Use Sell Waste & Scrap for equipment beyond repair, loose components and recoverable materials.'],
    ['Can I sell damaged or non-working devices?', 'Yes. Choose Sell Used Electronics if the device can be repaired, or Sell Waste & Scrap if it is beyond repair. Ask the collection team about damaged fluorescent tubes and other items that may need special handling.'],
    ['How do you decide if my device can be reused?', 'The team reviews the device’s condition, whether it can be repaired, and whether it has resale value. The final valuation is confirmed after inspection.'],
    ['What happens to waste that cannot be recycled?', 'After sorting, any remaining material needs appropriate treatment or disposal. Ask the collection team if you have an item with special handling requirements.'],
    ['Do you offer pickup for my location?', 'Enter your collection PIN code and contact details. The team will confirm eligibility and arrange a date if pickup is available.'],
];

function SellLink({ to, children, onClick }) {
    return <Link className="sell-button" to={to} onClick={onClick}>
        {children}<Icon name="arrow" size={18} />
    </Link>;
}

function SellingNavigation() {
    const { hash } = useLocation();
    const isScrap = hash === '#sell-accepted-waste';

    return <section id="sell-options" className="sell-choice" aria-labelledby="sell-choice-title" tabIndex={-1}>
        <header>
            <h2 id="sell-choice-title">Choose What You Want to Sell</h2>
            <p>We accept reusable electronics and a wide range of recoverable waste. Pick the right option below.</p>
        </header>
        <nav className="sell-mode-links" aria-label="Ways to sell">
            <Link to="#sell-eligible-electronics" aria-current={!isScrap ? 'location' : undefined}><Icon name="laptop" size={24} /> Sell Used Electronics</Link>
            <Link to="#sell-accepted-waste" aria-current={isScrap ? 'location' : undefined}><Icon name="recycle" size={24} /> Sell Waste &amp; Scrap</Link>
        </nav>
    </section>;
}

function SellingFeature({ titleId, title, eyebrow, image, alt, icon, to, children, variant }) {
    return <div className="sell-feature sell-selling-feature" data-variant={variant}>
        <img src={images + image + '.webp'} alt={alt} width="1080" height="600" loading="lazy" />
        <div className="sell-feature-copy">
            <div className="sell-feature-eyebrow">{eyebrow}</div>
            <h2 id={titleId}>{title}</h2>
            <p>{children}</p>
            <SellLink to={to}><Icon name={icon} size={18} />{title}</SellLink>
        </div>
    </div>;
}

function SellElectronicsSection() {
    return <section id="sell-eligible-electronics" className="sell-section" aria-labelledby="sell-electronics-title" tabIndex={-1}>
        <SellingFeature titleId="sell-electronics-title" title="Sell Used Electronics" eyebrow="Sell & give a second life"
            image="electronics-resale-display" alt="Used laptop, camera, phone and headphones on a workshop counter"
            icon="monitor" to={reuseUrl} variant="electronics">
            Extend the life of your devices through reuse and refurbishment. We assess working and repairable electronics and restore suitable devices for their next owner.
        </SellingFeature>
        <SellCatalogue items={devices} label="Devices You Can Sell" layout="devices" />
    </section>;
}

function SellWasteSection() {
    return <section id="sell-accepted-waste" className="sell-section" aria-labelledby="sell-waste-title" tabIndex={-1}>
        <SellingFeature titleId="sell-waste-title" title="Sell Waste & Scrap" eyebrow="Recover • reuse • dispose responsibly"
            image="scrap-recovery-facility" alt="Sorted scrap metal, cardboard and plastics at a material recovery warehouse"
            icon="recycle" to={scrapUrl} variant="scrap">
            Request a valuation for recoverable waste from homes, businesses and industrial sites. We assess paper, glass, plastics, metals and electronics for reuse or recycling.
        </SellingFeature>
        <SellCatalogue items={materials} label="Materials We Accept" layout="materials" />
    </section>;
}

function SellRecommendation() {
    const [choice, setChoice] = useState(null);
    const dialogRef = useRef(null);
    const [, icon, title, description, url] = recommendations[choice] ?? [];

    function openRecommendation() {
        setChoice(null);
        dialogRef.current.showModal();
    }

    return <section className="sell-recommendation" aria-labelledby="sell-recommendation-title">
        <img className="sell-recommendation-photo" src={images + 'selling-signpost.webp'} alt="Green signs point to used electronics and waste and scrap"
            width="720" height="480" loading="lazy" />
        <header className="sell-recommendation-intro">
            <h2 id="sell-recommendation-title">Not Sure Where to Sell?</h2>
            <p>Answer a quick question and we’ll recommend the right way to sell your item.</p>
            <ul className="sell-recommendation-benefits">
                {['Get the right category', 'Find the best route', 'Check what’s eligible', 'Quick & easy'].map(label =>
                    <li key={label}><span><Icon name="check" size={12} /></span>{label}</li>)}
            </ul>
        </header>
        <div className="sell-recommendation-cta">
            <h3><span><Icon name="leaf" size={16} /></span> Find the Best Option</h3>
            <p>Tell us what you have, and we’ll help you choose between selling used electronics and selling waste or scrap.</p>
            <button className="sell-button" type="button" aria-haspopup="dialog" onClick={openRecommendation}>
                Get a Recommendation <Icon name="arrow" size={18} />
            </button>
        </div>
        <dialog ref={dialogRef} className="sell-recommendation-dialog" aria-labelledby="sell-recommendation-dialog-title"
            onClick={event => { if (event.target === event.currentTarget) dialogRef.current.close(); }}>
            <div className="sell-recommendation-dialog-body">
                <header>
                    <h2 id="sell-recommendation-dialog-title">Find the Best Option</h2>
                    <button type="button" className="sell-recommendation-close" aria-label="Close recommendation"
                        onClick={() => dialogRef.current.close()}><Icon name="close" size={20} /></button>
                </header>
                <fieldset>
                    <legend>What do you have?</legend>
                    {recommendations.map(([label], index) => <label key={label}>
                        <input type="radio" name="sell-route" checked={choice === index} onChange={() => setChoice(index)} />{label}
                    </label>)}
                </fieldset>
                <div aria-live="polite">
                    {title && <div className="sell-recommendation-result">
                        <span className="sell-recommendation-result-icon"><Icon name={icon} size={25} /></span>
                        <div><h3>{title}</h3><p>{description}</p></div>
                        <SellLink to={url} onClick={() => dialogRef.current.close()}>
                            {url === guideUrl ? 'View Guide' : 'Continue'}
                        </SellLink>
                    </div>}
                </div>
            </div>
        </dialog>
    </section>;
}

function SellingGuidePreview() {
    return <section className="sell-guide-link" aria-labelledby="sell-guide-preview-title">
        <header className="sell-guide-link-copy">
            <h2 id="sell-guide-preview-title">What Belongs Where?</h2>
            <p>Choose the right selling route based on what you have and its condition.</p>
            <SellLink to={guideUrl}>Open the Selling Guide</SellLink>
        </header>
        <ul className="sell-guide-routes" aria-label="Selling routes">
            {sellingRoutes.map(({ title, icon, to, description, photo, width, height }) => <li key={title}>
                <Link to={to} className="sell-guide-route">
                    <img src={photo} alt="" width={width} height={height} loading="lazy" decoding="async" />
                    <div className="sell-guide-route-copy">
                        <span className="sell-guide-route-icon"><Icon name={icon} size={22} /></span>
                        <h3>{title}</h3><Icon name="arrow" size={19} />
                        <p>{description}</p>
                    </div>
                </Link>
            </li>)}
        </ul>
    </section>;
}

export default function Sell() {
    const [params] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [valuationOpen, setValuationOpen] = useState(false);
    const [wasteValuationOpen, setWasteValuationOpen] = useState(false);
    const selectedDevice = params.get('material');
    const initialDevice = reusableDevices.includes(selectedDevice) ? selectedDevice : '';

    useEffect(() => {
        if (location.hash === '#electronics-valuation') {
            setValuationOpen(true);
            setWasteValuationOpen(false);
        } else if (location.hash === '#waste-valuation') {
            setWasteValuationOpen(true);
            setValuationOpen(false);
        }
    }, [location.hash]);

    function closeValuation() {
        setValuationOpen(false);
        if (location.hash === '#electronics-valuation') {
            navigate({ pathname: location.pathname, search: location.search }, { replace: true });
        }
    }

    function closeWasteValuation() {
        setWasteValuationOpen(false);
        if (location.hash === '#waste-valuation') {
            navigate({ pathname: location.pathname, search: location.search }, { replace: true });
        }
    }

    return <div className="sell-page">
        <SellHero electronicsUrl={reuseUrl} wasteUrl={scrapUrl} />
        <div className="sell-sections shell">
            <SellingNavigation />
            <SellElectronicsSection />
            <SellWasteSection />
            <SellingGuidePreview />
            <SellRecommendation />
            <section id="sell-recovery" className="sell-section sell-recovery" aria-labelledby="sell-recovery-title" tabIndex={-1}>
                <header><h2 id="sell-recovery-title">How Recyclo Handles Your Items</h2><p>From collection to reuse, recovery and responsible disposal.</p></header>
                <ol>{recovery.map(([image, title, description], index) => <li key={image}>
                    <img src={images + image + '.webp'} alt="" width="800" height="480" loading="lazy" />
                    <div><h3><span>{index + 1}</span>{title}</h3><p>{description}</p></div>
                </li>)}</ol>
            </section>
            <section className="sell-ready" aria-labelledby="sell-ready-title">
                <div className="sell-ready-media">
                    <img src={images + 'ready-for-collection.webp'} alt="Used electronics being packed into a box for collection"
                        width="720" height="480" loading="lazy" decoding="async" />
                </div>
                <div className="sell-ready-copy">
                    <h2 id="sell-ready-title">Ready to Sell Your Items?</h2>
                    <p>Choose a valuation for used electronics or recoverable scrap.</p>
                </div>
                <div className="sell-ready-options">
                    <Link to={reuseUrl}><Icon name="laptop" size={22} /><span>Sell Electronics<small>Working or repairable devices</small></span><Icon name="arrow" size={18} /></Link>
                    <Link to={scrapUrl}><Icon name="recycle" size={22} /><span>Sell Waste &amp; Scrap<small>Recyclable materials and e-waste</small></span><Icon name="arrow" size={18} /></Link>
                </div>
            </section>
            <section className="sell-faq sell-section" aria-labelledby="sell-faq-title">
                <header><h2 id="sell-faq-title">Frequently Asked Questions</h2></header>
                {faqs.map(([title, answer]) => <details key={title} name="sell-faq">
                    <summary>{title}<Icon name="down" size={17} /></summary><p>{answer}</p>
                </details>)}
            </section>
        </div>
        <ElectronicsValuationDialog open={valuationOpen} onClose={closeValuation} initialDevice={initialDevice} />
        <SellWaste modalOpen={wasteValuationOpen} onModalClose={closeWasteValuation} />
    </div>;
}
