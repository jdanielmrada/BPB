import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Users, UserCheck, UserX, BarChart3, User, UserPlus, Loader2 } from 'lucide-react';
import StatDetailModal, { StatDetailType } from './Partials/StatDetailModal';
import AssignTutorModal, { PastorOption } from './Partials/AssignTutorModal';

interface StatCard {
    label: string;
    value: number;
    icon: typeof Users;
    color: string;
    bg: string;
    type: StatDetailType;
    modalTitle: string;
}

interface TopTutor {
    id: number;
    nombres: string;
    apellidos: string;
    cargo: string | null;
    discipulos_count: number;
}

interface PersonaSinTutor {
    id: number;
    nombres: string;
    apellidos: string;
    cargo: string | null;
}

interface DashboardProps {
    stats: {
        totalPersonas: number;
        conTutor: number;
        sinTutor: number;
        tutoresActivos: number;
    };
    topTutores: TopTutor[];
    sinTutorList: PersonaSinTutor[];
    pastores: PastorOption[];
}

export default function Dashboard({ stats, topTutores, sinTutorList, pastores }: DashboardProps) {
    const [detailModal, setDetailModal] = useState<{
        type: StatDetailType;
        title: string;
    } | null>(null);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [assigningPersonaId, setAssigningPersonaId] = useState<number | null>(null);
    const [inlineError, setInlineError] = useState<string | null>(null);

    const handleInlineAssign = async (personaId: number, tutorId: string) => {
        if (!tutorId) return;
        setAssigningPersonaId(personaId);
        setInlineError(null);
        try {
            const response = await fetch(route('gestor.discipulado.assign'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null)
                            ?.content ?? '',
                },
                body: JSON.stringify({
                    persona_id: personaId,
                    tutor_id: Number(tutorId),
                }),
            });
            if (!response.ok) {
                let message = `Error ${response.status}: no se pudo asignar el tutor.`;
                try {
                    const data = await response.json();
                    if (data && typeof data.message === 'string') {
                        message = data.message;
                    } else if (data && data.errors) {
                        const first = Object.values(data.errors).flat()[0];
                        if (typeof first === 'string') message = first;
                    }
                } catch {
                    // keep generic message
                }
                throw new Error(message);
            }
            router.reload();
        } catch (err) {
            setInlineError((err as Error).message || 'Error desconocido al asignar.');
        } finally {
            setAssigningPersonaId(null);
        }
    };

    const statCards: StatCard[] = [
        { label: 'Total Personas', value: stats.totalPersonas, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', type: 'total', modalTitle: 'Todas las Personas' },
        { label: 'Con Tutor', value: stats.conTutor, icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50', type: 'con-tutor', modalTitle: 'Personas con Tutor' },
        { label: 'Sin Tutor', value: stats.sinTutor, icon: UserX, color: 'text-amber-600', bg: 'bg-amber-50', type: 'sin-tutor', modalTitle: 'Personas sin Tutor' },
        { label: 'Tutores Activos', value: stats.tutoresActivos, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50', type: 'tutores-activos', modalTitle: 'Tutores Activos' },
    ];

    const maxDisciples = topTutores.length > 0
        ? Math.max(...topTutores.map((t) => t.discipulos_count))
        : 0;

    return (
        <GestorLayout>
            <Head title="Discipulado - Gestor BPB" />

            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Panel de Discipulado</h1>
                <p className="text-gray-500 mt-1">
                    Seguimiento de asignaciones pastorales y discípulos bajo cuidado espiritual.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statCards.map((card) => (
                    <button
                        key={card.label}
                        type="button"
                        onClick={() => setDetailModal({ type: card.type, title: card.modalTitle })}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center cursor-pointer hover:shadow-md hover:border-gray-200 transition-all text-left w-full"
                        aria-label={`Ver detalle de ${card.label}`}
                    >
                        <div className={`p-3 rounded-lg ${card.bg} ${card.color} mr-4`}>
                            <card.icon className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">{card.label}</p>
                            <h3 className="text-2xl font-bold text-gray-900">{card.value.toLocaleString()}</h3>
                        </div>
                    </button>
                ))}
            </div>

            {/* Top Tutores Chart + Sin Tutor List */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
                {/* Top Tutores — Bar chart */}
                <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <BarChart3 className="h-5 w-5 text-indigo-500" />
                        <h2 className="text-lg font-semibold text-gray-800">Tutores con más discípulos</h2>
                    </div>

                    {topTutores.length === 0 ? (
                        <div className="flex items-center justify-center py-12 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                            <p>Aún no hay asignaciones pastorales registradas.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {topTutores.map((tutor) => {
                                const widthPct = maxDisciples > 0
                                    ? (tutor.discipulos_count / maxDisciples) * 100
                                    : 0;
                                return (
                                    <div key={tutor.id} className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className="font-medium text-gray-800 truncate">
                                                    {tutor.nombres} {tutor.apellidos}
                                                </span>
                                                {tutor.cargo && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                                                        {tutor.cargo}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="font-bold text-gray-700 ml-2 shrink-0">
                                                {tutor.discipulos_count}
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-green-500 to-indigo-500 transition-all"
                                                style={{ width: `${widthPct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Personas sin tutor */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2 min-w-0">
                            <UserX className="h-5 w-5 text-amber-500 shrink-0" />
                            <h2 className="text-lg font-semibold text-gray-800 truncate">
                                Personas sin tutor asignado
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={() => setAssignModalOpen(true)}
                            disabled={pastores.length === 0}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
                            title={pastores.length === 0 ? 'No hay tutores disponibles' : 'Asignar tutor en lote'}
                        >
                            <UserPlus className="h-3.5 w-3.5" />
                            Asignar Tutor
                        </button>
                    </div>

                    {inlineError && (
                        <div className="mb-3 flex items-start gap-2 p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
                            <span className="font-medium">Error:</span>
                            <span>{inlineError}</span>
                            <button
                                type="button"
                                onClick={() => setInlineError(null)}
                                className="ml-auto text-red-500 hover:text-red-700 text-xs font-medium"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    {sinTutorList.length === 0 ? (
                        <div className="flex items-center justify-center py-12 text-gray-500 bg-green-50 rounded-lg border border-dashed border-green-200">
                            <p>¡Todas las personas tienen tutor asignado! 🎉</p>
                        </div>
                    ) : (
                        <div className="overflow-y-auto max-h-[400px] pr-1 scrollbar-thin">
                            <table className="w-full text-sm text-left text-gray-600">
                                <thead className="text-xs text-gray-500 uppercase bg-gray-50 sticky top-0">
                                    <tr>
                                        <th className="px-3 py-2 font-medium">Nombre</th>
                                        <th className="px-3 py-2 font-medium">Cargo</th>
                                        <th className="px-3 py-2 font-medium text-right">Asignar</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sinTutorList.map((p) => {
                                        const isRowLoading = assigningPersonaId === p.id;
                                        return (
                                            <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                                                <td className="px-3 py-2">
                                                    <div className="flex items-center gap-2">
                                                        <User className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                        <span className="text-sm font-medium text-gray-800">
                                                            {p.nombres} {p.apellidos}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2">
                                                    {p.cargo ? (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                            {p.cargo}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-gray-400 italic">Ninguno</span>
                                                    )}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {isRowLoading && (
                                                            <Loader2 className="h-3.5 w-3.5 text-indigo-500 animate-spin shrink-0" />
                                                        )}
                                                        <select
                                                            aria-label={`Asignar tutor a ${p.nombres} ${p.apellidos}`}
                                                            disabled={isRowLoading || pastores.length === 0}
                                                            defaultValue=""
                                                            onChange={(e) => {
                                                                const v = e.target.value;
                                                                // Reset the select so the same value can be re-picked.
                                                                e.currentTarget.value = '';
                                                                if (v) handleInlineAssign(p.id, v);
                                                            }}
                                                            className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed max-w-[160px]"
                                                        >
                                                            <option value="" disabled>
                                                                {pastores.length === 0 ? 'Sin tutores' : 'Seleccionar…'}
                                                            </option>
                                                            {pastores.map((t) => (
                                                                <option key={t.id} value={t.id}>
                                                                    {t.nombres} {t.apellidos}
                                                                    {t.cargo ? ` — ${t.cargo}` : ''}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick link back to Personas */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-800">Gestionar personas</p>
                    <p className="text-xs text-gray-500">
                        Para editar datos personales o cambiar el tutor de una persona que ya tiene uno asignado, ábrela desde el directorio.
                    </p>
                </div>
                <Link
                    href={route('gestor.personas.index')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-md transition-colors"
                >
                    <Users className="h-4 w-4" />
                    Ir a Personas
                </Link>
            </div>

            {detailModal && (
                <StatDetailModal
                    type={detailModal.type}
                    title={detailModal.title}
                    open={true}
                    onClose={() => setDetailModal(null)}
                />
            )}

            <AssignTutorModal
                pastores={pastores}
                open={assignModalOpen}
                onClose={() => setAssignModalOpen(false)}
                onAssigned={() => router.reload()}
            />
        </GestorLayout>
    );
}
