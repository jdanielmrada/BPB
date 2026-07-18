import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import RoleForm from './Partials/RoleForm';
import { Shield } from 'lucide-react';

interface Permission {
    id: number;
    name: string;
}

export default function Create({ permissions }: { permissions: Permission[] }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        permissions: [] as string[],
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('gestor.roles.store'));
    };

    return (
        <GestorLayout>
            <Head title="Crear Rol - Gestor BPB" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Shield className="h-6 w-6 text-blue-600" />
                    Crear Nuevo Rol del Sistema
                </h1>
                <p className="text-gray-500 mt-1">Configura un nuevo perfil de acceso asignándole permisos de seguridad personalizados.</p>
            </div>

            <RoleForm
                data={data}
                setData={setData}
                errors={errors}
                permissions={permissions}
                processing={processing}
                submitLabel="Crear Rol"
                cancelRoute="gestor.roles.index"
                onSubmit={handleSubmit}
            />
        </GestorLayout>
    );
}
