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
        bg: 'from-bpb-green/20 via-bpb-green/5 to-transparent',
        ring: 'ring-bpb-green/30 hover:ring-bpb-green/60',
        text: 'text-bpb-green-dark',
        chip: 'bg-bpb-green/15 text-bpb-green-dark border-bpb-green/30',
    },
    yellow: {
        bg: 'from-bpb-yellow/25 via-bpb-yellow/5 to-transparent',
        ring: 'ring-bpb-yellow/40 hover:ring-bpb-yellow/70',
        text: 'text-bpb-yellow-dark',
        chip: 'bg-bpb-yellow/20 text-bpb-yellow-dark border-bpb-yellow/40',
    },
    black: {
        bg: 'from-bpb-black/10 via-bpb-black/3 to-transparent',
        ring: 'ring-bpb-black/15 hover:ring-bpb-black/30',
        text: 'text-foreground',
        chip: 'bg-foreground/10 text-foreground border-foreground/20',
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
                        'relative h-full overflow-hidden border-0 bg-card bg-gradient-to-br shadow-md transition-all duration-300 ring-1',
                        colors.bg,
                        colors.ring,
                    )}
                >
                    <div
                        className={cn(
                            'absolute -right-16 -top-16 h-40 w-40 rounded-full blur-2xl opacity-60 transition group-hover:opacity-100',
                            level.color_token === 'green' && 'bg-bpb-green/30',
                            level.color_token === 'yellow' && 'bg-bpb-yellow/40',
                            level.color_token === 'black' && 'bg-foreground/10',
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
