import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LOCATION,
  detectLocationFromBrowser,
  type SelectedLocation,
} from '../data/worldLocations';
import {
  resolveSeasonForLocation,
  type ColorMode,
  type ComputedSeasonState,
} from '../utils/seasonEngine';

const LOCATION_STORAGE_KEY = 'homefix_location_v1';
const COLOR_MODE_STORAGE_KEY = 'homefix_color_mode_v1';

export type FestiveLightMode = 'twinkle' | 'chase' | 'steady' | 'off';

interface ThemeContextValue {
  colorMode: ColorMode;
  toggleColorMode: () => void;
  setColorMode: (mode: ColorMode) => void;
  location: SelectedLocation;
  setLocation: (next: SelectedLocation) => void;
  autoDetectLocation: () => SelectedLocation;
  seasonState: ComputedSeasonState;
  locationModalOpen: boolean;
  setLocationModalOpen: (open: boolean) => void;
  festiveLightMode: FestiveLightMode;
  setFestiveLightMode: (mode: FestiveLightMode) => void;
  festiveSnowBoost: boolean;
  toggleFestiveSnowBoost: () => void;
  sleighPassId: number;
  triggerSleighFlyby: () => void;
  festiveCheerCount: number;
  incrementFestiveCheer: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function loadInitialColorMode(): ColorMode {
  try {
    const saved = localStorage.getItem(COLOR_MODE_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function loadInitialLocation(): SelectedLocation {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SelectedLocation>;
      if (
        typeof parsed.country === 'string' &&
        typeof parsed.region === 'string' &&
        typeof parsed.city === 'string' &&
        typeof parsed.lat === 'number' &&
        typeof parsed.timeZone === 'string'
      ) {
        return {
          country: parsed.country,
          region: parsed.region,
          city: parsed.city,
          customTown: typeof parsed.customTown === 'string' ? parsed.customTown : '',
          lat: parsed.lat,
          lon: typeof parsed.lon === 'number' ? parsed.lon : DEFAULT_LOCATION.lon,
          timeZone: parsed.timeZone,
        };
      }
    }
  } catch {
    // Ignore malformed storage values
  }
  return detectLocationFromBrowser();
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [colorMode, setColorModeState] = useState<ColorMode>(loadInitialColorMode);
  const [location, setLocationState] = useState<SelectedLocation>(loadInitialLocation);
  const [now, setNow] = useState<Date>(() => new Date());
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [festiveLightMode, setFestiveLightMode] = useState<FestiveLightMode>('twinkle');
  const [festiveSnowBoost, setFestiveSnowBoost] = useState(false);
  const [sleighPassId, setSleighPassId] = useState(1);
  const [festiveCheerCount, setFestiveCheerCount] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const seasonState = useMemo(() => resolveSeasonForLocation(location, now), [location, now]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.season = seasonState.season;
    root.classList.toggle('dark', colorMode === 'dark');
    root.style.colorScheme = colorMode;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        colorMode === 'dark' ? seasonState.meta.themeColorDark : seasonState.meta.themeColorLight
      );
    }

    try {
      localStorage.setItem(COLOR_MODE_STORAGE_KEY, colorMode);
    } catch {
      // Ignore storage write errors
    }
  }, [colorMode, seasonState]);

  const setColorMode = (mode: ColorMode) => {
    setColorModeState(mode);
  };

  const toggleColorMode = () => {
    setColorModeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setLocation = (next: SelectedLocation) => {
    setLocationState(next);
    setNow(new Date());
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  };

  const autoDetectLocation = () => {
    const detected = detectLocationFromBrowser();
    setLocation(detected);
    return detected;
  };

  const toggleFestiveSnowBoost = () => {
    setFestiveSnowBoost((prev) => !prev);
  };

  const triggerSleighFlyby = () => {
    setSleighPassId((prev) => prev + 1);
  };

  const incrementFestiveCheer = () => {
    setFestiveCheerCount((prev) => prev + 1);
  };

  return (
    <ThemeContext.Provider
      value={{
        colorMode,
        toggleColorMode,
        setColorMode,
        location,
        setLocation,
        autoDetectLocation,
        seasonState,
        locationModalOpen,
        setLocationModalOpen,
        festiveLightMode,
        setFestiveLightMode,
        festiveSnowBoost,
        toggleFestiveSnowBoost,
        sleighPassId,
        triggerSleighFlyby,
        festiveCheerCount,
        incrementFestiveCheer,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }
  return ctx;
}
