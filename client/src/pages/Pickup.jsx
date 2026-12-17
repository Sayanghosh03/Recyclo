import { useSearchParams } from 'react-router-dom';
import { indiaDate } from '../../../shared/indiaDate.mjs';
import Icon from '../components/common/Icon';
import RequestPage from '../features/waste-listings/RequestPage';
import MaterialSelect from '../features/waste-listings/MaterialSelect';
import './Pickup.css';

function BulkCollectionHero() {
    return <section className="bulk-pickup-hero">
        <div className="bulk-pickup-hero-content">
            <p className="bulk-pickup-eyebrow">Bulk collection</p>
            <h1>Request a bulk collection</h1>
            <p>Schedule pickup for e-waste, office equipment, and reusable materials with Recyclo.</p>
        </div>
        <img src="/images/business/bulk-collection-hero.png" alt="" />
    </section>;
}

function BulkCollectionAside() {
    return <aside className="bulk-pickup-aside" aria-labelledby="bulk-pickup-benefits-title">
        <section className="bulk-pickup-benefits" aria-labelledby="bulk-pickup-benefits-title">
            <h2 id="bulk-pickup-benefits-title">Why choose Recyclo for bulk collection?</h2>
            <div className="bulk-pickup-benefit">
                <span><Icon name="calendar" size={20} /></span>
                <div><strong>Fast pickup scheduling</strong><p>Book a collection in minutes and get prompt coordination from our team.</p></div>
            </div>
            <div className="bulk-pickup-benefit">
                <span><Icon name="buildings" size={20} /></span>
                <div><strong>Suitable for offices, institutions and businesses</strong><p>Hassle-free collection for organizations of all sizes.</p></div>
            </div>
            <div className="bulk-pickup-benefit">
                <span><Icon name="recycle" size={20} /></span>
                <div><strong>Responsible e-waste handling</strong><p>Ensure safe, compliant, and environmentally sound recycling and reuse.</p></div>
            </div>
        </section>
        <section className="bulk-pickup-help" aria-labelledby="bulk-pickup-help-title">
            <h2 id="bulk-pickup-help-title">Need help with bulk pickup?</h2>
            <p className="bulk-pickup-help-intro">Our team can help you plan one-time or recurring pickups for offices, institutions and businesses.</p>
            <div className="bulk-pickup-help-item">
                <span><Icon name="calendar" size={17} /></span>
                <div><strong>Flexible scheduling</strong><p>Choose a pickup time that works for your team.</p></div>
            </div>
            <div className="bulk-pickup-help-item">
                <span><Icon name="headset" size={17} /></span>
                <div><strong>Dedicated business support</strong><p>Get quick, personalized assistance from our team.</p></div>
            </div>
            <div className="bulk-pickup-help-item">
                <span><Icon name="layers" size={17} /></span>
                <div><strong>Pickup planning & coordination</strong><p>We help organize, confirm, and manage your collection.</p></div>
            </div>
            <div className="bulk-pickup-prep">
                <h3>Help us prepare your pickup</h3>
                <ul>
                    <li>Share item types and estimated quantities.</li>
                    <li>Keep materials grouped and ready for inspection.</li>
                    <li>Include loading and site-access instructions.</li>
                </ul>
            </div>
            <div className="bulk-pickup-contact">
                <p>For high-volume requests, our team will assist you personally.</p>
                <a href="/contact">Contact our team <Icon name="arrow" size={16} /></a>
            </div>
        </section>
    </aside>;
}

export default function Pickup() {
    const [params] = useSearchParams();
    const bulk = params.get('type') === 'bulk';
    if (bulk) {
        return <RequestPage key="bulk-pickup" eyebrow="Bulk collection" title="Request a bulk collection"
            description="Schedule pickup for e-waste, office equipment, and reusable materials with Recyclo."
            endpoint="pickup" submitLabel="Submit request"
            submitAccessory={<a className="bulk-pickup-talk" href="/contact"><Icon name="headset" size={18} />Talk to our team</a>}
            hero={<BulkCollectionHero />} aside={<BulkCollectionAside />}
            sectionClassName="bulk-pickup-section" layoutClassName="bulk-pickup-layout"
            formClassName="bulk-pickup-form">
            <div className="bulk-pickup-form-heading">
                <span><Icon name="file" size={22} /></span>
                <div>
                    <h2>Collection Request Details</h2>
                    <p>Share your pickup details and we'll get in touch to confirm the collection.</p>
                </div>
            </div>
            <label>
                <span>Full name <b>*</b></span>
                <span className="bulk-pickup-control"><Icon name="user" size={17} /><input name="name" autoComplete="name" placeholder="Enter your full name" maxLength={160} required /></span>
            </label>
            <label>
                <span>Organization <b>*</b></span>
                <span className="bulk-pickup-control"><Icon name="buildings" size={17} /><input name="organization" autoComplete="organization" placeholder="Enter organization name" maxLength={160} required /></span>
            </label>
            <label>
                <span>Work email <b>*</b></span>
                <span className="bulk-pickup-control"><Icon name="mail" size={17} /><input name="email" type="email" autoComplete="email" placeholder="you@organization.com" maxLength={254} required /></span>
            </label>
            <label>
                <span>Phone number <b>*</b></span>
                <span className="bulk-pickup-control"><Icon name="phone" size={17} /><input name="phone" type="tel" autoComplete="tel" placeholder="Enter your phone number" maxLength={25} required /></span>
            </label>
            <MaterialSelect className="bulk-pickup-material" />
            <label>
                <span>Estimated quantity <b>*</b></span>
                <span className="bulk-pickup-control"><Icon name="boxes" size={17} /><input name="quantity" placeholder="e.g., 50 units, 200 kg, etc." maxLength={120} required /></span>
            </label>
            <label className="bulk-pickup-full">
                <span>Pickup address <b>*</b></span>
                <span className="bulk-pickup-control"><Icon name="pin" size={17} /><textarea name="address" autoComplete="street-address" rows={2} placeholder="Enter complete pickup address" maxLength={1200} required /></span>
            </label>
            <label>
                <span>Preferred collection date <b>*</b></span>
                <span className="bulk-pickup-control"><Icon name="calendar" size={17} /><input name="preferredDate" type="date" min={indiaDate()} required /></span>
            </label>
            <label>
                <span>Preferred time slot <b>*</b></span>
                <span className="bulk-pickup-control"><Icon name="clock" size={17} /><select name="preferredTime" defaultValue="" required>
                    <option value="" disabled>Select a time slot</option>
                    <option>Morning (9 AM - 12 PM)</option>
                    <option>Afternoon (12 PM - 4 PM)</option>
                    <option>Evening (4 PM - 7 PM)</option>
                </select></span>
            </label>
            <label>
                <span>City / area <b>*</b></span>
                <span className="bulk-pickup-control"><Icon name="pin" size={17} /><input name="city" placeholder="Enter city or area" maxLength={160} required /></span>
            </label>
            <label className="bulk-pickup-full">
                <span>Additional notes</span>
                <span className="bulk-pickup-control"><Icon name="file" size={17} /><textarea name="message" rows={2} placeholder="Share any special instructions, item details, or other notes (optional)" maxLength={1200} /></span>
            </label>
        </RequestPage>;
    }

    const title = bulk ? 'Request a bulk collection' : 'Request a collection';
    const description = bulk
        ? 'Share your organization, the estimated volume, and your preferred collection date.'
        : 'Tell us what you need collected and when. Our team will confirm availability.';

    return <RequestPage key={title} eyebrow="Book pickup" title={title} description={description} endpoint="pickup">
        <label>Name<input name="name" autoComplete="name" required /></label>
        {bulk && <label>Organization<input name="organization" autoComplete="organization" maxLength={160} required /></label>}
        <MaterialSelect />
        <label>Estimated quantity<input name="quantity" required /></label>
        <label>Pickup address<textarea name="address" autoComplete="street-address" required rows={3} /></label>
        <label>Preferred date<input name="preferredDate" type="date" min={indiaDate()} required /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" /></label>
    </RequestPage>;
}
