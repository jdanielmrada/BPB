import { type ReactNode, useEffect } from 'react';
import { motion } from 'framer-motion';
import { usePage } from '@inertiajs/react';
import i18n from '@/i18n';
import type { SharedData } from '@/types';

import { Navbar } from '@/components/public/Navbar';
import { Footer } from '@/components/public/Footer';

export function PublicLayout({ children }: { children: ReactNode }) {
    const { props } = usePage<SharedData>();
    const locale = props.locale;

    useEffect(() => {
        if (locale && i18n.language !== locale) {
            i18n.changeLanguage(locale);
        }
    }, [locale]);
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <Navbar />
            <motion.main
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="flex-1"
            >
                {children}
            </motion.main>
            <Footer />
        </div>
    );
}
