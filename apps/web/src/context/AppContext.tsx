import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  computePanchangDay,
  getCityById,
  getDateKeyInTimezone,
  getFestivalsForDate,
  GLOBAL_CITIES,
  type CalendarSystem,
  type FamilyProfile,
  type Location,
  type PanchangDay,
  type RegionalStyle,
  type Sampradaya,
} from '@surya/panchang-core';

export type AppView = 'today' | 'calendar' | 'festivals' | 'muhurat' | 'kundali' | 'family';
export type ThemeMode = 'parchment' | 'night';

interface PersistedState {
  cityId: string;
  secondaryCityId: string | null;
  calendarSystem: CalendarSystem;
  sampradaya: Sampradaya;
  regionalStyle: RegionalStyle;
  theme: ThemeMode;
  seniorMode: boolean;
  profiles: FamilyProfile[];
  activeProfileId: string | null;
  onboarded: boolean;
}

const DEFAULT_STATE: PersistedState = {
  cityId: 'varanasi',
  secondaryCityId: 'new-york',
  calendarSystem: 'purnimanta',
  sampradaya: 'smarta',
  regionalStyle: 'north',
  theme: 'parchment',
  seniorMode: false,
  profiles: [],
  activeProfileId: null,
  onboarded: false,
};

const STORAGE_KEY = 'surya_panchang_state_v1';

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
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function loadInitialView(): AppView {
  const v = new URLSearchParams(window.location.search).get('view') as AppView | null;
  const allowed: AppView[] = ['today', 'calendar', 'festivals', 'muhurat', 'kundali', 'family'];
  return v && allowed.includes(v) ? v : 'today';
}

interface AppContextValue {
  view: AppView;
  setView: (v: AppView) => void;
  location: Location;
  setCityId: (id: string) => void;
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
  options: { calendarSystem: CalendarSystem; sampradaya: Sampradaya; ayanamsa: 'lahiri'; regionalStyle: RegionalStyle };
  now: Date;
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

  const location = useMemo(() => getCityById(state.cityId), [state.cityId]);
  const secondaryLocation = useMemo(
    () => (state.secondaryCityId ? getCityById(state.secondaryCityId) : null),
    [state.secondaryCityId]
  );

  const [dateKey, setDateKey] = useState<string>(() => {
    const paramDate = new URLSearchParams(window.location.search).get('date');
    if (paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate)) return paramDate;
    return getDateKeyInTimezone(new Date(), location.ianaTimezone);
  });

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
    }),
    [state.calendarSystem, state.sampradaya, state.regionalStyle]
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
      festivals: `Hindu Festivals & Ekadashi ${dateKey.slice(0, 4)} — ${location.name} | Surya Panchang`,
      muhurat: `Shubh Muhurat Finder — ${location.name} | Surya Panchang`,
      kundali: `Vedic Kundali, Dasha & Ashtakoota Milan | Surya Panchang`,
      family: `Daily Sankalpa & Family Lunar Anniversaries | Surya Panchang`,
    };
    document.title = viewTitles[view];
  }, [location.id, location.name, dateKey, view, panchangDay.tithi.name]);

  const activeProfile = useMemo(
    () => state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0] ?? null,
    [state.profiles, state.activeProfileId]
  );

  const value: AppContextValue = {
    view,
    setView,
    location,
    setCityId: (id) => {
      const next = getCityById(id);
      setState((prev) => ({
        ...prev,
        cityId: id,
        calendarSystem: prev.onboarded ? prev.calendarSystem : next.defaultCalendarSystem,
      }));
    },
    secondaryLocation,
    setSecondaryCityId: (id) => setState((prev) => ({ ...prev, secondaryCityId: id })),
    dateKey,
    setDateKey,
    jumpToToday: () => setDateKey(getDateKeyInTimezone(new Date(), location.ianaTimezone)),
    calendarSystem: state.calendarSystem,
    setCalendarSystem: (calendarSystem) => setState((prev) => ({ ...prev, calendarSystem })),
    sampradaya: state.sampradaya,
    setSampradaya: (sampradaya) => setState((prev) => ({ ...prev, sampradaya })),
    regionalStyle: state.regionalStyle,
    setRegionalStyle: (regionalStyle) => setState((prev) => ({ ...prev, regionalStyle })),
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
    options,
    now,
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
