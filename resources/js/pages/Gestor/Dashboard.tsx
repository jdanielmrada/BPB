import React from 'react';
import { Head } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Users, GraduationCap, Calendar, Activity } from 'lucide-react';

export default function Dashboard() {
    // Datos simulados (mocks) para las tarjetas de resumen
    const stats = [
        { label: 'Total Personas', value: '1,245', icon: Users, color: 'bg-blue-500' },
        { label: 'Estudiantes AFI', value: '312', icon: GraduationCap, color: 'bg-emerald-500' },
        { label: 'Eventos Activos', value: '14', icon: Calendar, color: 'bg-amber-500' },
        { label: 'Nuevos (Mes)', value: '48', icon: Activity, color: 'bg-purple-500' },
    ];

    return (
        <GestorLayout>
            <Head title="Dashboard - Gestor BPB" />
            
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Bienvenido al Gestor</h1>
                <p className="text-gray-500 mt-1">Resumen de la actividad reciente del sistema.</p>
            </div>

            {/* Grid de Resumen - Alto rendimiento sin animaciones complejas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, index) => (
                    <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
                        <div className={`p-4 rounded-lg ${stat.color} text-white mr-4`}>
                            <stat.icon className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                            <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Área para contenido futuro */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 min-h-[300px]">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Actividad Reciente</h3>
                <div className="flex items-center justify-center h-48 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                    <p>Módulo de actividad en construcción...</p>
                </div>
            </div>
        </GestorLayout>
    );
}
