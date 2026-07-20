import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Users, UserCheck, UserX, BarChart3, User } from 'lucide-react';
import StatDetailModal, { StatDetailType } from './Partials/StatDetailModal';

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
}

export default function Dashboard({ stats, topTutores, sinTutorList }: DashboardProps) {
    const [detailModal, setDetailModal] = useState<{
        type: StatDetailType;
        title: string;
    } | null>(null);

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
            <Head title="Tutoriado - Gestor BPB" />

            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Panel de Tutoriado</h1>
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
                    <div className="flex items-center gap-2 mb-4">
                        <UserX className="h-5 w-5 text-amber-500" />
                        <h2 className="text-lg font-semibold text-gray-800">Personas sin tutor asignado</h2>
                    </div>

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
                                    </tr>
                                </thead>
                                <tbody>
                                    {sinTutorList.map((p) => (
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
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick link back to Personas */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-800">Gestionar asignaciones pastorales</p>
                    <p className="text-xs text-gray-500">
                        Para asignar o cambiar tutores de una persona, ábrela desde el directorio.
                    </p>
                </div>
                <Link
                    href={route('gestor.personas.index')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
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
        </GestorLayout>
    );
}
