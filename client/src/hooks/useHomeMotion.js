import { useEffect, useRef } from 'react';

export default function useHomeMotion(products, query, category) {
    const homeRef = useRef(null);

    useEffect(() => {
        const home = homeRef.current;
        if (!('IntersectionObserver' in window)) return;

        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.dataset.homeVisible = '';
                observer.unobserve(entry.target);
            }
        }, { threshold: 0.08 });

        home.dataset.homeMotion = '';
        home.querySelectorAll('[data-home-reveal]:not([data-home-visible])').forEach(element => observer.observe(element));
        return () => {
            observer.disconnect();
            delete home.dataset.homeMotion;
        };
    }, [products, query, category]);

    return homeRef;
}
