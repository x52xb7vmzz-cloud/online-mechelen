import { createContext, useContext, useMemo, useState } from 'react';
import { translations } from '../i18n.js';

const LangContext = createContext({
  lang: 'nl',
  setLang: () => {},
  t: (key) => key
});

function getNested(source, path) {
  return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    if (typeof window === 'undefined') {
      return 'nl';
    }
    return window.localStorage.getItem('online.lang') || 'nl';
  });

  const value = useMemo(() => {
    const t = (key) => {
      const result = getNested(translations[lang] || translations.nl, key);
      return result ?? key;
    };

    const updateLang = (next) => {
      setLang(next);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('online.lang', next);
      }
    };

    return { lang, setLang: updateLang, t };
  }, [lang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useI18n() {
  return useContext(LangContext);
}
