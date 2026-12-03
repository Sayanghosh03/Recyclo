import { useEffect, useRef, useState } from 'react';

const bankLogos = [
    ['axis-bank', 'Axis Bank'],
    ['mastercard', 'Mastercard'],
    ['jk-bank', 'J&K Bank'],
    ['indusind-bank', 'IndusInd Bank'],
    ['kotak-bank', 'Kotak Mahindra Bank'],
];

const offers = [
    { material: 'copper', price: 820, description: 'Bulk recovered copper' },
    { material: 'aluminium', price: 210, description: 'Processed aluminium scrap' },
    { material: 'plastic', price: 62, description: 'Recycled plastic pellets' },
    { material: 'electronics', price: 78, description: 'Electronic components' },
];

const slides = [offers.at(-1), ...offers, offers[0]];
const rotationDelay = 3200;
const slideDuration = 360;
const motionPreference = '(prefers-reduced-motion: reduce)';

export default function OffersCarousel() {
    const [slide, setSlide] = useState({ position: 1, instant: true });
    const { position, instant } = slide;
    const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionPreference).matches);
    const [focusWithin, setFocusWithin] = useState(false);
    const [hoverWithin, setHoverWithin] = useState(false);
    const touchOrigin = useRef(null);
    const activeIndex = (position + offers.length - 1) % offers.length;
    const autoRotate = !reducedMotion && !focusWithin && !hoverWithin;

    useEffect(() => {
        const preference = window.matchMedia(motionPreference);
        function updateMotion(event) {
            setReducedMotion(event.matches);
        }
        preference.addEventListener('change', updateMotion);
        return () => preference.removeEventListener('change', updateMotion);
    }, []);

    useEffect(() => {
        if (!autoRotate || slide.position < 1 || slide.position > offers.length) return;
        let timer;

        function scheduleRotation() {
            window.clearTimeout(timer);
            if (document.hidden) return;
            timer = window.setTimeout(() => {
                if (!document.hidden) setSlide({ position: slide.position + 1, instant: false });
            }, rotationDelay);
        }

        scheduleRotation();
        document.addEventListener('visibilitychange', scheduleRotation);
        return () => {
            document.removeEventListener('visibilitychange', scheduleRotation);
            window.clearTimeout(timer);
        };
    }, [autoRotate, slide]);

    useEffect(() => {
        if (position >= 1 && position <= offers.length) return;
        // The end copies let the rail wrap in the direction of travel.
        const timer = window.setTimeout(() => setSlide({ position: activeIndex + 1, instant: true }), reducedMotion ? 0 : slideDuration + 40);
        return () => window.clearTimeout(timer);
    }, [activeIndex, position, reducedMotion]);

    function beginSwipe(event) {
        if (event.touches.length !== 1) {
            touchOrigin.current = null;
            return;
        }
        const { clientX, clientY } = event.touches[0];
        touchOrigin.current = { x: clientX, y: clientY };
    }

    function endSwipe(event) {
        const start = touchOrigin.current;
        touchOrigin.current = null;
        if (!start) return;

        const { clientX, clientY } = event.changedTouches[0];
        const distance = clientX - start.x;
        if (Math.abs(distance) >= 44 && Math.abs(distance) > Math.abs(clientY - start.y)) {
            step(distance < 0 ? 1 : -1);
        }
    }

    function step(direction) {
        setSlide(current => {
            if (current.position < 1 || current.position > offers.length) return current;
            return { position: current.position + direction, instant: false };
        });
    }

    return (
        <section id="offers" className="offers-section" data-parallax="22" aria-labelledby="offers-title" aria-roledescription="carousel" data-home-reveal
            onMouseEnter={() => setHoverWithin(true)} onMouseLeave={() => setHoverWithin(false)}
            onKeyDown={event => {
                if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
                event.preventDefault();
                step(event.key === 'ArrowRight' ? 1 : -1);
            }}
            onFocusCapture={event => setFocusWithin(event.target.matches(':focus-visible'))}
            onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false); }}>
            <h2 id="offers-title">Offers &amp; bulk deals</h2>
            <div className="offer-frame">
                <div className="offers-track" id="offer-slides" aria-live={autoRotate ? 'off' : 'polite'}
                    onTouchStart={beginSwipe} onTouchEnd={endSwipe} onTouchCancel={() => { touchOrigin.current = null; }}>
                    <div className="offer-rail" style={{ '--offer-position': position, '--offer-duration': slideDuration + 'ms' }} data-instant={instant}>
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
                                        <div className="offer-bank-logos">
                                            {bankLogos.map(([slug, name]) => (
                                                <img key={slug} src={`/images/banks/${slug}.png`} alt={name} loading="lazy" draggable="false" />
                                            ))}
                                        </div>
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
                            aria-controls="offer-slides" onClick={() => setSlide({ position: index + 1, instant: false })} />
                    ))}
                </div>
            </div>
            <p className="demo-note">Prices and promotions are illustrative.</p>
        </section>
    );
}
