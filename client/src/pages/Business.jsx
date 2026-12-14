import { useRef } from 'react';
import { Link } from 'react-router-dom';
import HorizontalRail from '../components/common/HorizontalRail';
import Icon from '../components/common/Icon';
import { businessCustomerReviews } from '../data/customerReviews';
import useSectionReveal from '../hooks/useSectionReveal';
import BusinessHero from './BusinessHero';
import './business.css';

const images = '/images/business/';
const enquiry = '/contact?topic=Partnership#support-contact-form';
const agreement = '/contact?topic=Collection+agreement#support-contact-form';
const bulkOrder = '/businesses/bulk-order';
const pickup = '/pickup?type=bulk';

const ways = [
    {
        title: 'Bulk Collection', icon: 'recycle', image: 'collection-equipment.webp',
        alt: 'Used desktop computers and office electronics grouped for collection',
        text: 'Schedule one-time or recurring pickups from offices, plants, warehouses or multiple sites.',
        action: 'Request Collection', to: pickup,
    },
    {
        title: 'Bulk Ordering', icon: 'boxes', image: 'bulk-materials.webp',
        alt: 'Recovered metals and plastics sorted for bulk supply',
        text: 'Source recovered materials in the grades, quantities and timelines your business needs.',
        action: 'Order in Bulk', to: bulkOrder,
    },
];

const capabilities = [
    ['recycle', 'Recovered Raw Materials', 'Source recycled plastics, metals and paper for manufacturing and production.', images + 'capability-recovered-materials.webp', bulkOrder],
    ['laptop', 'Refurbished Electronics', 'Browse equipment prepared for reuse and enquire about larger quantities.', images + 'capability-refurbished-electronics.webp', '/shop/refurbished'],
    ['truck', 'Institutional Waste Collection', 'Arrange one-time or scheduled pickup for offices, campuses and larger facilities.', images + 'capability-institutional-collection.webp', pickup],
    ['boxes', 'Recycled Product Supply', 'Source finished products made from recycled materials, including planters and storage items.',
        images + 'capability-recycled-products.webp', enquiry, { message: 'I’d like to enquire about recycled product supply for my business.' }],
];

const bulkMaterials = [
    ['Copper Granules', '/images/sell/guide/waste-copper.webp'],
    ['Recycled Plastic (Pellets)', '/images/shop/products/plastic-listing.webp'],
    ['Aluminium Scrap', '/images/sell/guide/waste-aluminium.webp'],
    ['Yellow Brass Scrap', '/images/shop/products/brass-scrap.webp'],
    ['Stainless Steel Scrap', '/images/shop/products/stainless-scrap.webp'],
    ['Cast Aluminium', '/images/shop/products/cast-aluminium.webp'],
    ['Other Recovered Materials', '/images/shop/products/boards-listing.webp'],
];

const accepted = [
    ['plastics', 'Plastics', 'PET, HDPE, PP'],
    ['guide/recyclable-cardboard', 'Paper & Cardboard', 'Office paper, cartons'],
    ['metals', 'Metals', 'Aluminium, steel, copper'],
    ['guide/waste-electronics', 'E-Waste', 'IT, mobile, electronics'],
    ['guide/recyclable-textiles', 'Textiles & Fabrics', 'Clothing, offcuts'],
    ['guide/recyclable-glass-bottles', 'Glass', 'Bottles and jars'],
    ['guide/recyclable-wood', 'Wood & Pallets', 'Crates, pallets and offcuts'],
    ['guide/recyclable-tyres', 'Rubber', 'Tyres and rubber offcuts'],
    ['guide/recyclable-film', 'Packaging Films', 'Stretch wrap and flexible plastics'],
    ['guide/waste-wires', 'Cables & Wires', 'Power cords and copper wiring'],
    ['guide/waste-boards', 'Circuit Boards', 'PCBs and electronic components'],
    ['guide/waste-motors', 'Electric Motors', 'Motors and assemblies'],
];

const procurement = [
    ['layers', 'Bulk & Recurring Orders', 'Plan quantities and deliveries for recurring or on-call supply.'],
    ['shieldCheck', 'Quality & Traceability', 'Confirm material grades and ask about batch records for your order.'],
    ['settings', 'Customized Solutions', 'Discuss material specs, grading, packaging and delivery requirements.'],
    ['coil', 'Volume-Based Pricing', 'Request pricing based on quantity and supply frequency.'],
];

const advantages = [
    ['leaf', 'End-to-End Service', 'Collection, assessment, refurbishment and material recovery.'],
    ['shieldCheck', 'Documented Handling', 'Discuss records and handling requirements for your site.'],
    ['layers', 'Material Recovery', 'Recover value from reusable devices and recyclable materials.'],
    ['settings', 'Flexible Arrangements', 'Coordinate pickups or deliveries for one or more locations.'],
    ['headset', 'Business Support', 'Get help with quotes, schedules and follow-up.'],
];

const steps = [
    ['file', 'Enquire', 'Tell us what you need to collect or purchase.'],
    ['search', 'Assessment', 'We review the items, quantities and service requirements.'],
    ['truck', 'Collection or Order', 'We schedule your pickup or confirm your bulk order.'],
    ['settings', 'Processing', 'Items are repaired, refurbished or processed for material recovery.'],
    ['file', 'Reporting', 'Receive a summary and any agreed documentation.'],
];

const standards = [
    { logo: 'r2-standard.png', title: 'R2v3 Standard', text: 'Responsible electronics reuse and recycling' },
    { icon: 'leaf', title: 'ISO 14001:2026', text: 'Environmental management systems' },
    { icon: 'shieldCheck', title: 'ISO 45001:2018', text: 'Occupational health and safety' },
    { logo: 'weee-symbol.svg', title: 'WEEE', text: 'Separate collection of electronic waste' },
    { logo: 'cpcb-logo.png', title: 'CPCB', text: 'E-waste registration and oversight in India' },
    { icon: 'checkCircle', title: 'ISO 9001:2026', text: 'Quality management systems' },
    { icon: 'lock', title: 'ISO/IEC 27001:2022', text: 'Information security management' },
    { icon: 'recycle', title: 'E-Waste EPR', text: 'Extended producer responsibility in India' },
];

const faqs = [
    ['What types of businesses can partner with Recyclo?', 'Manufacturers, offices, schools, hospitals, retailers and public-sector organizations can enquire. Tell us your location, materials and estimated quantities so we can confirm what we can support.'],
    ['Do you provide regular or one-time collection?', 'Use the bulk collection form for a one-time pickup. Contact our team about recurring or multi-site collection to agree on a schedule and scope.'],
    ['Can we place recurring bulk orders for materials?', 'Yes. Share the material, grade, required quantity, destination and delivery frequency in the bulk quote form so the team can check availability.'],
    ['Will we receive a disposal or recycling certificate?', 'Available documentation depends on the service, materials and processing partner. Tell the team what records your organization needs before confirming your arrangement.'],
    ['How is pricing determined for bulk collection or orders?', 'Quotes depend on material type, condition, grade, quantity and the pickup or delivery location. Share these details to get a quote for your request.'],
];

function BusinessLink({ to, children, icon, variant = 'primary', state, actionIcon = 'arrow' }) {
    return <Link to={to} state={state} className={`b2b-button b2b-button-${variant}`}>
        {icon && <Icon name={icon} size={19} />}{children}{actionIcon && <Icon name={actionIcon} size={17} />}
    </Link>;
}

function WaysToWork() {
    return <section id="business-collection" aria-labelledby="business-ways-title">
        <header className="b2b-ways-heading">
            <h2 id="business-ways-title">Your Business <em>Recycling Partner</em></h2>
            <p>A recycling and material recovery service for businesses, from collection to bulk supply.</p>
        </header>
        <div className="b2b-ways">
            {ways.map(({ title, icon, image, alt, text, action, to }) => (
                <article className="b2b-way b2b-card" key={title} data-home-reveal>
                    <div className="b2b-way-copy">
                        <Icon name={icon} size={28} />
                        <div>
                            <h3>{title}</h3>
                            <p>{text}</p>
                            <BusinessLink to={to}>{action}</BusinessLink>
                        </div>
                    </div>
                    <img src={images + image} alt={alt} loading="lazy" />
                </article>
            ))}
            <Partnership />
        </div>
    </section>;
}

function Partnership() {
    const dialogRef = useRef(null);
    return <>
        <article className="b2b-way b2b-way-agreement b2b-card" id="business-agreement" aria-labelledby="b2b-agreement-title" data-home-reveal>
            <div className="b2b-way-copy">
                <Icon name="file" size={28} />
                <div>
                    <h3 id="b2b-agreement-title">Agreement &amp; Partnership</h3>
                    <p>Set up recurring collections, material supply or a longer-term partnership.</p>
                    <button type="button" className="b2b-button b2b-agreement-button" aria-haspopup="dialog" aria-controls="b2b-agreement-dialog"
                        onClick={() => dialogRef.current?.showModal()}>View Agreement <Icon name="arrow" size={17} /></button>
                </div>
            </div>
            <img src={images + 'business-handshake.webp'} alt="" width="1400" height="933" loading="lazy" />
        </article>
        <dialog ref={dialogRef} id="b2b-agreement-dialog" className="b2b-dialog" aria-labelledby="b2b-dialog-title"
            onClick={event => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}>
            <div className="b2b-dialog-inner">
                <button className="b2b-dialog-close" type="button" aria-label="Close agreement" onClick={() => dialogRef.current?.close()}>
                    <Icon name="close" size={22} />
                </button>
                <h2 id="b2b-dialog-title">Collection Agreement</h2>
                <p>Discuss a plan for your organization’s sites, materials and volumes. An agreement can cover:</p>
                <ul className="b2b-checks">
                    {['Accepted materials, locations and estimated quantities', 'Pickup schedules and on-site responsibilities',
                        'Pricing, reporting and agreed documentation'].map(item => <li key={item}><Icon name="checkCircle" size={17} />{item}</li>)}
                </ul>
                <BusinessLink to={agreement}>Discuss an Agreement</BusinessLink>
            </div>
        </dialog>
    </>;
}

function BulkMaterialsSupply() {
    return <section className="b2b-bulk-materials" aria-labelledby="b2b-bulk-materials-title">
        <header className="b2b-bulk-materials-heading">
            <h2 id="b2b-bulk-materials-title">Materials Available for Bulk Supply</h2>
            <Link to="/shop" className="b2b-shop-link">Explore All Materials <Icon name="arrow" size={17} /></Link>
        </header>
        <HorizontalRail labelledBy="b2b-bulk-materials-title" listClassName="b2b-bulk-materials-list" speed={30}>
            {bulkMaterials.map(([title, photo]) => <li key={title} className="b2b-card b2b-material-card">
                <img src={photo} alt="" width="320" height="172" loading="lazy" decoding="async" draggable={false} />
                <div><strong>{title}</strong></div>
            </li>)}
        </HorizontalRail>
    </section>;
}

function SupplyCapabilities() {
    return <div className="b2b-supply">
        <section id="business-capabilities" className="b2b-supply-panel b2b-capabilities" aria-labelledby="b2b-capabilities-title">
            <header className="b2b-supply-heading">
                <h2 id="b2b-capabilities-title">Our <em>Supply Capabilities</em></h2>
                <p>Source recovered materials, recycled products and refurbished equipment, and arrange collection for your sites.</p>
                <dl className="b2b-supply-stats">
                    <div><Icon name="package" size={26} /><dt>Material types</dt><dd>{accepted.length}</dd></div>
                    <div><Icon name="users" size={26} /><dt>Business services</dt><dd>{capabilities.length}</dd></div>
                </dl>
            </header>
            <ul className="b2b-capabilities-list">
                {capabilities.map(([icon, title, text, image, to, state]) => <li key={title} className="b2b-card">
                    <Link to={to} state={state}>
                        <img src={image} alt="" loading="lazy" decoding="async" />
                        <div className="b2b-capability-copy">
                            <h3><Icon name={icon} size={21} />{title}</h3>
                            <p>{text}</p>
                        </div>
                    </Link>
                </li>)}
            </ul>
        </section>
        <BulkMaterialsSupply />
        <section aria-labelledby="b2b-accepted-title">
            <HorizontalRail labelledBy="b2b-accepted-title" listClassName="b2b-accepted-list" speed={30}
                heading={<h2 id="b2b-accepted-title">Material for <em>collection</em></h2>}>
                {accepted.map(([photo, title, text]) => <li key={title} className="b2b-card b2b-material-card">
                    <img src={`/images/sell/${photo}.webp`} alt="" width="320" height="150" loading="lazy" decoding="async" draggable={false} />
                    <div><strong>{title}</strong><small>{text}</small></div>
                </li>)}
            </HorizontalRail>
        </section>
        <ProcurementSupport />
    </div>;
}

function ProcurementSupport() {
    return <section className="b2b-supply-panel b2b-procurement" aria-labelledby="b2b-procurement-title">
        <header className="b2b-supply-heading">
            <h2 id="b2b-procurement-title">Procurement Support <span>for Your Business</span></h2>
            <p>Source recovered materials, set delivery schedules and organise the records your team needs.</p>
            <img className="b2b-procurement-photo" src="/images/sell/guide/scrap-recovery-facility.webp" alt="" loading="lazy" decoding="async" />
        </header>
        <div className="b2b-procurement-details">
            <ul className="b2b-procurement-list">
                {procurement.map(([icon, title, text]) => <li key={title} className="b2b-card">
                    <Icon name={icon} size={26} /><h3>{title}</h3><p>{text}</p>
                </li>)}
            </ul>
            <HorizontalRail label="Business customer reviews" listClassName="b2b-procurement-reviews" hold={6200}>
                {businessCustomerReviews.map(({ name, photo, quote, role, rating }) => <li key={name}>
                    <figure className="b2b-procurement-review">
                        <blockquote><span aria-hidden="true">“</span><p>{quote}</p></blockquote>
                        <figcaption>
                            {photo ? <img src={`/images/home/reviews/${photo}.webp`} alt="" width="48" height="48" loading="lazy" />
                                : <span className="b2b-review-initials" aria-hidden="true">{name.split(' ').map(part => part[0]).join('')}</span>}
                            <div><strong>{name}</strong><small>{role}</small></div>
                            <span className="b2b-review-rating" role="img" aria-label={`${rating} out of 5 stars`}>{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span>
                        </figcaption>
                    </figure>
                </li>)}
            </HorizontalRail>
        </div>
    </section>;
}

function BusinessProcess() {
    return <>
        <section className="b2b-benefits-section" aria-labelledby="b2b-benefits-title">
            <h2 id="b2b-benefits-title">Why Partner with <em>Recyclo?</em></h2>
            <ul className="b2b-benefits">{advantages.map(([icon, title, text]) => <li key={title} data-home-reveal>
                <Icon name={icon} size={28} /><strong>{title}</strong><p>{text}</p>
            </li>)}</ul>
        </section>
        <section className="b2b-process" aria-labelledby="b2b-process-title">
            <h2 id="b2b-process-title">Our B2B Process</h2>
            <ol className="b2b-steps">{steps.map(([icon, title, text], index) => <li key={title} className="b2b-card" data-home-reveal>
                <span className="b2b-step-icon"><Icon name={icon} size={27} /></span>
                <div><h3>{index + 1}. {title}</h3><p>{text}</p></div>
                {index < steps.length - 1 && <span className="b2b-step-arrow"><Icon name="arrow" size={16} /></span>}
            </li>)}</ol>
        </section>
    </>;
}

function Compliance() {
    return <section className="b2b-compliance" aria-labelledby="b2b-compliance-title">
        <div className="b2b-spotlights">
            <article data-home-reveal>
                <img src={images + 'data-drive.webp'} alt="" loading="lazy" />
                <div className="b2b-spotlight-copy">
                    <span className="b2b-spotlight-icon"><Icon name="lock" size={27} /></span>
                    <h3>Secure<br />Data Destruction</h3>
                    <p>Ask about secure handling for data-bearing equipment and the records available for your collection.</p>
                    <BusinessLink to={enquiry} variant="lime" state={{ message: 'I’d like to discuss secure data destruction and the available documentation.' }}>Learn More</BusinessLink></div>
            </article>
            <article data-home-reveal>
                <img src={images + 'electronics-recovery.webp'} alt="" loading="lazy" />
                <span className="b2b-recovery-symbol"><Icon name="recycle" size={64} /></span>
                <div className="b2b-spotlight-copy">
                    <span className="b2b-spotlight-icon"><Icon name="sprout" size={26} /></span>
                    <h3>Responsible<br />Recycling &amp; Recovery</h3>
                    <p>See how devices are assessed for reuse and materials such as copper, aluminium and plastics are separated for recovery.</p>
                    <BusinessLink to="/process" variant="lime">Our Process</BusinessLink></div>
            </article>
        </div>
        <div className="b2b-standards">
            <HorizontalRail labelledBy="b2b-compliance-title" listClassName="b2b-standards-list" speed={28}
                heading={<h2 id="b2b-compliance-title">Certifications &amp; Compliance</h2>}>
                {standards.map(({ logo, icon, title, text }) => <li key={title} className="b2b-card">
                    <span className="b2b-standard-mark" aria-hidden="true">
                        {logo ? <img src={`${images}standards/${logo}`} width="56" height="56" alt="" decoding="async" />
                            : <Icon name={icon} size={31} />}
                    </span>
                    <strong>{title}</strong><small>{text}</small>
                </li>)}
            </HorizontalRail>
        </div>
    </section>;
}

function BusinessContact() {
    return <section className="b2b-contact" id="business-contact" aria-labelledby="b2b-faq-title">
        <h2 id="b2b-faq-title">Frequently Asked Questions</h2>
        <div className="b2b-faq">
            {faqs.map(([question, answer]) => <details name="b2b-faq" key={question}>
                <summary>{question}<Icon name="down" size={17} /></summary><p>{answer}</p>
            </details>)}
        </div>
        <aside className="b2b-contact-card" aria-labelledby="b2b-contact-title">
            <svg className="b2b-support-mark" aria-hidden="true" viewBox="0 0 96 96">
                <path fill="currentColor" d="M16 89v-7c0-8 4-13 12-16l13-5h14l13 5c8 3 12 8 12 16v7H16Z" />
                <path fill="#a5b5ab" d="M39 55h18v10l-9 13-9-13z" />
                <path fill="#c5d0c7" d="M29 31h38v11c0 13-8 23-19 23S29 55 29 42V31Z" />
                <path fill="#123d29" d="M29 41v-9a19 19 0 0 1 38 0v9c-8 0-11-6-13-11-6 7-15 9-25 11Z" />
                <path d="M25 42V32a23 23 0 0 1 46 0v12c0 7-6 12-14 12h-4" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                <rect x="20" y="36" width="11" height="15" rx="4" fill="currentColor" />
                <rect x="65" y="36" width="11" height="15" rx="4" fill="currentColor" />
                <rect x="48" y="53" width="9" height="6" rx="3" fill="currentColor" />
            </svg>
            <div><h2 id="b2b-contact-title">Have a Custom Requirement?</h2>
                <p>Our business team can help with special collections, material supply or a long-term partnership.</p>
                <BusinessLink to={enquiry} icon="message" actionIcon={null}>Talk to Business Team</BusinessLink></div>
        </aside>
    </section>;
}

export default function Business() {
    const pageRef = useSectionReveal();
    return <div className="b2b-page" ref={pageRef}>
        <BusinessHero enquiry={enquiry} pickup={pickup} bulkOrder={bulkOrder}
            materialCount={accepted.length} serviceCount={capabilities.length} stepCount={steps.length} />
        <div className="shell b2b-content">
            <WaysToWork />
            <SupplyCapabilities />
            <BusinessProcess />
            <Compliance />
            <BusinessContact />
            <section className="b2b-cta" aria-labelledby="b2b-cta-title">
                <Icon name="recycle" size={58} />
                <div><h2 id="b2b-cta-title">Let’s Build a Circular <em>Business</em> Together</h2>
                    <p>Arrange waste collection and source recovered materials with Recyclo.</p></div>
                <div className="b2b-actions"><BusinessLink to={enquiry} variant="lime" icon="bag">B2B Enquiry</BusinessLink>
                    <BusinessLink to="#business-agreement" variant="soft" icon="file">Agreement</BusinessLink></div>
            </section>
        </div>
    </div>;
}
