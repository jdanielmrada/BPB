import { Link, usePage } from '@inertiajs/react';
import { Calendar, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { EventModel } from '@/types';
import { fadeInUp, viewportOnce } from '@/lib/motion';
import { cn, formatDate, formatTime } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

const categoryColors: Record<string, string> = {
    conference: 'bg-bpb-yellow/20 text-bpb-yellow-dark border-bpb-yellow/40',
    retreat: 'bg-bpb-green/15 text-bpb-green-dark border-bpb-green/40',
    youth: 'bg-bpb-lavender/25 text-bpb-lavender-dark border-bpb-lavender/40',
    family: 'bg-bpb-sky/25 text-bpb-sky-dark border-bpb-sky/40',
    outreach: 'bg-bpb-coral/25 text-bpb-coral-dark border-bpb-coral/40',
    worship: 'bg-bpb-blush/25 text-bpb-blush-dark border-bpb-blush/40',
};

function statusOf(e: EventModel): 'upcoming' | 'ongoing' | 'past' {
    const now = Date.now();
    if (new Date(e.starts_at).getTime() > now) return 'upcoming';
    if (e.ends_at && new Date(e.ends_at).getTime() < now) return 'past';
    return 'ongoing';
}

export function EventCard({ event, index = 0, featured = false }: { event: EventModel; index?: number; featured?: boolean }) {
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const { t } = useTranslation('events');

    const status = statusOf(event);
    const statusKey = status as 'upcoming' | 'ongoing' | 'past';
    const statusColor: Record<typeof statusKey, string> = {
        upcoming: 'bg-bpb-yellow text-black',
        ongoing: 'bg-bpb-green text-white',
        past: 'bg-muted text-muted-foreground',
    };

    const date = new Date(event.starts_at);
    const day = date.getDate();
    const month = new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', { month: 'short' }).format(date);

    return (
        <motion.div variants={fadeInUp} whileHover={{ y: -6 }} className="h-full">
            <Link href={route('events.show', event.slug)} className="block h-full group">
                <Card className={cn(
                    'relative h-full overflow-hidden border-border/60 bg-card transition-all hover:border-bpb-green/40 hover:shadow-xl',
                    featured && 'ring-1 ring-bpb-yellow/30',
                )}>
                    {/* Date badge */}
                    <div className="absolute right-4 top-4 z-10 flex flex-col items-center justify-center rounded-xl bg-card/95 px-3 py-2 text-center shadow-md ring-1 ring-border backdrop-blur">
                        <span className="font-display text-2xl font-bold leading-none text-foreground">{day}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-bpb-yellow-dark">{month}</span>
                    </div>

                    {/* Status pill */}
                    <div className="absolute left-4 top-4 z-10">
                        <span className={cn('rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider', statusColor[statusKey])}>
                            {t(`filters.${statusKey}`)}
                        </span>
                    </div>

                    {/* Visual header */}
                    <div className="relative h-44 overflow-hidden bg-gradient-to-br from-bpb-gradient-dark via-bpb-green/20 to-bpb-yellow/20">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(247,223,144,0.4),transparent_50%)]" />
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(165,200,156,0.3),transparent_50%)]" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Calendar className="h-20 w-20 text-white/10 transition group-hover:scale-110 group-hover:text-white/20" />
                        </div>
                    </div>

                    <CardContent className="flex h-full flex-col p-5">
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className={cn('text-[10px] font-bold uppercase tracking-wider', categoryColors[event.category])}>
                                {t(`filters.categories.${event.category}`)}
                            </Badge>
                        </div>

                        <h3 className="font-display text-xl font-bold leading-tight transition group-hover:text-bpb-green-dark text-foreground">
                            {locale === 'en' ? event.name_en : event.name_es}
                        </h3>
                        <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
                            {locale === 'en' ? event.excerpt_en : event.excerpt_es}
                        </p>

                        <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                            <p className="flex items-center gap-2">
                                <Calendar className="h-3.5 w-3.5 shrink-0 text-bpb-yellow-dark" />
                                {formatDate(event.starts_at, locale)} · {formatTime(event.starts_at, locale)}
                            </p>
                            <p className="flex items-center gap-2">
                                <MapPin className="h-3.5 w-3.5 shrink-0 text-bpb-yellow-dark" />
                                <span className="truncate">{event.location}</span>
                            </p>
                        </div>

                        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-bpb-green-dark transition-all duration-200 group-hover:gap-2">
                            {t('card.viewDetails')} →
                        </span>
                    </CardContent>
                </Card>
            </Link>
        </motion.div>
    );
}
