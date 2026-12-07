import useOfferSlider from '../../hooks/useOfferSlider';
import OfferBankLogos from '../marketplace/OfferBankLogos';
import { availableToOrder, productDiscount, productPhoto } from '../../features/products/shopCatalogue';
import { formatBulkPrice } from '../../features/products/bulkPricing';

const materials = { '1': 'copper', '2': 'plastic', '3': 'aluminium', '4': 'electronics' };
const rotationDelay = 3200;
const slideDuration = 360;
export default function OffersCarousel({ products }) {
    const offers = products.filter(item => item.department === 'raw-materials' && availableToOrder(item)).slice(0, 4);
    const { activeIndex, position, sectionProps, trackProps, railProps, selectOffer } = useOfferSlider({
        count: offers.length,
        rotationDelay,
        slideDuration,
    });

    if (!offers.length) return null;
    const slides = [offers.at(-1), ...offers, offers[0]];
    return (
        <section id="offers" className="offers-section" data-parallax="22" aria-labelledby="offers-title" aria-roledescription="carousel" data-home-reveal {...sectionProps}>
            <h2 id="offers-title">Offers &amp; bulk deals</h2>
            <div className="offer-frame">
                <div className="offers-track" id="offer-slides" {...trackProps}>
                    <div className="offer-rail" {...railProps}>
                        {slides.map((offer, index) => (
                            <article className="offer-card" data-material={materials[offer.id]} key={index}
                                role="group" aria-roledescription="slide" aria-label={((index + offers.length - 1) % offers.length + 1) + ' of ' + offers.length}
                                aria-hidden={index !== position}>
                                <div className="offer-media">
                                    <img className="offer-image" src={productPhoto(offer, 'feature')} alt="" draggable="false" />
                                </div>
                                <div className="offer-content">
                                    <div>
                                        <h3>{offer.name}</h3>
                                        <p className="offer-price"><strong>{formatBulkPrice(offer.price)}<small>/{offer.unit === 'each' ? 'unit' : offer.unit}</small></strong></p>
                                    </div>
                                    <div className="offer-banner">
                                        {productDiscount(offer) > 0 && <p className="offer-discount"><strong>{productDiscount(offer)}%</strong> off</p>}
                                        <OfferBankLogos />
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
                <div className="offer-pagination" aria-label="Select an offer" role="group">
                    {offers.map((offer, index) => (
                        <button className="offer-dot" type="button" key={offer.id}
                            aria-label={offer.name} aria-current={index === activeIndex ? 'true' : undefined}
                            aria-controls="offer-slides" onClick={() => selectOffer(index)} />
                    ))}
                </div>
            </div>
        </section>
    );
}
