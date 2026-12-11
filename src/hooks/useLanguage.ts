import { useEffect } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { CycleId, UiLanguage } from '../types/curriculum';

export function useLanguage(uiLanguage: UiLanguage, activeCycle: CycleId) {
  useEffect(() => {
    const root = document.documentElement;
    root.lang = uiLanguage;
    root.dir = uiLanguage === 'ar' ? 'rtl' : 'ltr';
    root.setAttribute('data-cycle', activeCycle);
  }, [uiLanguage, activeCycle]);

  return {
    t: TRANSLATIONS[uiLanguage],
    isRtl: uiLanguage === 'ar',
  };
}
