import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  computePanchangDay,
  computeYearEclipses,
  findNearestCity,
  getCityById,
  getDateKeyInTimezone,
  getFestivalsForDate,
  GLOBAL_CITIES,
  type CalendarSystem,
  type EclipseEvent,
  type FamilyProfile,
  type Location,
  type PanchangDay,
  type RegionalStyle,
  type Sampradaya,
  type SunriseMode,
} from '@surya/panchang-core';

export type AppView = 'today' | 'calendar' | 'festivals' | 'muhurat' | 'kundali' | 'family' | 'studio';
export type ThemeMode = 'parchment' | 'night';

interface PersistedState {
  cityId: string;
  customLocation: Location | null;
  secondaryCityId: string | null;
  calendarSystem: CalendarSystem;
  sampradaya: Sampradaya;
  regionalStyle: RegionalStyle;
  sunriseMode: SunriseMode;
  gotra: string;
  devoteeName: string;
  theme: ThemeMode;
  seniorMode: boolean;
  profiles: FamilyProfile[];
  activeProfileId: string | null;
  onboarded: boolean;
}

const DEFAULT_STATE: PersistedState = {
  cityId: 'varanasi',
  customLocation: null,
  secondaryCityId: 'new-york',
  calendarSystem: 'purnimanta',
  sampradaya: 'smarta',
  regionalStyle: 'north',
  sunriseMode: 'upper-limb',
  gotra: '',
  devoteeName: '',
  theme: 'parchment',
  seniorMode: false,
  profiles: [],
  activeProfileId: null,
  onboarded: false,
};

const STORAGE_KEY = 'surya_panchang_state_v1';

export function isValidDateKey(value: string | null | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (y < 1900 || y > 2150 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<PersistedState>) : {};
    const params = new URLSearchParams(window.location.search);
    const urlCity = params.get('city');
    const validCity = urlCity && GLOBAL_CITIES.some((c) => c.id === urlCity) ? urlCity : undefined;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      cityId: validCity ?? parsed.cityId ?? DEFAULT_STATE.cityId,
      customLocation: validCity ? null : parsed.customLocation ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function loadInitialView(): AppView {
  const v = new URLSearchParams(window.location.search).get('view') as AppView | null;
  const allowed: AppView[] = ['today', 'calendar', 'festivals', 'muhurat', 'kundali', 'family', 'studio'];
  return v && allowed.includes(v) ? v : 'today';
}

interface AppContextValue {
  view: AppView;
  setView: (v: AppView) => void;
  location: Location;
  setCityId: (id: string) => void;
  setCustomLocation: (loc: Location) => void;
  detectGpsLocation: () => Promise<Location>;
  secondaryLocation: Location | null;
  setSecondaryCityId: (id: string | null) => void;
  dateKey: string;
  setDateKey: (k: string) => void;
  jumpToToday: () => void;
  calendarSystem: CalendarSystem;
  setCalendarSystem: (s: CalendarSystem) => void;
  sampradaya: Sampradaya;
  setSampradaya: (s: Sampradaya) => void;
  regionalStyle: RegionalStyle;
  setRegionalStyle: (s: RegionalStyle) => void;
  sunriseMode: SunriseMode;
  setSunriseMode: (m: SunriseMode) => void;
  gotra: string;
  setGotra: (g: string) => void;
  devoteeName: string;
  setDevoteeName: (n: string) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  seniorMode: boolean;
  toggleSeniorMode: () => void;
  profiles: FamilyProfile[];
  addProfile: (p: FamilyProfile) => void;
  removeProfile: (id: string) => void;
  activeProfile: FamilyProfile | null;
  setActiveProfileId: (id: string | null) => void;
  panchangDay: PanchangDay;
  secondaryPanchangDay: PanchangDay | null;
  todayEclipse: EclipseEvent | null;
  options: { calendarSystem: CalendarSystem; sampradaya: Sampradaya; ayanamsa: 'lahiri'; regionalStyle: RegionalStyle; sunriseMode: SunriseMode };
  now: Date;
  isFirstVisit: boolean;
  dismissWelcome: () => void;
  showOnboarding: boolean;
  completeOnboarding: () => void;
  openOnboarding: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [view, setView] = useState<AppView>(loadInitialView);
  const [now, setNow] = useState<Date>(() => new Date());
  const [showOnboarding, setShowOnboarding] = useState(false);

  const location = useMemo<Location>(
    () => state.customLocation ?? getCityById(state.cityId),
    [state.customLocation, state.cityId]
  );

  const secondaryLocation = useMemo(
    () => (state.secondaryCityId ? getCityById(state.secondaryCityId) : null),
    [state.secondaryCityId]
  );

  const [dateKey, setDateKeyRaw] = useState<string>(() => {
    const paramDate = new URLSearchParams(window.location.search).get('date');
    if (isValidDateKey(paramDate)) return paramDate;
    return getDateKeyInTimezone(new Date(), location.ianaTimezone);
  });

  const setDateKey = useCallback((nextKey: string) => {
    if (isValidDateKey(nextKey)) {
      setDateKeyRaw(nextKey);
    }
  }, []);

  // Refresh live clock every 30s for countdowns & Vedic time
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Apply theme & senior scaling attributes to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-senior', state.seniorMode ? 'true' : 'false');
  }, [state.theme, state.seniorMode]);

  const options = useMemo(
    () => ({
      calendarSystem: state.calendarSystem,
      sampradaya: state.sampradaya,
      ayanamsa: 'lahiri' as const,
      regionalStyle: state.regionalStyle,
      sunriseMode: state.sunriseMode,
    }),
    [state.calendarSystem, state.sampradaya, state.regionalStyle, state.sunriseMode]
  );

  const panchangDay = useMemo(() => {
    const base = computePanchangDay(dateKey, location, options, false);
    base.festivals = getFestivalsForDate(dateKey, location, options);
    return base;
  }, [dateKey, location, options]);

  const secondaryPanchangDay = useMemo(() => {
    if (!secondaryLocation) return null;
    const base = computePanchangDay(dateKey, secondaryLocation, options, false);
    base.festivals = getFestivalsForDate(dateKey, secondaryLocation, options);
    return base;
  }, [dateKey, secondaryLocation, options]);

  const activeYear = Number(dateKey.slice(0, 4));
  const yearEclipses = useMemo(
    () => computeYearEclipses(activeYear, location),
    [activeYear, location]
  );
  const todayEclipse = useMemo(
    () => yearEclipses.find((e) => e.dateKey === dateKey) ?? null,
    [yearEclipses, dateKey]
  );

  // SEO URL query sync + dynamic document.title
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('city', location.id);
    params.set('date', dateKey);
    params.set('view', view);
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', newUrl);

    const viewTitles: Record<AppView, string> = {
      today: `Panchang for ${location.name} (${dateKey}) — ${panchangDay.tithi.name} | Surya Panchang`,
      calendar: `Hindu Calendar ${dateKey.slice(0, 7)} — ${location.name} | Surya Panchang`,
      festivals: `Hindu Festivals, Ekadashi & Eclipses ${dateKey.slice(0, 4)} — ${location.name} | Surya Panchang`,
      muhurat: `Shubh Muhurat Finder — ${location.name} | Surya Panchang`,
      kundali: `Vedic Kundali, Dasha & Ashtakoota Milan | Surya Panchang`,
      family: `Daily Sankalpa & Family Lunar Anniversaries | Surya Panchang`,
      studio: `Temple Embed Widget & Printable Annual Panchang PDF | Surya Panchang`,
    };
    document.title = viewTitles[view];
  }, [location.id, location.name, dateKey, view, panchangDay.tithi.name]);

  const activeProfile = useMemo(
    () => state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0] ?? null,
    [state.profiles, state.activeProfileId]
  );

  const syncDateIfViewingToday = useCallback(
    (prevLoc: Location, nextLoc: Location) => {
      const rightNow = new Date();
      const prevToday = getDateKeyInTimezone(rightNow, prevLoc.ianaTimezone);
      if (dateKey === prevToday) {
        setDateKeyRaw(getDateKeyInTimezone(rightNow, nextLoc.ianaTimezone));
      }
    },
    [dateKey]
  );

  const setCityId = useCallback(
    (id: string) => {
      const next = getCityById(id);
      syncDateIfViewingToday(location, next);
      setState((prev) => ({
        ...prev,
        cityId: id,
        customLocation: null,
        calendarSystem: prev.onboarded ? prev.calendarSystem : next.defaultCalendarSystem,
      }));
    },
    [location, syncDateIfViewingToday]
  );

  const setCustomLocation = useCallback(
    (loc: Location) => {
      syncDateIfViewingToday(location, loc);
      setState((prev) => ({
        ...prev,
        customLocation: loc,
        calendarSystem: prev.onboarded ? prev.calendarSystem : loc.defaultCalendarSystem,
      }));
    },
    [location, syncDateIfViewingToday]
  );

  const detectGpsLocation = useCallback((): Promise<Location> => {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude, altitude } = pos.coords;
          const nearest = findNearestCity(latitude, longitude);
          const browserTz =
            Intl.DateTimeFormat().resolvedOptions().timeZone || nearest.ianaTimezone;
          const gpsLoc: Location = {
            id: `gps-${latitude.toFixed(2)}-${longitude.toFixed(2)}`,
            name: nearest.name,
            region: `Near ${nearest.region}`,
            country: nearest.country,
            lat: latitude,
            lon: longitude,
            elevation: Math.max(0, Math.round(altitude ?? nearest.elevation)),
            ianaTimezone: browserTz,
            defaultCalendarSystem: nearest.defaultCalendarSystem,
            regionalLabel: `GPS · ${nearest.regionalLabel}`,
            isIndia: browserTz === 'Asia/Kolkata' || nearest.isIndia,
          };
          setCustomLocation(gpsLoc);
          resolve(gpsLoc);
        },
        (err) => {
          reject(
            new Error(
              err.code === err.PERMISSION_DENIED
                ? 'Location permission denied. Please choose a city from search or enter coordinates.'
                : 'Could not get GPS fix right now. Please search your city instead.'
            )
          );
        },
        { timeout: 10000, maximumAge: 300000 }
      );
    });
  }, [setCustomLocation]);

  const value: AppContextValue = {
    view,
    setView,
    location,
    setCityId,
    setCustomLocation,
    detectGpsLocation,
    secondaryLocation,
    setSecondaryCityId: (id) => setState((prev) => ({ ...prev, secondaryCityId: id })),
    dateKey,
    setDateKey,
    jumpToToday: () => setDateKeyRaw(getDateKeyInTimezone(new Date(), location.ianaTimezone)),
    calendarSystem: state.calendarSystem,
    setCalendarSystem: (calendarSystem) => setState((prev) => ({ ...prev, calendarSystem })),
    sampradaya: state.sampradaya,
    setSampradaya: (sampradaya) => setState((prev) => ({ ...prev, sampradaya })),
    regionalStyle: state.regionalStyle,
    setRegionalStyle: (regionalStyle) => setState((prev) => ({ ...prev, regionalStyle })),
    sunriseMode: state.sunriseMode,
    setSunriseMode: (sunriseMode) => setState((prev) => ({ ...prev, sunriseMode })),
    gotra: state.gotra,
    setGotra: (gotra) => setState((prev) => ({ ...prev, gotra })),
    devoteeName: state.devoteeName,
    setDevoteeName: (devoteeName) => setState((prev) => ({ ...prev, devoteeName })),
    theme: state.theme,
    toggleTheme: () => setState((prev) => ({ ...prev, theme: prev.theme === 'parchment' ? 'night' : 'parchment' })),
    seniorMode: state.seniorMode,
    toggleSeniorMode: () => setState((prev) => ({ ...prev, seniorMode: !prev.seniorMode })),
    profiles: state.profiles,
    addProfile: (p) =>
      setState((prev) => ({
        ...prev,
        profiles: [...prev.profiles, p],
        activeProfileId: prev.activeProfileId ?? (p.isShraddha ? null : p.id),
      })),
    removeProfile: (id) =>
      setState((prev) => ({
        ...prev,
        profiles: prev.profiles.filter((p) => p.id !== id),
        activeProfileId: prev.activeProfileId === id ? null : prev.activeProfileId,
      })),
    activeProfile,
    setActiveProfileId: (id) => setState((prev) => ({ ...prev, activeProfileId: id })),
    panchangDay,
    secondaryPanchangDay,
    todayEclipse,
    options,
    now,
    isFirstVisit: !state.onboarded,
    dismissWelcome: () => setState((prev) => ({ ...prev, onboarded: true })),
    showOnboarding,
    completeOnboarding: () => {
      setState((prev) => ({ ...prev, onboarded: true }));
      setShowOnboarding(false);
    },
    openOnboarding: () => setShowOnboarding(true),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
