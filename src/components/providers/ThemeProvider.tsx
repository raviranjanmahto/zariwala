'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getThemeById, isValidThemeId, type ThemeId } from '@/themes';

export type ColorModePreference = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  themeId: ThemeId;
  colorMode: ColorModePreference;
  resolvedMode: 'light' | 'dark';
  allowCustomerThemeSwitch: boolean;
  setThemeId: (id: ThemeId, persistLocal?: boolean) => void;
  clearThemeOverride: () => void;
  setColorMode: (mode: ColorModePreference) => void;
  toggleColorMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_STORAGE_KEY = 'surat_shop_theme_override';
const MODE_STORAGE_KEY = 'surat_shop_color_mode';

function resolveSystemMode(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({
  initialTheme,
  allowCustomerThemeSwitch,
  children,
}: {
  initialTheme: ThemeId;
  allowCustomerThemeSwitch: boolean;
  children: React.ReactNode;
}) {
  const [themeId, setThemeIdState] = useState<ThemeId>(initialTheme);
  const [colorMode, setColorModeState] = useState<ColorModePreference>('system');
  const [resolvedMode, setResolvedMode] = useState<'light' | 'dark'>(
    getThemeById(initialTheme).defaultColorMode
  );

  const applyToDocument = useCallback(
    (nextTheme: ThemeId, nextMode: ColorModePreference) => {
      if (typeof document === 'undefined') return;
      const root = document.documentElement;
      root.dataset.theme = nextTheme;
      const themeDef = getThemeById(nextTheme);
      const effectiveMode =
        nextMode === 'system'
          ? themeDef.defaultColorMode === 'dark'
            ? 'dark'
            : resolveSystemMode()
          : nextMode;

      if (effectiveMode === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      setResolvedMode(effectiveMode);
    },
    []
  );

  useEffect(() => {
    let activeTheme = initialTheme;
    const isDesignSystem = window.location.pathname === '/design-system';
    const params = isDesignSystem ? new URLSearchParams(window.location.search) : null;
    const queryTheme = params?.get('theme');
    const queryMode = params?.get('mode');

    if (queryTheme && isValidThemeId(queryTheme)) {
      activeTheme = queryTheme;
    } else if (allowCustomerThemeSwitch) {
      const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (storedTheme && isValidThemeId(storedTheme)) {
        activeTheme = storedTheme;
      }
    } else {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    }

    const storedMode = window.localStorage.getItem(MODE_STORAGE_KEY) as ColorModePreference | null;
    const activeMode: ColorModePreference =
      queryMode === 'light' || queryMode === 'dark'
        ? queryMode
        : storedMode === 'light' || storedMode === 'dark' || storedMode === 'system'
          ? storedMode
          : 'system';

    setThemeIdState(activeTheme);
    setColorModeState(activeMode);
    applyToDocument(activeTheme, activeMode);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      const currentMode = (window.localStorage.getItem(MODE_STORAGE_KEY) ??
        'system') as ColorModePreference;
      if (currentMode === 'system') {
        applyToDocument(
          (document.documentElement.dataset.theme as ThemeId) || activeTheme,
          'system'
        );
      }
    };
    mediaQuery.addEventListener('change', onSystemChange);
    return () => mediaQuery.removeEventListener('change', onSystemChange);
  }, [initialTheme, allowCustomerThemeSwitch, applyToDocument]);

  const setThemeId = useCallback(
    (nextTheme: ThemeId, persistLocal = true) => {
      setThemeIdState(nextTheme);
      if (persistLocal && typeof window !== 'undefined') {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      }
      applyToDocument(nextTheme, colorMode);
    },
    [applyToDocument, colorMode]
  );

  const clearThemeOverride = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    }
  }, []);

  const setColorMode = useCallback(
    (nextMode: ColorModePreference) => {
      setColorModeState(nextMode);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(MODE_STORAGE_KEY, nextMode);
      }
      applyToDocument(themeId, nextMode);
    },
    [applyToDocument, themeId]
  );

  const toggleColorMode = useCallback(() => {
    const next: ColorModePreference = resolvedMode === 'dark' ? 'light' : 'dark';
    setColorMode(next);
  }, [resolvedMode, setColorMode]);

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        colorMode,
        resolvedMode,
        allowCustomerThemeSwitch,
        setThemeId,
        clearThemeOverride,
        setColorMode,
        toggleColorMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
