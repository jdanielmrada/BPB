import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin } from 'lucide-react';

import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/public/SectionTitle';
import { CtaSection } from '@/components/public/CtaSection';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { EventModel } from '@/types';

interface Props {
    events: Record<string, EventModel[]>;
    weekStart: string;
    weekEnd: string;
}

const DAY_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const categoryColors: Record<string, string> = {
    conference: 'bg-bpb-yellow/20 text-bpb-yellow-dark',
    retreat: 'bg-bpb-green/15 text-bpb-green-dark',
    youth: 'bg-bpb-lavender/25 text-bpb-lavender-dark',
    family: 'bg-bpb-sky/25 text-bpb-sky-dark',
    outreach: 'bg-bpb-coral/25 text-bpb-coral-dark',
    worship: 'bg-bpb-blush/25 text-bpb-blush-dark',
};

const categoryLabels: Record<string, string> = {
    conference: 'Conferencia',
    retreat: 'Retiro',
    youth: 'Jóvenes',
    family: 'Familia',
    outreach: 'Alcance',
    worship: 'Adoración',
};

function formatTime(dateStr: string): string {
    return new Date(dateStr).toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' });
}

function formatDateRange(start: string, end: string): string {
    const s = new Date(start + 'T00:00:00');
    const e = new Date(end + 'T00:00:00');
    const dayS = s.getDate();
    const dayE = e.getDate();
    const monthS = MONTH_NAMES[s.getMonth()];
    const monthE = MONTH_NAMES[e.getMonth()];
    const yearS = s.getFullYear();
    const yearE = e.getFullYear();

    if (s.getMonth() === e.getMonth() && yearS === yearE) {
        return `${dayS} – ${dayE} ${monthE} ${yearE}`;
    }
    if (yearS === yearE) {
        return `${dayS} ${monthS} – ${dayE} ${monthE} ${yearE}`;
    }
    return `${dayS} ${monthS} ${yearS} – ${dayE} ${monthE} ${yearE}`;
}

function getWeekDays(weekStart: string): Date[] {
    const start = new Date(weekStart + 'T00:00:00');
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(d.getDate() + i);
        return d;
    });
}

function previousWeek(weekStart: string): string {
    const d = new Date(weekStart + 'T00:00:00');
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
}

function nextWeek(weekStart: string): string {
    const d = new Date(weekStart + 'T00:00:00');
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
}

export default function Schedule({ events, weekStart, weekEnd }: Props) {
    const weekDays = getWeekDays(weekStart);

    const navigateToWeek = (dateString: string) => {
        router.get(route('events.schedule', { week: dateString }), { preserveScroll: true, preserveState: true });
    };

    return (
        <PublicLayout>
            <Head title="Horario Semanal - BPB">
                <meta name="description" content="Planificación semanal de eventos de la Iglesia Bendecidos para Bendecir." />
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
                            Planificación
                        </motion.span>
                        <motion.h1
                            variants={fadeInUp}
                            className="font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-6xl lg:text-7xl"
                        >
                            Horario Semanal
                        </motion.h1>
                        <motion.p
                            variants={fadeInUp}
                            className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--hero-text)]/80 md:text-lg"
                        >
                            Consultá la planificación semanal de eventos y actividades de nuestra iglesia.
                        </motion.p>
                    </motion.div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[var(--background)] pointer-events-none" />
            </section>

            {/* Week navigation */}
            <section data-nav-theme="light" className="sticky top-20 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
                <div className="container mx-auto px-4 py-4 lg:px-8 flex items-center justify-center gap-3">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => navigateToWeek(previousWeek(weekStart))}
                        className="rounded-full"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-semibold text-foreground min-w-[200px] text-center">
                        {formatDateRange(weekStart, weekEnd)}
                    </span>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => navigateToWeek(nextWeek(weekStart))}
                        className="rounded-full"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </section>

            {/* Weekly grid */}
            <section data-nav-theme="light" className="py-12 lg:py-16">
                <div className="container mx-auto px-4 lg:px-8">
                    <SectionTitle
                        title="Planificación Semanal"
                        subtitle={`Semana del ${formatDateRange(weekStart, weekEnd)}`}
                        className="mb-10"
                    />

                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={viewportOnce}
                        variants={staggerContainer}
                        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4"
                    >
                        {weekDays.map((day, idx) => {
                            const dateKey = day.toISOString().split('T')[0];
                            const dayEvents = events[dateKey] ?? [];
                            const dayNum = day.getDate();
                            const monthAbbr = MONTH_NAMES[day.getMonth()];

                            return (
                                <motion.div
                                    key={idx}
                                    variants={fadeInUp}
                                    className="flex flex-col rounded-xl border border-border/60 bg-card overflow-hidden"
                                >
                                    <div className="bg-muted/40 px-3 py-2.5 border-b border-border/40 text-center">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            {DAY_SHORT[idx]} {dayNum}
                                        </p>
                                    </div>
                                    <div className="flex-1 p-2 space-y-2 min-h-[200px]">
                                        {dayEvents.length === 0 ? (
                                            <div className="flex items-center justify-center h-24 text-xs text-muted-foreground/50">
                                                Sin eventos
                                            </div>
                                        ) : (
                                            dayEvents.map((evento) => (
                                                <Link
                                                    key={evento.id}
                                                    href={route('events.show', evento.slug)}
                                                    className="block rounded-lg border border-border/60 bg-background p-2.5 hover:shadow-md hover:border-bpb-green/40 transition-all group"
                                                >
                                                    <span
                                                        className={cn(
                                                            'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold mb-1.5',
                                                            categoryColors[evento.category] ?? 'bg-gray-100 text-gray-600'
                                                        )}
                                                    >
                                                        {categoryLabels[evento.category] ?? evento.category}
                                                    </span>
                                                    <p className="text-xs font-semibold leading-tight line-clamp-2 group-hover:text-bpb-green-dark transition-colors">
                                                        {evento.name_es}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-muted-foreground">
                                                        <span className="inline-flex items-center gap-0.5">
                                                            <Clock className="h-2.5 w-2.5" />
                                                            {formatTime(evento.starts_at)}
                                                        </span>
                                                        <span className="inline-flex items-center gap-0.5 truncate">
                                                            <MapPin className="h-2.5 w-2.5 shrink-0" />
                                                            <span className="truncate">{evento.location}</span>
                                                        </span>
                                                    </div>
                                                </Link>
                                            ))
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </div>
            </section>

            <CtaSection
                title="¿Buscás todos los eventos?"
                body="Explorá el calendario completo de eventos y actividades de nuestra iglesia."
                primary={{ label: 'Ver todos los eventos', href: route('events.index') }}
            />
        </PublicLayout>
    );
}
