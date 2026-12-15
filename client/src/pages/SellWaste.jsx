import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import RequestPage from '../features/waste-listings/RequestPage';
import MaterialSelect from '../features/waste-listings/MaterialSelect';
import impactMetrics from '../data/impactMetrics';
import useSectionReveal from '../hooks/useSectionReveal';
import encodePhoto from '../utils/encodePhoto';
import { scrapCategories, wasteCategories } from '../../../shared/sellMaterials.mjs';
import './SellWaste.css';

const acceptedItems = [
    {
        image: '/images/sell/desktop.webp',
        imageAlt: 'Used desktop tower and monitor',
        title: 'Computers & Laptops',
        description: 'Old computers, laptops, monitors and accessories.',
    },
    {
        image: '/images/sell/smartphone.webp',
        imageAlt: 'A used smartphone with signs of wear',
        title: 'Mobile Devices',
        description: 'Smartphones, tablets and feature phones.',
    },
    {
        image: '/images/sell/circuit-boards.webp',
        imageAlt: 'Assorted circuit boards and electronic components',
        title: 'Electronic Components',
        description: 'Circuit boards, cables, chips and connectors.',
    },
    {
        image: '/images/sell/other-scrap.webp',
        imageAlt: 'Discarded cables and electronic accessories',
        title: 'Other Electronics',
        description: 'Printers, televisions and other electronic appliances.',
    },
];

const acceptedItemCounts = [
    { label: 'Computers', count: 4 },
    { label: 'Mobile', count: 3 },
    { label: 'Components', count: 4 },
    { label: 'Other', count: 3 },
];

const sellWasteImpactMetrics = [
    ...impactMetrics.slice(0, -1),
    { value: String(acceptedItems.length), label: 'Accepted e-waste categories' },
];

const sellBenefits = [
    'Convenient doorstep collection.',
    'Fair evaluation and transparent pricing.',
    'Opportunities for repair and refurbishment.',
    'Responsible handling of non-repairable electronics.',
    'Contribution towards reducing electronic waste.',
];

const sellFaqs = [
    {
        question: 'Which items and materials can I submit?',
        answer: 'You can submit electronics, paper and cardboard, glass, plastics, metals, textiles, wood and rubber for assessment. Choose the closest category and list exactly what you have.',
    },
    {
        question: 'Can I sell damaged or non-working electronics?',
        answer: 'Yes. Select Working, Damaged, or Not Working in the form. We evaluate each item based on its condition and recoverable materials.',
    },
    {
        question: 'How is the selling price calculated?',
        answer: 'The final price depends on the item’s condition, quantity, recoverable materials, and inspection.',
    },
    {
        question: 'Do you provide doorstep pickup?',
        answer: 'Doorstep collection can be arranged for eligible requests. Enter your complete pickup address and PIN code so our team can confirm availability and timing.',
    },
    {
        question: 'When will I receive payment?',
        answer: 'After inspection, our team will share the final evaluation and confirm the payment timeline with you before proceeding.',
    },
    {
        question: 'Is my personal data safe when selling old devices?',
        answer: 'Before pickup, back up your files, sign out of accounts, and remove personal data. Remove SIM cards and memory cards from devices.',
    },
];

function SellWasteHero() {
    const revealRef = useSectionReveal(acceptedItems, 'sell-waste-hero', true);

    return <section className="shell sell-waste-hero" aria-labelledby="sell-waste-title" ref={revealRef}>
        <img className="sell-waste-hero-photo" src="/images/sell/recoverable-scrap.webp" data-home-reveal
            alt="Discarded circuit boards, bottles and metal scrap at a collection point" />
        <div className="sell-waste-hero-copy">
            <span className="sell-waste-eyebrow" data-home-reveal>Sell waste with Recyclo</span>
            <h1 id="sell-waste-title" data-home-reveal style={{ '--reveal-delay': '.06s' }}>Sell Waste &amp; Scrap</h1>
            <p data-home-reveal style={{ '--reveal-delay': '.12s' }}>Request a valuation for damaged electronics, paper, glass, plastics, metals and other recoverable materials.</p>
            <div className="sell-waste-hero-actions" data-home-reveal style={{ '--reveal-delay': '.18s' }}>
                <a className="sell-waste-action sell-waste-action-primary" href="#sell-waste-form">Get Scrap Valuation</a>
                <a className="sell-waste-action sell-waste-action-secondary" href="#accepted-items">Explore Accepted Items</a>
            </div>
        </div>
    </section>;
}

function AcceptedItems() {
    return <section className="shell page-section sell-waste-accepted" id="accepted-items"
        aria-labelledby="accepted-items-title">
        <h2 id="accepted-items-title">What E-Waste Can You Sell?</h2>
        <p>For paper, glass, plastics, metals, textiles, wood or rubber, choose the matching category in the <a className="text-button" href="#sell-waste-form">valuation form</a>.</p>
        <div className="sell-waste-category-grid">
            {acceptedItems.map(item => (
                <article className="sell-waste-category" key={item.title}>
                    <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />
                    <div className="sell-waste-category-copy">
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                    </div>
                </article>
            ))}
        </div>
    </section>;
}

function WhySellAndFaq() {
    return <section className="shell page-section sell-waste-why-faq" aria-label="Why sell e-waste and frequently asked questions">
        <section className="sell-waste-info-card" aria-labelledby="sell-waste-benefits-title">
            <h2 id="sell-waste-benefits-title">Why Sell Your E-Waste to Recyclo?</h2>
            <ul className="sell-waste-benefits">
                {sellBenefits.map(benefit => (
                    <li key={benefit}><span aria-hidden="true">✓</span>{benefit}</li>
                ))}
            </ul>
        </section>
        <section className="sell-waste-info-card sell-waste-faq" aria-labelledby="sell-waste-faq-title">
            <h2 id="sell-waste-faq-title">Frequently Asked Questions</h2>
            {sellFaqs.map(({ question, answer }) => (
                <details key={question}>
                    <summary>{question}</summary>
                    <p>{answer}</p>
                </details>
            ))}
        </section>
    </section>;
}

function AcceptedItemChart() {
    const chartDescription = acceptedItemCounts
        .map(({ label, count }) => `${label}: ${count} item examples`)
        .join('; ');

    return <section className="sell-waste-category-chart" aria-labelledby="sell-waste-chart-title" data-home-reveal>
        <div className="sell-waste-category-chart-heading">
            <div>
                <h2 id="sell-waste-chart-title">Accepted E-Waste Categories</h2>
                <p>Number of item examples listed per category.</p>
            </div>
            <span className="sell-waste-chart-legend"><i aria-hidden="true" />Item examples</span>
        </div>
        <div className="sell-waste-type-chart" role="img" aria-label={chartDescription}>
            {acceptedItemCounts.map(({ label, count }, index) => (
                <div className="sell-waste-type-chart-column" key={label}>
                    <span className="sell-waste-type-chart-count">{count}</span>
                    <div className="sell-waste-type-chart-track">
                        <span className="sell-waste-type-chart-bar" data-home-reveal style={{
                            height: `${count / 4 * 100}%`,
                            '--reveal-delay': `${index * .06}s`,
                        }} />
                    </div>
                    <span className="sell-waste-type-chart-label">{label}</span>
                </div>
            ))}
        </div>
        <div className="sell-waste-chart-index">
            <h3>Category index</h3>
            <ul aria-label="Example item counts by category">
                {acceptedItemCounts.map(({ label, count }, index) => (
                    <li key={label} data-home-reveal style={{ '--reveal-delay': `${.12 + index * .06}s` }}>
                        <span className="sell-waste-chart-index-category">
                            <i aria-hidden="true" />
                            {label}
                        </span>
                        <span>{count} examples</span>
                    </li>
                ))}
            </ul>
        </div>
    </section>;
}

function WasteProcessingPanel() {
    const revealRef = useSectionReveal(sellWasteImpactMetrics, 'sell-waste-impact', true);

    return <div className="sell-waste-aside-stack" ref={revealRef}>
        <aside className="sell-waste-processing-panel" aria-label="Responsible e-waste processing">
            <div className="sell-waste-processing-heading" data-home-reveal>
                <span>Responsible recycling</span>
                <h2>Handled with care at every step</h2>
            </div>
            <article className="sell-waste-processing-story" data-home-reveal style={{ '--reveal-delay': '.06s' }}>
                <img src="/images/sell/responsible-disposal.webp" alt="Lidded collection containers at a recycling facility"
                    loading="lazy" decoding="async" />
                <div>
                    <h3>Convenient doorstep collection</h3>
                    <p>Our team collects accepted items from your doorstep, making responsible recycling easy and convenient.</p>
                </div>
            </article>
            <article className="sell-waste-processing-story" data-home-reveal style={{ '--reveal-delay': '.12s' }}>
                <img src="/images/sell/sorting.webp" alt="A worker sorting used electronics by hand"
                    loading="lazy" decoding="async" />
                <div>
                    <h3>Workers sorting electronic waste</h3>
                    <p>Teams separate devices and components to identify reusable parts and recoverable materials.</p>
                </div>
            </article>
            <article className="sell-waste-processing-story" data-home-reveal style={{ '--reveal-delay': '.18s' }}>
                <img src="/images/sell/material-recovery.webp" alt="Copper and plastic scrap in sorting trays"
                    loading="lazy" decoding="async" />
                <div>
                    <h3>Sorted electronic waste in a recycling facility</h3>
                    <p>Sorted electronics are inspected for reuse and responsible recovery of valuable materials.</p>
                </div>
            </article>
        </aside>
        <section className="sell-waste-impact-panel" aria-label="Recyclo impact statistics">
            <dl className="sell-waste-impact-grid">
                {sellWasteImpactMetrics.map(({ value, label }, index) => (
                    <div className={index === 0 ? 'sell-waste-impact-primary' : 'sell-waste-impact-stat'}
                        key={label} data-home-reveal style={{ '--reveal-delay': `${index * .06}s` }}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
        <AcceptedItemChart />
    </div>;
}

export default function SellWaste() {
    const [params] = useSearchParams();
    const quantity = Number(params.get('quantity'));
    const initialMaterial = params.get('material');
    const [material, setMaterial] = useState(() => wasteCategories.includes(initialMaterial) ? initialMaterial : '');
    const soldByWeight = scrapCategories.includes(material);
    const initialQuantity = soldByWeight ? Number.isFinite(quantity) && quantity >= 0.01 : Number.isSafeInteger(quantity) && quantity > 0;
    const [photos, setPhotos] = useState([]);
    const [preparingPhotos, setPreparingPhotos] = useState(false);
    const [photoError, setPhotoError] = useState('');

    async function selectPhotos(event) {
        const files = [...event.currentTarget.files];
        event.currentTarget.value = '';
        if (files.length + photos.length > 3) {
            setPhotoError('You can attach up to three photos.');
            return;
        }
        setPreparingPhotos(true);
        setPhotoError('');
        try {
            const encoded = await Promise.all(files.map(file => encodePhoto(file)));
            setPhotos(current => [...current, ...encoded.map((data, index) => ({ data, name: files[index].name }))]);
        } catch (failure) {
            setPhotoError(failure instanceof DOMException
                ? 'One of the selected photos could not be opened.'
                : failure instanceof Error ? failure.message : 'The selected photos could not be prepared.');
        } finally {
            setPreparingPhotos(false);
        }
    }

    const serializeValues = values => ({ ...values, photos: photos.map(photo => photo.data) });

    return <RequestPage eyebrow="Sell waste" title="Turn unwanted materials into value." description="Share what you have and request a valuation." endpoint="valuation"
        hero={<SellWasteHero />} intro={<><AcceptedItems /><WhySellAndFaq /></>} sectionClassName="sell-waste-section"
        formClassName="sell-waste-form" layoutClassName="sell-waste-form-layout" aside={<WasteProcessingPanel />}
        submitLabel="Submit for Evaluation"
        submitDisabled={preparingPhotos} serializeValues={serializeValues}
        onSubmitted={() => { setPhotos([]); setPhotoError(''); }}>
        <h2 id="sell-waste-form">Waste &amp; Scrap Valuation</h2>
        <h3>Item details</h3>
        <p className="sell-waste-form-wide sell-waste-form-intro">Selling a working or repairable device? <Link className="text-button" to="/sell-electronics">Sell Electronics</Link></p>
        <MaterialSelect className="sell-waste-form-field" value={material} includeScrap onChange={event => setMaterial(event.target.value)} />
        <label className="sell-waste-form-field">Item name<input name="productName" required maxLength={160} /></label>
        {!soldByWeight && <>
            <label className="sell-waste-form-field">Brand and model (optional)<input name="brandModel" maxLength={160} /></label>
            <label className="sell-waste-form-field">Item condition<select name="deviceCondition" defaultValue="" required>
                <option value="" disabled>Select the item condition</option>
                <option>Working</option>
                <option>Damaged</option>
                <option>Not Working</option>
            </select></label>
        </>}
        <label className="sell-waste-form-field">{soldByWeight ? 'Estimated weight (kg)' : 'Quantity'}
            <input key={String(soldByWeight)} name="quantity" type="number" min={soldByWeight ? '0.01' : '1'} step={soldByWeight ? '0.01' : '1'}
                defaultValue={initialQuantity ? quantity : undefined} required />
        </label>
        <label className="sell-waste-form-wide sell-waste-photo-upload">Upload product photographs (optional, up to 3)
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple
                disabled={photos.length >= 3 || preparingPhotos} onChange={selectPhotos} />
            <small>JPEG, PNG or WebP; up to 8 MB per photo.</small>
        </label>
        {preparingPhotos && <p className="sell-waste-form-wide sell-waste-photo-status" role="status">Preparing photos…</p>}
        {photoError && <p className="sell-waste-form-wide sell-waste-photo-error" role="alert">{photoError}</p>}
        {photos.length > 0 && <div className="sell-waste-form-wide sell-waste-photo-grid" aria-label="Selected product photos">
            {photos.map((photo, index) => <div className="sell-waste-photo-preview" key={`${photo.name}-${index}`}>
                <img src={photo.data} alt={`Selected product photo ${index + 1}`} />
                <button type="button" className="text-button" disabled={preparingPhotos}
                    aria-label={`Remove photo ${index + 1}`} onClick={() => setPhotos(current => current.filter((_, photoIndex) => photoIndex !== index))}>
                    Remove
                </button>
            </div>)}
        </div>}
        <h3>Pickup and contact details</h3>
        <label className="sell-waste-form-wide">Pickup address<textarea name="address" autoComplete="street-address" rows={3} maxLength={500} required /></label>
        <label>Pickup PIN code<input name="pinCode" required inputMode="numeric" pattern="[0-9]{6}" placeholder="6-digit PIN code" /></label>
        <label>Contact number<input name="phone" type="tel" autoComplete="tel" pattern="[0-9+\(\). \-]{7,20}" maxLength={20} required /></label>
        <label className="sell-waste-form-wide">Additional description<textarea name="message" rows={4} maxLength={1200} /></label>
        <p className="sell-waste-form-wide sell-waste-price-note">Final value depends on the type, condition and quantity or weight of the material, confirmed after inspection.</p>
    </RequestPage>;
}
