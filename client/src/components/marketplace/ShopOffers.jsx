import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { productDiscount, productPhoto } from '../../features/products/shopCatalogue';
import useOfferSlider from '../../hooks/useOfferSlider';
import Icon from '../common/Icon';
import OfferBankLogos from './OfferBankLogos';
import './shop-offers.css';

const formatAmount = new Intl.NumberFormat('en-IN').format;
const rotationDelay = 2300;
const slideDuration = 420;

function OfferPrice({ item }) {
    const unit = item.unit || 'kg';
    return <div className="shop-offer-price">
        <strong>₹{formatAmount(item.price)}{unit !== 'each' && <small>/{unit}</small>}</strong>
        <del>₹{formatAmount(item.previousPrice)}</del>
        <span>{productDiscount(item)}% OFF</span>
    </div>;
}

function OfferLink({ item }) {
    const id = item.id ?? item._id;
    return <Link className="shop-button shop-button-light" to={`/products/${encodeURIComponent(id)}`}>
        View offer <Icon name="arrow" size={17} />
    </Link>;
}

export function ShopOfferSpotlight({ item }) {
    const titleId = useId();
    return <section className="shop-offer-spotlight" aria-labelledby={titleId}>
        <div className="shop-spotlight-photo">
            <img src={productPhoto(item, 'listing')} alt="" loading="lazy" decoding="async" />
        </div>
        <div>
            <p className="shop-spotlight-label">Deal spotlight</p>
            <h2 id={titleId}>{item.name}</h2>
            <OfferPrice item={item} />
        </div>
        <OfferLink item={item} />
    </section>;
}

export default function ShopOffers({ offers }) {
    const count = offers.length;
    const [initialIndex] = useState(() => Math.floor(Math.random() * count));
    const { activeIndex, position, sectionProps, trackProps, railProps, selectOffer } = useOfferSlider({
        count, rotationDelay, slideDuration, initialIndex,
    });

    if (!count) return null;
    const slides = [offers.at(-1), ...offers, offers[0]];

    return <section className="shop-offers" id="shop-offers" aria-labelledby="shop-offers-title"
        aria-roledescription="carousel" {...sectionProps}>
        <h2 id="shop-offers-title">Shop offers</h2>
        <div className="offers-track shop-offers-track" id="shop-offer-slide" {...trackProps}>
            <div className="offer-rail" {...railProps}>
                {slides.map(({ department, item }, index) => (
                    <article key={index} className="shop-offer-panel" data-department={department.slug} role="group" aria-roledescription="slide"
                        aria-label={item.name} aria-hidden={index !== position} inert={index !== position}>
                        <div className="shop-offer-copy">
                            <p className="shop-offer-category"><Icon name={department.icon} size={16} /> {department.title}</p>
                            <h3>{item.name}</h3>
                            <OfferPrice item={item} />
                            <div className="shop-offer-banks"><OfferBankLogos /></div>
                            <OfferLink item={item} />
                        </div>
                        <div className="shop-offer-media">
                            <img src={productPhoto(item, 'listing')} alt="" loading="lazy" decoding="async" draggable="false" />
                        </div>
                    </article>
                ))}
            </div>
        </div>
        {count > 1 && <div className="offer-pagination shop-offer-dots" role="group" aria-label="Browse offers">
            {offers.map(({ department: group, item: offer }, position) => <button key={group.slug}
                type="button" className="offer-dot" aria-label={`Show offer for ${offer.name}`}
                aria-controls="shop-offer-slide" aria-current={position === activeIndex ? 'true' : undefined}
                onClick={() => selectOffer(position)} />)}
        </div>}
        <p className="demo-note">Featured prices and discounts are illustrative.</p>
    </section>;
}
