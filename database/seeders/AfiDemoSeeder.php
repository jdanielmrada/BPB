<?php

namespace Database\Seeders;

use App\Models\AfiCourse;
use App\Models\AfiLevel;
use App\Models\AfiStudent;
use Illuminate\Database\Seeder;

class AfiDemoSeeder extends Seeder
{
    public function run(): void
    {
        $levels = [
            [
                'slug' => 'affirm',
                'order' => 1,
                'color_token' => 'green',
                'icon_name' => 'Anchor',
                'name_es' => 'Afírmate',
                'name_en' => 'Affirm',
                'tagline_es' => 'Bases sólidas',
                'tagline_en' => 'Solid foundations',
                'description_es' => 'Se enfoca en afirmar los pasos del creyente, estableciendo bases sólidas mediante el conocimiento profundo de los principios de Dios. Un nivel introductorio donde el nuevo creyente descubre su identidad en Cristo.',
                'description_en' => 'Focuses on affirming the believer\'s steps, establishing solid foundations through deep knowledge of God\'s principles. An introductory level where the new believer discovers their identity in Christ.',
                'objectives_es' => "• Conocer la identidad del creyente en Cristo\n• Establecer una vida devocional diaria\n• Comprender la autoridad del creyente\n• Aprender los fundamentos de la oración y la Palabra",
                'objectives_en' => "• Know the believer's identity in Christ\n• Establish a daily devotional life\n• Understand the believer's authority\n• Learn the foundations of prayer and the Word",
                'duration_weeks' => 10,
            ],
            [
                'slug' => 'form',
                'order' => 2,
                'color_token' => 'yellow',
                'icon_name' => 'Flame',
                'name_es' => 'Fórmate',
                'name_en' => 'Form',
                'tagline_es' => 'Carácter y dones',
                'tagline_en' => 'Character and gifts',
                'description_es' => 'Este proceso de capacitación incluye áreas vitales como sanidad interior, vida familiar, liderazgo y casas de bendición. Un nivel donde el creyente es moldeado para servir.',
                'description_en' => 'This training process includes vital areas such as inner healing, family life, leadership and houses of blessing. A level where the believer is shaped to serve.',
                'objectives_es' => "• Restaurar el ser interno y la comunión con Dios\n• Sanar el núcleo familiar y entender los roles\n• Asumir responsabilidades como líder cristiano\n• Capacitarse para la estrategia de Casas de Bendición",
                'objectives_en' => "• Restore the inner being and communion with God\n• Heal the family nucleus and understand the roles\n• Take responsibility as a Christian leader\n• Train for the Houses of Blessing strategy",
                'duration_weeks' => 16,
            ],
            [
                'slug' => 'integrate',
                'order' => 3,
                'color_token' => 'black',
                'icon_name' => 'Rocket',
                'name_es' => 'Intégrate',
                'name_en' => 'Integrate',
                'tagline_es' => 'Obra del ministerio',
                'tagline_en' => 'Work of ministry',
                'description_es' => 'El nivel final donde el creyente es perfeccionado para la obra del ministerio, entendiendo que somos hechura de Dios, creados en Cristo Jesús para buenas obras (Efesios 2:10).',
                'description_en' => 'The final level where the believer is perfected for the work of ministry, understanding that we are God\'s workmanship, created in Christ Jesus to do good works (Ephesians 2:10).',
                'objectives_es' => "• Ser perfeccionado para la obra del ministerio\n• Identificar y desarrollar dones ministeriales\n• Liderar células y ministerios dentro de la iglesia\n• Enviar y discipular a nuevos creyentes",
                'objectives_en' => "• Be perfected for the work of ministry\n• Identify and develop ministerial gifts\n• Lead cells and ministries within the church\n• Send and disciple new believers",
                'duration_weeks' => 12,
            ],
        ];

        foreach ($levels as $levelData) {
            AfiLevel::updateOrCreate(['slug' => $levelData['slug']], $levelData);
        }

        $levelsBySlug = AfiLevel::pluck('id', 'slug');

        $courses = [
            // Afirmate
            [
                'level' => 'affirm',
                'name_es' => 'Identidad en Cristo',
                'name_en' => 'Identity in Christ',
                'summary_es' => 'Descubre quién eres realmente a los ojos de Dios y cuál es tu propósito en Su reino.',
                'summary_en' => 'Discover who you really are in God\'s eyes and what your purpose is in His kingdom.',
                'order' => 1,
                'duration_hours' => 12,
            ],
            [
                'level' => 'affirm',
                'name_es' => 'Fundamentos de la Oración',
                'name_en' => 'Foundations of Prayer',
                'summary_es' => 'Aprende a desarrollar una vida de oración poderosa y constante.',
                'summary_en' => 'Learn to develop a powerful and constant prayer life.',
                'order' => 2,
                'duration_hours' => 8,
            ],
            [
                'level' => 'affirm',
                'name_es' => 'Estudio Bíblico Básico',
                'name_en' => 'Basic Bible Study',
                'summary_es' => 'Herramientas prácticas para estudiar, meditar y aplicar la Palabra de Dios.',
                'summary_en' => 'Practical tools to study, meditate and apply the Word of God.',
                'order' => 3,
                'duration_hours' => 10,
            ],
            [
                'level' => 'affirm',
                'name_es' => 'La Autoridad del Creyente',
                'name_en' => 'The Believer\'s Authority',
                'summary_es' => 'Comprende el poder y la autoridad que tienes como hijo de Dios.',
                'summary_en' => 'Understand the power and authority you have as a child of God.',
                'order' => 4,
                'duration_hours' => 6,
            ],

            // Formate
            [
                'level' => 'form',
                'name_es' => 'Sanidad Interior',
                'name_en' => 'Inner Healing',
                'summary_es' => 'Restauración del ser interno, de la comunión con Dios y de la relación con el prójimo.',
                'summary_en' => 'Restoration of the inner being, communion with God and relationship with others.',
                'order' => 1,
                'duration_hours' => 16,
            ],
            [
                'level' => 'form',
                'name_es' => 'Vida Familiar',
                'name_en' => 'Family Life',
                'summary_es' => 'Sanidad del núcleo familiar, entendimiento de roles y restauración del altar familiar.',
                'summary_en' => 'Healing of the family nucleus, understanding of roles and restoration of the family altar.',
                'order' => 2,
                'duration_hours' => 12,
            ],
            [
                'level' => 'form',
                'name_es' => 'Liderazgo Cristiano',
                'name_en' => 'Christian Leadership',
                'summary_es' => 'Desarrollo de habilidades para asumir responsabilidades como líder en tu entorno.',
                'summary_en' => 'Developing skills to take on responsibilities as a leader in your environment.',
                'order' => 3,
                'duration_hours' => 14,
            ],
            [
                'level' => 'form',
                'name_es' => 'Casas de Bendición',
                'name_en' => 'Houses of Blessing',
                'summary_es' => 'Capacitación sobre esta estrategia divina para llevar el ministerio a la gente sin limitaciones físicas.',
                'summary_en' => 'Training on this divine strategy to take ministry to people without physical limitations.',
                'order' => 4,
                'duration_hours' => 10,
            ],

            // Integrate
            [
                'level' => 'integrate',
                'name_es' => 'Dones Ministeriales',
                'name_en' => 'Ministerial Gifts',
                'summary_es' => 'Identificación y desarrollo de los dones que Dios ha puesto en ti.',
                'summary_en' => 'Identification and development of the gifts God has placed in you.',
                'order' => 1,
                'duration_hours' => 12,
            ],
            [
                'level' => 'integrate',
                'name_es' => 'Discipulado y Envío',
                'name_en' => 'Discipleship and Sending',
                'summary_es' => 'Cómo formar nuevos discípulos y enviarlos a la obra.',
                'summary_en' => 'How to form new disciples and send them to the work.',
                'order' => 2,
                'duration_hours' => 10,
            ],
            [
                'level' => 'integrate',
                'name_es' => 'Plantación de Células',
                'name_en' => 'Cell Planting',
                'summary_es' => 'Estrategia práctica para iniciar y multiplicar células de la iglesia.',
                'summary_en' => 'Practical strategy to start and multiply church cells.',
                'order' => 3,
                'duration_hours' => 8,
            ],
        ];

        foreach ($courses as $course) {
            AfiCourse::updateOrCreate(
                [
                    'afi_level_id' => $levelsBySlug[$course['level']],
                    'name_es' => $course['name_es'],
                ],
                [
                    'name_en' => $course['name_en'],
                    'summary_es' => $course['summary_es'],
                    'summary_en' => $course['summary_en'],
                    'order' => $course['order'],
                    'duration_hours' => $course['duration_hours'],
                ],
            );
        }

        $students = [
            [
                'full_name' => 'María Rodríguez',
                'level' => 'integrate',
                'joined_at' => '2024-03-15',
                'testimony_es' => 'AFI transformó mi vida. Pasé de conocer a Dios de lejos a vivir una relación íntima con Él. Hoy lidero una célula y sirvo a mi comunidad.',
                'testimony_en' => 'AFI transformed my life. I went from knowing God from afar to living an intimate relationship with Him. Today I lead a cell and serve my community.',
                'is_featured' => true,
            ],
            [
                'full_name' => 'José Miguel Pérez',
                'level' => 'form',
                'joined_at' => '2024-08-20',
                'testimony_es' => 'El nivel de Fórmate me ayudó a restaurar mi matrimonio. Aprendí el rol de líder espiritual en mi hogar.',
                'testimony_en' => 'The Form level helped me restore my marriage. I learned the role of spiritual leader in my home.',
                'is_featured' => true,
            ],
            [
                'full_name' => 'Ana Lucía Martínez',
                'level' => 'affirm',
                'joined_at' => '2025-01-10',
                'testimony_es' => 'Llegué a AFI buscando respuestas. Encontré propósito, familia y una identidad que no sabía que tenía.',
                'testimony_en' => 'I came to AFI looking for answers. I found purpose, family and an identity I didn\'t know I had.',
                'is_featured' => true,
            ],
            [
                'full_name' => 'Carlos Eduardo Núñez',
                'level' => 'integrate',
                'joined_at' => '2023-09-05',
                'testimony_es' => 'A través de AFI descubrí mi llamado pastoral. Hoy me preparo para servir a tiempo completo en el reino de Dios.',
                'testimony_en' => 'Through AFI I discovered my pastoral calling. Today I prepare to serve full-time in the kingdom of God.',
                'is_featured' => true,
            ],
            [
                'full_name' => 'Laura Beatriz Santos',
                'level' => 'form',
                'joined_at' => '2024-11-12',
                'testimony_es' => 'La sanidad interior fue el parteaguas de mi vida. Dios restauró mi corazón roto y me dio nuevas fuerzas.',
                'testimony_en' => 'Inner healing was the turning point of my life. God restored my broken heart and gave me new strength.',
                'is_featured' => true,
            ],
            [
                'full_name' => 'David Abraham López',
                'level' => 'affirm',
                'joined_at' => '2025-02-28',
                'testimony_es' => 'Empecé Afírmate sin saber qué esperar. Ahora tengo una vida devocional sólida y conozco mi identidad en Cristo.',
                'testimony_en' => 'I started Affirm not knowing what to expect. Now I have a solid devotional life and know my identity in Christ.',
                'is_featured' => true,
            ],
            [
                'full_name' => 'Sofía Valentina Cruz',
                'level' => 'integrate',
                'joined_at' => '2023-05-18',
                'testimony_es' => 'Soy egresada de AFI y ahora soy líder de jóvenes. La escuela me equipó con herramientas prácticas y bíblicas.',
                'testimony_en' => 'I am an AFI graduate and now I am a youth leader. The school equipped me with practical and biblical tools.',
                'is_featured' => true,
            ],
            [
                'full_name' => 'Roberto Daniel García',
                'level' => 'form',
                'joined_at' => '2024-06-22',
                'testimony_es' => 'Mi familia fue transformada por completo. Restauramos el altar familiar y hoy servimos juntos en la iglesia.',
                'testimony_en' => 'My family was completely transformed. We restored the family altar and today we serve together at church.',
                'is_featured' => true,
            ],
        ];

        foreach ($students as $s) {
            $level = $s['level'];
            unset($s['level']);
            
            $nameParts = explode(' ', $s['full_name'], 2);
            $nombres = $nameParts[0];
            $apellidos = $nameParts[1] ?? '';
            unset($s['full_name']);

            $studentPersona = \App\Models\Persona::firstOrCreate(
                ['nombres' => $nombres, 'apellidos' => $apellidos],
                [
                    'bautismo_agua' => true,
                    'bautismo_espiritu' => true,
                    'se_congrega' => true,
                ]
            );

            AfiStudent::updateOrCreate(
                ['persona_id' => $studentPersona->id],
                array_merge($s, ['afi_level_id' => $levelsBySlug[$level]]),
            );
        }
    }
}
