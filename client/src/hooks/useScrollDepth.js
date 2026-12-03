import { useEffect, useRef } from 'react';

export default function useScrollDepth() {
    const contentRef = useRef(null);

    useEffect(() => {
        const content = contentRef.current;
        if (!content || !('IntersectionObserver' in window)) return;

        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        const observed = new Map();
        const visible = new Set();
        let frame = null;

        function paint() {
            frame = null;
            const viewport = window.innerHeight;
            const strength = window.innerWidth <= 640 ? 0.58 : 1;

            // Read scene bounds before writing styles so each frame can share one layout pass.
            const positions = Array.from(visible, scene => {
                const { top, height } = scene.getBoundingClientRect();
                const travel = (viewport - 2 * top - height) / (viewport + height);
                const progress = Math.max(-1, Math.min(1, travel)) * strength;
                return { scene, progress, offset: progress * observed.get(scene) };
            });

            for (const { scene, progress, offset } of positions) {
                scene.style.setProperty('--depth-progress', progress.toFixed(4));
                scene.style.setProperty('--parallax-offset', `${offset.toFixed(2)}px`);
            }
        }

        function schedulePaint() {
            if (visible.size && frame === null) frame = window.requestAnimationFrame(paint);
        }

        const visibility = new IntersectionObserver(entries => {
            for (const { target, isIntersecting } of entries) {
                if (isIntersecting && observed.has(target)) visible.add(target);
                else visible.delete(target);
            }
            schedulePaint();
        });

        function clearScene(scene) {
            visibility.unobserve(scene);
            visible.delete(scene);
            observed.delete(scene);
            scene.style.removeProperty('--depth-progress');
            scene.style.removeProperty('--parallax-offset');
        }

        function registerScenes() {
            for (const scene of observed.keys()) {
                if (!content.contains(scene)) clearScene(scene);
            }

            for (const scene of content.querySelectorAll('[data-parallax]')) {
                if (observed.has(scene)) continue;
                observed.set(scene, Number(scene.dataset.parallax));
                visibility.observe(scene);
            }
            schedulePaint();
        }

        const contentChanges = new MutationObserver(registerScenes);

        function stop() {
            contentChanges.disconnect();
            for (const scene of observed.keys()) clearScene(scene);
            visibility.disconnect();
            window.removeEventListener('scroll', schedulePaint);
            window.removeEventListener('resize', schedulePaint);
            if (frame !== null) window.cancelAnimationFrame(frame);
            frame = null;
        }

        function syncPreference() {
            stop();
            if (preference.matches) return;

            registerScenes();
            contentChanges.observe(content, { childList: true, subtree: true });
            window.addEventListener('scroll', schedulePaint, { passive: true });
            window.addEventListener('resize', schedulePaint);
        }

        syncPreference();
        preference.addEventListener('change', syncPreference);
        return () => {
            stop();
            preference.removeEventListener('change', syncPreference);
        };
    }, []);

    return contentRef;
}
