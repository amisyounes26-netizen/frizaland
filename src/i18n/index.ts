import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import dz from './ar-DZ.json'
import ar from './ar.json'
import fr from './fr.json'

const sync = (lng: string) => {
  document.documentElement.lang = lng
  document.documentElement.dir = lng.startsWith('ar') ? 'rtl' : 'ltr'
  try { localStorage.setItem('lang', lng) } catch { /* storage unavailable */ }
}
let saved = 'ar-DZ'
try { saved = localStorage.getItem('lang') ?? saved } catch { /* storage unavailable */ }

i18n.on('languageChanged', sync)
i18n.use(initReactI18next).init({
  resources: { 'ar-DZ': { translation: dz }, ar: { translation: ar }, fr: { translation: fr } },
  lng: saved, fallbackLng: 'ar-DZ', interpolation: { escapeValue: false },
})
export default i18n
