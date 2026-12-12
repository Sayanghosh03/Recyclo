import { useLayoutEffect, useRef } from 'react';

export function useProductOverviewScroll() {
    const overviewRef = useRef(null);

    useLayoutEffect(() => {
        const overview = overviewRef.current;
        const grid = overview.parentElement;

        function sizeOverview() {
            const top = grid.getBoundingClientRect().top + window.scrollY;
            overview.style.setProperty('--pd-overview-top', `${top}px`);
        }

        function scrollOverview(event) {
            if (window.scrollY > 0 || !event.cancelable || event.ctrlKey || event.shiftKey ||
                !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
                event.target.closest('dialog, .pd-overview') || getComputedStyle(overview).overflowY !== 'auto') return;

            const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? overview.clientHeight : 1;
            const delta = event.deltaY * scale;
            const roomToScroll = element => delta > 0
                ? element.scrollHeight - element.clientHeight - element.scrollTop > 1
                : element.scrollTop > 0;
            const thumbnails = event.target.closest('.pd-thumbnails');
            if (!roomToScroll(overview) || (thumbnails && roomToScroll(thumbnails))) return;

            event.preventDefault();
            overview.scrollTop += delta;
        }

        sizeOverview();
        const observer = new ResizeObserver(sizeOverview);
        for (const element of [grid.previousElementSibling, document.getElementById('top'), document.getElementById('site-navigation')]) {
            if (element) observer.observe(element);
        }
        window.addEventListener('resize', sizeOverview);
        grid.addEventListener('wheel', scrollOverview, { passive: false });

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', sizeOverview);
            grid.removeEventListener('wheel', scrollOverview);
        };
    }, []);

    return overviewRef;
}

export function openSection(id, scrollArea) {
    const section = document.getElementById(id);
    if (!section) return;
    if (section instanceof HTMLDetailsElement) section.open = true;
    (section.querySelector(':scope > summary') ?? section).focus({ preventScroll: true });
    if (scrollArea?.clientHeight > 0 && getComputedStyle(scrollArea).overflowY === 'auto') {
        scrollArea.scrollBy({ top: section.getBoundingClientRect().top - scrollArea.getBoundingClientRect().top });
        return;
    }
    section.scrollIntoView({ block: 'start' });
}
