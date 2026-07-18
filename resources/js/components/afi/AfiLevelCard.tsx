import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Clock, Users } from 'lucide-react';
import { motion, type Variants } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { AfiLevelModel } from '@/types';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';

const colorMap: Record<AfiLevelModel['color_token'], { bg: string; ring: string; text: string; chip: string }> = {
    green: {
        bg: 'from-level-green/12 via-level-green/5 to-level-green/2 dark:from-level-green/8 dark:via-level-green/3 dark:to-level-green/1',
        ring: 'ring-level-green/30 hover:ring-level-green/50 shadow-[0_4px_20px_-4px_rgba(141,174,132,0.08)] hover:shadow-[0_12px_30px_-8px_rgba(141,174,132,0.2)]',
        text: 'text-level-green-dark',
        chip: 'bg-level-green/12 text-level-green-dark border-level-green/25',
    },
    yellow: {
        bg: 'from-level-yellow/15 via-level-yellow/6 to-level-yellow/2 dark:from-level-yellow/10 dark:via-level-yellow/3 dark:to-level-yellow/1',
        ring: 'ring-level-yellow/40 hover:ring-level-yellow/60 shadow-[0_4px_20px_-4px_rgba(228,197,110,0.1)] hover:shadow-[0_12px_30px_-8px_rgba(228,197,110,0.25)]',
        text: 'text-level-yellow-dark',
        chip: 'bg-level-yellow/15 text-level-yellow-dark border-level-yellow/30',
    },
    black: {
        bg: 'from-level-black/12 via-level-black/4 to-level-black/2 dark:from-level-black/8 dark:via-level-black/2 dark:to-level-black/1',
        ring: 'ring-level-black/25 hover:ring-level-black/45 shadow-[0_4px_20px_-4px_rgba(127,140,141,0.06)] hover:shadow-[0_12px_30px_-8px_rgba(127,140,141,0.18)]',
        text: 'text-level-black-dark',
        chip: 'bg-level-black/12 text-level-black-dark border-level-black/25',
    },
};

export function AfiLevelCard({ level, index = 0, variant = 'full' }: { level: AfiLevelModel; index?: number; variant?: 'full' | 'compact' }) {
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const { t } = useTranslation('afi');
    const colors = colorMap[level.color_token];

    const item: Variants = {
        ...fadeInUp,
        show: {
            ...fadeInUp.show,
            transition: { ...(fadeInUp.show as { transition?: object }).transition, delay: index * 0.1 },
        },
    };

    return (
        <motion.div variants={item} whileHover={{ y: -6 }} className="group h-full">
            <Link href={route('afi.level', level.slug)} className="block h-full">
                <Card
                    className={cn(
                        'relative h-full overflow-hidden border-0 bg-card bg-gradient-to-br transition-all duration-300 ring-1',
                        colors.bg,
                        colors.ring,
                    )}
                >
                    <div
                        className={cn(
                            'absolute -right-16 -top-16 h-40 w-40 rounded-full blur-2xl opacity-60 transition group-hover:opacity-100',
                            level.color_token === 'green' && 'bg-level-green/30',
                            level.color_token === 'yellow' && 'bg-level-yellow/40',
                            level.color_token === 'black' && 'bg-level-black/30',
                        )}
                    />
                    <CardContent className="relative flex h-full flex-col p-6 md:p-8">
                        <div className="mb-4 flex items-start justify-between">
                            <Badge variant="outline" className={cn('border font-semibold tracking-wide', colors.chip)}>
                                {t('common:loading') === 'Loading...' ? 'Nivel' : 'Level'} {level.order}
                            </Badge>
                            <span className={cn('font-display text-5xl font-bold opacity-10', colors.text)}>
                                0{level.order}
                            </span>
                        </div>

                        <h3 className={cn('font-display text-2xl font-bold md:text-3xl transition-colors duration-250', colors.text)}>
                            {locale === 'en' ? level.name_en : level.name_es}
                        </h3>
                        <p className="mt-1 text-sm font-medium uppercase tracking-wide text-muted-foreground">
                            {locale === 'en' ? level.tagline_en : level.tagline_es}
                        </p>

                        {variant === 'full' && (
                            <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground/80">
                                {locale === 'en' ? level.description_en : level.description_es}
                            </p>
                        )}

                        <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {level.duration_weeks} {t('level.weeks')}
                            </span>
                            {level.courses && (
                                <span className="inline-flex items-center gap-1">
                                    <Users className="h-3.5 w-3.5" />
                                    {t('level.courseCount', { count: level.courses.length })}
                                </span>
                            )}
                        </div>

                        <div
                            className={cn('mt-6 inline-flex w-fit items-center gap-1 text-sm font-semibold transition-all duration-200 group-hover:gap-2', colors.text)}
                        >
                            {t('level.explore')}
                            <ArrowRight className="h-4 w-4" />
                        </div>
                    </CardContent>
                </Card>
            </Link>
        </motion.div>
    );
}

export function AfiLevelGrid({ levels }: { levels: AfiLevelModel[] }) {
    return (
        <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="grid gap-6 md:grid-cols-3"
        >
            {levels.map((level, i) => (
                <AfiLevelCard key={level.id} level={level} index={i} />
            ))}
        </motion.div>
    );
}
