import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import RequestPage from '../features/waste-listings/RequestPage';
import MaterialSelect from '../features/waste-listings/MaterialSelect';
import BrandMark from '../components/layout/BrandMark';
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

export default function SellWaste({ modalOpen, onModalClose }) {
    const [params] = useSearchParams();
    const quantity = Number(params.get('quantity'));
    const initialMaterial = params.get('material');
    const [material, setMaterial] = useState(() => wasteCategories.includes(initialMaterial) ? initialMaterial : '');
    const isModal = modalOpen !== undefined;
    const soldByWeight = scrapCategories.includes(material);
    const initialQuantity = soldByWeight ? Number.isFinite(quantity) && quantity >= 0.01 : Number.isSafeInteger(quantity) && quantity > 0;
    const [photos, setPhotos] = useState([]);
    const [preparingPhotos, setPreparingPhotos] = useState(false);
    const [photoError, setPhotoError] = useState('');

    async function preparePhotos(files) {
        if (!files.length || preparingPhotos) return;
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

    function selectPhotos(event) {
        const files = [...event.currentTarget.files];
        event.currentTarget.value = '';
        preparePhotos(files);
    }

    function dropPhotos(event) {
        event.preventDefault();
        preparePhotos([...event.dataTransfer.files]);
    }

    const itemFields = <>
        <MaterialSelect className="sell-waste-form-field" value={material} includeScrap requiredIndicator={isModal}
            onChange={event => setMaterial(event.target.value)} />
        <label className="sell-waste-form-field">Item name{isModal && <span aria-hidden="true"> *</span>}
            <input name="productName" required maxLength={160} placeholder={isModal ? 'Enter item name' : undefined} />
        </label>
        {!soldByWeight && <>
            <label className="sell-waste-form-field">Brand and model (optional)<input name="brandModel" maxLength={160}
                placeholder={isModal ? 'Enter brand and model' : undefined} /></label>
            <label className="sell-waste-form-field">Item condition{isModal && <span aria-hidden="true"> *</span>}<select name="deviceCondition" defaultValue="" required>
                <option value="" disabled>Select item condition</option>
                <option>Working</option>
                <option>Damaged</option>
                <option>Not Working</option>
            </select></label>
        </>}
        <label className={isModal ? 'sell-waste-form-field sell-waste-form-wide' : 'sell-waste-form-field'}>
            {soldByWeight ? 'Estimated weight (kg)' : 'Quantity'}{isModal && <span aria-hidden="true"> *</span>}
            <input key={String(soldByWeight)} name="quantity" type="number" min={soldByWeight ? '0.01' : '1'} step={soldByWeight ? '0.01' : '1'}
                defaultValue={initialQuantity ? quantity : undefined} required placeholder={isModal ? 'e.g. 5 units or 10 kg' : undefined} />
        </label>
        <label className={`sell-waste-photo-upload${isModal ? ' sell-waste-dialog-upload' : ''} sell-waste-form-wide`}
            onDragOver={isModal ? event => event.preventDefault() : undefined} onDrop={isModal ? dropPhotos : undefined}>
            Upload product photographs (optional, up to 3)
            {isModal && <span className="sell-waste-upload-prompt">
                <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 21V7m0 0-5 5m5-5 5 5M7 20v5h18v-5" /></svg>
                <span><strong>Drag and drop photos here, or click to upload</strong><small>JPG, PNG or WebP · Up to 3 files</small></span>
            </span>}
            <input className={isModal ? 'sell-waste-dialog-file' : undefined} type="file" accept="image/jpeg,image/png,image/webp" multiple
                disabled={photos.length >= 3 || preparingPhotos} onChange={selectPhotos} />
            {!isModal && <small>JPEG, PNG or WebP; up to 8 MB per photo.</small>}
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
    </>;
    const pickupFields = <>
        <label className="sell-waste-form-wide">Pickup address{isModal && <span aria-hidden="true"> *</span>}
            <textarea name="address" autoComplete="street-address" rows={3} maxLength={500} required
                placeholder={isModal ? 'Enter pickup address' : undefined} />
        </label>
        <label>Pickup PIN code{isModal && <span aria-hidden="true"> *</span>}
            <input name="pinCode" required inputMode="numeric" pattern="[0-9]{6}" placeholder={isModal ? 'Enter 6-digit PIN code' : '6-digit PIN code'} />
        </label>
        <label>Contact number{isModal && <span aria-hidden="true"> *</span>}
            <input name="phone" type="tel" autoComplete="tel" pattern="[0-9+\(\). \-]{7,20}" maxLength={20} required
                placeholder={isModal ? 'Enter contact number' : undefined} />
        </label>
        <label className="sell-waste-form-wide">Additional description
            <textarea name="message" rows={isModal ? 3 : 4} maxLength={1200} placeholder={isModal ? 'Add any additional details (optional)' : undefined} />
        </label>
    </>;
    const serializeValues = values => ({ ...values, photos: photos.map(photo => photo.data) });

    return <RequestPage eyebrow="Sell waste" title="Turn unwanted materials into value." description="Share what you have and request a valuation." endpoint="valuation"
        hero={<SellWasteHero />} intro={<><AcceptedItems /><WhySellAndFaq /></>} sectionClassName="sell-waste-section"
        formClassName={isModal ? 'sell-waste-form sell-waste-dialog-form' : 'sell-waste-form'} layoutClassName="sell-waste-form-layout"
        aside={isModal ? undefined : <WasteProcessingPanel />}
        submitLabel={isModal ? 'Submit for evaluation' : 'Submit for Evaluation'}
        submitAccessory={isModal ? <button className="sell-waste-dialog-cancel" type="button" onClick={onModalClose}>Cancel</button> : undefined}
        submitAccessoryFirst={isModal} modalOpen={modalOpen} onModalClose={onModalClose}
        dialogClassName={isModal ? 'sell-waste-dialog' : undefined}
        dialogLabelledBy={isModal ? 'sell-waste-valuation-title' : undefined}
        dialogCloseLabel="Close waste valuation"
        submitDisabled={preparingPhotos} serializeValues={serializeValues}
        onSubmitted={() => { setPhotos([]); setPhotoError(''); }}>
        {isModal ? <>
            <header className="sell-waste-dialog-titlebar">
                <span className="sell-waste-dialog-brand"><BrandMark standalone /><strong>Recyclo</strong></span>
                <span className="sell-waste-dialog-divider" aria-hidden="true" />
                <h2 id="sell-waste-valuation-title">Waste &amp; Scrap Valuation</h2>
            </header>
            <div className="sell-waste-dialog-intro">
                <p>Get an estimated value for your waste or scrap items.</p>
                <p>Selling working or repairable electronics? <Link to="/sell#electronics-valuation">Sell Electronics</Link></p>
            </div>
            <section className="sell-waste-dialog-panel" aria-labelledby="sell-waste-item-details">
                <h3 id="sell-waste-item-details">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V4h9l8.6 8.6a.6.6 0 0 1 0 .8Z" /><circle cx="7.5" cy="8" r="1.25" /></svg>
                    Item details
                </h3>
                {itemFields}
            </section>
            <section className="sell-waste-dialog-panel sell-waste-dialog-pickup" aria-labelledby="sell-waste-pickup-details">
                <h3 id="sell-waste-pickup-details">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h12v11H3zM15 10h4l3 3v4h-7z" /><circle cx="7.5" cy="19" r="1.5" /><circle cx="18.5" cy="19" r="1.5" /></svg>
                    Pickup &amp; contact details
                </h3>
                {pickupFields}
            </section>
            <p className="sell-waste-form-wide sell-waste-price-note sell-waste-dialog-note">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></svg>
                Final value depends on item type, condition and quantity or weight, confirmed after inspection.
            </p>
        </> : <>
            <h2 id="sell-waste-form">Waste &amp; Scrap Valuation</h2>
            <h3>Item details</h3>
            <p className="sell-waste-form-wide sell-waste-form-intro">Selling a working or repairable device? <Link className="text-button" to="/sell#electronics-valuation">Sell Electronics</Link></p>
            {itemFields}
            <h3>Pickup and contact details</h3>
            {pickupFields}
            <p className="sell-waste-form-wide sell-waste-price-note">Final value depends on the type, condition and quantity or weight of the material, confirmed after inspection.</p>
        </>}
    </RequestPage>;
}
