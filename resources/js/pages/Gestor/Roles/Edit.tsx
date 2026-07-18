import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import RoleForm from './Partials/RoleForm';
import { Shield } from 'lucide-react';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
}

export default function Edit({ 
    role, 
    assignedPermissions, 
    permissions 
}: { 
    role: Role, 
    assignedPermissions: string[], 
    permissions: Permission[] 
}) {
    const { data, setData, put, processing, errors } = useForm({
        name: role.name,
        permissions: assignedPermissions,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('gestor.roles.update', role.id));
    };

    return (
        <GestorLayout>
            <Head title={`Editar Rol: ${role.name} - Gestor BPB`} />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Shield className="h-6 w-6 text-blue-600" />
                    Editar Rol de Sistema: {role.name}
                </h1>
                <p className="text-gray-500 mt-1">Modifica el nombre del rol o reconfigura los permisos de acceso asignados.</p>
            </div>

            <RoleForm
                data={data}
                setData={setData}
                errors={errors}
                permissions={permissions}
                processing={processing}
                submitLabel="Guardar Cambios"
                cancelRoute="gestor.roles.index"
                onSubmit={handleSubmit}
            />
        </GestorLayout>
    );
}
