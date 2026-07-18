<?php

namespace App\Traits;

use App\Models\Historial;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

trait HasHistory
{
    public static function bootHasHistory()
    {
        static::created(function ($model) {
            $model->recordHistory('creacion', null, $model->getAttributes());
        });

        static::updated(function ($model) {
            $changes = $model->getChanges();
            unset($changes['updated_at']);
            if (empty($changes)) {
                return;
            }

            $old = Arr::only($model->getOriginal(), array_keys($changes));
            $model->recordHistory('actualizacion', $old, $changes);
        });

        static::deleted(function ($model) {
            $model->recordHistory('eliminacion', $model->getOriginal(), null);
        });
    }

    public function recordHistory(string $accion, ?array $before, ?array $after, ?string $customDescription = null)
    {
        $personaId = null;

        if ($this instanceof \App\Models\Persona) {
            $personaId = $this->id;
        } elseif (isset($this->persona_id)) {
            $personaId = $this->persona_id;
        } elseif (isset($this->lider_id)) {
            $personaId = $this->lider_id;
        }

        $modelName = class_basename($this);
        $modulo = Str::plural(strtolower($modelName));
        
        $desc = $customDescription ?? "Se realizó la acción {$accion} en {$modelName} (ID: {$this->id})";

        if ($accion === 'creacion') {
            $desc = "Registro inicial creado para {$modelName}";
            if ($this instanceof \App\Models\Persona) {
                $desc = "Persona registrada en el sistema: {$this->nombres} {$this->apellidos}";
            }
        } elseif ($accion === 'actualizacion') {
            $changedFields = implode(', ', array_keys($after ?? []));
            $desc = "Actualización de campos en {$modelName}: {$changedFields}";
            if ($this instanceof \App\Models\Persona) {
                $desc = "Ficha actualizada para {$this->nombres} {$this->apellidos}. Campos modificados: {$changedFields}";
            }
        } elseif ($accion === 'eliminacion') {
            $desc = "Eliminación del registro de {$modelName}";
            if ($this instanceof \App\Models\Persona) {
                $desc = "Persona eliminada del sistema: {$this->nombres} {$this->apellidos}";
            }
        }

        Historial::create([
            'user_id' => Auth::id(),
            'persona_id' => $personaId,
            'historico_type' => get_class($this),
            'historico_id' => $this->id,
            'modulo' => $modulo,
            'accion' => $accion,
            'descripcion' => $desc,
            'valores_anteriores' => $before,
            'valores_nuevos' => $after,
        ]);
    }
}
