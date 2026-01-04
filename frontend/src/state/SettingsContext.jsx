import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiGet } from '../api.js';

const SettingsContext = createContext({
  settings: {},
  loading: false,
  reload: () => {}
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGet('/api/settings?keys=store,pickup,faq');
      setSettings(data.settings || {});
    } catch (error) {
      setSettings({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const value = useMemo(
    () => ({
      settings,
      loading,
      reload: load
    }),
    [settings, loading]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
