import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Shield, ShieldAlert, Plus, Edit, Trash2, Users, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    users_count: number;
    permissions: Permission[];
}

export default function Index({ roles, errors }: { roles: Role[], errors: any }) {
    
    const handleDelete = (id: number, name: string) => {
        if (name === 'superadmin') {
            alert('El rol superadmin no puede ser eliminado.');
            return;
        }

        if (confirm(`¿Estás seguro de que deseas eliminar el rol "${name}"? Esta acción no se puede deshacer y revocará los accesos de todos sus usuarios.`)) {
            router.delete(route('gestor.roles.destroy', id));
        }
    };

    return (
        <GestorLayout>
            <Head title="Roles y Permisos - Gestor BPB" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Shield className="h-6 w-6 text-blue-600" />
                        Roles y Permisos del Sistema
                    </h1>
                    <p className="text-gray-500 mt-1">Gestiona los perfiles de acceso y permisos de seguridad del personal administrativo.</p>
                </div>
                
                <Link href={route('gestor.roles.create')}>
                    <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                        <Plus className="h-4 w-4" />
                        <span>Nuevo Rol</span>
                    </Button>
                </Link>
            </div>

            {errors && errors.error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-xl flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-red-500 shrink-0" />
                    <span>{errors.error}</span>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Nombre del Rol</th>
                                <th className="px-6 py-4 font-semibold text-center">Usuarios Asociados</th>
                                <th className="px-6 py-4 font-semibold">Permisos Asignados</th>
                                <th className="px-6 py-4 font-semibold text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {roles.map((role) => (
                                <tr key={role.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-5 font-semibold text-gray-900">
                                        <div className="flex items-center gap-2">
                                            <span>{role.name}</span>
                                            {role.name === 'superadmin' && (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                                    Protegido
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-center">
                                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border text-slate-700 text-xs font-semibold">
                                            <Users className="h-3.5 w-3.5 text-slate-400" />
                                            {role.users_count} {role.users_count === 1 ? 'usuario' : 'usuarios'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        {role.name === 'superadmin' ? (
                                            <span className="text-xs italic text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-100 font-medium">
                                                Acceso total e irrestricto a todos los módulos del sistema
                                            </span>
                                        ) : (
                                            <div className="flex flex-wrap gap-1 max-w-xl">
                                                {role.permissions.map((perm) => (
                                                    <span 
                                                        key={perm.id} 
                                                        className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-blue-50/60 text-blue-700 border border-blue-100 text-[10px] font-medium"
                                                    >
                                                        <Check className="h-2.5 w-2.5 text-blue-500 shrink-0" />
                                                        {perm.name}
                                                    </span>
                                                ))}
                                                {role.permissions.length === 0 && (
                                                    <span className="text-xs italic text-gray-400">
                                                        Sin permisos asignados (Acceso de solo lectura al dashboard público)
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <div className="flex justify-end gap-2">
                                            {role.name !== 'superadmin' ? (
                                                <>
                                                    <Link href={route('gestor.roles.edit', role.id)}>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 text-blue-600 border-blue-100 hover:bg-blue-50"
                                                        >
                                                            <Edit className="h-3.5 w-3.5 mr-1" />
                                                            Editar
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleDelete(role.id, role.name)}
                                                        className="h-8 text-red-600 border-red-100 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5 mr-1" />
                                                        Eliminar
                                                    </Button>
                                                </>
                                            ) : (
                                                <span className="text-xs text-gray-400 italic pr-3 select-none">
                                                    Inalterable
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </GestorLayout>
    );
}
