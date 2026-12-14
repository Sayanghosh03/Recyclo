import { useEffect, useRef, useState } from 'react';
import './horizontal-rail.css';

const slideDuration = 680;
const translate = offset => ({ transform: `translateX(-${offset}px)` });

function railPlayback(distance, itemCount, speed, hold) {
    if (!hold) {
        return {
            keyframes: [translate(0), translate(distance)],
            duration: distance / speed * 1000,
            timeAt: offset => offset / speed * 1000,
        };
    }

    const itemWidth = distance / itemCount;
    const itemDuration = hold + slideDuration;
    const duration = itemDuration * itemCount;
    const keyframes = Array.from({ length: itemCount }, (_, index) => {
        const position = translate(itemWidth * index);
        const start = index * itemDuration;
        return [
            { ...position, offset: start / duration },
            { ...position, offset: (start + hold) / duration },
        ];
    }).flat();
    keyframes.push({ ...translate(distance), offset: 1 });

    return {
        keyframes,
        duration,
        timeAt(offset) {
            const position = offset / itemWidth;
            const nearest = Math.round(position);
            if (Math.abs(offset - nearest * itemWidth) <= 1) return (nearest % itemCount) * itemDuration;

            const index = Math.floor(position);
            return index * itemDuration + hold + (position - index) * slideDuration;
        },
    };
}

export default function HorizontalRail({ heading, labelledBy, label, listClassName, speed = 32, hold = 0, children }) {
    const viewportRef = useRef(null);
    const trackRef = useRef(null);
    const listRef = useRef(null);
    const pausedRef = useRef(false);
    const syncRef = useRef(null);
    const resumeTimer = useRef(null);
    const pointerActive = useRef(false);
    const [overflowing, setOverflowing] = useState(false);
    const [reduceMotion, setReduceMotion] = useState(false);

    useEffect(() => {
        const viewport = viewportRef.current;
        const track = trackRef.current;
        const list = listRef.current;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let animation;
        let distance = 0;
        let hasOverflow = false;
        let inView = false;
        let focused = viewport.matches(':focus-visible');

        function stop() {
            if (!animation) return;
            const { transform } = getComputedStyle(track);
            const offset = transform === 'none' ? 0 : -new DOMMatrixReadOnly(transform).m41;
            animation.cancel();
            animation = undefined;
            viewport.scrollLeft = offset;
        }

        function sync() {
            if (!hasOverflow || !inView || motion.matches || document.hidden || pausedRef.current || focused) {
                stop();
                return;
            }
            if (animation) return;

            // A compositor transform keeps fractional motion while the native viewport handles interactions.
            const offset = viewport.scrollLeft % distance;
            viewport.scrollLeft = 0;
            const { keyframes, duration, timeAt } = railPlayback(distance, list.children.length, speed, hold);
            animation = track.animate(keyframes, { duration, iterations: Infinity });
            animation.currentTime = timeAt(offset);
        }

        function measure() {
            const width = list.getBoundingClientRect().width;
            const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
            const nextDistance = width + gap;
            if (nextDistance !== distance) stop();
            distance = nextDistance;
            hasOverflow = width > viewport.clientWidth + 1;
            setOverflowing(hasOverflow);
            sync();
        }

        function onMotionChange() {
            setReduceMotion(motion.matches);
            sync();
        }

        function onFocus() {
            focused = viewport.matches(':focus-visible');
            sync();
        }

        function onBlur(event) {
            if (!viewport.contains(event.relatedTarget)) {
                focused = false;
                sync();
            }
        }

        const resize = new ResizeObserver(measure);
        resize.observe(viewport);
        resize.observe(list);
        const visibility = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            sync();
        }, { threshold: .05 });
        visibility.observe(viewport);
        syncRef.current = sync;
        measure();
        onMotionChange();
        motion.addEventListener('change', onMotionChange);
        document.addEventListener('visibilitychange', sync);
        viewport.addEventListener('focusin', onFocus);
        viewport.addEventListener('focusout', onBlur);

        return () => {
            inView = false;
            clearTimeout(resumeTimer.current);
            stop();
            resize.disconnect();
            visibility.disconnect();
            syncRef.current = null;
            motion.removeEventListener('change', onMotionChange);
            document.removeEventListener('visibilitychange', sync);
            viewport.removeEventListener('focusin', onFocus);
            viewport.removeEventListener('focusout', onBlur);
        };
    }, [speed, hold]);

    function setPlaybackPaused(value) {
        pausedRef.current = value;
        syncRef.current?.();
    }

    function resumeAfterInteraction() {
        clearTimeout(resumeTimer.current);
        if (!pointerActive.current) {
            resumeTimer.current = window.setTimeout(() => setPlaybackPaused(false), 800);
        }
    }

    function onPointerDown(event) {
        if (event.pointerType === 'mouse') return;
        pointerActive.current = true;
        setPlaybackPaused(true);
        clearTimeout(resumeTimer.current);
    }

    function onPointerEnd(event) {
        if (event.pointerType === 'mouse') return;
        pointerActive.current = false;
        if (pausedRef.current) resumeAfterInteraction();
    }

    function onWheel(event) {
        if (event.deltaX || (event.shiftKey && event.deltaY)) {
            setPlaybackPaused(true);
            resumeAfterInteraction();
        }
    }

    return <div className="horizontal-rail">
        {heading && <div className="horizontal-rail-header">{heading}</div>}
        <div className="horizontal-rail-viewport" id={labelledBy ? `${labelledBy}-rail` : undefined} ref={viewportRef} role="region"
            aria-labelledby={labelledBy} aria-label={label} tabIndex={overflowing ? 0 : undefined}
            onPointerDown={onPointerDown} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
            onWheel={onWheel} onScroll={() => { if (pausedRef.current) resumeAfterInteraction(); }}>
            <div className="horizontal-rail-track" ref={trackRef}>
                <ul className={listClassName} ref={listRef}>{children}</ul>
                {overflowing && !reduceMotion && <ul className={listClassName} aria-hidden="true" inert>{children}</ul>}
            </div>
        </div>
    </div>;
}
