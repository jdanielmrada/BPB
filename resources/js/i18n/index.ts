import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import esCommon from './es/common.json';
import esHome from './es/home.json';
import esAbout from './es/about.json';
import esAfi from './es/afi.json';
import esEvents from './es/events.json';
import esContact from './es/contact.json';
import esNav from './es/nav.json';
import esFooter from './es/footer.json';

import enCommon from './en/common.json';
import enHome from './en/home.json';
import enAbout from './en/about.json';
import enAfi from './en/afi.json';
import enEvents from './en/events.json';
import enContact from './en/contact.json';
import enNav from './en/nav.json';
import enFooter from './en/footer.json';

export const supportedLngs = ['es', 'en'] as const;
export type SupportedLocale = (typeof supportedLngs)[number];

const resources = {
    es: {
        common: esCommon,
        home: esHome,
        about: esAbout,
        afi: esAfi,
        events: esEvents,
        contact: esContact,
        nav: esNav,
        footer: esFooter,
    },
    en: {
        common: enCommon,
        home: enHome,
        about: enAbout,
        afi: enAfi,
        events: enEvents,
        contact: enContact,
        nav: enNav,
        footer: enFooter,
    },
} as const;

void i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'es',
        supportedLngs: [...supportedLngs],
        ns: ['common', 'home', 'about', 'afi', 'events', 'contact', 'nav', 'footer'],
        defaultNS: 'common',
        detection: {
            order: ['cookie', 'htmlTag', 'navigator'],
            lookupCookie: 'bpb_locale',
            caches: ['cookie'],
            cookieMinutes: 60 * 24 * 365,
        },
        interpolation: {
            escapeValue: false,
        },
        react: {
            useSuspense: false,
        },
    });

export default i18n;
