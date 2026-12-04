import useOfferSlider from '../../hooks/useOfferSlider';
import OfferBankLogos from '../marketplace/OfferBankLogos';

const offers = [
    { material: 'copper', price: 820, description: 'Bulk recovered copper' },
    { material: 'aluminium', price: 210, description: 'Processed aluminium scrap' },
    { material: 'plastic', price: 62, description: 'Recycled plastic pellets' },
    { material: 'electronics', price: 78, description: 'Electronic components' },
];

const slides = [offers.at(-1), ...offers, offers[0]];
const rotationDelay = 3200;
const slideDuration = 360;
export default function OffersCarousel() {
    const { activeIndex, position, sectionProps, trackProps, railProps, selectOffer } = useOfferSlider({
        count: offers.length,
        rotationDelay,
        slideDuration,
    });

    return (
        <section id="offers" className="offers-section" data-parallax="22" aria-labelledby="offers-title" aria-roledescription="carousel" data-home-reveal {...sectionProps}>
            <h2 id="offers-title">Offers &amp; bulk deals</h2>
            <div className="offer-frame">
                <div className="offers-track" id="offer-slides" {...trackProps}>
                    <div className="offer-rail" {...railProps}>
                        {slides.map((offer, index) => (
                            <article className="offer-card" data-material={offer.material} key={index}
                                role="group" aria-roledescription="slide" aria-label={((index + offers.length - 1) % offers.length + 1) + ' of ' + offers.length}
                                aria-hidden={index !== position}>
                                <div className="offer-media">
                                    <img className="offer-image" src={`/images/offer-${offer.material}.webp`} alt="" draggable="false" />
                                </div>
                                <div className="offer-content">
                                    <div>
                                        <h3>{offer.description}</h3>
                                        <p className="offer-price">From <strong>₹{offer.price}<small>/kg</small></strong></p>
                                    </div>
                                    <div className="offer-banner">
                                        <p className="offer-discount">Up to <strong>10%</strong> Instant Discount</p>
                                        <OfferBankLogos />
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
                <div className="offer-pagination" aria-label="Select an offer" role="group">
                    {offers.map((offer, index) => (
                        <button className="offer-dot" type="button" key={offer.material}
                            aria-label={offer.description} aria-current={index === activeIndex ? 'true' : undefined}
                            aria-controls="offer-slides" onClick={() => selectOffer(index)} />
                    ))}
                </div>
            </div>
            <p className="demo-note">Prices and promotions are illustrative.</p>
        </section>
    );
}
