import { useEffect, useRef } from 'react';

const pixelsPerSecond = 40;

export default function SellCatalogue({ items, label, layout }) {
    const viewportRef = useRef(null);
    const originalRef = useRef(null);
    const repeatedRef = useRef(null);
    useEffect(() => {
        const viewport = viewportRef.current;
        const original = originalRef.current;
        const repeated = repeatedRef.current;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let loopWidth = 0;
        let frame = 0;
        let previousTime = 0;
        let position = viewport.scrollLeft;
        let lastScrollLeft = position;

        function advance(time) {
            if (previousTime && loopWidth) {
                if (viewport.scrollLeft !== lastScrollLeft) position = viewport.scrollLeft;
                position = (position + pixelsPerSecond * Math.min(time - previousTime, 50) / 1000) % loopWidth;
                viewport.scrollLeft = position;
                lastScrollLeft = viewport.scrollLeft;
            }
            previousTime = time;
            frame = requestAnimationFrame(advance);
        }

        function updatePlayback() {
            if (motion.matches) {
                cancelAnimationFrame(frame);
                frame = 0;
                previousTime = 0;
            } else if (!frame) {
                frame = requestAnimationFrame(advance);
            }
        }

        function measure() {
            loopWidth = repeated.offsetLeft - original.offsetLeft;
        }

        const spacing = new ResizeObserver(measure);
        measure();
        spacing.observe(original);
        updatePlayback();
        motion.addEventListener('change', updatePlayback);

        return () => {
            cancelAnimationFrame(frame);
            spacing.disconnect();
            motion.removeEventListener('change', updatePlayback);
        };
    }, []);

    const cards = items.map(([name, image, note]) => <li key={name}>
        <img src={'/images/sell/guide/' + image + '.webp'} alt="" width="440" height="330" loading="lazy" decoding="async" draggable={false} />
        <span className="sell-item-name">{name}{note && <small>{note}</small>}</span>
    </li>);

    return <div className="sell-catalogue-panel">
        <h3 className="sell-catalogue-heading">{label}</h3>
        <div className="sell-catalogue-viewport" id={'sell-catalogue-' + layout} ref={viewportRef} role="region" aria-label={label + ', scroll horizontally'} tabIndex={0}>
            <div className="sell-catalogue-track">
                <ul className="sell-catalogue" ref={originalRef}>{cards}</ul>
                <ul className="sell-catalogue" ref={repeatedRef} aria-hidden="true">{cards}</ul>
            </div>
        </div>
    </div>;
}
