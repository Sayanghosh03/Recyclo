import { useEffect, useRef, useState } from 'react';

const motionPreference = '(prefers-reduced-motion: reduce)';

export default function useOfferSlider({ count, rotationDelay, slideDuration, initialIndex = 0, pauseOnFocus = false }) {
    const [slide, setSlide] = useState({ position: initialIndex + 1, instant: true });
    const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionPreference).matches);
    const [focusWithin, setFocusWithin] = useState(false);
    const [hoverWithin, setHoverWithin] = useState(false);
    const touchOrigin = useRef(null);
    const position = Math.min(slide.position, count + 1);
    const activeIndex = count ? (position + count - 1) % count : 0;
    const autoRotate = count > 1 && !reducedMotion && !focusWithin && !hoverWithin;

    useEffect(() => {
        const preference = window.matchMedia(motionPreference);
        function updateMotion(event) {
            setReducedMotion(event.matches);
        }
        preference.addEventListener('change', updateMotion);
        return () => preference.removeEventListener('change', updateMotion);
    }, []);

    useEffect(() => {
        if (!autoRotate || position < 1 || position > count) return;
        let timer;

        function scheduleRotation() {
            window.clearTimeout(timer);
            if (!document.hidden) {
                timer = window.setTimeout(() => {
                    if (!document.hidden) setSlide({ position: position + 1, instant: false });
                }, rotationDelay);
            }
        }

        scheduleRotation();
        document.addEventListener('visibilitychange', scheduleRotation);
        return () => {
            document.removeEventListener('visibilitychange', scheduleRotation);
            window.clearTimeout(timer);
        };
    }, [autoRotate, count, position, rotationDelay]);

    useEffect(() => {
        if (!count || (position >= 1 && position <= count)) return;
        // Jump from the visible end copy to its matching real slide.
        const timer = window.setTimeout(() => {
            setSlide({ position: activeIndex + 1, instant: true });
        }, reducedMotion ? 0 : slideDuration + 40);
        return () => window.clearTimeout(timer);
    }, [activeIndex, count, position, reducedMotion, slideDuration]);

    function step(direction) {
        setSlide(current => {
            if (count < 2 || current.position < 1 || current.position > count) return current;
            return { position: current.position + direction, instant: false };
        });
    }

    const sectionProps = {
        onMouseEnter: () => setHoverWithin(true),
        onMouseLeave: () => setHoverWithin(false),
        onKeyDown: event => {
            if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            step(event.key === 'ArrowRight' ? 1 : -1);
        },
        onFocusCapture: event => setFocusWithin(pauseOnFocus || event.target.matches(':focus-visible')),
        onBlurCapture: event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
        },
    };

    const trackProps = {
        'aria-live': autoRotate ? 'off' : 'polite',
        onTouchStart: event => {
            touchOrigin.current = event.touches.length === 1 ? event.touches[0] : null;
        },
        onTouchEnd: event => {
            const start = touchOrigin.current;
            touchOrigin.current = null;
            if (!start) return;
            const end = event.changedTouches[0];
            const distance = end.clientX - start.clientX;
            if (Math.abs(distance) >= 44 && Math.abs(distance) > Math.abs(end.clientY - start.clientY)) {
                step(distance < 0 ? 1 : -1);
            }
        },
        onTouchCancel: () => { touchOrigin.current = null; },
    };

    return {
        activeIndex,
        position,
        reducedMotion,
        sectionProps,
        trackProps,
        railProps: {
            style: { '--offer-position': position, '--offer-duration': slideDuration + 'ms' },
            'data-instant': slide.instant || reducedMotion,
        },
        selectOffer: index => setSlide({ position: index + 1, instant: false }),
    };
}
