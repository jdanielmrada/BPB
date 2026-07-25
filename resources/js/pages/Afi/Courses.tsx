import { Head, Link, router, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SectionTitle } from '@/components/public/SectionTitle';
import AfiWhatsAppModal from '@/components/afi/AfiWhatsAppModal';
import { CourseGrid } from '@/components/afi/CourseCard';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import type { AfiCourseModel, AfiLevelModel } from '@/types';

interface PaginatedCourses {
    data: AfiCourseModel[];
    links: unknown[];
    current_page: number;
    last_page: number;
    total: number;
}

interface Props {
    courses: PaginatedCourses;
    levels: AfiLevelModel[];
    filters: {
        level?: string;
        q?: string;
    };
}

export default function AfiCourses({ courses, levels, filters }: Props) {
    const { t } = useTranslation('afi');
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const site = (props as any).site_settings as Record<string, string> | undefined;
    const whatsapp = site?.['whatsapp.number'] || null;

    const [search, setSearch] = useState(filters.q ?? '');
    const [levelFilter, setLevelFilter] = useState(filters.level ?? 'all');

    const hasActiveFilters = (filters.q && filters.q.length > 0) || (filters.level && filters.level !== 'all');

    function applyFilters(e: React.FormEvent) {
        e.preventDefault();
        router.get(
            route('afi.courses'),
            {
                level: levelFilter !== 'all' ? levelFilter : undefined,
                q: search || undefined,
            },
            { preserveState: true },
        );
    }

    function clearFilters() {
        setSearch('');
        setLevelFilter('all');
        router.get(route('afi.courses'), {}, { preserveState: true });
    }

    return (
        <PublicLayout>
            <Head title={t('courses.pageTitle')}>
                <meta name="description" content={t('courses.pageSubtitle')} />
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
                            AFI · {t('courses.title')}
                        </motion.span>
                        <motion.h1
                            variants={fadeInUp}
                            className="font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-6xl lg:text-7xl"
                        >
                            {t('courses.pageTitle')}
                        </motion.h1>
                        <motion.p
                            variants={fadeInUp}
                            className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg"
                        >
                            {t('courses.pageSubtitle')}
                        </motion.p>
                        <motion.div variants={fadeInUp} className="mt-6">
                            <Button asChild variant="ghost" size="sm" className="text-white/70 hover:text-white">
                                <Link href={route('afi.index')}>
                                    <ArrowLeft className="mr-1.5 h-4 w-4" />
                                    {t('common:actions.back') !== 'Back' ? t('common:actions.back') : 'Back'}
                                </Link>
                            </Button>
                        </motion.div>
                    </motion.div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-black/50" />
            </section>

            {/* Filters */}
            <section data-nav-theme="light" className="py-12">
                <div className="container mx-auto px-4 lg:px-8">
                    <motion.form
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={viewportOnce}
                        onSubmit={applyFilters}
                        className="mx-auto mb-8 flex max-w-2xl flex-wrap items-end gap-3"
                    >
                        <div className="flex-1 min-w-[160px]">
                            <label htmlFor="level-select" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {t('courses.filterByLevel')}
                            </label>
                            <select
                                id="level-select"
                                value={levelFilter}
                                onChange={(e) => setLevelFilter(e.target.value)}
                                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            >
                                <option value="all">{t('courses.allLevels')}</option>
                                {levels.map((level) => (
                                    <option key={level.id} value={level.id}>
                                        {locale === 'en' ? level.name_en : level.name_es}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex-[2] min-w-[200px]">
                            <label htmlFor="search-input" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                <Search className="mr-1 inline-block h-3 w-3" />
                                {t('courses.searchPlaceholder')}
                            </label>
                            <Input
                                id="search-input"
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t('courses.searchPlaceholder')}
                                className="h-10"
                            />
                        </div>

                        <Button type="submit" size="default" className="h-10 rounded-lg">
                            {locale === 'en' ? 'Filter' : 'Filtrar'}
                        </Button>

                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={clearFilters}
                                className="h-10 text-muted-foreground hover:text-foreground"
                            >
                                <X className="mr-1 h-4 w-4" />
                                {t('courses.clearFilters')}
                            </Button>
                        )}
                    </motion.form>

                    {/* Results */}
                    {courses.data.length > 0 ? (
                        <>
                            <motion.p
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={viewportOnce}
                                className="mb-4 text-center text-sm text-muted-foreground"
                            >
                                {courses.total} {courses.total === 1 ? t('level.courseCount_one', { count: courses.total }) : t('level.courseCount_other', { count: courses.total })}
                            </motion.p>
                            <CourseGrid courses={courses.data} />
                        </>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            className="flex flex-col items-center py-20 text-center"
                        >
                            <BookOpen className="mb-4 h-12 w-12 text-muted-foreground/40" />
                            <h3 className="font-display text-xl font-bold">{t('courses.empty.title')}</h3>
                            <p className="mt-2 max-w-md text-muted-foreground">{t('courses.empty.body')}</p>
                        </motion.div>
                    )}

                    {/* Pagination */}
                    {courses.last_page > 1 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={viewportOnce}
                            className="mt-10 flex items-center justify-center gap-2"
                        >
                            {Array.from({ length: courses.last_page }, (_, i) => i + 1).map((page) => (
                                <Button
                                    key={page}
                                    variant={page === courses.current_page ? 'default' : 'outline'}
                                    size="sm"
                                    className="h-9 w-9 rounded-full"
                                    onClick={() =>
                                        router.get(
                                            route('afi.courses'),
                                            {
                                                page,
                                                level: filters.level !== 'all' ? filters.level : undefined,
                                                q: filters.q || undefined,
                                            },
                                            { preserveState: true },
                                        )
                                    }
                                >
                                    {page}
                                </Button>
                            ))}
                        </motion.div>
                    )}
                </div>
            </section>

            {/* CTA */}
            <section data-nav-theme="light" className="bg-bpb-cream py-20">
                <div className="container mx-auto px-4 lg:px-8 text-center">
                    <h2 className="font-display text-2xl font-bold md:text-3xl">{t('cta.title')}</h2>
                    <p className="mt-4 max-w-xl mx-auto text-muted-foreground">{t('cta.body')}</p>
                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <AfiWhatsAppModal
                            whatsapp={whatsapp}
                            contextType="AFI"
                            contextName="Cursos"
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
