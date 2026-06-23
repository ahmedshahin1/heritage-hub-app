import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ar from './locales/ar.json';

/**
 * i18n.ts
 * ----------------------------------------------------------------------------
 * Minimal i18next + react-i18next setup for English/Arabic. No
 * expo-localization / AsyncStorage dependency yet, so the device's system
 * language isn't auto-detected and the chosen language isn't persisted
 * across app restarts — both are one-line additions once those packages are
 * added (see RTL implementation notes in the Phase 11 follow-up review).
 */
export const RTL_LANGUAGES = ['ar'];
export const isRTLLanguage = (lng: string) => RTL_LANGUAGES.includes(lng);

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
