import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Clock, MapPin, Share2, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { EventCard } from '@/components/events/EventCard';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import { cn, formatDate, formatTime } from '@/lib/utils';
import type { EventModel } from '@/types';

interface Props {
    event: EventModel;
    related: EventModel[];
    cancelled?: boolean;
}

const categoryColors: Record<string, string> = {
    conference: 'bg-bpb-yellow/20 text-bpb-yellow-dark border-bpb-yellow/40',
    retreat: 'bg-bpb-green/15 text-bpb-green-dark border-bpb-green/40',
    youth: 'bg-bpb-lavender/25 text-bpb-lavender-dark border-bpb-lavender/40',
    family: 'bg-bpb-sky/25 text-bpb-sky-dark border-bpb-sky/40',
    outreach: 'bg-bpb-coral/25 text-bpb-coral-dark border-bpb-coral/40',
    worship: 'bg-bpb-blush/25 text-bpb-blush-dark border-bpb-blush/40',
};

export default function EventShow({ event, related, cancelled = false }: Props) {
    const { t } = useTranslation(['events', 'common']);
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';

    return (
        <PublicLayout>
            <Head title={`${locale === 'en' ? event.name_en : event.name_es} | ${t('events:meta.title')}`}>
                <meta name="description" content={(locale === 'en' ? event.excerpt_en : event.excerpt_es) ?? undefined} />
            </Head>

            {cancelled && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <p className="text-red-700 font-medium">Este evento ha sido cancelado</p>
                </div>
            )}

            {/* Hero */}
            <section data-nav-theme="light" className="relative isolate overflow-hidden bg-bpb-gradient-hero pt-28 pb-16 text-[var(--hero-text)] md:pt-36 transition-colors duration-300">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(148,148,148,0.15),transparent_50%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(51,51,51,0.08),transparent_50%)]" />

                <div className="container relative mx-auto px-4 lg:px-8">
                    <Link
                        href={route('events.index')}
                        className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--hero-text)]/70 transition hover:text-[var(--hero-text)]"
                    >
                        <ArrowLeft className="h-4 w-4" /> {t('events:detail.back')}
                    </Link>

                    <motion.div
                        initial="hidden"
                        animate="show"
                        variants={staggerContainer}
                        className="max-w-4xl"
                    >
                        <motion.div variants={fadeInUp} className="mb-4 flex flex-wrap items-center gap-3">
                            <Badge variant="outline" className={cn('border font-bold tracking-wide', categoryColors[event.category])}>
                                {t(`events:filters.categories.${event.category}`)}
                            </Badge>
                        </motion.div>
                        <motion.h1
                            variants={fadeInUp}
                            className="font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-5xl lg:text-6xl"
                        >
                            {locale === 'en' ? event.name_en : event.name_es}
                        </motion.h1>
                        {(locale === 'en' ? event.excerpt_en : event.excerpt_es) && (
                            <motion.p
                                variants={fadeInUp}
                                className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--hero-text)]/80 md:text-lg"
                            >
                                {locale === 'en' ? event.excerpt_en : event.excerpt_es}
                            </motion.p>
                        )}

                        <motion.div
                            variants={fadeInUp}
                            className="mt-8 grid gap-3 sm:grid-cols-3"
                        >
                            <div className="flex items-center gap-3 rounded-xl border border-[var(--navbar-border)] bg-[var(--navbar-active-bg)] p-3 backdrop-blur-sm">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-bpb-yellow/20">
                                    <Calendar className="h-4 w-4 text-bpb-yellow-dark" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--hero-text)]/60">{t('events:detail.date')}</p>
                                    <p className="text-sm font-semibold">{formatDate(event.starts_at, locale)}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-xl border border-[var(--navbar-border)] bg-[var(--navbar-active-bg)] p-3 backdrop-blur-sm">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-bpb-green/20">
                                    <Clock className="h-4 w-4 text-bpb-green-dark" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--hero-text)]/60">{t('events:detail.time')}</p>
                                    <p className="text-sm font-semibold">{formatTime(event.starts_at, locale)}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-xl border border-[var(--navbar-border)] bg-[var(--navbar-active-bg)] p-3 backdrop-blur-sm">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-bpb-yellow/20">
                                    <MapPin className="h-4 w-4 text-bpb-yellow-dark" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--hero-text)]/60">{t('events:detail.location')}</p>
                                    <p className="text-sm font-semibold">{event.location}</p>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Content */}
            <section data-nav-theme="light" className="py-16 lg:py-20">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            {(locale === 'en' ? event.description_en : event.description_es) && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={viewportOnce}
                                >
                                    <h2 className="mb-4 font-display text-2xl font-bold">{t('events:detail.about')}</h2>
                                    <div className="prose prose-base max-w-none whitespace-pre-line text-muted-foreground">
                                        {locale === 'en' ? event.description_en : event.description_es}
                                    </div>
                                </motion.div>
                            )}

                            {(locale === 'en' ? event.agenda_en : event.agenda_es) && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={viewportOnce}
                                    className="mt-10"
                                >
                                    <h2 className="mb-4 font-display text-2xl font-bold">{t('events:detail.agenda')}</h2>
                                    <Card>
                                        <CardContent className="whitespace-pre-line p-6 text-sm text-muted-foreground">
                                            {locale === 'en' ? event.agenda_en : event.agenda_es}
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            )}

                            {(locale === 'en' ? event.speakers_en : event.speakers_es) && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={viewportOnce}
                                    className="mt-10"
                                >
                                    <h2 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold">
                                        <Users className="h-5 w-5 text-bpb-yellow-dark" />
                                        {t('events:detail.speakers')}
                                    </h2>
                                    <Card>
                                        <CardContent className="whitespace-pre-line p-6 text-sm text-muted-foreground">
                                            {locale === 'en' ? event.speakers_en : event.speakers_es}
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            )}
                        </div>

                        {/* Sidebar */}
                        <aside>
                            <Card className="sticky top-32 overflow-hidden bg-card text-foreground border border-foreground/10 dark:border-0 dark:bg-bpb-gradient-dark dark:text-white shadow-xl">
                                <CardContent className="p-6">
                                    <h3 className="font-display text-lg font-bold">{t('events:detail.register')}</h3>
                                    <p className="mt-1 text-sm text-muted-foreground dark:text-white/70">
                                        {locale === 'es' ? 'Cupos limitados. Reserva tu lugar.' : 'Limited spots. Reserve your place.'}
                                    </p>
                                    <Button asChild size="lg" className="mt-4 w-full rounded-full bg-bpb-yellow text-black hover:bg-bpb-yellow-dark">
                                        <Link href={route('contact')}>{t('events:detail.register')}</Link>
                                    </Button>
                                    <div className="my-4 h-px bg-foreground/10 dark:bg-white/10" />
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="w-full justify-start gap-2 text-foreground hover:bg-foreground/5 dark:text-white dark:hover:bg-white/10 dark:hover:text-white"
                                        onClick={() => {
                                            if (navigator.share) {
                                                navigator.share({ title: locale === 'en' ? event.name_en : event.name_es, url: window.location.href }).catch(() => {});
                                            } else {
                                                navigator.clipboard?.writeText(window.location.href);
                                            }
                                        }}
                                    >
                                        <Share2 className="h-4 w-4" /> {t('events:detail.share')}
                                    </Button>
                                </CardContent>
                            </Card>
                        </aside>
                    </div>
                </div>
            </section>

            {/* Related */}
            {related.length > 0 && (
                <section data-nav-theme="light" className="bg-bpb-cream py-20">
                    <div className="container mx-auto px-4 lg:px-8">
                        <h2 className="mb-8 font-display text-2xl font-bold md:text-3xl">
                            {t('common:actions.seeAllEvents')}
                        </h2>
                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="show"
                            viewport={viewportOnce}
                            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            {related.map((e, i) => (
                                <EventCard key={e.id} event={e} index={i} />
                            ))}
                        </motion.div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
