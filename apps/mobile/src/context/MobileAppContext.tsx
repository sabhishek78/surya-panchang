import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  computePanchangDay,
  getCityById,
  getDateKeyInTimezone,
  getFestivalsForDate,
  type CalendarSystem,
  type FamilyProfile,
  type Location,
  type PanchangDay,
  type Sampradaya,
} from '@surya/panchang-core';
import { NIGHT_PALETTE, PARCHMENT_PALETTE, type MobileThemeMode, type Palette } from '../theme';

interface PersistedMobileState {
  cityId: string;
  secondaryCityId: string | null;
  calendarSystem: CalendarSystem;
  sampradaya: Sampradaya;
  theme: MobileThemeMode;
  seniorMode: boolean;
  profiles: FamilyProfile[];
  activeProfileId: string | null;
}

const DEFAULT_STATE: PersistedMobileState = {
  cityId: 'varanasi',
  secondaryCityId: 'new-york',
  calendarSystem: 'purnimanta',
  sampradaya: 'smarta',
  theme: 'parchment',
  seniorMode: false,
  profiles: [],
  activeProfileId: null,
};

const STORAGE_KEY = 'surya_panchang_mobile_v1';

interface MobileContextValue {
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
  theme: MobileThemeMode;
  toggleTheme: () => void;
  palette: Palette;
  seniorMode: boolean;
  toggleSeniorMode: () => void;
  fs: (base: number) => number;
  profiles: FamilyProfile[];
  addProfile: (p: FamilyProfile) => void;
  removeProfile: (id: string) => void;
  activeProfile: FamilyProfile | null;
  setActiveProfileId: (id: string | null) => void;
  panchangDay: PanchangDay;
  secondaryPanchangDay: PanchangDay | null;
  options: { calendarSystem: CalendarSystem; sampradaya: Sampradaya; ayanamsa: 'lahiri' };
  now: Date;
}

const MobileAppContext = createContext<MobileContextValue | null>(null);

export const MobileAppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedMobileState>(DEFAULT_STATE);
  const [now, setNow] = useState<Date>(() => new Date());

  const location = useMemo(() => getCityById(state.cityId), [state.cityId]);
  const secondaryLocation = useMemo(
    () => (state.secondaryCityId ? getCityById(state.secondaryCityId) : null),
    [state.secondaryCityId]
  );

  const [dateKey, setDateKey] = useState<string>(() =>
    getDateKeyInTimezone(new Date(), location.ianaTimezone)
  );

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedMobileState>;
          setState((prev) => ({ ...prev, ...parsed }));
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [state]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const options = useMemo(
    () => ({
      calendarSystem: state.calendarSystem,
      sampradaya: state.sampradaya,
      ayanamsa: 'lahiri' as const,
    }),
    [state.calendarSystem, state.sampradaya]
  );

  const panchangDay = useMemo(() => {
    const d = computePanchangDay(dateKey, location, options, false);
    d.festivals = getFestivalsForDate(dateKey, location, options);
    return d;
  }, [dateKey, location, options]);

  const secondaryPanchangDay = useMemo(() => {
    if (!secondaryLocation) return null;
    const d = computePanchangDay(dateKey, secondaryLocation, options, false);
    d.festivals = getFestivalsForDate(dateKey, secondaryLocation, options);
    return d;
  }, [dateKey, secondaryLocation, options]);

  const palette = state.theme === 'parchment' ? PARCHMENT_PALETTE : NIGHT_PALETTE;
  const scale = state.seniorMode ? 1.2 : 1.0;

  const activeProfile = useMemo(
    () => state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0] ?? null,
    [state.profiles, state.activeProfileId]
  );

  const value: MobileContextValue = {
    location,
    setCityId: (cityId) => setState((prev) => ({ ...prev, cityId })),
    secondaryLocation,
    setSecondaryCityId: (secondaryCityId) => setState((prev) => ({ ...prev, secondaryCityId })),
    dateKey,
    setDateKey,
    jumpToToday: () => setDateKey(getDateKeyInTimezone(new Date(), location.ianaTimezone)),
    calendarSystem: state.calendarSystem,
    setCalendarSystem: (calendarSystem) => setState((prev) => ({ ...prev, calendarSystem })),
    sampradaya: state.sampradaya,
    setSampradaya: (sampradaya) => setState((prev) => ({ ...prev, sampradaya })),
    theme: state.theme,
    toggleTheme: () =>
      setState((prev) => ({ ...prev, theme: prev.theme === 'parchment' ? 'night' : 'parchment' })),
    palette,
    seniorMode: state.seniorMode,
    toggleSeniorMode: () => setState((prev) => ({ ...prev, seniorMode: !prev.seniorMode })),
    fs: (base) => Math.round(base * scale),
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
  };

  return <MobileAppContext.Provider value={value}>{children}</MobileAppContext.Provider>;
};

export function useMobileApp(): MobileContextValue {
  const ctx = useContext(MobileAppContext);
  if (!ctx) throw new Error('useMobileApp must be used inside MobileAppProvider');
  return ctx;
}
