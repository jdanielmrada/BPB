import { Head, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionTitle } from '@/components/public/SectionTitle';
import { StudentGrid } from '@/components/afi/StudentCard';
import { Button } from '@/components/ui/button';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { AfiLevelModel, AfiStudentModel } from '@/types';

interface Props {
    students: AfiStudentModel[];
    levels: AfiLevelModel[];
}

export default function AfiStudents({ students, levels }: Props) {
    const { t } = useTranslation('afi');
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const [filter, setFilter] = useState<string>('all');

    const filtered = filter === 'all' ? students : students.filter((s) => s.level?.slug === filter);

    return (
        <PublicLayout>
            <Head title={`${t('students.title')} | AFI`}>
                <meta name="description" content={t('students.subtitle')} />
            </Head>

            {/* Hero */}
            <section data-nav-theme="light" className="relative isolate overflow-hidden bg-bpb-gradient-hero pt-32 pb-16 text-white md:pt-40">
                <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-bpb-yellow/15 blur-3xl" />
                <div className="container relative mx-auto px-4 lg:px-8">
                    <motion.div
                        initial="hidden"
                        animate="show"
                        variants={staggerContainer}
                        className="max-w-3xl"
                    >
                        <motion.span
                            variants={fadeInUp}
                            className="mb-4 inline-block rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-bpb-yellow backdrop-blur-sm"
                        >
                            AFI · {t('students.title')}
                        </motion.span>
                        <motion.h1
                            variants={fadeInUp}
                            className="font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-6xl lg:text-7xl"
                        >
                            {t('students.title')}
                        </motion.h1>
                        <motion.p
                            variants={fadeInUp}
                            className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg"
                        >
                            {t('students.subtitle')}
                        </motion.p>
                    </motion.div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-black/50" />
            </section>

            {/* Filter */}
            <section data-nav-theme="light" className="py-12">
                <div className="container mx-auto px-4 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={viewportOnce}
                        className="mb-8 flex flex-wrap items-center justify-center gap-2"
                    >
                        <Button
                            size="sm"
                            variant={filter === 'all' ? 'default' : 'outline'}
                            onClick={() => setFilter('all')}
                            className={cn('rounded-full', filter === 'all' && 'bg-foreground text-background')}
                        >
                            {t('common:actions.viewAll')} ({students.length})
                        </Button>
                        {levels.map((level) => {
                            const count = students.filter((s) => s.level?.id === level.id).length;
                            if (count === 0) return null;
                            return (
                                <Button
                                    key={level.id}
                                    size="sm"
                                    variant={filter === level.slug ? 'default' : 'outline'}
                                    onClick={() => setFilter(level.slug)}
                                    className={cn(
                                        'rounded-full',
                                        filter === level.slug && level.color_token === 'green' && 'bg-level-green text-white',
                                        filter === level.slug && level.color_token === 'yellow' && 'bg-level-yellow text-black',
                                        filter === level.slug && level.color_token === 'black' && 'bg-level-black text-white',
                                    )}
                                >
                                    {locale === 'en' ? level.name_en : level.name_es} ({count})
                                </Button>
                            );
                        })}
                    </motion.div>

                    {filtered.length > 0 ? (
                        <StudentGrid students={filtered} />
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="py-16 text-center"
                        >
                            <p className="text-muted-foreground">{t('common:loading') === 'Loading...' ? 'No students in this level yet.' : 'Aún no hay estudiantes en este nivel.'}</p>
                        </motion.div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
