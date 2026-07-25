import React, { useState, useEffect, useCallback } from 'react';
import { Head } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Users, GraduationCap, Calendar, Activity, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Stats {
    personas: number;
    afi_estudiantes: number;
    eventos_activos: number;
    nuevos_mes: number;
}

interface Props {
    stats: Stats;
    prevStats: Stats;
}

function DetailModal({ isOpen, onClose, title, icon: Icon, children }: {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    children: React.ReactNode;
}) {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="relative w-full max-w-3xl max-h-[80vh] overflow-y-auto rounded-2xl bg-white shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 sticky top-0 bg-white z-10">
                    <h3 className="font-display text-lg font-bold text-gray-900 flex items-center gap-2">
                        <Icon className="h-5 w-5" />
                        {title}
                    </h3>
                    <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100">
                        <X className="h-5 w-5" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

function PersonasModal({ isOpen, onClose, total }: { isOpen: boolean; onClose: () => void; total: number }) {
    const [personas, setPersonas] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            fetch('/gestor/personas/recent', {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            })
            .then(r => r.json())
            .then(d => setPersonas(d.data || []))
            .finally(() => setLoading(false));
        }
    }, [isOpen]);

    return (
        <DetailModal isOpen={isOpen} onClose={onClose} title={`Directorio — ${total} personas`} icon={Users}>
            <div className="p-6">
                <p className="text-xs text-gray-500 mb-4">Últimas personas registradas</p>
                {loading ? (
                    <div className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" /></div>
                ) : (
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="px-4 py-3">Nombre</th>
                                <th className="px-4 py-3">Cargo</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Teléfono</th>
                                <th className="px-4 py-3">Registro</th>
                            </tr>
                        </thead>
                        <tbody>
                            {personas.map((p: any) => (
                                <tr key={p.id} className="border-b hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-900">{p.nombres} {p.apellidos}</td>
                                    <td className="px-4 py-3">{p.cargo || '—'}</td>
                                    <td className="px-4 py-3">{p.email || '—'}</td>
                                    <td className="px-4 py-3">{p.telefono || '—'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{new Date(p.created_at).toLocaleDateString('es-DO')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </DetailModal>
    );
}

function AfiEstudiantesModal({ isOpen, onClose, total }: { isOpen: boolean; onClose: () => void; total: number }) {
    const [estudiantes, setEstudiantes] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            fetch('/gestor/afi-estudiantes/recent', {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            })
            .then(r => r.json())
            .then(d => setEstudiantes(d.data || []))
            .finally(() => setLoading(false));
        }
    }, [isOpen]);

    return (
        <DetailModal isOpen={isOpen} onClose={onClose} title={`Estudiantes AFI — ${total}`} icon={GraduationCap}>
            <div className="p-6">
                <p className="text-xs text-gray-500 mb-4">Últimos estudiantes inscritos</p>
                {loading ? (
                    <div className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" /></div>
                ) : (
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="px-4 py-3">Estudiante</th>
                                <th className="px-4 py-3">Nivel</th>
                                <th className="px-4 py-3">Cohorte</th>
                                <th className="px-4 py-3">Ingreso</th>
                                <th className="px-4 py-3">Premium</th>
                            </tr>
                        </thead>
                        <tbody>
                            {estudiantes.map((e: any) => (
                                <tr key={e.id} className="border-b hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-900">{e.persona?.nombres} {e.persona?.apellidos}</td>
                                    <td className="px-4 py-3">{e.level?.name_es || '—'}</td>
                                    <td className="px-4 py-3">{e.cohorte?.nombre || '—'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{new Date(e.joined_at).toLocaleDateString('es-DO')}</td>
                                    <td className="px-4 py-3">{e.is_premium ? '★ Premium' : '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </DetailModal>
    );
}

function EventosModal({ isOpen, onClose, total }: { isOpen: boolean; onClose: () => void; total: number }) {
    const [eventos, setEventos] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            fetch('/gestor/eventos/recent', {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            })
            .then(r => r.json())
            .then(d => setEventos(d.data || []))
            .finally(() => setLoading(false));
        }
    }, [isOpen]);

    return (
        <DetailModal isOpen={isOpen} onClose={onClose} title={`Eventos del mes — ${total}`} icon={Calendar}>
            <div className="p-6">
                <p className="text-xs text-gray-500 mb-4">Eventos de este mes</p>
                {loading ? (
                    <div className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" /></div>
                ) : (
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="px-4 py-3">Evento</th>
                                <th className="px-4 py-3">Categoría</th>
                                <th className="px-4 py-3">Fecha</th>
                                <th className="px-4 py-3">Ubicación</th>
                            </tr>
                        </thead>
                        <tbody>
                            {eventos.map((ev: any) => (
                                <tr key={ev.id} className="border-b hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-900">{ev.name_es}</td>
                                    <td className="px-4 py-3">{ev.category}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{new Date(ev.starts_at).toLocaleDateString('es-DO')}</td>
                                    <td className="px-4 py-3">{ev.location}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </DetailModal>
    );
}

function NuevosMesModal({ isOpen, onClose, total }: { isOpen: boolean; onClose: () => void; total: number }) {
    return <PersonasModal isOpen={isOpen} onClose={onClose} total={total} />;
}

export default function Dashboard({ stats, prevStats }: Props) {
    const [activeModal, setActiveModal] = useState<string | null>(null);

    const cards = [
        { key: 'personas', label: 'Total Personas', value: stats.personas.toLocaleString(), icon: Users, color: 'bg-blue-500' },
        { key: 'afi', label: 'Estudiantes AFI', value: stats.afi_estudiantes.toLocaleString(), icon: GraduationCap, color: 'bg-emerald-500' },
        { key: 'eventos', label: 'Eventos del Mes', value: stats.eventos_activos.toLocaleString(), icon: Calendar, color: 'bg-amber-500' },
        { key: 'nuevos', label: 'Nuevos (Mes)', value: stats.nuevos_mes.toLocaleString(), icon: Activity, color: 'bg-purple-500' },
    ];

    return (
        <GestorLayout>
            <Head title="Dashboard - Gestor BPB" />

            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-500 mt-1">Resumen general. Hacé clic en cada tarjeta para ver el detalle.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {cards.map((card) => (
                    <div
                        key={card.key}
                        onClick={() => setActiveModal(card.key)}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center cursor-pointer hover:shadow-md hover:border-blue-200 transition-all group"
                    >
                        <div className={`p-4 rounded-lg ${card.color} text-white mr-4 group-hover:scale-110 transition-transform`}>
                            <card.icon className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">{card.label}</p>
                            <h3 className="text-2xl font-bold text-gray-900">{card.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <PersonasModal isOpen={activeModal === 'personas'} onClose={() => setActiveModal(null)} total={stats.personas} />
            <AfiEstudiantesModal isOpen={activeModal === 'afi'} onClose={() => setActiveModal(null)} total={stats.afi_estudiantes} />
            <EventosModal isOpen={activeModal === 'eventos'} onClose={() => setActiveModal(null)} total={stats.eventos_activos} />
            <NuevosMesModal isOpen={activeModal === 'nuevos'} onClose={() => setActiveModal(null)} total={stats.nuevos_mes} />

            {/* Gráfica comparativa */}
            <ComparisonChart stats={stats} prevStats={prevStats} />
        </GestorLayout>
    );
}

// ── Componente: Gráfica comparativa mes actual vs anterior ──
function ComparisonChart({ stats, prevStats }: { stats: Stats; prevStats: Stats }) {
    const metrics = [
        { key: 'personas' as const, label: 'Total Personas', color: '#3B82F6', icon: '👥' },
        { key: 'afi_estudiantes' as const, label: 'Estudiantes AFI', color: '#10B981', icon: '🎓' },
        { key: 'eventos_activos' as const, label: 'Eventos del Mes', color: '#F59E0B', icon: '📅' },
        { key: 'nuevos_mes' as const, label: 'Nuevos (Mes)', color: '#8B5CF6', icon: '🆕' },
    ];

    const maxValue = Math.max(
        ...metrics.map(m => Math.max(stats[m.key], prevStats[m.key])),
        1
    );

    const pctChange = (curr: number, prev: number) => {
        if (prev === 0) return curr > 0 ? 100 : 0;
        return Math.round(((curr - prev) / prev) * 100);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">Comparativa Mensual</h3>
            <p className="text-xs text-gray-400 mb-6">Mes actual vs mes anterior</p>

            <div className="space-y-6">
                {metrics.map((m) => {
                    const curr = stats[m.key];
                    const prev = prevStats[m.key];
                    const change = pctChange(curr, prev);
                    const currWidth = maxValue > 0 ? (curr / maxValue) * 100 : 0;
                    const prevWidth = maxValue > 0 ? (prev / maxValue) * 100 : 0;
                    const isUp = change > 0;
                    const isNeutral = change === 0;

                    return (
                        <div key={m.key}>
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-sm font-semibold text-gray-700">{m.icon} {m.label}</span>
                                <span className={`text-xs font-bold flex items-center gap-1 ${
                                    isNeutral ? 'text-gray-400' : isUp ? 'text-green-600' : 'text-red-500'
                                }`}>
                                    {isNeutral ? '—' : isUp ? '▲' : '▼'} {Math.abs(change)}%
                                </span>
                            </div>

                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-gray-400 w-16 text-right shrink-0">Actual</span>
                                    <div className="flex-1 h-5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full rounded-full transition-all duration-700 ease-out"
                                            style={{ width: `${currWidth}%`, backgroundColor: m.color, opacity: 0.9 }} />
                                    </div>
                                    <span className="text-xs font-bold text-gray-700 w-10 text-right">{curr}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-gray-400 w-16 text-right shrink-0">Anterior</span>
                                    <div className="flex-1 h-5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full rounded-full transition-all duration-700 ease-out"
                                            style={{ width: `${prevWidth}%`, backgroundColor: m.color, opacity: 0.35 }} />
                                    </div>
                                    <span className="text-xs text-gray-400 w-10 text-right">{prev}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <div className="w-3 h-3 rounded-full bg-blue-500 opacity-90" />
                    Mes actual
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <div className="w-3 h-3 rounded-full bg-blue-500 opacity-35" />
                    Mes anterior
                </div>
            </div>
        </div>
    );
}
