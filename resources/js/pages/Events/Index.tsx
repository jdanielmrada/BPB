import { Head, Link, router, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Calendar, Filter, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/public/SectionTitle';
import { CtaSection } from '@/components/public/CtaSection';
import { EventCard } from '@/components/events/EventCard';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { EventModel } from '@/types';

interface Filters {
    category: string | null;
    status: string | null;
    q: string | null;
}

interface Props {
    events: {
        data: EventModel[];
        next_page_url: string | null;
        prev_page_url: string | null;
        current_page: number;
        last_page: number;
    };
    filters: Filters;
}

const categoryKeys = ['all', 'conference', 'retreat', 'youth', 'family', 'outreach', 'worship'] as const;
const statusKeys = ['all', 'upcoming', 'ongoing', 'past'] as const;

export default function EventsIndex({ events, filters }: Props) {
    const { t } = useTranslation(['events', 'common']);

    const applyFilter = (newFilters: Partial<Filters>) => {
        router.get(route('events.index'), { ...filters, ...newFilters }, { preserveScroll: true, preserveState: true });
    };

    return (
        <PublicLayout>
            <Head title={t('events:meta.title')}>
                <meta name="description" content={t('events:meta.description')} />
            </Head>

            {/* Hero */}
            <section data-nav-theme="light" className="relative isolate overflow-hidden bg-bpb-gradient-hero pt-32 pb-16 text-[var(--hero-text)] md:pt-40 transition-colors duration-300">
                <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-bpb-green/15 blur-3xl" />
                <div className="pointer-events-none absolute -left-20 bottom-10 h-72 w-72 rounded-full bg-bpb-yellow/15 blur-3xl" />
                <div className="container relative mx-auto px-4 lg:px-8">
                    <motion.div
                        initial="hidden"
                        animate="show"
                        variants={staggerContainer}
                        className="max-w-3xl"
                    >
                        <motion.span
                            variants={fadeInUp}
                            className="mb-4 inline-block rounded-full border border-[var(--navbar-border)] bg-[var(--navbar-active-bg)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-bpb-yellow-dark backdrop-blur-sm"
                        >
                            {t('events:hero.eyebrow')}
                        </motion.span>
                        <motion.h1
                            variants={fadeInUp}
                            className="font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-6xl lg:text-7xl"
                        >
                            {t('events:hero.title')}
                        </motion.h1>
                        <motion.p
                            variants={fadeInUp}
                            className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--hero-text)]/80 md:text-lg"
                        >
                            {t('events:hero.subtitle')}
                        </motion.p>
                    </motion.div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[var(--background)] pointer-events-none" />
            </section>

            {/* Filters */}
            <section data-nav-theme="light" className="sticky top-20 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
                <div className="container mx-auto px-4 py-4 lg:px-8">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        {/* Search */}
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                const fd = new FormData(e.currentTarget);
                                applyFilter({ q: (fd.get('q') as string) || null });
                            }}
                            className="relative max-w-xs flex-1"
                        >
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                name="q"
                                defaultValue={filters.q ?? ''}
                                placeholder={t('events:hero.searchPlaceholder')}
                                className="pl-10 pr-10"
                            />
                            {filters.q && (
                                <button
                                    type="button"
                                    onClick={() => applyFilter({ q: null })}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </form>

                        {/* Status filters */}
                        <div className="flex flex-wrap items-center gap-2">
                            {statusKeys.map((s) => (
                                <Button
                                    key={s}
                                    size="sm"
                                    variant={filters.status === s || (s === 'all' && !filters.status) ? 'default' : 'outline'}
                                    onClick={() => applyFilter({ status: s === 'all' ? null : s })}
                                    className={cn('rounded-full', (filters.status === s || (s === 'all' && !filters.status)) && 'bg-foreground text-background')}
                                >
                                    {t(`events:filters.${s}`)}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Category filters */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        {categoryKeys.map((c) => (
                            <Button
                                key={c}
                                size="sm"
                                variant={filters.category === c || (c === 'all' && !filters.category) ? 'default' : 'ghost'}
                                onClick={() => applyFilter({ category: c === 'all' ? null : c })}
                                className={cn(
                                    'h-7 rounded-full px-3 text-xs',
                                    (filters.category === c || (c === 'all' && !filters.category)) && 'bg-foreground text-background',
                                )}
                            >
                                {t(`events:filters.categories.${c}`)}
                            </Button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Events grid */}
            <section data-nav-theme="light" className="py-12 lg:py-16">
                <div className="container mx-auto px-4 lg:px-8">
                    {events.data.length > 0 ? (
                        <motion.div
                            key={`${filters.category}-${filters.status}-${filters.q}`}
                            variants={staggerContainer}
                            initial="hidden"
                            animate="show"
                            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            {events.data.map((event, i) => (
                                <EventCard key={event.id} event={event} index={i} />
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="py-20 text-center"
                        >
                            <Calendar className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
                            <h3 className="font-display text-2xl font-bold">{t('events:empty.title')}</h3>
                            <p className="mt-2 text-muted-foreground">{t('events:empty.body')}</p>
                        </motion.div>
                    )}

                    {events.next_page_url && (
                        <div className="text-center mt-8">
                            <Button onClick={() => router.get(events.next_page_url!, {}, { preserveState: true, preserveScroll: true })}>
                                Cargar más eventos
                            </Button>
                        </div>
                    )}
                </div>
            </section>

            <CtaSection
                title={t('events:cta.title')}
                body={t('events:cta.body')}
                primary={{ label: t('common:actions.contact'), href: route('contact') }}
            />
        </PublicLayout>
    );
}
