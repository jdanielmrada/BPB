<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class SiteSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            'teaching.video_url' => 'https://www.youtube.com/embed/vRydZQZ08OQ',
            'home.prayer' => 'Señor, te pedimos que guardes a cada familia que visita nuestra iglesia. Que tu paz sea el fundamento de cada hogar. Bendecimos a nuestra ciudad y declaramos que seremos instrumentos de tu amor para transformar vidas.',
            'home.prayer_ref' => 'Jeremías 29:7',
            'church.name' => 'Bendecidos para Bendecir',
            'church.address' => 'Maracay, Venezuela',
            'church.phone' => '+58 412 000 0000',
            'church.email' => 'contacto@bpb.com',
            'schedule.sunday' => 'Domingo · 9:00 AM y 11:00 AM',
            'schedule.wednesday' => 'Miércoles · 7:30 PM',
            'schedule.friday' => 'Viernes · 7:30 PM (Jóvenes)',
            'social.instagram' => 'https://instagram.com/bpb',
            'social.facebook' => 'https://facebook.com/bpb',
            'social.youtube' => 'https://youtube.com/@bpb',
            'eclesiastical_roles' => "Pastor\nLíder\nEstudiante",
            'map.embed_url' => 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3927.123456789!2d-67.123456!3d10.123456!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2z!5e0!3m2!1ses!2sve!4v1234567890',
            'pastores.imagen_1' => 'images/pastores/pastor1.jpeg',
            'pastores.imagen_2' => 'images/pastores/pastor2.jpeg',
            'carusel.imagen_1' => 'images/carusel/carusel_1.jpg',
            'carusel.imagen_2' => 'images/carusel/carusel_2.jpg',
            'carusel.imagen_3' => 'images/carusel/carusel_3.jpg',
        ];

        foreach ($defaults as $key => $value) {
            SiteSetting::set($key, $value);
        }
    }
}
