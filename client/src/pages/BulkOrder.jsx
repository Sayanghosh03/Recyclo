import { useSearchParams } from 'react-router-dom';
import Icon from '../components/common/Icon';
import RequestPage from '../features/waste-listings/RequestPage';
import './BulkOrder.css';

const quoteFeatures = [
    { icon: 'phone', title: 'Fast Response', text: 'Get a quote within 1 business day' },
    { icon: 'layers', title: 'Bulk Pricing', text: 'Competitive rates for large volumes' },
    { icon: 'pin', title: 'Pan-India Supply', text: 'Reliable delivery across India' },
    { icon: 'user', title: 'Business Support', text: 'Dedicated procurement assistance' },
];

function BulkQuoteHero() {
    return (
        <section className="shell bulk-quote-hero">
            <img src="/images/home/sorted-recovered-materials.webp"
                alt="Recovered copper, aluminum, and electronic components sorted for bulk supply" />
            <div className="bulk-quote-hero-copy">
                <span className="bulk-quote-eyebrow">Bulk supply <i aria-hidden="true">•</i> Business orders</span>
                <h1>Request a Bulk Material <span>Quote</span></h1>
                <p>For business buyers and bulk procurement needs — request a quote for recovered raw materials in your required quantity, grade, and location.</p>
            </div>
        </section>
    );
}

function BulkQuoteFeatures() {
    return (
        <section className="shell bulk-quote-features" aria-label="Bulk supply benefits">
            {quoteFeatures.map(({ icon, title, text }) => (
                <div className="bulk-quote-feature" key={title}>
                    <span className="bulk-quote-feature-icon"><Icon name={icon} size={20} /></span>
                    <span><strong>{title}</strong><small>{text}</small></span>
                </div>
            ))}
        </section>
    );
}

function BulkOrderAside() {
    return (
        <aside className="bulk-order-aside">
            <section className="bulk-order-help" aria-labelledby="bulk-order-help-title">
                <div className="bulk-order-help-heading">
                    <div>
                        <h2 id="bulk-order-help-title">Need Help with Bulk Orders?</h2>
                        <p>Our business team is here to help you with material availability, pricing, and custom requirements.</p>
                    </div>
                    <span className="bulk-order-help-icon"><Icon name="phone" size={22} /></span>
                </div>
                <a href="tel:+919876543210"><Icon name="phone" size={17} />+91 98765 43210</a>
                <a href="mailto:business@recyclo.in"><Icon name="mail" size={17} />business@recyclo.in</a>
                <p className="bulk-order-hours"><span aria-hidden="true">◷</span> Mon – Fri, 9:30 AM – 6:30 PM (IST)</p>
            </section>

            <section className="bulk-order-reasons" aria-labelledby="bulk-order-reasons-title">
                <h2 id="bulk-order-reasons-title">Why Businesses Choose Recyclo</h2>
                <ul>
                    <li><span aria-hidden="true">✓</span>Verified, high-quality recovered raw materials</li>
                    <li><span aria-hidden="true">✓</span>Reliable and scalable bulk supply</li>
                    <li><span aria-hidden="true">✓</span>Transparent and competitive pricing</li>
                    <li><span aria-hidden="true">✓</span>Responsible, circular, and compliant sourcing</li>
                </ul>
            </section>
        </aside>
    );
}

export default function BulkOrder({ materials, loading }) {
    const [params] = useSearchParams();
    const materialId = params.get('material');
    const selectedMaterial = materials.find(item => item._id === materialId || String(item.id) === materialId);
    const selectedId = selectedMaterial?._id ?? '';

    return <RequestPage key={materialId} eyebrow="Business supply" title="Request a bulk material quote"
        description="Tell us which recovered raw material you need and how much. Our team will confirm availability and pricing."
        endpoint="bulk-quote" submitLabel="Request Quote" submitIcon={<Icon name="arrow" size={19} />}
        hero={<BulkQuoteHero />}
        intro={<BulkQuoteFeatures />}
        aside={<BulkOrderAside />}
        sectionClassName="bulk-order-section"
        layoutClassName="bulk-order-layout"
        formClassName="bulk-quote-form">
        <div className="bulk-quote-form-heading">
            <h2>Request a Bulk Material Quote</h2>
            <p>Share your requirements below and our team will confirm availability, pricing, and delivery details.</p>
        </div>
        <label>
            <span>Name <b>*</b></span>
            <span className="bulk-field-control"><Icon name="user" size={17} /><input name="name" autoComplete="name" maxLength={160} placeholder="Enter your full name" required /></span>
        </label>
        <label>
            <span>Work Email <b>*</b></span>
            <span className="bulk-field-control"><Icon name="mail" size={17} /><input name="email" type="email" autoComplete="email" maxLength={254} placeholder="Enter your work email" required /></span>
        </label>
        <label className="bulk-field-full">
            <span>Organization <b>*</b></span>
            <span className="bulk-field-control"><Icon name="boxes" size={17} /><input name="organization" autoComplete="organization" maxLength={160} placeholder="Enter your organization name" required /></span>
        </label>
        <label className="bulk-field-full">
            <span>Raw Material <b>*</b></span>
            <span className="bulk-field-control"><Icon name="layers" size={17} /><select key={selectedId} name="productId" defaultValue={selectedId} required>
                <option value="" disabled>{loading ? 'Loading materials…' : 'Select a raw material'}</option>
                {materials.map(item => {
                    const id = item._id;
                    return <option key={id} value={id}>{item.name}</option>;
                })}
            </select></span>
        </label>
        <label className="bulk-field-full">
            <span>Quantity (kg) <b>*</b></span>
            <span className="bulk-field-control"><Icon name="boxes" size={17} /><input name="quantity" type="number" min="0" step="any" placeholder="Enter quantity in kilograms (kg)" required /></span>
        </label>
        <label className="bulk-field-full bulk-details-field">
            <span>Delivery Location / Grade / Other Details</span>
            <span className="bulk-field-control"><Icon name="file" size={17} /><textarea name="message" rows={2} maxLength={1200} placeholder="Specify delivery location, grade (e.g., 99.9%), or any other details..." /></span>
        </label>
    </RequestPage>;
}
