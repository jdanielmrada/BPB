import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import {
    ArrowLeft,
    Edit,
    FileText,
    User,
    Calendar,
    Link as LinkIcon,
} from 'lucide-react';

interface ProyectoShow {
    id: number;
    calificacion: number | null;
    estado: 'pendiente' | 'aprobado' | 'reprobado' | null;
    retroalimentacion: string | null;
    url_archivo: string | null;
    created_at: string;
    afi_student: {
        id: number;
        persona: { id: number; nombres: string; apellidos: string } | null;
        cohorte: { id: number; nombre: string } | null;
        mentor: { id: number; nombres: string; apellidos: string } | null;
    } | null;
    modulo?: {
        id: number;
        nombre: string;
        level?: { id: number; name_es: string };
    } | null;
}

const ESTADO_COLORS: Record<string, string> = {
    pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
    aprobado: 'bg-green-100 text-green-800 border-green-200',
    reprobado: 'bg-red-100 text-red-800 border-red-200',
};

const ESTADO_LABELS: Record<string, string> = {
    pendiente: 'Pendiente',
    aprobado: 'Aprobado',
    reprobado: 'Reprobado',
};

export default function Show({ proyecto }: { proyecto: ProyectoShow }) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canEdit = permissions.includes('evaluar_proyecto');

    const studentName = proyecto.afi_student?.persona
        ? `${proyecto.afi_student.persona.nombres} ${proyecto.afi_student.persona.apellidos}`
        : '—';

    return (
        <GestorLayout>
            <Head title={`Evaluación - Gestor BPB`} />

            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.proyectos.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-900">Evaluación #{proyecto.id}</h1>
                        <p className="text-sm text-gray-500">{studentName}</p>
                    </div>
                    {canEdit && (
                        <Link href={route('gestor.proyectos.edit', proyecto.id)}>
                            <Button variant="outline" className="flex items-center gap-2">
                                <Edit className="h-4 w-4" />
                                <span className="hidden sm:inline">Editar</span>
                            </Button>
                        </Link>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <FileText className="h-3.5 w-3.5" />
                            Calificación
                        </div>
                        <p className="text-2xl font-bold text-gray-900">
                            {proyecto.calificacion !== null ? proyecto.calificacion : '—'}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            Estado
                        </div>
                        {proyecto.estado ? (
                            <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                    ESTADO_COLORS[proyecto.estado] || 'bg-slate-100 text-slate-700'
                                }`}
                            >
                                {ESTADO_LABELS[proyecto.estado] || proyecto.estado}
                            </span>
                        ) : (
                            <p className="text-lg font-semibold text-gray-500">—</p>
                        )}
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <Calendar className="h-3.5 w-3.5" />
                            Fecha de registro
                        </div>
                        <p className="text-sm font-semibold text-gray-900">
                            {proyecto.created_at?.slice(0, 10) ?? '—'}
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <User className="h-4 w-4 text-blue-500" />
                        Información del estudiante
                    </h2>
                    <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div>
                            <dt className="text-slate-500 text-xs uppercase mb-1">Persona</dt>
                            <dd className="font-medium text-gray-900">{studentName}</dd>
                        </div>
                        <div>
                            <dt className="text-slate-500 text-xs uppercase mb-1">Cohorte</dt>
                            <dd className="font-medium text-gray-900">
                                {proyecto.afi_student?.cohorte?.nombre ?? '—'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-slate-500 text-xs uppercase mb-1">Módulo</dt>
                            <dd className="font-medium text-gray-900">
                                {proyecto.modulo
                                    ? <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                                        {proyecto.modulo.nombre}
                                        {proyecto.modulo.level ? ` (${proyecto.modulo.level.name_es})` : ''}
                                      </span>
                                    : '—'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-slate-500 text-xs uppercase mb-1">Mentor</dt>
                            <dd className="font-medium text-gray-900">
                                {proyecto.afi_student?.mentor
                                    ? `${proyecto.afi_student.mentor.nombres} ${proyecto.afi_student.mentor.apellidos}`
                                    : '—'}
                            </dd>
                        </div>
                    </dl>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-base font-semibold text-gray-900 mb-3">Retroalimentación</h2>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {proyecto.retroalimentacion || '—'}
                    </p>
                </div>

                {proyecto.url_archivo && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <LinkIcon className="h-4 w-4 text-blue-500" />
                            Archivo adjunto
                        </h2>
                        <a
                            href={proyecto.url_archivo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                        >
                            {proyecto.url_archivo}
                        </a>
                    </div>
                )}
            </div>
        </GestorLayout>
    );
}
