import { useEffect, useRef } from 'react';

export default function useSectionReveal(items, viewKey, repeat = false) {
    const sectionRef = useRef(null);

    useEffect(() => {
        const section = sectionRef.current;
        if (!section || !('IntersectionObserver' in window)) return;

        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.isIntersecting) entry.target.dataset.homeVisible = '';
                else if (repeat) delete entry.target.dataset.homeVisible;
                if (entry.isIntersecting && !repeat) observer.unobserve(entry.target);
            }
        }, { threshold: 0.08 });

        section.dataset.homeMotion = '';
        section.querySelectorAll('[data-home-reveal]:not([data-home-visible])').forEach(element => observer.observe(element));
        return () => {
            observer.disconnect();
            delete section.dataset.homeMotion;
        };
    }, [items, viewKey, repeat]);

    return sectionRef;
}
