import { usePage } from '@inertiajs/react';
import { Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { Card, CardContent } from '@/components/ui/card';
import type { AfiCourseModel } from '@/types';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';

export function CourseCard({ course, index = 0 }: { course: AfiCourseModel; index?: number }) {
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';

    return (
        <motion.div variants={fadeInUp} whileHover={{ y: -4 }} className="h-full">
            <Card className="group h-full border-border/60 bg-card transition-all hover:border-bpb-green/40 hover:shadow-lg hover:shadow-bpb-green/5">
                <CardContent className="flex h-full flex-col p-6">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-bpb-green/10 text-bpb-green-dark transition group-hover:bg-bpb-green/20">
                        <span className="font-display text-lg font-bold">{index + 1}</span>
                    </div>
                    <h4 className="font-display text-lg font-bold leading-tight">{locale === 'en' ? course.name_en : course.name_es}</h4>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {locale === 'en' ? course.summary_en : course.summary_es}
                    </p>
                    {course.duration_hours && (
                        <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            {course.duration_hours}h
                        </div>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    );
}

export function CourseGrid({ courses }: { courses: AfiCourseModel[] }) {
    return (
        <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
            {courses.map((course, i) => (
                <CourseCard key={course.id} course={course} index={i} />
            ))}
        </motion.div>
    );
}
