import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { applyTheme } from '../theme';

const Ctx = createContext(null);
export const useTheme = () => useContext(Ctx);

const KEY = 'fittrack_theme';

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState('dark');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      let saved = null;
      try {
        saved = await AsyncStorage.getItem(KEY);
      } catch {}
      const m = saved === 'light' || saved === 'dark' ? saved : Appearance.getColorScheme() === 'light' ? 'light' : 'dark';
      applyTheme(m);
      setMode(m);
      setReady(true);
    })();
  }, []);

  const setTheme = useCallback((m) => {
    applyTheme(m);
    setMode(m);
    AsyncStorage.setItem(KEY, m).catch(() => {});
  }, []);

  const toggle = useCallback(() => setTheme(mode === 'dark' ? 'light' : 'dark'), [mode, setTheme]);

  if (!ready) return null;
  return <Ctx.Provider value={{ mode, isDark: mode === 'dark', toggle, setTheme }}>{children}</Ctx.Provider>;
}
