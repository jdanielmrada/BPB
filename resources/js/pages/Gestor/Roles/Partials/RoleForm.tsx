import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { CheckSquare, Square, Check, Info } from 'lucide-react';

interface Permission {
    id: number;
    name: string;
}

interface RoleFormProps {
    data: {
        name: string;
        permissions: string[];
    };
    setData: (field: string, value: any) => void;
    errors: any;
    permissions: Permission[];
    processing: boolean;
    submitLabel: string;
    cancelRoute: string;
    onSubmit: (e: React.FormEvent) => void;
}

export default function RoleForm({
    data,
    setData,
    errors,
    permissions,
    processing,
    submitLabel,
    cancelRoute,
    onSubmit,
}: RoleFormProps) {

    // Agrupación de permisos por categoría lógica
    const categories = [
        {
            title: 'Módulo de Personas / Directorio',
            description: 'Control de la base de datos de congregantes e información eclesiástica.',
            perms: ['ver_personas', 'crear_personas', 'editar_personas', 'eliminar_personas'],
            color: 'border-blue-200 bg-blue-50/10 text-blue-800'
        },
        {
            title: 'Módulo de Núcleos Familiares',
            description: 'Control de las agrupaciones familiares y asignación de roles familiares.',
            perms: ['ver_familias', 'crear_familias', 'editar_familias', 'eliminar_familias'],
            color: 'border-emerald-200 bg-emerald-50/10 text-emerald-800'
        },
        {
            title: 'Módulo de Ministerios',
            description: 'Administración de grupos de servicio e iglesia activa.',
            perms: ['ver_ministerios', 'crear_ministerios', 'editar_ministerios', 'eliminar_ministerios'],
            color: 'border-purple-200 bg-purple-50/10 text-purple-800'
        },
        {
            title: 'Módulo de Academia AFI',
            description: 'Inscripción de alumnos, control de niveles, cohortes, módulos, cursos y evaluación de proyectos.',
            perms: ['ver_afi', 'inscribir_estudiante', 'gestionar_niveles', 'gestionar_modulos', 'gestionar_cursos', 'evaluar_proyecto'],
            color: 'border-rose-200 bg-rose-50/10 text-rose-800'
        },
        {
            title: 'Módulo de Eventos',
            description: 'Gestión de actividades eclesiásticas públicas y privadas.',
            perms: ['ver_eventos', 'crear_eventos', 'editar_eventos', 'eliminar_eventos'],
            color: 'border-amber-200 bg-amber-50/10 text-amber-800'
        },
        {
            title: 'Módulo de Cursos y Ediciones',
            description: 'Gestión de cursos avanzados con ediciones y seguimiento.',
            perms: ['curso_evento_ver', 'curso_evento_crear', 'curso_evento_gestionar'],
            color: 'border-teal-200 bg-teal-50/10 text-teal-800'
        },
        {
            title: 'Módulo de Discipulado',
            description: 'Panel de discipulado, asignación de tutores y seguimiento pastoral.',
            perms: ['gestionar_discipulado'],
            color: 'border-indigo-200 bg-indigo-50/10 text-indigo-800'
        },
        {
            title: 'Administración del Sistema',
            description: 'Control de accesos al panel administrativo, gestión de usuarios y configuración avanzada.',
            perms: ['gestionar_roles', 'gestionar_cargos', 'gestionar_usuarios', 'alternar_acceso', 'ver_dashboard'],
            color: 'border-slate-200 bg-slate-50/10 text-slate-800'
        }
    ];

    const handleCheckboxChange = (permName: string, checked: boolean) => {
        if (checked) {
            setData('permissions', [...data.permissions, permName]);
        } else {
            setData('permissions', data.permissions.filter(p => p !== permName));
        }
    };

    const handleSelectAllCategory = (perms: string[]) => {
        const otherPerms = data.permissions.filter(p => !perms.includes(p));
        setData('permissions', [...otherPerms, ...perms]);
    };

    const handleDeselectAllCategory = (perms: string[]) => {
        setData('permissions', data.permissions.filter(p => !perms.includes(p)));
    };

    const isCategoryFullySelected = (perms: string[]) => {
        return perms.every(p => data.permissions.includes(p));
    };

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
                <div className="max-w-md space-y-2">
                    <Label htmlFor="name" className="text-sm font-semibold text-gray-800">
                        Nombre del Rol <span className="text-red-500">*</span>
                    </Label>
                    <Input
                        id="name"
                        value={data.name}
                        onChange={e => setData('name', e.target.value)}
                        placeholder="Ej. Coordinador de Eventos, Secretaria, etc."
                        className={`h-10 bg-background rounded-md ${errors.name ? 'border-red-500' : ''}`}
                        required
                        disabled={processing}
                    />
                    {errors.name && <p className="text-red-500 text-xs font-semibold">{errors.name}</p>}
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-base px-1">
                    <CheckSquare className="h-5 w-5 text-blue-600" />
                    <h2>Asignar Permisos por Módulo</h2>
                </div>
                <p className="text-xs text-gray-500 px-1">Marca los permisos que deseas conceder a este rol. Los módulos no seleccionados no estarán accesibles para las cuentas de este rol.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {categories.map((category) => {
                        const allSelected = isCategoryFullySelected(category.perms);
                        return (
                            <div key={category.title} className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col justify-between">
                                <div className="p-4 border-b border-gray-100 bg-slate-50/50 flex justify-between items-start gap-2">
                                    <div className="space-y-1">
                                        <h3 className="font-bold text-gray-900 text-xs sm:text-sm">{category.title}</h3>
                                        <p className="text-[10px] text-gray-400 leading-normal">{category.description}</p>
                                    </div>
                                    <div className="flex gap-1.5 shrink-0">
                                        {allSelected ? (
                                            <button
                                                type="button"
                                                onClick={() => handleDeselectAllCategory(category.perms)}
                                                className="text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 px-2 py-0.5 rounded border border-red-200 transition-colors"
                                            >
                                                Ninguno
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => handleSelectAllCategory(category.perms)}
                                                className="text-[10px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded border border-blue-200 transition-colors"
                                            >
                                                Todos
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="p-4 grid grid-cols-1 gap-2 bg-white flex-1">
                                    {category.perms.map(permName => {
                                        const isSelected = data.permissions.includes(permName);
                                        // Buscar si el permiso existe en la BD
                                        const exists = permissions.some(p => p.name === permName);
                                        return (
                                            <label 
                                                key={permName} 
                                                className={`flex items-center justify-between p-2.5 border rounded-lg cursor-pointer transition-all select-none ${
                                                    !exists 
                                                        ? 'opacity-40 bg-gray-50 border-gray-100 cursor-not-allowed'
                                                        : isSelected 
                                                            ? 'bg-blue-50/40 border-blue-200 text-blue-900' 
                                                            : 'bg-white border-gray-200 text-gray-600 hover:bg-slate-50/50'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        disabled={!exists || processing}
                                                        onChange={e => handleCheckboxChange(permName, e.target.checked)}
                                                        className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 disabled:opacity-50"
                                                    />
                                                    <span className="text-xs font-semibold">{permName}</span>
                                                </div>
                                                {!exists && (
                                                    <span className="text-[8px] font-bold uppercase tracking-wider bg-amber-50 text-amber-600 px-1 border border-amber-200 rounded">
                                                        No sembrado
                                                    </span>
                                                )}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200/60">
                <Link href={route(cancelRoute)}>
                    <Button 
                        type="button" 
                        variant="outline" 
                        disabled={processing}
                        className="h-10 px-4"
                    >
                        Cancelar
                    </Button>
                </Link>
                <Button 
                    type="submit" 
                    disabled={processing}
                    className="h-10 bg-blue-600 hover:bg-blue-700 text-white px-5"
                >
                    {processing ? 'Guardando...' : submitLabel}
                </Button>
            </div>
        </form>
    );
}
