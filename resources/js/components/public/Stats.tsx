import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';

interface StatsProps {
    stats: {
        members: number;
        levels: number;
        events: number;
        families: number;
    };
}

function AnimatedNumber({ to, prefix, suffix }: { to: number; prefix?: string; suffix?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true });

    return (
        <motion.span
            ref={ref}
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="font-display text-4xl font-bold tracking-tight text-foreground dark:text-white md:text-5xl lg:text-6xl"
        >
            {prefix}
            {inView ? (
                <CountUp to={to} />
            ) : (
                '0'
            )}
            {suffix}
        </motion.span>
    );
}

import { useEffect, useState } from 'react';

function CountUp({ to, duration = 1.4 }: { to: number; duration?: number }) {
    const [n, setN] = useState(0);
    useEffect(() => {
        let start: number | null = null;
        let raf = 0;
        const step = (ts: number) => {
            if (!start) start = ts;
            const progress = Math.min((ts - start) / (duration * 1000), 1);
            setN(Math.floor(progress * to));
            if (progress < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [to, duration]);
    return <>{n}</>;
}

export function Stats({ stats }: StatsProps) {
    const { t } = useTranslation('home');

    const statsConfig: Array<{ key: string; value: number; suffix?: string }> = [
        { key: 'members', value: stats.members, suffix: '+' },
        { key: 'levels', value: stats.levels },
        { key: 'events', value: stats.events, suffix: '+' },
        { key: 'families', value: stats.families, suffix: '+' },
    ];

    return (
        <section data-nav-theme="dark" className="relative overflow-hidden bg-gradient-to-br from-background via-foreground/5 to-background dark:bg-bpb-gradient-dark py-20 lg:py-24">
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-32 top-0 h-72 w-72 rounded-full bg-bpb-green/15 blur-3xl" />
                <div className="absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-bpb-yellow/15 blur-3xl" />
            </div>
            <div className="container relative mx-auto px-4 lg:px-8">
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="show"
                    viewport={viewportOnce}
                    className="grid grid-cols-2 gap-6 md:grid-cols-4"
                >
                    {statsConfig.map((stat) => (
                        <motion.div
                            key={stat.key}
                            variants={fadeInUp}
                            className="group relative overflow-hidden rounded-2xl border border-border bg-card dark:border-white/10 dark:bg-white/5 p-6 text-center backdrop-blur-sm shadow-sm hover:shadow-md transition hover:border-bpb-yellow-dark/30 dark:hover:border-bpb-yellow/30 hover:bg-card/85 dark:hover:bg-white/10"
                        >
                            <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-bpb-yellow/10 opacity-0 transition group-hover:opacity-100" />
                            <AnimatedNumber to={stat.value} suffix={stat.suffix} />
                            <p className="mt-2 text-xs font-medium uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow/90 md:text-sm">
                                {t(`stats.${stat.key}`)}
                            </p>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
