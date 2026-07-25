import { Head, Link, router } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Evento {
    id: number;
    slug: string;
    name_es: string;
    name_en: string;
    category: string;
    starts_at: string;
    ends_at: string | null;
    location: string;
    deleted_at: string | null;
}

interface Props {
    events: Record<string, Evento[]>;
    weekStart: string;
    weekEnd: string;
}

const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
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
    const s = new Date(start);
    const e = new Date(end);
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

export default function Horario({ events, weekStart, weekEnd }: Props) {
    const weekDays = getWeekDays(weekStart);

    const navigateToWeek = (dateString: string) => {
        router.get(route('gestor.eventos.horario', { week: dateString }));
    };

    return (
        <GestorLayout>
            <Head title="Planificación Semanal - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Calendar className="h-6 w-6 text-blue-600" />
                        Planificación Semanal
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {formatDateRange(weekStart, weekEnd)}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => navigateToWeek(previousWeek(weekStart))}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-medium text-gray-700 min-w-[180px] text-center">
                        {formatDateRange(weekStart, weekEnd)}
                    </span>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => navigateToWeek(nextWeek(weekStart))}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-3">
                {weekDays.map((day, idx) => {
                    const dateKey = day.toISOString().split('T')[0];
                    const dayEvents = events[dateKey] ?? [];
                    const dayNum = day.getDate();
                    const monthAbbr = MONTH_NAMES[day.getMonth()];

                    return (
                        <div key={idx} className="flex flex-col min-h-[300px]">
                            <div className="text-center mb-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    {DAY_NAMES[idx]}
                                </p>
                                <p className="text-sm font-bold text-gray-700">
                                    {dayNum} {monthAbbr}
                                </p>
                            </div>

                            <Card className="flex-1 bg-gray-50/50 border-gray-100">
                                <CardContent className="p-2 h-full">
                                    {dayEvents.length === 0 ? (
                                        <div className="flex items-center justify-center h-32 text-xs text-gray-400">
                                            Sin eventos
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {dayEvents.map((evento) => (
                                                <Link
                                                    key={evento.id}
                                                    href={route('gestor.eventos.show', evento.id)}
                                                    className="block rounded-lg bg-white border border-gray-200 p-2.5 hover:shadow-md hover:border-blue-200 transition-all group"
                                                >
                                                    <div className="flex items-center gap-1.5 mb-1.5">
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold',
                                                                categoryColors[evento.category] ?? 'bg-gray-100 text-gray-600'
                                                            )}
                                                        >
                                                            {categoryLabels[evento.category] ?? evento.category}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs font-semibold text-gray-900 leading-tight line-clamp-2 group-hover:text-blue-700 transition-colors">
                                                        {evento.name_es}
                                                    </p>
                                                    <div className="flex items-center gap-3 mt-1.5 text-[10px] text-gray-500">
                                                        <span className="inline-flex items-center gap-1">
                                                            <Clock className="h-3 w-3" />
                                                            {formatTime(evento.starts_at)}
                                                            {evento.ends_at && ` – ${formatTime(evento.ends_at)}`}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 truncate">
                                                            <MapPin className="h-3 w-3 shrink-0" />
                                                            <span className="truncate">{evento.location}</span>
                                                        </span>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    );
                })}
            </div>
        </GestorLayout>
    );
}
