import { useEffect, useState } from 'react';

export type NavTheme = 'light' | 'dark';

/**
 * Detects the color theme (light or dark) of the section currently under the navbar.
 * Sections should declare their theme via the `data-nav-theme="light|dark"` attribute.
 * The navbar height defaults to 80px (h-20).
 */
export function useNavTheme(navbarHeight = 80): NavTheme {
    const [theme, setTheme] = useState<NavTheme>('dark');

    useEffect(() => {
        const sections = Array.from(
            document.querySelectorAll<HTMLElement>('[data-nav-theme]'),
        );

        if (sections.length === 0) return;

        // Build a "virtual probe" line just under the navbar.
        // The first section that contains this line wins.
        const probeY = navbarHeight + 4;

        const compute = () => {
            let found: NavTheme | null = null;
            for (const el of sections) {
                const rect = el.getBoundingClientRect();
                if (rect.top <= probeY && rect.bottom >= probeY) {
                    const t = el.dataset.navTheme;
                    if (t === 'light' || t === 'dark') {
                        found = t;
                        break;
                    }
                }
            }
            if (found) {
                setTheme((prev) => (prev === found ? prev : found!));
            }
        };

        compute();

        const observer = new IntersectionObserver(
            () => compute(),
            {
                // Trigger when any section crosses the navbar line
                rootMargin: `-${navbarHeight}px 0px -50% 0px`,
                threshold: [0, 0.01, 0.1, 0.5, 1],
            },
        );

        sections.forEach((el) => observer.observe(el));

        // Recompute on resize too (sections may shift)
        window.addEventListener('resize', compute);
        // Recompute on scroll as a safety net (cheap because we only iterate marked sections)
        window.addEventListener('scroll', compute, { passive: true });

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', compute);
            window.removeEventListener('scroll', compute);
        };
    }, [navbarHeight]);

    return theme;
}
