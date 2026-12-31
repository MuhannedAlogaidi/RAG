const english = {
  profile: 'Profile details',
  account: 'Account',
  preferences: 'Preferences',
  security: 'Security',
  records: 'Records',
  updated: 'Last updated',
  menu: 'Account settings',
}
type Key = keyof typeof english
const dictionaries: Record<string, Record<Key, string>> = {
  'en-US': english,
  'en-GB': english,
  'ar-IQ': {
    profile: 'تفاصيل الملف الشخصي',
    account: 'الحساب',
    preferences: 'التفضيلات',
    security: 'الأمان',
    records: 'السجلات',
    updated: 'آخر تحديث',
    menu: 'إعدادات الحساب',
  },
  'es-ES': {
    profile: 'Datos del perfil',
    account: 'Cuenta',
    preferences: 'Preferencias',
    security: 'Seguridad',
    records: 'Registros',
    updated: 'Última actualización',
    menu: 'Configuración de la cuenta',
  },
  'fr-FR': {
    profile: 'Détails du profil',
    account: 'Compte',
    preferences: 'Préférences',
    security: 'Sécurité',
    records: 'Dossiers',
    updated: 'Dernière mise à jour',
    menu: 'Paramètres du compte',
  },
  'de-DE': {
    profile: 'Profildetails',
    account: 'Konto',
    preferences: 'Einstellungen',
    security: 'Sicherheit',
    records: 'Einträge',
    updated: 'Zuletzt aktualisiert',
    menu: 'Kontoeinstellungen',
  },
  'ja-JP': {
    profile: 'プロフィール詳細',
    account: 'アカウント',
    preferences: '環境設定',
    security: 'セキュリティ',
    records: 'レコード',
    updated: '最終更新',
    menu: 'アカウント設定',
  },
}
export function localize(locale: string) {
  const lang = Object.hasOwn(dictionaries, locale) ? locale : 'en-US'
  return {
    lang,
    dir: lang === 'ar-IQ' ? 'rtl' : 'ltr',
    t: (key: Key) => dictionaries[lang][key],
    number: (value: number) => new Intl.NumberFormat(lang).format(value),
  }
}
