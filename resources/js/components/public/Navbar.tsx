import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { LanguageSwitcher } from '@/components/public/LanguageSwitcher';
import { ThemeToggle } from '@/components/public/ThemeToggle';
import { cn } from '@/lib/utils';

const navKeys: Array<{ key: 'home' | 'about' | 'afi' | 'events' | 'contact'; routeName: string }> = [
    { key: 'home', routeName: 'home' },
    { key: 'about', routeName: 'about' },
    { key: 'afi', routeName: 'afi.index' },
    { key: 'events', routeName: 'events.index' },
    { key: 'contact', routeName: 'contact' },
];

export function Navbar() {
    const { t, i18n } = useTranslation('nav');
    const { url, props } = usePage();
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const locale = (props.locale ?? 'es') as 'es' | 'en';

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 16);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setOpen(false);
    }, [url]);

    const isActive = (routeName: string) => {
        const current = url.split('?')[0];
        if (routeName === 'home') return current === '/';
        return current.startsWith(`/${routeName}`) || current.includes(routeName.replace('.', '/'));
    };

    return (
        <motion.header
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className={cn(
                'fixed inset-x-0 top-0 z-50 transition-all duration-300',
                scrolled
                    ? 'border-b border-[var(--navbar-border)] bg-[var(--navbar-bg)] backdrop-blur-xl'
                    : 'bg-transparent',
            )}
        >
            <nav className="container mx-auto flex h-20 items-center justify-between px-4 lg:px-8">
                {/* Logo */}
                <Link href={route('home')} className="group flex items-center gap-3">
                    <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-[var(--navbar-logo-bg)] ring-1 ring-[var(--navbar-border)] transition group-hover:ring-bpb-yellow/50">
                        <img
                            src="/images/logo-bpb-white.png"
                            alt="BPB"
                            className="h-8 w-8 object-contain"
                            style={{ filter: scrolled ? 'var(--logo-filter)' : 'none' }}
                            loading="eager"
                        />
                    </div>
                    <div className="hidden flex-col leading-tight sm:flex">
                        <span className={cn("font-display text-xl font-bold tracking-tight", scrolled ? "text-[var(--navbar-text-active)]" : "text-white")}>
                            BPB
                        </span>
                        <span className={cn("text-[10px] uppercase tracking-[0.18em]", scrolled ? "text-[var(--navbar-text-muted)]" : "text-white/75")}>
                            {t('home') === 'Home' ? 'Blessed to Bless' : 'Bendecidos para Bendecir'}
                        </span>
                    </div>
                </Link>

                {/* Desktop nav */}
                <ul className="hidden items-center gap-1 lg:flex">
                    {navKeys.map((item) => (
                        <li key={item.key}>
                            <Link
                                href={route(item.routeName)}
                                className={cn(
                                    'group relative inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition-colors',
                                    isActive(item.routeName)
                                        ? scrolled
                                            ? 'text-[var(--navbar-text-active)]'
                                            : 'text-white'
                                        : scrolled
                                            ? 'text-[var(--navbar-text-muted)] hover:text-[var(--navbar-text-active)]'
                                            : 'text-white/80 hover:text-white',
                                )}
                            >
                                {t(item.key)}
                                {isActive(item.routeName) && (
                                    <motion.span
                                        layoutId="nav-active"
                                        className="absolute inset-0 -z-10 rounded-full bg-[var(--navbar-active-bg)] ring-1 ring-[var(--navbar-border)]"
                                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                    />
                                )}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Right side */}
                <div className="flex items-center gap-2">
                    <div className="hidden items-center gap-2 md:flex">
                        <ThemeToggle />
                        <LanguageSwitcher />
                    </div>
                    <Button
                        asChild
                        size="sm"
                        className="hidden rounded-full bg-bpb-yellow font-semibold text-black shadow-lg shadow-bpb-yellow/20 hover:bg-bpb-yellow-dark lg:inline-flex"
                    >
                        <Link href={route('contact')}>
                            {t('contact')}
                        </Link>
                    </Button>

                    {/* Mobile menu */}
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={cn("hover:bg-[var(--navbar-active-bg)] lg:hidden", scrolled ? "text-[var(--navbar-text)]" : "text-white")}
                                aria-label={t('openMenu')}
                            >
                                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-full max-w-sm border-l-[var(--navbar-border)] bg-[var(--mobile-menu-bg)] p-0 text-[var(--foreground)] backdrop-blur-xl">
                            <SheetHeader className="border-b border-[var(--navbar-border)] p-6">
                                <SheetTitle className="flex items-center gap-3 text-[var(--foreground)]">
                                    <img
                                        src="/images/logo-bpb-white.png"
                                        alt="BPB"
                                        className="h-8 w-8 object-contain"
                                        style={{ filter: 'var(--logo-filter)' }}
                                    />
                                    <span className="font-display text-2xl font-bold">BPB</span>
                                </SheetTitle>
                            </SheetHeader>
                            <div className="flex flex-col gap-1 p-4">
                                {navKeys.map((item, i) => (
                                    <motion.div
                                        key={item.key}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                    >
                                        <Link
                                            href={route(item.routeName)}
                                            className={cn(
                                                'flex items-center rounded-xl px-4 py-3 text-base font-medium transition',
                                                isActive(item.routeName)
                                                    ? 'bg-bpb-yellow/10 text-bpb-yellow-dark font-semibold'
                                                    : 'text-foreground/80 hover:bg-foreground/5 hover:text-foreground',
                                            )}
                                        >
                                            {t(item.key)}
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                            <div className="absolute inset-x-0 bottom-0 border-t border-[var(--navbar-border)] p-4 bg-[var(--mobile-menu-bg)]">
                                <div className="mb-3 flex items-center justify-center gap-3 lg:hidden">
                                    <ThemeToggle />
                                    <LanguageSwitcher />
                                </div>
                                <Button
                                    asChild
                                    className="w-full rounded-full bg-bpb-yellow text-black hover:bg-bpb-yellow-dark"
                                >
                                    <Link href={route('contact')}>
                                        {t('contact')}
                                    </Link>
                                </Button>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </nav>
            <AnimatePresence>
                {scrolled && (
                    <motion.div
                        key="gradient-line"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        exit={{ scaleX: 0 }}
                        transition={{ duration: 0.4 }}
                        className="h-px origin-left bg-gradient-to-r from-bpb-green via-bpb-yellow to-transparent"
                    />
                )}
            </AnimatePresence>
        </motion.header>
    );
}
