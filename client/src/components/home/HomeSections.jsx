import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import HorizontalRail from '../common/HorizontalRail';
import { apiRequest } from '../../services/api';

const disposalComparison = [
    { feature: 'Equipment details', recyclo: 'Material and quantity fields', others: 'Intake process varies' },
    { feature: 'Asset valuation', recyclo: 'Online valuation form', others: 'Quote process varies' },
    { feature: 'Bulk pickup planning', recyclo: 'Address and preferred date fields', others: 'Scheduling options vary' },
    { feature: 'Request confirmation', recyclo: 'Reference on submission', others: 'Confirmation method varies' },
    { feature: 'Request tracking', recyclo: 'Status lookup by reference', others: 'Tracking options vary' },
    { feature: 'Recovered materials', recyclo: 'Catalogue with listed prices', others: 'Catalogue and pricing vary' },
];

const disposalPhotos = [
    ['equipment-intake', 'A worker placing a used desktop computer in a collection tote'],
    ['equipment-valuation', 'An assessor photographing a used laptop'],
    ['recovered-metals', 'Recovered copper, steel, and aluminium sorted into trays'],
    ['ready-for-reuse', 'Refurbished monitors and a desktop computer on a test bench'],
];

export function CustomerReviews() {
    const [reviews, setReviews] = useState([]);
    useEffect(() => {
        const controller = new AbortController();
        apiRequest('/products/review-highlights', { signal: controller.signal })
            .then(result => { if (!controller.signal.aborted) setReviews(result.reviews || []); })
            .catch(() => { /* The product pages display their own review loading and error states. */ });
        return () => controller.abort();
    }, []);

    if (!reviews.length) return null;

    return <section className="home-customer-reviews" aria-labelledby="home-reviews-title">
        <HorizontalRail labelledBy="home-reviews-title" listClassName="home-review-rail"
            heading={<h2 id="home-reviews-title" className="home-section-title">Customer Reviews</h2>}>
            {reviews.map(({ id, displayName, body, stars, productName, productId }) => <li key={id}>
                <figure className="home-customer-card">
                    <blockquote><span className="home-story-quotation" aria-hidden="true">“</span><p>{body}</p></blockquote>
                    <figcaption>
                        <div><strong>{displayName}</strong><small><Link to={`/products/${encodeURIComponent(productId)}#pd-reviews`}>{productName}</Link></small></div>
                        <span className="home-review-stars" aria-label={stars + ' out of 5 stars'} role="img">
                            {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
                        </span>
                    </figcaption>
                </figure>
            </li>)}
        </HorizontalRail>
    </section>;
}

export function WhyRecyclo() {
    return <section className="home-disposal" aria-labelledby="home-disposal-title" data-home-reveal>
        <div className="home-disposal-heading">
            <h2 id="home-disposal-title" className="home-section-title">Why Choose Recyclo for E-Waste Disposal?</h2>
        </div>
        <div className="home-disposal-gallery">
            {disposalPhotos.map(([image, alt], index) => (
                <div className="depth-media" key={image} data-parallax={index % 2 ? '14' : '22'}>
                    <img src={`/images/home/disposal/${image}.webp`} alt={alt} width="640" height="640" loading="lazy" />
                </div>
            ))}
        </div>
        <table className="home-disposal-comparison">
            <caption className="sr-only">E-waste disposal services from Recyclo and other providers</caption>
            <thead>
                <tr><th scope="col">Feature</th><th scope="col">Recyclo</th><th scope="col">Others</th></tr>
            </thead>
            <tbody>
                {disposalComparison.map(({ feature, recyclo, others }) => (
                    <tr key={feature}>
                        <th scope="row">{feature}</th>
                        <td><span className="home-disposal-comparison-value">
                            <span className="home-disposal-check" aria-hidden="true">✓</span>
                            <span>{recyclo}</span>
                        </span></td>
                        <td>{others}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </section>;
}
