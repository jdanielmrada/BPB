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
        gradient: 'from-bpb-green/30 via-bpb-green/5',
        ring: 'ring-bpb-green/40',
        dot: 'bg-bpb-green',
        label: 'Afírmate',
        text: 'group-hover:text-bpb-green-dark',
    },
    yellow: {
        gradient: 'from-bpb-yellow/40 via-bpb-yellow/10',
        ring: 'ring-bpb-yellow/50',
        dot: 'bg-bpb-yellow',
        label: 'Fórmate',
        text: 'group-hover:text-bpb-yellow-dark',
    },
    black: {
        gradient: 'from-foreground/15 via-foreground/5',
        ring: 'ring-foreground/20',
        dot: 'bg-foreground',
        label: 'Intégrate',
        text: 'group-hover:text-foreground',
    },
};

export function AfiTimeline({ levels }: { levels: AfiLevelModel[] }) {
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const { t } = useTranslation('afi');

    return (
        <div className="relative">
            {/* Connecting line (vertical on both mobile and desktop) */}
            <div className="absolute left-6 top-0 h-full w-0.5 bg-gradient-to-b from-bpb-green via-bpb-yellow to-foreground/30 md:left-1/2 md:w-0.5 md:-translate-x-1/2" />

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
                                    <Card className={cn('overflow-hidden border-0 bg-gradient-to-br shadow-md transition-all duration-300 ring-1 group-hover:shadow-lg group-hover:ring-2', style.gradient, 'to-transparent', style.ring)}>
                                        <CardContent className="p-6 md:p-8">
                                            <div className={cn('mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]', i === 0 ? 'text-bpb-green-dark' : i === 1 ? 'text-bpb-yellow-dark' : 'text-foreground/80', isEven && 'md:justify-end')}>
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
                                                <span className={cn('inline-flex items-center gap-1 font-semibold transition-all duration-200 group-hover:gap-2', i === 0 ? 'text-bpb-green-dark' : i === 1 ? 'text-bpb-yellow-dark' : 'text-foreground/80')}>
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
