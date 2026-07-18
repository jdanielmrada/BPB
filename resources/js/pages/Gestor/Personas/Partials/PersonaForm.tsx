import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function PersonaForm({ data, setData, errors, pastores = [] }: any) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Nombres */}
                <div className="space-y-2">
                    <Label htmlFor="nombres">Nombres <span className="text-red-500">*</span></Label>
                    <Input
                        id="nombres"
                        value={data.nombres}
                        onChange={e => setData('nombres', e.target.value)}
                        placeholder="Ej. Juan Carlos"
                        className={errors.nombres ? 'border-red-500' : ''}
                    />
                    {errors.nombres && <p className="text-red-500 text-sm">{errors.nombres}</p>}
                </div>

                {/* Apellidos */}
                <div className="space-y-2">
                    <Label htmlFor="apellidos">Apellidos <span className="text-red-500">*</span></Label>
                    <Input
                        id="apellidos"
                        value={data.apellidos}
                        onChange={e => setData('apellidos', e.target.value)}
                        placeholder="Ej. Pérez"
                        className={errors.apellidos ? 'border-red-500' : ''}
                    />
                    {errors.apellidos && <p className="text-red-500 text-sm">{errors.apellidos}</p>}
                </div>

                {/* Email */}
                <div className="space-y-2">
                    <Label htmlFor="email">Correo Electrónico</Label>
                    <Input
                        id="email"
                        type="email"
                        value={data.email || ''}
                        onChange={e => setData('email', e.target.value)}
                        placeholder="ejemplo@correo.com"
                        className={errors.email ? 'border-red-500' : ''}
                    />
                    {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                </div>

                {/* Teléfono */}
                <div className="space-y-2">
                    <Label htmlFor="telefono">Teléfono (Móvil)</Label>
                    <Input
                        id="telefono"
                        type="tel"
                        value={data.telefono || ''}
                        onChange={e => setData('telefono', e.target.value)}
                        placeholder="+58 412 1234567"
                        className={errors.telefono ? 'border-red-500' : ''}
                    />
                    {errors.telefono && <p className="text-red-500 text-sm">{errors.telefono}</p>}
                </div>

                {/* Profesión */}
                <div className="space-y-2">
                    <Label htmlFor="profesion">Profesión</Label>
                    <Input
                        id="profesion"
                        value={data.profesion || ''}
                        onChange={e => setData('profesion', e.target.value)}
                        placeholder="Ej. Administrador, Estudiante, Ingeniero"
                        className={errors.profesion ? 'border-red-500' : ''}
                    />
                    {errors.profesion && <p className="text-red-500 text-sm">{errors.profesion}</p>}
                </div>

                {/* Pastor Mentor */}
                <div className="space-y-2">
                    <Label htmlFor="pastor_id">Pastor Mentor</Label>
                    <select
                        id="pastor_id"
                        value={data.pastor_id || ''}
                        onChange={e => setData('pastor_id', e.target.value || '')}
                        className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                            errors.pastor_id ? 'border-red-500' : ''
                        }`}
                    >
                        <option value="">Ninguno / Seleccionar mentor...</option>
                        {pastores.map((pastor: any) => (
                            <option key={pastor.id} value={pastor.id}>
                                {pastor.nombres} {pastor.apellidos}
                            </option>
                        ))}
                    </select>
                    {errors.pastor_id && <p className="text-red-500 text-sm">{errors.pastor_id}</p>}
                </div>
            </div>

            <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Información Espiritual</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                    {/* Bautismo Agua */}
                    <div className="space-y-3">
                        <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                            <input
                                type="checkbox"
                                checked={data.bautismo_agua}
                                onChange={e => {
                                    setData('bautismo_agua', e.target.checked);
                                    if (!e.target.checked) setData('fecha_bautismo_agua', '');
                                }}
                                className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-sm font-medium text-gray-700">Bautizado en Agua</span>
                        </label>
                        
                        {data.bautismo_agua && (
                            <div className="space-y-2 p-4 border border-dashed rounded-lg bg-slate-50/50">
                                <Label htmlFor="fecha_bautismo_agua" className="text-xs">Fecha de Bautismo <span className="text-red-500">*</span></Label>
                                <Input
                                    id="fecha_bautismo_agua"
                                    type="date"
                                    value={data.fecha_bautismo_agua || ''}
                                    onChange={e => setData('fecha_bautismo_agua', e.target.value)}
                                    className={errors.fecha_bautismo_agua ? 'border-red-500 bg-white' : 'bg-white'}
                                />
                                {errors.fecha_bautismo_agua && <p className="text-red-500 text-xs">{errors.fecha_bautismo_agua}</p>}
                            </div>
                        )}
                    </div>

                    {/* Bautismo Espíritu */}
                    <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="checkbox"
                            checked={data.bautismo_espiritu}
                            onChange={e => setData('bautismo_espiritu', e.target.checked)}
                            className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Bautismo del Espíritu</span>
                    </label>

                    {/* Se Congrega */}
                    <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="checkbox"
                            checked={data.se_congrega}
                            onChange={e => setData('se_congrega', e.target.checked)}
                            className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Asiste Regularmente</span>
                    </label>
                </div>
            </div>
        </div>
    );
}
