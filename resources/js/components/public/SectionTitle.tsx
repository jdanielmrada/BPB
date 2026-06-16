import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface SectionTitleProps {
    eyebrow?: ReactNode;
    title: ReactNode;
    subtitle?: ReactNode;
    align?: 'left' | 'center';
    className?: string;
    children?: ReactNode;
}

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] } },
};

export function SectionTitle({ eyebrow, title, subtitle, align = 'center', className, children }: SectionTitleProps) {
    return (
        <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            variants={containerVariants}
            className={cn('mb-12 max-w-3xl', align === 'center' ? 'mx-auto text-center' : 'text-left', className)}
        >
            {eyebrow && (
                <motion.span
                    variants={itemVariants}
                    className="mb-3 inline-block rounded-full border border-bpb-yellow-dark/20 bg-bpb-yellow/10 dark:border-bpb-yellow/30 dark:bg-bpb-yellow/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow"
                >
                    {eyebrow}
                </motion.span>
            )}
            <motion.h2 variants={itemVariants} className="font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
                {title}
            </motion.h2>
            {subtitle && (
                <motion.p variants={itemVariants} className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                    {subtitle}
                </motion.p>
            )}
            {children}
        </motion.div>
    );
}
