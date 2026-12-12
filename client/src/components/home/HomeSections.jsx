import useOfferSlider from '../../hooks/useOfferSlider';

const customerReviews = [
    {
        name: 'Rohan D.',
        photo: 'portrait-seller',
        quote: 'I could list the old devices and cables together and suggest a day when someone would be home for collection.',
        role: 'Household Seller',
        rating: 5,
    },
    {
        name: 'Priya S.',
        photo: 'portrait-business',
        quote: 'The bulk enquiry let me share what we needed collected from our office and ask about regular pickups.',
        role: 'Small Business',
        rating: 5,
    },
    {
        name: 'Amit R.',
        photo: 'portrait-buyer',
        quote: 'The descriptions helped me compare refurbished devices before choosing one for our spare workstation.',
        role: 'Marketplace Buyer',
        rating: 4,
    },
    {
        name: 'Rahul Mehta',
        quote: 'Recyclo made our e-waste disposal simple, secure and truly impactful. The pickup was on time and the process was completely hassle-free.',
        role: 'IT Head, NovaTech Solutions',
        rating: 5,
    },
    {
        name: 'Priya Sharma',
        quote: 'We regularly sell bulk IT assets to Recyclo and have always received great value, complete data security and excellent support.',
        role: 'Operations Manager, EduCore',
        rating: 5,
    },
    {
        name: 'Vikram Desai',
        quote: 'A reliable and professional partner for our sustainability goals. Recyclo helps us close the loop on our electronic assets.',
        role: 'Sustainability Lead, GreenBuild',
        rating: 5,
    },
];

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
    const { sectionProps, trackProps, railProps, reducedMotion } = useOfferSlider({
        count: customerReviews.length, rotationDelay: 2100, slideDuration: 480, pauseOnFocus: true,
    });
    const reviews = [customerReviews.at(-1), ...customerReviews, ...customerReviews];

    return <section className="home-customer-reviews" aria-labelledby="home-reviews-title" data-home-reveal
        {...(!reducedMotion && sectionProps)}>
        <h2 id="home-reviews-title" className="home-section-title">Customer Success Stories</h2>
        <div className="home-story-viewport" tabIndex={0} role="group" aria-label="Customer stories"
            {...(!reducedMotion && trackProps)}>
            <div className="home-review-list" {...railProps}>
                {reviews.map(({ name, photo, quote, rating, role }, index) => (
                    <figure className="home-customer-card" key={name + index} data-home-card
                        aria-hidden={index === 0 || index > customerReviews.length || undefined}>
                        <blockquote><span className="home-story-quotation" aria-hidden="true">“</span><p>{quote}</p></blockquote>
                        <figcaption>
                            {photo ? <img src={`/images/home/reviews/${photo}.webp`} width="54" height="54" loading="lazy" alt="" />
                                : <span className="home-story-initials" aria-hidden="true">{name.split(' ').map(part => part[0]).join('')}</span>}
                            <div><strong>{name}</strong><small>{role}</small></div>
                            <span className="home-review-stars" aria-label={rating + ' out of 5 stars'} role="img">
                                {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
                            </span>
                        </figcaption>
                    </figure>
                ))}
            </div>
        </div>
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
