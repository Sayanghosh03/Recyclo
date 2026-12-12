import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../common/Icon';
import ProductReviews from './ProductReviews';
import { formatQuantity } from '../../features/products/productFormatting';
import { openSection } from '../../features/products/productNavigation';

const contactForm = '/contact#support-contact-form';

export function Specifications({ rows, compact = false }) {
    return <dl className={`pd-specifications${compact ? ' pd-spec-compact' : ''}`}>
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>;
}

function Questions({ item, questions }) {
    const [filter, setFilter] = useState('');
    const query = filter.trim().toLowerCase();
    const matches = questions.filter(([title, answer]) => `${title} ${answer}`.toLowerCase().includes(query));
    return <div className="pd-questions">
        <div><h2>Product questions & answers</h2>
            <Link className="pd-button pd-outline" to={contactForm} state={{ message: `I have a question about ${item.name}:` }}>Ask a question <Icon name="arrow" size={16} /></Link></div>
        <label className="pd-question-search"><Icon name="search" size={17} /><input type="search" aria-label="Search product questions"
            value={filter} placeholder="Search questions and answers" onChange={event => setFilter(event.target.value)} /></label>
        {matches.length ? matches.map(([title, answer]) => <details key={title}>
            <summary>{title}<Icon name="down" size={16} /></summary><p>{answer}</p>
        </details>) : <p role="status">No questions match your search.</p>}
    </div>;
}

export default function ProductInformation({ item, content, department, feed }) {
    const { count = 0 } = feed.result || {};
    return <div className="pd-information">
        <nav className="pd-detail-nav" aria-label="Product information">
            <button type="button" onClick={() => openSection('pd-details')}>Product details</button>
            <button type="button" onClick={() => openSection('pd-all-specifications')}>Specifications</button>
            <button type="button" onClick={() => openSection('pd-reviews')}>Reviews{count > 0 && ` (${formatQuantity(count)})`}</button>
            <button type="button" onClick={() => openSection('pd-questions')}>Q&A ({content.questions.length})</button>
        </nav>
        <section className="pd-info-card" id="pd-details" aria-labelledby="pd-details-title" tabIndex={-1}>
            <h2 id="pd-details-title">Product details</h2>
            <details className="pd-detail-item" open>
                <summary>About this product <Icon name="down" size={18} /></summary>
                <div className="pd-detail-copy"><p>{content.overview || content.theme.guide}</p></div>
            </details>
            <details className="pd-detail-item" id="pd-all-specifications">
                <summary>All specifications <Icon name="down" size={18} /></summary>
                <Specifications rows={content.rows} />
            </details>
            {department === 'refurbished' && <details className="pd-detail-item" id="pd-warranty">
                <summary>Warranty & support <Icon name="down" size={18} /></summary>
                <p>Confirm the coverage, service options and accessories for this device before ordering.</p>
                <Link className="pd-text-button" to={contactForm} state={{ message: `Could you confirm the warranty coverage for ${item.name}?` }}>Ask about warranty <Icon name="arrow" size={16} /></Link>
            </details>}
            <details className="pd-detail-item" id="pd-quality">
                <summary>{content.theme.qualityTitle} <Icon name="down" size={18} /></summary>
                <p>{content.theme.quality}</p>
                <Link className="pd-text-button" to="/process">Explore Recyclo’s process <Icon name="arrow" size={16} /></Link>
            </details>
        </section>
        <section className="pd-info-card" id="pd-reviews" aria-labelledby="pd-reviews-title" tabIndex={-1}>
            <ProductReviews item={item} feed={feed} />
        </section>
        <section className="pd-info-card" id="pd-questions" aria-label="Product questions and answers" tabIndex={-1}>
            <Questions item={item} questions={content.questions} />
        </section>
    </div>;
}
