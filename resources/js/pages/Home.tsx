import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Compass, Cross, Heart, Instagram, Play, Sparkles, Users, Youtube } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/public/SectionTitle';
import { Stats } from '@/components/public/Stats';
import { CtaSection } from '@/components/public/CtaSection';
import { EventCard } from '@/components/events/EventCard';
import { AfiLevelCard } from '@/components/afi/AfiLevelCard';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import type { AfiLevelModel, EventModel, SharedData } from '@/types';
import { cn } from '@/lib/utils';

interface FeaturedModule {
    id: number;
    nombre: string;
    descripcion: string | null;
    video_url: string | null;
    imagen_1: string | null;
    imagen_2: string | null;
    youtube_url: string | null;
    instagram_url: string | null;
    level: {
        id: number;
        slug: string;
        name_es: string;
        name_en: string;
    } | null;
}

interface HomeProps {
    levels: AfiLevelModel[];
    featuredEvents: EventModel[];
    featuredModules: FeaturedModule[];
    teachingVideoUrl: string | null;
    homePrayer: string | null;
    homePrayerRef: string | null;
    stats: {
        members: number;
        levels: number;
        events: number;
        families: number;
    };
}

const missionIcons: Array<'Cross' | 'Heart' | 'Compass' | 'Users'> = ['Cross', 'Heart', 'Compass', 'Users'];
const iconMap = { Cross, Heart, Compass, Users };

const floatingVerses = [
    { es: "La verdad os hará libres", en: "The truth shall set you free", className: "top-[10%] left-[8%] text-bpb-green-dark" },
    { es: "Lámpara es a mis pies tu palabra", en: "Your word is a lamp to my feet", className: "top-[18%] right-[6%] text-bpb-yellow-dark" },
    { es: "Creciendo en gracia", en: "Growing in grace", className: "top-[42%] left-[4%] text-bpb-green-dark" },
    { es: "Edificados en amor", en: "Built up in love", className: "top-[58%] right-[4%] text-bpb-yellow-dark" },
    { es: "Renovaos en vuestro espíritu", en: "Be renewed in your spirit", className: "bottom-[12%] left-[10%] text-bpb-green-dark" },
    { es: "Fiel es el que os llama", en: "Faithful is He who calls you", className: "bottom-[18%] right-[8%] text-bpb-yellow-dark" },
];

export default function Home({ levels, featuredEvents, featuredModules, teachingVideoUrl, homePrayer, homePrayerRef, stats }: HomeProps) {
    const { t } = useTranslation(['home', 'common']);
    const { props } = usePage<SharedData>();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const site = (props as any).site_settings as Record<string, string> | undefined;

    const slidesData = [
        {
            image: site?.['carusel.imagen_1'] || '/images/carusel/carusel_1.jpg',
            linkPrimary: 'afi.index',
            linkSecondary: 'events.index',
        },
        {
            image: site?.['carusel.imagen_2'] || '/images/carusel/carusel_2.jpg',
            linkPrimary: 'afi.index',
            linkSecondary: 'about',
        },
        {
            image: site?.['carusel.imagen_3'] || '/images/carusel/carusel_3.jpg',
            linkPrimary: 'events.index',
            linkSecondary: 'contact',
        },
    ];

    const slidesTranslations = (t('hero.slides', { returnObjects: true }) as Array<{
        title: string;
        titleAccent: string;
        subtitle: string;
        verse: string;
        verseRef: string;
        primaryCta: string;
        secondaryCta: string;
    }>) || [];

    const [activeSlide, setActiveSlide] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % slidesData.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    const slideText = slidesTranslations[activeSlide] || {
        title: 'Bendecidos',
        titleAccent: 'para Bendecir',
        subtitle: '',
        verse: '',
        verseRef: '',
        primaryCta: '',
        secondaryCta: '',
    };

    return (
        <PublicLayout>
            <Head title={t('meta.title')}>
                <meta name="description" content={t('meta.description')} />
            </Head>

            {/* ===== HERO ===== */}
            <section data-nav-theme="dark" className="relative isolate overflow-hidden bg-black pt-32 pb-24 text-white md:pt-40 md:pb-36">
                {/* Background Carousel Image Layer (placed behind overlays and orbs) */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                    <motion.img
                        key={`bg-${activeSlide}`}
                        src={slidesData[activeSlide].image}
                        alt="BPB Background"
                        initial={{ scale: 1.08 }}
                        animate={{ scale: 1.02 }}
                        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full w-full object-cover select-none pointer-events-none"
                        style={{ opacity: 0.55 }}
                    />
                </div>

                {/* Dark overlays and color-blending gradients */}
                <div className="absolute inset-0 bg-black/45 z-10 pointer-events-none" />

                {/* Glowing gradients on top of image to colorize it */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(148,148,148,0.25),transparent_50%)] z-10 pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(220,221,224,0.2),transparent_50%)] z-10 pointer-events-none" />

                {/* Left and Bottom shadow overlays for text and grid alignment */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/55 to-black/90 z-10 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent z-10 pointer-events-none" />

                {/* Decorative orbs */}
                <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full blur-3xl z-10" style={{ backgroundColor: 'var(--orb-green)' }} />
                <div className="pointer-events-none absolute -left-20 bottom-10 h-72 w-72 rounded-full blur-3xl z-10" style={{ backgroundColor: 'var(--orb-yellow)' }} />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--navbar-border)_1px,transparent_1px)] [background-size:32px_32px] z-10" />

                <div className="container relative mx-auto grid items-center gap-12 px-4 lg:grid-cols-2 lg:px-8 z-20">
                    <div className="relative">
                        <motion.div
                            key={`eyebrow-${activeSlide}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm"
                        >
                            <Sparkles className="h-3.5 w-3.5 text-bpb-yellow" />
                            {t('hero.eyebrow')}
                        </motion.div>

                        <motion.h1
                            key={`title-${activeSlide}`}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.05 }}
                            className="font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-6xl lg:text-7xl xl:text-8xl break-words"
                        >
                            {slideText.title}
                            <br />
                            <span className="bg-gradient-to-r from-bpb-green via-bpb-yellow to-bpb-yellow-dark bg-clip-text text-transparent">
                                {slideText.titleAccent}
                            </span>
                        </motion.h1>

                        <motion.p
                            key={`subtitle-${activeSlide}`}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.15 }}
                            className="mt-6 max-w-xl text-base leading-relaxed text-white/80 md:text-lg"
                        >
                            {slideText.subtitle}
                        </motion.p>

                        <motion.div
                            key={`buttons-${activeSlide}`}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.25 }}
                            className="mt-8 flex flex-wrap items-center gap-3"
                        >
                            <Button asChild size="lg" className="rounded-full bg-bpb-yellow px-8 text-black shadow-lg shadow-bpb-yellow/30 hover:bg-bpb-yellow-dark">
                                <Link href={route(slidesData[activeSlide].linkPrimary)}>
                                    {slideText.primaryCta}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                            <Button asChild size="lg" variant="outline" className="rounded-full border-white/20 bg-white/5 px-8 text-white hover:bg-white/10 hover:text-white">
                                <Link href={route(slidesData[activeSlide].linkSecondary)}>
                                    {slideText.secondaryCta}
                                </Link>
                            </Button>
                        </motion.div>

                        <motion.figure
                            key={`verse-${activeSlide}`}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.35 }}
                            className="mt-10 max-w-md border-l-2 border-bpb-yellow/60 pl-4"
                        >
                            <blockquote className="font-display text-sm italic leading-relaxed text-white/80 md:text-base">
                                "{slideText.verse}"
                            </blockquote>
                            <figcaption className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-bpb-yellow">
                                — {slideText.verseRef}
                            </figcaption>
                        </motion.figure>
                    </div>

                    {/* Right column (empty space, visual sits behind everything in the background) */}
                    <div className="hidden lg:block" />
                </div>

                {/* Carousel navigation indicators */}
                <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2 z-20">
                    {slidesData.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setActiveSlide(i)}
                            className={cn(
                                'h-2 w-2 rounded-full transition-all duration-300',
                                activeSlide === i ? 'w-6 bg-bpb-yellow' : 'bg-white/40 hover:bg-white/70',
                            )}
                            aria-label={`Slide ${i + 1}`}
                        />
                    ))}
                </div>

                {/* Bottom fade */}
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-black/60 z-10 pointer-events-none" />
            </section>

            {/* ===== STATS ===== */}
            <Stats stats={stats} />

            {/* ===== ABOUT PREVIEW ===== */}
            <section data-nav-theme="light" className="py-20 lg:py-28">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="grid items-center gap-12 lg:grid-cols-2">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={viewportOnce}
                            transition={{ duration: 0.6 }}
                            className="relative"
                        >
                            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-bpb-gradient-dark shadow-2xl">
                                {/* Background Image with the carousel transition and opacity effect */}
                                <div className="absolute inset-0 z-0 overflow-hidden">
                                    <motion.img
                                        src="/images/familia.avif"
                                        alt="Familia BPB"
                                        initial={{ opacity: 0, scale: 1.08 }}
                                        whileInView={{ opacity: 0.55, scale: 1.02 }}
                                        viewport={viewportOnce}
                                        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
                                        className="h-full w-full object-cover select-none pointer-events-none"
                                    />
                                </div>

                                {/* Dark overlay for text/logo contrast */}
                                <div className="absolute inset-0 bg-black/45 z-10 pointer-events-none" />

                                {/* Glowing gradients on top of image to colorize it */}
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(148,148,148,0.25),transparent_50%)] z-10 pointer-events-none" />
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(220,221,224,0.2),transparent_50%)] z-10 pointer-events-none" />

                                {/* Center logo */}
                                <div className="absolute inset-0 flex items-center justify-center z-20">
                                    <img src="/images/logo-bpb-white.png" alt="BPB" className="h-40 w-40 object-contain opacity-90 drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]" />
                                </div>

                                {/* Bottom title */}
                                <div className="absolute bottom-0 left-0 right-0 p-8 text-white z-20">
                                    <p className="font-display text-3xl font-bold italic">"{t('aboutPreview.title')}"</p>
                                </div>
                            </div>
                            <div className="absolute -right-6 -top-6 hidden h-32 w-32 rounded-2xl bg-bpb-yellow/20 blur-2xl md:block" />
                        </motion.div>

                        <div>
                            <SectionTitle
                                eyebrow={t('aboutPreview.eyebrow')}
                                title={t('aboutPreview.title')}
                                subtitle={t('aboutPreview.body')}
                                align="left"
                            />
                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={viewportOnce}
                                transition={{ delay: 0.4 }}
                            >
                                <Button asChild size="lg" className="rounded-full bg-bpb-green px-6 text-white hover:bg-bpb-green-dark">
                                    <Link href={route('about')}>
                                        {t('aboutPreview.link')}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </Button>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== AFI PREVIEW ===== */}
            <section data-nav-theme="light" className="relative isolate overflow-hidden bg-bpb-cream py-20 lg:py-28">
                {/* Floating Bible Verses in the Background */}
                <div className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden">
                    {floatingVerses.map((verse, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{
                                opacity: [0, 0.09, 0.09, 0],
                                y: [15, -15, 15],
                            }}
                            transition={{
                                duration: 18,
                                repeat: Infinity,
                                delay: i * 3,
                                ease: 'easeInOut',
                            }}
                            className={cn(
                                "absolute font-display font-bold italic text-3xl md:text-5xl lg:text-6xl tracking-wide select-none pointer-events-none",
                                verse.className
                            )}
                        >
                            {locale === 'en' ? verse.en : verse.es}
                        </motion.div>
                    ))}
                </div>

                <div className="container relative mx-auto px-4 lg:px-8 z-10">
                    <SectionTitle
                        eyebrow={t('afiPreview.eyebrow')}
                        title={t('afiPreview.title')}
                        subtitle={t('afiPreview.body')}
                    />
                    <div className="grid gap-6 md:grid-cols-3">
                        {levels.map((level, i) => (
                            <AfiLevelCard key={level.id} level={level} index={i} />
                        ))}
                    </div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={viewportOnce}
                        transition={{ delay: 0.3 }}
                        className="mt-12 text-center"
                    >
                        <Button asChild size="lg" variant="outline" className="rounded-full border-slate-900/20 bg-white px-8 text-slate-900 hover:bg-slate-900 hover:text-white">
                            <Link href={route('afi.index')}>
                                {t('afiPreview.link')}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </motion.div>
                </div>
            </section>

            {/* ===== EVENTS PREVIEW ===== */}
            {featuredEvents.length > 0 && (
                <section data-nav-theme="light" className="py-20 lg:py-28">
                    <div className="container mx-auto px-4 lg:px-8">
                        <SectionTitle
                            eyebrow={t('eventsPreview.eyebrow')}
                            title={t('eventsPreview.title')}
                            subtitle={t('eventsPreview.body')}
                        />
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {featuredEvents.map((event, i) => (
                                <EventCard key={event.id} event={event} index={i} featured />
                            ))}
                        </div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            transition={{ delay: 0.3 }}
                            className="mt-12 text-center"
                        >
                            <Button asChild size="lg" className="rounded-full bg-bpb-yellow px-8 text-black hover:bg-bpb-yellow-dark">
                                <Link href={route('events.index')}>
                                    {t('common:actions.seeAllEvents')}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </motion.div>
                    </div>
                </section>
            )}

            {/* ===== VISION & MISSION ===== */}
            <section data-nav-theme="light" className="bg-background text-foreground dark:bg-bpb-gradient-dark dark:text-white py-20 lg:py-28 transition-colors duration-300">
                <div className="container mx-auto px-4 lg:px-8">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={viewportOnce}
                        variants={staggerContainer}
                        className="mb-12 text-center"
                    >
                        <motion.span
                            variants={fadeInUp}
                            className="mb-3 inline-block rounded-full border border-bpb-yellow-dark/20 bg-bpb-yellow/10 dark:border-bpb-yellow/30 dark:bg-bpb-yellow/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow"
                        >
                            {t('visionMission.eyebrow')}
                        </motion.span>
                        <motion.h2 variants={fadeInUp} className="font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
                            {t('visionMission.vision.title')}
                        </motion.h2>
                    </motion.div>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Vision */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            transition={{ duration: 0.5 }}
                            className="group relative overflow-hidden rounded-3xl border border-foreground/10 bg-foreground/5 dark:border-bpb-yellow/20 dark:bg-white/5 p-8 backdrop-blur-sm"
                        >
                            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-bpb-yellow/20 blur-2xl" />
                            <div className="relative">
                                <span className="text-xs font-bold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow">
                                    {t('visionMission.vision.label')}
                                </span>
                                <h3 className="mt-2 font-display text-2xl font-bold">{t('visionMission.vision.title')}</h3>
                                <p className="mt-3 text-sm leading-relaxed text-foreground/80 dark:text-white/80 md:text-base">
                                    {t('visionMission.vision.body')}
                                </p>
                            </div>
                        </motion.div>

                        {/* Mission */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="group relative overflow-hidden rounded-3xl border border-foreground/10 bg-foreground/5 dark:border-bpb-green/20 dark:bg-white/5 p-8 backdrop-blur-sm"
                        >
                            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-bpb-green/20 blur-2xl" />
                            <div className="relative">
                                <span className="text-xs font-bold uppercase tracking-[0.18em] text-bpb-green-dark dark:text-bpb-green">
                                    {t('visionMission.mission.label')}
                                </span>
                                <h3 className="mt-2 font-display text-2xl font-bold">{t('visionMission.mission.title')}</h3>
                                <p className="mt-3 text-sm leading-relaxed text-foreground/80 dark:text-white/80 md:text-base">
                                    {t('visionMission.mission.body')}
                                </p>
                                <ol className="mt-6 space-y-3">
                                    {(['evangelism', 'affirmation', 'formation', 'integration'] as const).map((step, i) => {
                                        const Icon = iconMap[missionIcons[i]];
                                        return (
                                            <motion.li
                                                key={step}
                                                initial={{ opacity: 0, x: -10 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                viewport={viewportOnce}
                                                transition={{ delay: 0.2 + i * 0.1 }}
                                                className="flex items-start gap-3"
                                            >
                                                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bpb-green/20 text-bpb-green-dark dark:text-bpb-green">
                                                    <Icon className="h-4 w-4" />
                                                </span>
                                                <div>
                                                    <p className="text-sm font-bold">
                                                        {i + 1}. {t(`missionSteps.${step}`)}
                                                    </p>
                                                    <p className="text-xs text-foreground/70 dark:text-white/70">{t(`missionSteps.${step}Desc`)}</p>
                                                </div>
                                            </motion.li>
                                        );
                                    })}
                                </ol>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ===== TEACHING / ENSEÑANZA ===== */}
            {(featuredModules.length > 0 || teachingVideoUrl) && (
                <section data-nav-theme="light" className="relative isolate overflow-hidden py-20 lg:py-28">
                    {/* Decorative background */}
                    <div className="absolute inset-0 bg-gradient-to-b from-bpb-green/5 via-transparent to-bpb-yellow/5 pointer-events-none" />

                    <div className="container relative mx-auto px-4 lg:px-8">
                        <SectionTitle
                            eyebrow={t('teaching.eyebrow')}
                            title={t('teaching.title')}
                            subtitle={t('teaching.subtitle')}
                        />

                        <div className="grid gap-8 lg:grid-cols-3">
                            {/* Site-wide teaching video fallback */}
                            {featuredModules.length === 0 && teachingVideoUrl && (
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={viewportOnce}
                                    transition={{ duration: 0.5 }}
                                    className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card shadow-md transition hover:shadow-xl lg:col-span-3"
                                >
                                    <div className="grid md:grid-cols-5">
                                        <div className="relative aspect-video md:col-span-3 overflow-hidden bg-bpb-gradient-dark">
                                            <iframe
                                                src={teachingVideoUrl}
                                                title={t('teaching.title')}
                                                className="h-full w-full"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            />
                                        </div>
                                        <div className="flex flex-col justify-center p-8 md:col-span-2">
                                            <span className="mb-2 inline-block text-xs font-semibold uppercase tracking-wider text-bpb-green-dark">
                                                {t('teaching.eyebrow')}
                                            </span>
                                            <h3 className="font-display text-2xl font-bold text-foreground dark:text-white">
                                                {t('teaching.featuredVideo')}
                                            </h3>
                                            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                                {t('teaching.videoDescription')}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {featuredModules.map((modulo, i) => (
                                <motion.div
                                    key={modulo.id}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={viewportOnce}
                                    transition={{ duration: 0.5, delay: i * 0.15 }}
                                    className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card shadow-md transition hover:shadow-xl"
                                >
                                    {/* Video thumbnail or image */}
                                    <div className="relative aspect-video overflow-hidden bg-bpb-gradient-dark">
                                        {modulo.video_url ? (
                                            <iframe
                                                src={modulo.video_url}
                                                title={modulo.nombre}
                                                className="h-full w-full"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            />
                                        ) : modulo.imagen_1 ? (
                                            <img
                                                src={modulo.imagen_1}
                                                alt={modulo.nombre}
                                                className="h-full w-full object-cover transition group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <BookOpen className="h-12 w-12 text-white/20" />
                                            </div>
                                        )}

                                        {/* Play overlay for video */}
                                        {modulo.video_url && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/30">
                                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-bpb-yellow/90 text-black shadow-lg transition group-hover:scale-110">
                                                    <Play className="h-6 w-6" />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="p-6">
                                        {modulo.level && (
                                            <span className="mb-2 inline-block text-xs font-semibold uppercase tracking-wider text-bpb-green-dark">
                                                {locale === 'en' ? modulo.level.name_en : modulo.level.name_es}
                                            </span>
                                        )}
                                        <h3 className="font-display text-xl font-bold text-foreground dark:text-white">
                                            {modulo.nombre}
                                        </h3>
                                        {modulo.descripcion && (
                                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                                                {modulo.descripcion}
                                            </p>
                                        )}

                                        {/* Second image (small) */}
                                        {modulo.imagen_2 && (
                                            <div className="mt-4 overflow-hidden rounded-lg">
                                                <img
                                                    src={modulo.imagen_2}
                                                    alt=""
                                                    className="h-32 w-full object-cover transition group-hover:scale-105"
                                                />
                                            </div>
                                        )}

                                        {/* Social links */}
                                        {(modulo.youtube_url || modulo.instagram_url) && (
                                            <div className="mt-4 flex items-center gap-3 border-t border-border/60 pt-4">
                                                {modulo.youtube_url && (
                                                    <a
                                                        href={modulo.youtube_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50"
                                                    >
                                                        <Youtube className="h-4 w-4" />
                                                        YouTube
                                                    </a>
                                                )}
                                                {modulo.instagram_url && (
                                                    <a
                                                        href={modulo.instagram_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="flex items-center gap-2 rounded-full bg-pink-50 px-4 py-2 text-xs font-semibold text-pink-600 transition hover:bg-pink-100 dark:bg-pink-950/30 dark:text-pink-400 dark:hover:bg-pink-950/50"
                                                    >
                                                        <Instagram className="h-4 w-4" />
                                                        Instagram
                                                    </a>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            transition={{ delay: 0.3 }}
                            className="mt-12 text-center"
                        >
                            <Button asChild size="lg" variant="outline" className="rounded-full border-foreground/20 px-8 hover:bg-foreground hover:text-background">
                                <Link href={route('afi.index')}>
                                    {t('teaching.link')}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </motion.div>
                    </div>
                </section>
            )}

            {/* ===== PRAYER / ORACIÓN ===== */}
            {homePrayer && (
                <section data-nav-theme="light" className="relative isolate overflow-hidden bg-bpb-gradient-hero py-20 lg:py-24">
                    <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-bpb-yellow/10 blur-3xl" />
                    <div className="pointer-events-none absolute -left-20 bottom-10 h-72 w-72 rounded-full bg-bpb-green/10 blur-3xl" />
                    <div className="container relative mx-auto px-4 lg:px-8 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            transition={{ duration: 0.5 }}
                            className="mx-auto max-w-3xl"
                        >
                            <span className="mb-4 inline-block rounded-full border border-foreground/10 bg-foreground/5 dark:border-white/10 dark:bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow backdrop-blur-sm">
                                {t('prayer.eyebrow')}
                            </span>
                            <blockquote className="mt-6 font-display text-2xl italic leading-relaxed text-foreground dark:text-white md:text-3xl">
                                "{homePrayer}"
                            </blockquote>
                            {homePrayerRef && (
                                <figcaption className="mt-4 text-sm font-bold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow">
                                    — {homePrayerRef}
                                </figcaption>
                            )}
                        </motion.div>
                    </div>
                </section>
            )}

            {/* ===== CTA ===== */}
            <CtaSection
                title={t('cta.title')}
                body={t('cta.body')}
                primary={{ label: t('cta.primaryCta'), href: route('contact') }}
                secondary={{ label: t('cta.secondaryCta'), href: route('about') }}
            />
        </PublicLayout>
    );
}
