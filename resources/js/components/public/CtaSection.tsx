import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CtaSectionProps {
    title: ReactNode;
    body?: ReactNode;
    primary?: { label: string; href: string };
    secondary?: { label: string; href: string };
    className?: string;
    variant?: 'light' | 'dark';
}

const container: Variants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] } },
};

export function CtaSection({ title, body, primary, secondary, className, variant = 'dark' }: CtaSectionProps) {
    return (
        <section className={cn('py-20 lg:py-28', className)}>
            <div className="container mx-auto px-4 lg:px-8">
                <motion.div
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: '-80px' }}
                    variants={container}
                    className={cn(
                        'relative overflow-hidden rounded-3xl px-8 py-16 text-center md:px-16 md:py-20',
                        variant === 'dark'
                            ? 'bg-card text-foreground border border-foreground/10 dark:bg-bpb-gradient-dark dark:text-white dark:border-0'
                            : 'border bg-card text-card-foreground shadow-lg',
                    )}
                >
                    {variant === 'dark' && (
                        <>
                            <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-bpb-green/20 blur-3xl" />
                            <div className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-bpb-yellow/15 blur-3xl" />
                        </>
                    )}
                    <div className="relative z-10 mx-auto max-w-2xl">
                        <h2 className="font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
                            {title}
                        </h2>
                        {body && <p className={cn('mt-4 text-base md:text-lg', variant === 'dark' ? 'text-foreground/80 dark:text-white/80' : 'text-muted-foreground')}>{body}</p>}
                        {(primary || secondary) && (
                            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                                {primary && (
                                    <Button asChild size="lg" className="rounded-full bg-bpb-yellow px-8 text-black hover:bg-bpb-yellow-dark">
                                        <a href={primary.href}>{primary.label}</a>
                                    </Button>
                                )}
                                {secondary && (
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="outline"
                                        className={cn(
                                            "rounded-full px-8",
                                            variant === 'dark'
                                                ? "border-foreground/20 bg-foreground/5 text-foreground hover:bg-foreground/10 dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:bg-white/10 dark:hover:text-white"
                                                : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                                        )}
                                    >
                                        <a href={secondary.href}>{secondary.label}</a>
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
