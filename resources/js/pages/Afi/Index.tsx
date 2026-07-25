import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SectionTitle } from '@/components/public/SectionTitle';
import AfiWhatsAppModal from '@/components/afi/AfiWhatsAppModal';
import { AfiTimeline } from '@/components/afi/AfiTimeline';
import { StudentGrid } from '@/components/afi/StudentCard';
import { CourseGrid } from '@/components/afi/CourseCard';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import type { AfiCourseModel, AfiLevelModel, AfiStudentModel } from '@/types';

interface Props {
    levels: AfiLevelModel[];
    featuredStudents: AfiStudentModel[];
    featuredCourses: AfiCourseModel[];
}

export default function AfiIndex({ levels, featuredStudents, featuredCourses }: Props) {
    const { t } = useTranslation('afi');
    const { props } = usePage();
    const site = (props as any).site_settings as Record<string, string> | undefined;
    const whatsapp = site?.['whatsapp.number'] || null;

    return (
        <PublicLayout>
            <Head title={t('meta.title')}>
                <meta name="description" content={t('meta.description')} />
            </Head>

            {/* Hero */}
            <section data-nav-theme="light" className="relative isolate overflow-hidden bg-bpb-gradient-hero pt-32 pb-20 text-[var(--hero-text)] md:pt-40 transition-colors duration-300">
                <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-bpb-green/20 blur-3xl" />
                <div className="pointer-events-none absolute -left-20 bottom-10 h-72 w-72 rounded-full bg-bpb-yellow/15 blur-3xl" />
                <div className="container relative mx-auto px-4 lg:px-8">
                    <motion.div
                        initial="hidden"
                        animate="show"
                        variants={staggerContainer}
                        className="max-w-3xl"
                    >
                        <motion.span
                            variants={fadeInUp}
                            className="mb-4 inline-block rounded-full border border-[var(--navbar-border)] bg-[var(--navbar-active-bg)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-bpb-yellow-dark backdrop-blur-sm"
                        >
                            {t('hero.eyebrow')}
                        </motion.span>
                        <motion.h1
                            variants={fadeInUp}
                            className="font-display text-7xl font-bold leading-[0.9] tracking-tight md:text-8xl lg:text-9xl"
                        >
                            {t('hero.title')}
                        </motion.h1>
                        <motion.p
                            variants={fadeInUp}
                            className="mt-4 font-display text-xl italic text-bpb-yellow-dark md:text-2xl"
                        >
                            {t('hero.subtitle')}
                        </motion.p>
                        <motion.p
                            variants={fadeInUp}
                            className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--hero-text)]/80 md:text-lg"
                        >
                            {t('hero.body')}
                        </motion.p>
                        <motion.figure
                            variants={fadeInUp}
                            className="mt-8 max-w-2xl rounded-2xl border border-bpb-yellow/20 bg-bpb-yellow/5 p-5"
                        >
                            <blockquote className="font-display text-sm italic leading-relaxed text-[var(--hero-text)]/90">
                                "{t('verse.text')}"
                            </blockquote>
                            <figcaption className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-bpb-yellow">
                                — {t('verse.ref')}
                            </figcaption>
                        </motion.figure>
                    </motion.div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[var(--background)] pointer-events-none" />
            </section>

            {/* Requirements strip */}
            <section data-nav-theme="light" className="border-y border-bpb-yellow/20 bg-bpb-yellow/5 py-6">
                <div className="container mx-auto flex items-center gap-3 px-4 text-sm md:px-8">
                    <Sparkles className="h-5 w-5 shrink-0 text-bpb-yellow-dark" />
                    <p className="text-foreground/80">{t('hero.requirements')}</p>
                </div>
            </section>

            {/* Timeline */}
            <section data-nav-theme="light" className="py-20 lg:py-28">
                <div className="container mx-auto px-4 lg:px-8">
                    <SectionTitle
                        eyebrow={t('timeline.eyebrow')}
                        title={t('timeline.title')}
                        subtitle={t('timeline.subtitle')}
                    />
                    <AfiTimeline levels={levels} />
                </div>
            </section>

            {/* Featured Courses */}
            <section data-nav-theme="light" className="bg-bpb-cream py-20 lg:py-28">
                <div className="container mx-auto px-4 lg:px-8">
                    <SectionTitle
                        eyebrow={t('courses.title')}
                        title={t('courses.title')}
                        subtitle={t('courses.subtitle')}
                    />
                    <CourseGrid courses={featuredCourses} />
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={viewportOnce}
                        transition={{ delay: 0.3 }}
                        className="mt-12 text-center"
                    >
                        <Button asChild size="lg" variant="outline" className="rounded-full px-8">
                            <Link href={route('afi.courses')}>
                                {t('courses.viewAll')} →
                            </Link>
                        </Button>
                    </motion.div>
                </div>
            </section>

            {/* Featured Students */}
            {featuredStudents.length > 0 && (
                <section data-nav-theme="light" className="py-20 lg:py-28">
                    <div className="container mx-auto px-4 lg:px-8">
                        <SectionTitle
                            eyebrow={t('students.title')}
                            title={t('students.title')}
                            subtitle={t('students.subtitle')}
                        />
                        <StudentGrid students={featuredStudents} />
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            transition={{ delay: 0.3 }}
                            className="mt-12 text-center"
                        >
                            <Button asChild size="lg" variant="outline" className="rounded-full px-8">
                                <Link href={route('afi.students')}>
                                    {t('students.title')} →
                                </Link>
                            </Button>
                        </motion.div>
                    </div>
                </section>
            )}

            {/* CTA */}
            <section data-nav-theme="light" className="bg-bpb-cream py-20">
                <div className="container mx-auto px-4 lg:px-8 text-center">
                    <h2 className="font-display text-2xl font-bold md:text-3xl">{t('cta.title')}</h2>
                    <p className="mt-4 max-w-xl mx-auto text-muted-foreground">{t('cta.body')}</p>
                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <AfiWhatsAppModal
                            whatsapp={whatsapp}
                            contextType="AFI"
                            contextName="Escuela de Formación"
                            triggerLabel={t('cta.primaryCta')}
                            triggerClassName="rounded-full bg-[#25D366] px-10 h-14 text-base font-semibold text-white shadow-lg shadow-[#25D366]/30 hover:bg-[#128C7E]"
                        />
                        <Button asChild size="lg" variant="outline" className="rounded-full px-8 h-14">
                            <Link href={route('afi.index')}>{t('cta.secondaryCta')}</Link>
                        </Button>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
