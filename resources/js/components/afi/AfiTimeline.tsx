import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Clock, GraduationCap, Sparkles, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Card, CardContent } from '@/components/ui/card';
import type { AfiLevelModel } from '@/types';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';

const levelStyles: Record<string, { gradient: string; ring: string; dot: string; label: string; text: string }> = {
    green: {
        gradient: 'from-level-green/12 via-level-green/5 to-level-green/2 dark:from-level-green/8 dark:via-level-green/3 dark:to-level-green/1',
        ring: 'ring-level-green/30 group-hover:ring-level-green/50 shadow-[0_4px_20px_-4px_rgba(141,174,132,0.08)] group-hover:shadow-[0_12px_30px_-8px_rgba(141,174,132,0.2)]',
        dot: 'bg-level-green',
        label: 'Afírmate',
        text: 'group-hover:text-level-green-dark',
    },
    yellow: {
        gradient: 'from-level-yellow/15 via-level-yellow/6 to-level-yellow/2 dark:from-level-yellow/10 dark:via-level-yellow/3 dark:to-level-yellow/1',
        ring: 'ring-level-yellow/40 group-hover:ring-level-yellow/60 shadow-[0_4px_20px_-4px_rgba(228,197,110,0.1)] group-hover:shadow-[0_12px_30px_-8px_rgba(228,197,110,0.25)]',
        dot: 'bg-level-yellow',
        label: 'Fórmate',
        text: 'group-hover:text-level-yellow-dark',
    },
    black: {
        gradient: 'from-level-black/12 via-level-black/4 to-level-black/2 dark:from-level-black/8 dark:via-level-black/2 dark:to-level-black/1',
        ring: 'ring-level-black/25 group-hover:ring-level-black/45 shadow-[0_4px_20px_-4px_rgba(127,140,141,0.06)] group-hover:shadow-[0_12px_30px_-8px_rgba(127,140,141,0.18)]',
        dot: 'bg-level-black',
        label: 'Intégrate',
        text: 'group-hover:text-level-black-dark',
    },
};

export function AfiTimeline({ levels }: { levels: AfiLevelModel[] }) {
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const { t } = useTranslation('afi');

    return (
        <div className="relative">
            {/* Connecting line (vertical on both mobile and desktop) */}
            <div className="absolute left-6 top-0 h-full w-0.5 bg-gradient-to-b from-level-green via-level-yellow to-level-black md:left-1/2 md:w-0.5 md:-translate-x-1/2" />

            <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="show"
                viewport={viewportOnce}
                className="space-y-12 md:space-y-0"
            >
                {levels.map((level, i) => {
                    const style = levelStyles[level.color_token] ?? levelStyles.green;
                    const isEven = i % 2 === 0;

                    return (
                        <motion.div
                            key={level.id}
                            variants={fadeInUp}
                            className={cn(
                                'relative md:grid md:grid-cols-2 md:items-center md:gap-12',
                                i > 0 && 'md:mt-24',
                            )}
                        >
                            {/* Mobile dot */}
                            <div className="absolute left-6 top-0 -translate-x-1/2 md:hidden">
                                <div className={cn('h-4 w-4 rounded-full ring-4 ring-background', style.dot)} />
                            </div>

                            {/* Desktop dot */}
                            <div className="absolute left-1/2 top-12 hidden -translate-x-1/2 md:block">
                                <div className="relative">
                                    <div className={cn('h-5 w-5 rounded-full ring-4 ring-background', style.dot)} />
                                    <div className="absolute inset-0 animate-ping rounded-full opacity-30" style={{ background: style.dot }} />
                                </div>
                            </div>

                            {/* Card wrapped inside Link */}
                            <div className={cn('pl-16 md:pl-0', isEven ? 'md:pr-12 md:text-right' : 'md:col-start-2 md:pl-12')}>
                                <Link href={route('afi.level', level.slug)} className="block group">
                                    <Card className={cn('overflow-hidden border-0 bg-card bg-gradient-to-br transition-all duration-300 ring-1', style.gradient, style.ring)}>
                                        <CardContent className="p-6 md:p-8">
                                            <div className={cn('mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]', i === 0 ? 'text-level-green-dark' : i === 1 ? 'text-level-yellow-dark' : 'text-level-black-dark', isEven && 'md:justify-end')}>
                                                <Sparkles className="h-3.5 w-3.5" />
                                                {t('timeline.eyebrow')} {level.order}
                                            </div>
                                            <h3 className={cn("font-display text-3xl font-bold md:text-4xl transition-colors duration-250", style.text)}>
                                                {locale === 'en' ? level.name_en : level.name_es}
                                            </h3>
                                            <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                                                {locale === 'en' ? level.tagline_en : level.tagline_es}
                                            </p>
                                            <p className="mt-4 text-sm leading-relaxed text-foreground/80 md:text-base">
                                                {locale === 'en' ? level.description_en : level.description_es}
                                            </p>
                                            <div className={cn('mt-6 flex flex-wrap items-center gap-3 text-xs text-muted-foreground', isEven && 'md:justify-end')}>
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1 ring-1 ring-border">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {level.duration_weeks} {t('level.weeks')}
                                                </span>
                                                {level.courses && (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1 ring-1 ring-border">
                                                        <GraduationCap className="h-3.5 w-3.5" />
                                                        {t('level.courseCount', { count: level.courses.length })}
                                                    </span>
                                                )}
                                                <span className={cn('inline-flex items-center gap-1 font-semibold transition-all duration-200 group-hover:gap-2', i === 0 ? 'text-level-green-dark' : i === 1 ? 'text-level-yellow-dark' : 'text-level-black-dark')}>
                                                    {t('level.explore')}
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            </div>

                            {/* Spacer for alternating layout */}
                            {isEven && <div className="hidden md:block" />}
                        </motion.div>
                    );
                })}
            </motion.div>
        </div>
    );
}
