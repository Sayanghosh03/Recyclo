import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import BrandMark from '../components/layout/BrandMark';
import { shopUrl } from '../features/products/shopCatalogue';
import useSectionReveal from '../hooks/useSectionReveal';
import './business.css';

const images = '/images/business/';
const enquiry = '/contact?topic=Partnership#support-contact-form';
const agreement = '/contact?topic=Collection+agreement#support-contact-form';
const bulkOrder = '/businesses/bulk-order';
const pickup = '/pickup?type=bulk';

const ways = [
    {
        title: 'Bulk Collection', icon: 'recycle', image: 'bulk-collection.webp',
        alt: 'Used desktop computers and office electronics grouped for collection',
        text: 'Schedule pickup for e-waste or recyclable materials at one site or across multiple locations.',
        checks: ['Office, plant or warehouse pickup', 'One-time or scheduled collection', 'Collection records for your team'],
        action: 'Request Collection', to: pickup, secondary: 'Agreement', next: '#business-agreement',
    },
    {
        title: 'Bulk Ordering', icon: 'layers', image: 'bulk-ordering.webp',
        alt: 'Recovered metals and plastics sorted for bulk supply',
        text: 'Source recycled copper, plastic, aluminium and other recovered materials for your production needs.',
        checks: ['Specify material grade and volume', 'Discuss packaging and delivery', 'Arrange single or recurring orders'],
        action: 'Order in Bulk', to: bulkOrder, secondary: 'View Materials', next: '#business-materials',
    },
];

const sectors = [
    ['manufacturing', 'warehouse', 'Manufacturing & Industrial Units'],
    ['corporate', 'buildings', 'Corporates & Office Parks'],
    ['education', 'file', 'Educational Institutions'],
    ['healthcare', 'plus', 'Hospitals & Healthcare'],
    ['retail', 'cart', 'Retail & E-commerce'],
    ['public-sector', 'grid', 'Government & Public Sector'],
];

const capabilities = [
    ['recycle', 'Recovered Raw Materials', 'Request recycled metals, plastics, paper and other materials in bulk.', '../shop/products/pp-pellets.webp', bulkOrder],
    ['laptop', 'Refurbished Electronics', 'Browse devices prepared for reuse and ask about larger quantities.', '../shop/products/business-laptop.webp', '/shop/refurbished'],
    ['truck', 'Institutional Waste Collection', 'Book collection for your office, campus or multiple sites.', '../home/bulk-collection-truck.webp', pickup],
];

const accepted = [
    ['bottle', 'Plastics', 'PET, HDPE, PP'],
    ['package', 'Paper & Cardboard', 'Office paper, cartons'],
    ['metal', 'Metals', 'Aluminium, steel, copper'],
    ['laptop', 'E-Waste', 'IT, mobile, electronics'],
    ['leaf', 'Textiles & Fabrics', 'Clothing, offcuts'],
    ['recycle', 'Other Recyclables', 'Glass, wood and more'],
];

const procurement = [
    ['layers', 'Bulk & Recurring Orders', 'Plan order quantities and deliveries around your production schedule.'],
    ['shieldCheck', 'Quality & Traceability', 'Ask about material grade, availability and supporting records.'],
    ['settings', 'Customized Solutions', 'Discuss material, collection, packaging and reporting needs.'],
    ['rupee', 'Volume-Based Pricing', 'Get a quote based on material, quantity and delivery requirements.'],
];

const materialCards = [
    ['Recovered Copper', 'Wire, granules and offcuts', 'copper-listing', 'Copper', '1'],
    ['Recycled Plastic', 'Pellets and flakes', 'pp-pellets', 'Plastic', '2'],
    ['Recovered Aluminium', 'Sheets and offcuts', 'aluminium-listing', 'Aluminium', '3'],
    ['Yellow Brass Scrap', 'Fittings and offcuts', 'brass-scrap', 'Other Metals', 'raw-materials-brass-scrap'],
    ['Circuit Boards', 'PCBs and components', 'boards-listing', 'E-Waste'],
    ['Other E-Waste', 'Drives, cables and electronics', null, 'E-Waste'],
];

const advantages = [
    ['leaf', 'End-to-End Service', 'Collection, assessment, refurbishment and material recovery.'],
    ['shieldCheck', 'Documented Handling', 'Discuss records and handling requirements for your site.'],
    ['layers', 'Material Recovery', 'Recover value from reusable devices and recyclable materials.'],
    ['settings', 'Flexible Arrangements', 'Coordinate pickups or deliveries for one or more locations.'],
    ['headset', 'Business Support', 'Get help with quotes, schedules and follow-up.'],
];

const steps = [
    ['file', 'Get in Touch', 'Choose bulk collection or bulk ordering.'],
    ['calendar', 'Discuss & Plan', 'Share your requirements and preferred schedule.'],
    ['truck', 'Collection or Order', 'Arrange pickup or confirm the material order.'],
    ['recycle', 'Recovery & Processing', 'Assess items for reuse and recover suitable materials.'],
    ['chart', 'Reports & Closure', 'Confirm the outcome and any agreed records.'],
];

const standards = [
    ['recycle', 'R2', 'Responsible recycling'],
    ['leaf', 'ISO 14001', 'Environmental management'],
    ['shieldCheck', 'ISO 45001', 'Workplace health and safety'],
    ['laptop', 'WEEE', 'Electrical and electronic waste'],
    ['file', 'CPCB', 'E-waste handler authorisation'],
];

const faqs = [
    ['What types of businesses can partner with Recyclo?', 'Manufacturers, offices, schools, hospitals, retailers and public-sector organizations can enquire. Tell us your location, materials and estimated quantities so we can confirm what we can support.'],
    ['Do you provide regular or one-time collection?', 'Use the bulk collection form for a one-time pickup. Contact our team about recurring or multi-site collection to agree on a schedule and scope.'],
    ['Can we place recurring bulk orders for materials?', 'Yes. Share the material, grade, required quantity, destination and delivery frequency in the bulk quote form so the team can check availability.'],
    ['Will we receive a disposal or recycling certificate?', 'Available documentation depends on the service, materials and processing partner. Tell the team what records your organization needs before confirming your arrangement.'],
    ['How is pricing determined for bulk collection or orders?', 'Quotes depend on material type, condition, grade, quantity and the pickup or delivery location. Share these details to get a quote for your request.'],
];

function BusinessLink({ to, children, icon, variant = 'primary', state }) {
    return <Link to={to} state={state} className={`b2b-button b2b-button-${variant}`}>
        {icon && <Icon name={icon} size={19} />}{children}<Icon name="arrow" size={17} />
    </Link>;
}

function BusinessHero() {
    return <section className="b2b-hero" aria-labelledby="business-title">
        <img src={images + 'enquiry-hero.webp'} alt="A team preparing a pallet of used electronics for collection at an industrial loading bay"
            width="1920" height="640" fetchPriority="high" />
        <div className="b2b-hero-truck-brand" aria-hidden="true"><BrandMark /><span>Recyclo<small>WASTE TO RESOURCES</small></span></div>
        <div className="shell b2b-hero-inner">
            <div className="b2b-hero-copy">
                <p className="b2b-eyebrow">For Businesses &amp; Institutions</p>
                <h1 id="business-title">B2B Enquiry</h1>
                <p>Arrange e-waste collection for your sites or source recovered materials in bulk. Recyclo helps you plan collection, processing and supply around your operations.</p>
                <div className="b2b-actions">
                    <BusinessLink to={enquiry} variant="lime" icon="bag">B2B Enquiry</BusinessLink>
                    <BusinessLink to="#business-agreement" variant="light-outline" icon="file">Agreement</BusinessLink>
                </div>
            </div>
            <ul className="b2b-hero-benefits">
                {[
                    ['recycle', 'Circular & Responsible Recycling'],
                    ['shieldCheck', 'Documented Handling'],
                    ['sprout', 'Reliable Pickup & Supply'],
                    ['truck', 'Pan-India Enquiries'],
                ].map(([icon, label]) => <li key={label}><Icon name={icon} size={26} />{label}</li>)}
            </ul>
        </div>
    </section>;
}

function WaysToWork() {
    return <section id="business-collection" aria-labelledby="business-ways-title">
        <h2 id="business-ways-title">Two Ways to Work with <em>Recyclo</em></h2>
        <div className="b2b-ways">
            {ways.map(({ title, icon, image, alt, text, checks, action, to, secondary, next }) => (
                <article className="b2b-way b2b-card" key={title} data-home-reveal>
                    <img src={images + image} alt={alt} loading="lazy" />
                    <div className="b2b-way-copy">
                        <h3><span className="b2b-icon"><Icon name={icon} size={20} /></span>{title}</h3>
                        <p>{text}</p>
                        <ul className="b2b-checks">{checks.map(check => <li key={check}><Icon name="checkCircle" size={15} />{check}</li>)}</ul>
                        <div className="b2b-actions"><BusinessLink to={to}>{action}</BusinessLink><BusinessLink to={next} variant="outline">{secondary}</BusinessLink></div>
                    </div>
                </article>
            ))}
        </div>
    </section>;
}

function Partnership() {
    const dialogRef = useRef(null);
    return <section id="business-agreement" aria-labelledby="b2b-agreement-title">
        <div className="b2b-agreement">
            <span className="b2b-agreement-icon"><Icon name="file" size={44} /></span>
            <div><h2 id="b2b-agreement-title">Agreement &amp; Partnership</h2>
                <p>Set up recurring collection, material supply or a longer-term recycling partnership.</p></div>
            <button type="button" className="b2b-button b2b-button-soft" aria-haspopup="dialog"
                onClick={() => dialogRef.current?.showModal()}>View Agreement <Icon name="arrow" size={17} /></button>
        </div>
        <dialog ref={dialogRef} className="b2b-dialog" aria-labelledby="b2b-dialog-title"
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
    </section>;
}

function BusinessSectors() {
    return <section aria-labelledby="b2b-sectors-title">
        <div className="b2b-section-heading b2b-sectors-heading">
            <div><p className="b2b-eyebrow">For Businesses &amp; Institutions</p><h2 id="b2b-sectors-title">Business Categories We Serve</h2></div>
            <p>Recycling and procurement services for a range of industries and institutions.</p>
        </div>
        <ul className="b2b-sectors">
            {sectors.map(([photo, icon, title]) => <li key={photo} className="b2b-card" data-home-reveal>
                <Link to={enquiry} state={{ message: `I’d like to enquire about services for ${title.toLowerCase()}.` }}>
                    <img src={`${images}sector-${photo}.webp`} alt="" loading="lazy" />
                    <span className="b2b-sector-copy"><span className="b2b-icon"><Icon name={icon} size={18} /></span>
                        <strong>{title}</strong><Icon name="arrow" size={16} /></span>
                </Link>
            </li>)}
        </ul>
    </section>;
}

function SupplyCapabilities() {
    return <section className="b2b-supply" aria-label="Business supply capabilities and accepted materials">
        <div className="b2b-supply-row b2b-capabilities">
            <header><h2>Our <em>Supply Capabilities</em></h2><p>Plan procurement and workplace waste collection in one place.</p></header>
            <ul>{capabilities.map(([icon, title, text, image, to]) => <li key={title} className="b2b-card" data-home-reveal>
                <Link to={to}><span className="b2b-capability-copy"><Icon name={icon} size={26} /><strong>{title}</strong><span>{text}</span></span>
                    <img src={images + image} alt="" loading="lazy" /></Link>
            </li>)}</ul>
        </div>
        <div className="b2b-supply-row b2b-accepted">
            <header><h2>Accepted Material Types</h2><p>Tell us the type, condition and volume so we can confirm eligibility.</p></header>
            <ul>{accepted.map(([icon, title, text]) => <li key={title} className="b2b-card">
                <Icon name={icon} size={24} /><strong>{title}</strong><small>{text}</small>
            </li>)}</ul>
        </div>
        <div className="b2b-supply-row b2b-procurement">
            <header><h2>Procurement Support for Your Business</h2><p>Coordinate the materials, delivery and documentation your team needs.</p></header>
            <ul>{procurement.map(([icon, title, text]) => <li key={title} className="b2b-card">
                <Icon name={icon} size={24} /><strong>{title}</strong><p>{text}</p>
            </li>)}</ul>
        </div>
    </section>;
}

function RecoveredMaterials({ materials }) {
    return <section id="business-materials" aria-labelledby="b2b-materials-title">
        <div className="b2b-section-heading">
            <div><h2 id="b2b-materials-title">Recovered Materials for <em>Business Supply</em></h2>
                <p>Explore commonly requested materials and check specifications or request a bulk quote.</p></div>
            <Link className="b2b-text-link" to={shopUrl('raw-materials')}>View All Materials <Icon name="arrow" size={17} /></Link>
        </div>
        <ul className="b2b-materials">
            {materialCards.map(([label, description, photo, category, slug]) => {
                const item = slug && materials.find(product => String(product.id) === slug);
                const to = item ? `${bulkOrder}?material=${encodeURIComponent(item._id ?? item.id)}` : shopUrl('raw-materials', category);
                return <li key={label} className="b2b-card" data-home-reveal><Link to={to}>
                    <img src={photo ? `/images/shop/products/${photo}.webp` : '/images/sell/guide/waste-drives.webp'} alt="" loading="lazy" />
                    <strong>{label}</strong><small>{description}</small>
                </Link></li>;
            })}
        </ul>
    </section>;
}

function BusinessProcess() {
    return <>
        <section aria-labelledby="b2b-benefits-title">
            <div className="b2b-section-heading"><div><h2 id="b2b-benefits-title">Why Partner with <em>Recyclo?</em></h2>
                <p>Coordinate collection and material supply with support for your organization.</p></div></div>
            <ul className="b2b-benefits">{advantages.map(([icon, title, text]) => <li key={title} data-home-reveal>
                <Icon name={icon} size={28} /><strong>{title}</strong><p>{text}</p>
            </li>)}</ul>
        </section>
        <section aria-labelledby="b2b-process-title">
            <div className="b2b-section-heading"><div><h2 id="b2b-process-title">How It Works for <em>Your Business</em></h2>
                <p>From the first conversation through collection, delivery or reporting.</p></div></div>
            <ol className="b2b-steps">{steps.map(([icon, title, text], index) => <li key={title} data-home-reveal>
                <span className="b2b-icon"><Icon name={icon} size={24} /></span>
                <strong>{index + 1}. {title}</strong><p>{text}</p>
                {index < steps.length - 1 && <span className="b2b-step-arrow"><Icon name="arrow" size={16} /></span>}
            </li>)}</ol>
        </section>
    </>;
}

function Compliance() {
    return <section className="b2b-compliance" aria-labelledby="b2b-compliance-title">
        <div className="b2b-spotlights">
            <article data-home-reveal>
                <img src={images + 'secure-data.webp'} alt="" loading="lazy" />
                <div><h3><Icon name="lock" size={23} /> Secure Data Destruction</h3>
                    <p>Ask about secure handling for data-bearing equipment and the records available for your collection.</p>
                    <BusinessLink to={enquiry} variant="lime" state={{ message: 'I’d like to discuss secure data destruction and the available documentation.' }}>Learn More</BusinessLink></div>
            </article>
            <article data-home-reveal>
                <img src={images + 'responsible-recovery.webp'} alt="" loading="lazy" />
                <div><h3><Icon name="recycle" size={24} /> Responsible Recycling &amp; Recovery</h3>
                    <p>See how devices are assessed for reuse and materials such as copper, aluminium and plastics are separated for recovery.</p>
                    <BusinessLink to="/process" variant="lime">Our Process</BusinessLink></div>
            </article>
        </div>
        <div className="b2b-standards">
            <div><h2 id="b2b-compliance-title">Certifications &amp; Compliance</h2>
                <p>Ask which standards and partner documentation apply to your project.</p>
                <ul>{standards.map(([icon, title, text]) => <li key={title} className="b2b-card">
                    <Icon name={icon} size={23} /><strong>{title}</strong><small>{text}</small>
                </li>)}</ul>
            </div>
            <aside><h3>Plan Your Compliance Requirements</h3>
                <ul className="b2b-checks">
                    {['Confirm the processing route and facility', 'Discuss safe handling and collection requirements',
                        'Request documentation for your records', 'Share any project-specific reporting needs'].map(item =>
                        <li key={item}><Icon name="checkCircle" size={15} />{item}</li>)}
                </ul>
            </aside>
        </div>
    </section>;
}

function BusinessContact() {
    return <section className="b2b-contact" id="business-contact" aria-labelledby="b2b-faq-title">
        <div className="b2b-faq">
            <h2 id="b2b-faq-title">Frequently Asked Questions</h2>
            {faqs.map(([question, answer]) => <details name="b2b-faq" key={question}>
                <summary>{question}<Icon name="down" size={17} /></summary><p>{answer}</p>
            </details>)}
        </div>
        <aside className="b2b-contact-card" aria-labelledby="b2b-contact-title">
            <span className="b2b-icon"><Icon name="headset" size={43} /></span>
            <div><h2 id="b2b-contact-title">Have a Custom Requirement?</h2>
                <p>Talk to our team about special collection, material supply or a long-term partnership.</p>
                <BusinessLink to={enquiry}>Talk to the Business Team</BusinessLink></div>
        </aside>
    </section>;
}

export default function Business({ materials }) {
    const pageRef = useSectionReveal();
    return <div className="b2b-page" ref={pageRef}>
        <BusinessHero />
        <div className="shell b2b-content">
            <WaysToWork />
            <Partnership />
            <BusinessSectors />
            <SupplyCapabilities />
            <RecoveredMaterials materials={materials} />
            <BusinessProcess />
            <Compliance />
            <section className="b2b-cta" aria-labelledby="b2b-cta-title">
                <Icon name="recycle" size={58} />
                <div><h2 id="b2b-cta-title">Let’s Build a Circular <em>Business</em> Together</h2>
                    <p>Manage your e-waste and source recovered materials with Recyclo.</p></div>
                <div className="b2b-actions"><BusinessLink to={enquiry} variant="lime" icon="bag">B2B Enquiry</BusinessLink>
                    <BusinessLink to="#business-agreement" variant="soft" icon="file">Agreement</BusinessLink></div>
            </section>
            <BusinessContact />
        </div>
    </div>;
}
