import React from 'react';
import { Head, Link } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import {
    ArrowLeft, Edit, User, Users, Heart, Briefcase, Calendar,
    Shield, Key, Lock, CheckCircle, XCircle,
} from 'lucide-react';

interface Pastor {
    id: number;
    nombres: string;
    apellidos: string;
    cargo: string | null;
}

interface MiembroFamilia {
    id: number;
    nombres: string;
    apellidos: string;
    cedula: string | null;
    email: string | null;
    telefono: string | null;
    pivot: { rol: string };
}

interface Familia {
    id: number;
    nombre: string;
    personas: MiembroFamilia[];
}

interface AppUser {
    id: number;
    name: string;
    email: string;
    activo: boolean;
    roles: { id: number; name: string }[];
}

interface Persona {
    id: number;
    cedula: string | null;
    nombres: string;
    apellidos: string;
    email: string | null;
    telefono: string | null;
    profesion: string | null;
    cargo: string | null;
    bautismo_agua: boolean;
    fecha_bautismo_agua: string | null;
    bautismo_espiritu: boolean;
    se_congrega: boolean;
    dates_milestone: boolean;
    pastor: Pastor | null;
    familias: Familia[];
    user: AppUser | null;
}

export default function Show({ persona }: { persona: Persona }) {
    const formatDate = (iso: string | null): string => {
        if (!iso) return '—';
        return new Date(iso).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <GestorLayout>
            <Head title={`${persona.nombres} ${persona.apellidos} - Gestor BPB`} />

            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.personas.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-900">
                            {persona.nombres} {persona.apellidos}
                        </h1>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {persona.cedula && (
                                <span className="text-sm text-gray-500 font-mono">
                                    Céd. {persona.cedula}
                                </span>
                            )}
                            {persona.cargo && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                    {persona.cargo}
                                </span>
                            )}
                            {persona.user?.roles?.map((r) => (
                                <span
                                    key={r.id}
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-800"
                                >
                                    {r.name}
                                </span>
                            ))}
                        </div>
                    </div>
                    <Link href={route('gestor.personas.edit', persona.id)}>
                        <Button variant="outline" className="flex items-center gap-2">
                            <Edit className="h-4 w-4" />
                            Editar
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Información General */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Briefcase className="h-5 w-5 text-slate-500" />
                            <h2 className="font-semibold text-gray-800">Información General</h2>
                        </div>
                        <dl className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Cédula</dt>
                                <dd className="font-mono text-gray-800">{persona.cedula || 'No registrada'}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Email</dt>
                                <dd className="text-gray-800">{persona.email || 'No registrado'}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Teléfono</dt>
                                <dd className="text-gray-800">{persona.telefono || 'No registrado'}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Profesión</dt>
                                <dd className="text-gray-800">{persona.profesion || 'No registrada'}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Se Congrega</dt>
                                <dd>
                                    {persona.se_congrega ? (
                                        <span className="inline-flex items-center gap-1 text-green-700">
                                            <CheckCircle className="h-4 w-4" /> Sí
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-gray-400">
                                            <XCircle className="h-4 w-4" /> No
                                        </span>
                                    )}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    {/* Información Espiritual */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Heart className="h-5 w-5 text-rose-500" />
                            <h2 className="font-semibold text-gray-800">Información Espiritual</h2>
                        </div>
                        <dl className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Bautismo en Agua</dt>
                                <dd>
                                    {persona.bautismo_agua ? (
                                        <span className="text-blue-700 font-medium">Sí</span>
                                    ) : (
                                        <span className="text-gray-400">No</span>
                                    )}
                                </dd>
                            </div>
                            {persona.bautismo_agua && persona.fecha_bautismo_agua && (
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Fecha Bautismo</dt>
                                    <dd className="text-gray-800 flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                        {formatDate(persona.fecha_bautismo_agua)}
                                    </dd>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Bautismo del Espíritu</dt>
                                <dd>
                                    {persona.bautismo_espiritu ? (
                                        <span className="text-amber-700 font-medium">Sí</span>
                                    ) : (
                                        <span className="text-gray-400">No</span>
                                    )}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    {/* Mentor / Pastor */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <User className="h-5 w-5 text-purple-500" />
                            <h2 className="font-semibold text-gray-800">Mentor / Pastor</h2>
                        </div>
                        {persona.pastor ? (
                            <div className="space-y-1">
                                <p className="font-semibold text-gray-900">
                                    {persona.pastor.nombres} {persona.pastor.apellidos}
                                </p>
                                {persona.pastor.cargo && (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                        {persona.pastor.cargo}
                                    </span>
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400 italic">Sin mentor asignado</p>
                        )}
                    </div>

                    {/* Acceso al Sistema */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Shield className="h-5 w-5 text-green-500" />
                            <h2 className="font-semibold text-gray-800">Acceso al Sistema</h2>
                        </div>
                        {persona.user ? (
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Email</dt>
                                    <dd className="text-gray-800">{persona.user.email}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Estado</dt>
                                    <dd>
                                        {persona.user.activo ? (
                                            <span className="inline-flex items-center gap-1 text-green-700 font-medium">
                                                <Key className="h-3.5 w-3.5" /> Activo
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                                                <Lock className="h-3.5 w-3.5" /> Inactivo
                                            </span>
                                        )}
                                    </dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Roles</dt>
                                    <dd>
                                        <div className="flex flex-wrap gap-1 justify-end">
                                            {persona.user.roles.map((r) => (
                                                <span
                                                    key={r.id}
                                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-800"
                                                >
                                                    {r.name}
                                                </span>
                                            ))}
                                        </div>
                                    </dd>
                                </div>
                            </dl>
                        ) : (
                            <p className="text-sm text-gray-400 italic">Sin cuenta de acceso</p>
                        )}
                    </div>
                </div>

                {/* Familias */}
                <div className="mt-6 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                        <Users className="h-5 w-5 text-blue-500" />
                        <h2 className="font-semibold text-gray-800">Núcleo Familiar</h2>
                    </div>
                    {persona.familias && persona.familias.length > 0 ? (
                        <div className="space-y-4">
                            {persona.familias.map((familia) => (
                                <div key={familia.id} className="space-y-2">
                                    <h3 className="font-bold text-gray-800 text-sm border-b border-gray-100 pb-1">
                                        {familia.nombre}
                                    </h3>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm text-left text-gray-600">
                                            <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                                                <tr>
                                                    <th className="px-3 py-2 font-medium">Nombre</th>
                                                    <th className="px-3 py-2 font-medium">Cédula</th>
                                                    <th className="px-3 py-2 font-medium">Email</th>
                                                    <th className="px-3 py-2 font-medium">Teléfono</th>
                                                    <th className="px-3 py-2 font-medium">Rol</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {familia.personas.map((miembro) => (
                                                    <tr
                                                        key={miembro.id}
                                                        className={`border-b border-gray-50 ${
                                                            miembro.id === persona.id ? 'bg-blue-50/50' : ''
                                                        }`}
                                                    >
                                                        <td className="px-3 py-2">
                                                            <span
                                                                className={
                                                                    miembro.id === persona.id
                                                                        ? 'font-semibold text-blue-700'
                                                                        : 'text-gray-800'
                                                                }
                                                            >
                                                                {miembro.nombres} {miembro.apellidos}
                                                                {miembro.id === persona.id && (
                                                                    <span className="ml-1 text-[10px] text-blue-500">
                                                                        (tú)
                                                                    </span>
                                                                )}
                                                            </span>
                                                        </td>
                                                        <td className="px-3 py-2 font-mono text-xs text-gray-500">
                                                            {miembro.cedula || '—'}
                                                        </td>
                                                        <td className="px-3 py-2 text-xs">
                                                            {miembro.email || '—'}
                                                        </td>
                                                        <td className="px-3 py-2 text-xs">
                                                            {miembro.telefono || '—'}
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <span className="capitalize bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-medium">
                                                                {miembro.pivot.rol}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-400 italic text-center py-4">
                            Sin núcleo familiar asociado
                        </p>
                    )}
                </div>
            </div>
        </GestorLayout>
    );
}
