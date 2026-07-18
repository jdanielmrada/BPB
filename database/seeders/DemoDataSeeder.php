<?php

namespace Database\Seeders;

use App\Models\AfiStudent;
use App\Models\Cohorte;
use App\Models\Familia;
use App\Models\Ministerio;
use App\Models\Modulo;
use App\Models\Persona;
use App\Models\Proyecto;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed events (runs the existing EventsDemoSeeder)
        $this->call(EventsDemoSeeder::class);

        // 2. Seed Personas (Spiritual Leaders, Congregants, Family members)

        // Pastors / Mentors
        $pastor1 = Persona::create([
            'nombres' => 'Manuel',
            'apellidos' => 'García',
            'email' => 'mgarcia@bpb.com',
            'telefono' => '+58 412 1111111',
            'profesion' => 'Ingeniero Civil',
            'cargo' => 'Pastor',
            'bautismo_agua' => true,
            'bautismo_espiritu' => true,
            'se_congrega' => true,
            'dates_milestone' => true,
        ]);

        $pastor2 = Persona::create([
            'nombres' => 'Patricia',
            'apellidos' => 'Rodríguez',
            'email' => 'prodriguez@bpb.com',
            'telefono' => '+58 412 2222222',
            'profesion' => 'Docente',
            'cargo' => 'Pastor',
            'bautismo_agua' => true,
            'bautismo_espiritu' => true,
            'se_congrega' => true,
            'dates_milestone' => true,
        ]);

        // Congregants and Families
        // Family 1: Pérez Gómez (Juan: congregant, María: doesn't congregate, Lucas: congregant)
        $papa = Persona::create([
            'nombres' => 'Juan',
            'apellidos' => 'Pérez',
            'email' => 'jperez@gmail.com',
            'telefono' => '+58 412 3333333',
            'profesion' => 'Administrador',
            'cargo' => 'Líder',
            'pastor_id' => $pastor1->id,
            'bautismo_agua' => true,
            'bautismo_espiritu' => true,
            'se_congrega' => true,
            'dates_milestone' => true,
        ]);

        $mama = Persona::create([
            'nombres' => 'María',
            'apellidos' => 'Gómez',
            'email' => 'mgomez@gmail.com',
            'telefono' => '+58 412 4444444',
            'profesion' => 'Diseñadora',
            'se_congrega' => false, // Family member, does not attend yet
        ]);

        $hijo = Persona::create([
            'nombres' => 'Lucas',
            'apellidos' => 'Pérez Gómez',
            'email' => 'lperez@gmail.com',
            'telefono' => '+58 412 5555555',
            'profesion' => 'Estudiante',
            'pastor_id' => $pastor1->id,
            'bautismo_agua' => false,
            'se_congrega' => true,
        ]);

        // Create the family group Perez Gomez
        $fam = Familia::create(['nombre' => 'Familia Pérez Gómez']);
        $fam->personas()->attach([
            $papa->id => ['rol' => 'padre'],
            $mama->id => ['rol' => 'madre'],
            $hijo->id => ['rol' => 'hijo'],
        ]);

        // Family 2: Martínez Cruz (Laura: congregant, Sofía: congregant)
        $laura = Persona::create([
            'nombres' => 'Laura',
            'apellidos' => 'Martínez',
            'email' => 'lmartinez@gmail.com',
            'telefono' => '+58 412 6666666',
            'profesion' => 'Contadora',
            'cargo' => 'Líder',
            'pastor_id' => $pastor2->id,
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);

        $sofia = Persona::create([
            'nombres' => 'Sofía',
            'apellidos' => 'Cruz',
            'email' => 'scruz@gmail.com',
            'telefono' => '+58 412 7777777',
            'profesion' => 'Estudiante',
            'cargo' => 'Estudiante',
            'pastor_id' => $pastor2->id,
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);

        $fam2 = Familia::create(['nombre' => 'Familia Martínez Cruz']);
        $fam2->personas()->attach([
            $laura->id => ['rol' => 'madre'],
            $sofia->id => ['rol' => 'hijo'],
        ]);

        // 3. Seed Users for pastors/leaders
        $userPastor1 = User::create([
            'name' => 'Manuel García',
            'email' => 'mgarcia@bpb.com',
            'password' => Hash::make('password'),
            'persona_id' => $pastor1->id,
        ]);
        $userPastor1->assignRole('admin');

        $userPastor2 = User::create([
            'name' => 'Patricia Rodríguez',
            'email' => 'prodriguez@bpb.com',
            'password' => Hash::make('password'),
            'persona_id' => $pastor2->id,
        ]);
        $userPastor2->assignRole('admin');

        // 4. Seed Ministries
        Ministerio::create([
            'nombre' => 'Danza',
            'descripcion' => 'Ministerio de artes y adoración a través de la danza.',
            'lider_id' => $laura->id,
        ]);

        Ministerio::create([
            'nombre' => 'Seguridad y Protocolo',
            'descripcion' => 'Apoyo logístico, orden y atención en los servicios.',
            'lider_id' => $papa->id,
        ]);

        // 5. Seed AFI Cohortes with profesor + seccion (AFI v2)
        // Level 1: Affirm (AfiLevel order 1) — Manuel teaches Sección A
        $cohorte1 = Cohorte::create([
            'nombre' => 'Cohorte Afírmate 2026-I',
            'afi_level_id' => 1,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
            'profesor_id' => $pastor1->id,
            'seccion' => 'A',
        ]);

        // Level 2: Form (AfiLevel order 2) — Patricia teaches Sección A
        $cohorte2 = Cohorte::create([
            'nombre' => 'Cohorte Fórmate 2026-I',
            'afi_level_id' => 2,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
            'profesor_id' => $pastor2->id,
            'seccion' => 'A',
        ]);

        // Level 3: Integrate (AfiLevel order 3) — Manuel teaches Sección A
        $cohorte3 = Cohorte::create([
            'nombre' => 'Cohorte Intégrate 2026-I',
            'afi_level_id' => 3,
            'fecha_inicio' => '2026-03-01',
            'activa' => true,
            'profesor_id' => $pastor1->id,
            'seccion' => 'A',
        ]);

        // 5a. Seed AFI Módulos for Fórmate (AFI v2).
        // The 4 demo módulos live under Fórmate (afi_level_id = 2) so the
        // gestor can immediately see the módulo UI populated.
        $moduloSanidad = Modulo::firstOrCreate(
            ['nombre' => 'Sanidad Interior', 'afi_level_id' => 2],
            ['descripcion' => 'Sanidad del alma, las emociones y el espíritu.']
        );
        $moduloFamilia = Modulo::firstOrCreate(
            ['nombre' => 'Vida Familiar', 'afi_level_id' => 2],
            ['descripcion' => 'Restauración y desarrollo de la familia como pilar del Reino.']
        );
        $moduloLiderazgo = Modulo::firstOrCreate(
            ['nombre' => 'Liderazgo', 'afi_level_id' => 2],
            ['descripcion' => 'Principios y prácticas de liderazgo según el modelo de Jesús.']
        );
        $moduloCasas = Modulo::firstOrCreate(
            ['nombre' => 'Casas de Bendición', 'afi_level_id' => 2],
            ['descripcion' => 'Las casas como centros de discipulado y avivamiento.']
        );

        // 5b. Seed enrolled AfiStudents linking existing personas to cohortes
        // so the gestor dashboards have realistic data to display.

        // Sofía is in Form cohort with Patricia as mentor (auto from cohorte.profesor_id)
        AfiStudent::updateOrCreate(
            ['persona_id' => $sofia->id, 'cohorte_id' => $cohorte2->id],
            [
                'afi_level_id' => 2,
                'mentor_id' => $pastor2->id,
                'joined_at' => '2026-02-01',
            ]
        );

        // Lucas is in Affirm cohort with Manuel as mentor
        AfiStudent::updateOrCreate(
            ['persona_id' => $hijo->id, 'cohorte_id' => $cohorte1->id],
            [
                'afi_level_id' => 1,
                'mentor_id' => $pastor1->id,
                'joined_at' => '2026-02-01',
            ]
        );

        // 5c. Seed proyectos with estado, retroalimentacion, modulo_id, and afi_student_id.
        $sofiaStudent = AfiStudent::where('persona_id', $sofia->id)
            ->where('cohorte_id', $cohorte2->id)
            ->first();
        if ($sofiaStudent) {
            Proyecto::create([
                'persona_id' => $sofia->id,
                'afi_student_id' => $sofiaStudent->id,
                'modulo_id' => $moduloLiderazgo->id,
                'url_archivo' => 'https://bpb-bucket.s3.amazonaws.com/proyectos/sofia-cruz-formate.pdf',
                'calificacion' => 85,
                'estado' => 'aprobado',
                'retroalimentacion' => 'Excelente trabajo en tu proyecto. Se nota dedicación y profundidad bíblica.',
            ]);
        }

        $lucasStudent = AfiStudent::where('persona_id', $hijo->id)
            ->where('cohorte_id', $cohorte1->id)
            ->first();
        if ($lucasStudent) {
            Proyecto::create([
                'persona_id' => $hijo->id,
                'afi_student_id' => $lucasStudent->id,
                'modulo_id' => null, // legacy proyectos may not have modulo_id
                'url_archivo' => 'https://bpb-bucket.s3.amazonaws.com/proyectos/lucas-perez-affirm.pdf',
                'calificacion' => 60,
                'estado' => 'pendiente',
                'retroalimentacion' => 'Buen comienzo. Se puede profundizar más en la aplicación práctica.',
            ]);
        }

        // 6. Seed mock AfiStudents for the frontend public list (maintain existing testimonials)
        $demoStudents = [
            [
                'nombres' => 'María',
                'apellidos' => 'Rodríguez',
                'level_id' => 3, // Integrate
                'joined_at' => '2024-03-15',
                'testimony_es' => 'AFI transformó mi vida. Pasé de conocer a Dios de lejos a vivir una relación íntima con Él. Hoy lidero una célula y sirvo a mi comunidad.',
                'testimony_en' => 'AFI transformed my life. I went from knowing God from afar to living an intimate relationship with Him. Today I lead a cell and serve my community.',
                'is_featured' => true,
            ],
            [
                'nombres' => 'José Miguel',
                'apellidos' => 'Pérez',
                'level_id' => 2, // Form
                'joined_at' => '2024-08-20',
                'testimony_es' => 'El nivel de Fórmate me ayudó a restaurar mi matrimonio. Aprendí el rol de líder espiritual en mi hogar.',
                'testimony_en' => 'The Form level helped me restore my marriage. I learned the role of spiritual leader in my home.',
                'is_featured' => true,
            ],
            [
                'nombres' => 'Ana Lucía',
                'apellidos' => 'Martínez',
                'level_id' => 1, // Affirm
                'joined_at' => '2025-01-10',
                'testimony_es' => 'Llegué a AFI buscando respuestas. Encontré propósito, familia y una identidad que no sabía que tenía.',
                'testimony_en' => 'I came to AFI looking for answers. I found purpose, family and an identity I didn\'t know I had.',
                'is_featured' => true,
            ]
        ];

        foreach ($demoStudents as $ds) {
            $studentPersona = Persona::create([
                'nombres' => $ds['nombres'],
                'apellidos' => $ds['apellidos'],
                'bautismo_agua' => true,
                'bautismo_espiritu' => true,
                'se_congrega' => true,
            ]);

            AfiStudent::create([
                'persona_id' => $studentPersona->id,
                'afi_level_id' => $ds['level_id'],
                'joined_at' => $ds['joined_at'],
                'testimony_es' => $ds['testimony_es'],
                'testimony_en' => $ds['testimony_en'],
                'is_featured' => $ds['is_featured'],
            ]);
        }
    }
}
