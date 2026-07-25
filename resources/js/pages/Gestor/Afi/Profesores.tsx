import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { GraduationCap, Users, BookOpen, Calendar, ChevronDown, ChevronUp, Shield, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CohorteItem {
    id: number;
    nombre: string;
    nivel: string | null;
    seccion: string | null;
    activa: boolean;
    estudiantes_count: number;
}

interface ModuloItem {
    id: number;
    nombre: string;
    nivel: string | null;
}

interface CursoItem {
    id: number;
    nombre: string;
    nivel: string | null;
    ediciones_count: number;
}

interface EdicionItem {
    id: number;
    curso: string | null;
    nivel: string | null;
    fecha_inicio: string | null;
    estado: string;
}

interface ProfesorItem {
    id: number;
    nombres: string;
    apellidos: string;
    cargo: string | null;
    email: string | null;
    telefono: string | null;
    cohortes: CohorteItem[];
    modulos: ModuloItem[];
    cursos: CursoItem[];
    ediciones: EdicionItem[];
}

interface Props {
    profesores: ProfesorItem[];
}

export default function Profesores({ profesores }: Props) {
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [cargosList, setCargosList] = useState<Array<{ id: number; cargo: string; es_profesor: boolean }>>([]);
    const { auth } = usePage().props as any;
    const canManageCargos = auth?.user?.permissions?.includes('gestionar_cargos') ?? false;

    const filtered = search.trim()
        ? profesores.filter(p => {
            const full = `${p.nombres} ${p.apellidos}`.toLowerCase();
            return full.includes(search.toLowerCase());
        })
        : profesores;

    useEffect(() => {
        if (canManageCargos) {
            fetch(route('gestor.afi-profesores.cargos'), {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            })
            .then(r => r.json())
            .then(d => setCargosList(d.cargos || []));
        }
    }, []);

    const toggleCargo = async (cargo: string, currentValue: boolean) => {
        const newValue = !currentValue;
        setCargosList(prev => prev.map(c => c.cargo === cargo ? { ...c, es_profesor: newValue } : c));

        await fetch(route('gestor.afi-profesores.cargos.toggle'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
            },
            body: JSON.stringify({ cargo, es_profesor: newValue }),
        });
    };

    return (
        <GestorLayout>
            <Head title="Profesores AFI - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <GraduationCap className="h-6 w-6 text-indigo-600" />
                        Profesores AFI
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {filtered.length} de {profesores.length} profesor{profesores.length !== 1 ? 'es' : ''}
                    </p>
                </div>
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                        placeholder="Buscar profesor..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 pr-10"
                    />
                    {search && (
                        <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            {canManageCargos && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <Shield className="h-4 w-4 text-indigo-500" />
                        Cargos habilitados para enseñar
                    </h3>
                    <p className="text-xs text-gray-500 mb-4">
                        Solo las personas con estos cargos aparecerán en los selectores de profesor de Módulos y Cursos.
                    </p>
                    <div className="space-y-2">
                        {cargosList.map((c) => (
                            <div key={c.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                <span className="text-sm font-medium text-gray-700">{c.cargo}</span>
                                <button
                                    onClick={() => toggleCargo(c.cargo, c.es_profesor)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                                        c.es_profesor ? 'bg-indigo-600' : 'bg-gray-300'
                                    }`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                        c.es_profesor ? 'translate-x-6' : 'translate-x-1'
                                    }`} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="space-y-4">
                {filtered.map((prof) => {
                    const isExpanded = expandedId === prof.id;
                    const totalAsignaciones = prof.cohortes.length + prof.modulos.length + prof.cursos.length + prof.ediciones.length;

                    return (
                        <div key={prof.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div
                                className="px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() => setExpandedId(isExpanded ? null : prof.id)}
                            >
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        {prof.nombres} {prof.apellidos}
                                    </h3>
                                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                        {prof.cargo && (
                                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
                                                {prof.cargo}
                                            </span>
                                        )}
                                        <span>{totalAsignaciones} asignación{totalAsignaciones !== 1 ? 'es' : ''}</span>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon">
                                    {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                                </Button>
                            </div>

                            {isExpanded && (
                                <div className="px-6 pb-4 border-t border-gray-100 space-y-4 pt-4">
                                    {prof.cohortes.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
                                                <Users className="h-4 w-4 text-blue-500" />
                                                Cohortes ({prof.cohortes.length})
                                            </h4>
                                            <table className="w-full text-xs text-gray-600">
                                                <thead className="text-gray-500 border-b">
                                                    <tr>
                                                        <th className="text-left pb-1 pr-2">Nombre</th>
                                                        <th className="text-left pb-1 pr-2">Nivel</th>
                                                        <th className="text-left pb-1 pr-2">Sección</th>
                                                        <th className="text-center pb-1">Estud.</th>
                                                        <th className="text-right pb-1">Estado</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {prof.cohortes.map(c => (
                                                        <tr key={c.id} className="border-b border-gray-50">
                                                            <td className="py-1 pr-2 font-medium">{c.nombre}</td>
                                                            <td className="py-1 pr-2">{c.nivel || '—'}</td>
                                                            <td className="py-1 pr-2">{c.seccion || '—'}</td>
                                                            <td className="py-1 text-center">{c.estudiantes_count}</td>
                                                            <td className="py-1 text-right">
                                                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${c.activa ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                                    {c.activa ? 'Activa' : 'Histórica'}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {prof.modulos.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
                                                <BookOpen className="h-4 w-4 text-purple-500" />
                                                Módulos ({prof.modulos.length})
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {prof.modulos.map(m => (
                                                    <span key={m.id} className="px-2.5 py-1 rounded-full text-xs bg-purple-50 text-purple-700 border border-purple-200">
                                                        {m.nombre} {m.nivel && <span className="text-purple-400">· {m.nivel}</span>}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {prof.cursos.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
                                                <GraduationCap className="h-4 w-4 text-amber-500" />
                                                Cursos ({prof.cursos.length})
                                            </h4>
                                            <table className="w-full text-xs text-gray-600">
                                                <thead className="text-gray-500 border-b">
                                                    <tr>
                                                        <th className="text-left pb-1 pr-2">Curso</th>
                                                        <th className="text-left pb-1">Nivel</th>
                                                        <th className="text-right pb-1">Ediciones</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {prof.cursos.map(c => (
                                                        <tr key={c.id} className="border-b border-gray-50">
                                                            <td className="py-1 pr-2 font-medium">{c.nombre}</td>
                                                            <td className="py-1">{c.nivel || '—'}</td>
                                                            <td className="py-1 text-right">{c.ediciones_count}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {prof.ediciones.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
                                                <Calendar className="h-4 w-4 text-green-500" />
                                                Ediciones de cursos ({prof.ediciones.length})
                                            </h4>
                                            <table className="w-full text-xs text-gray-600">
                                                <thead className="text-gray-500 border-b">
                                                    <tr>
                                                        <th className="text-left pb-1 pr-2">Curso</th>
                                                        <th className="text-left pb-1 pr-2">Nivel</th>
                                                        <th className="text-left pb-1 pr-2">Inicio</th>
                                                        <th className="text-right pb-1">Estado</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {prof.ediciones.map(e => (
                                                        <tr key={e.id} className="border-b border-gray-50">
                                                            <td className="py-1 pr-2 font-medium">{e.curso || '—'}</td>
                                                            <td className="py-1 pr-2">{e.nivel || '—'}</td>
                                                            <td className="py-1 pr-2">{e.fecha_inicio ? new Date(e.fecha_inicio).toLocaleDateString('es-DO') : '—'}</td>
                                                            <td className="py-1 text-right">
                                                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${e.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                                    {e.estado}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {filtered.length === 0 && (
                <div className="text-center py-16 text-gray-400">
                    <GraduationCap className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">No hay profesores registrados.</p>
                    <p className="text-sm mt-1">Asigna profesores a cohortes, módulos o cursos para verlos aquí.</p>
                </div>
            )}
        </GestorLayout>
    );
}
