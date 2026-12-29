import React from 'react';
import { GLOBAL_CITIES } from '@surya/panchang-core';
import {
  Calendar,
  Compass,
  Moon,
  ScrollText,
  Sparkles,
  Sun,
  Users,
  MapPin,
  SlidersHorizontal,
} from 'lucide-react';
import { AppProvider, useApp, type AppView } from './context/AppContext';
import { TodayPage } from './pages/TodayPage';
import { CalendarPage } from './pages/CalendarPage';
import { FestivalsPage } from './pages/FestivalsPage';
import { MuhuratPage } from './pages/MuhuratPage';
import { KundaliPage } from './pages/KundaliPage';
import { FamilySankalpaPage } from './pages/FamilySankalpaPage';
import { OnboardingModal } from './components/OnboardingModal';

const NAV_ITEMS: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'festivals', label: 'Festivals', icon: Sparkles },
  { id: 'muhurat', label: 'Muhurat', icon: Compass },
  { id: 'kundali', label: 'Kundali', icon: ScrollText },
  { id: 'family', label: 'Family', icon: Users },
];

const Shell: React.FC = () => {
  const {
    view,
    setView,
    location,
    setCityId,
    theme,
    toggleTheme,
    seniorMode,
    toggleSeniorMode,
    openOnboarding,
  } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{ background: 'color-mix(in srgb, var(--bg) 88%, transparent)', borderColor: 'var(--card-border)' }}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setView('today')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm"
              style={{ background: 'var(--accent)', color: '#fff' }}
            >
              <Sun className="w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <div className="font-display text-xl font-bold leading-none">Surya Panchang</div>
              <div className="text-[10px] font-semibold uppercase tracking-widest mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                Offline · Ad-Free · Drik Ganita
              </div>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-2xl border" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  style={{
                    background: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--ink-muted)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* City + Accessibility + Theme Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs"
              style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
              <select
                value={location.id}
                onChange={(e) => setCityId(e.target.value)}
                aria-label="Select city"
                className="bg-transparent font-semibold focus:outline-none max-w-[115px] sm:max-w-[150px] cursor-pointer"
                style={{ color: 'var(--ink)' }}
              >
                {GLOBAL_CITIES.map((c) => (
                  <option key={c.id} value={c.id} style={{ background: 'var(--card)', color: 'var(--ink)' }}>
                    {c.name} ({c.country === 'India' ? 'IN' : c.country})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={toggleSeniorMode}
              title="Senior-Friendly Large Text Mode"
              className="px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
              style={{
                background: seniorMode ? 'var(--accent)' : 'var(--card)',
                borderColor: seniorMode ? 'var(--accent)' : 'var(--card-border)',
                color: seniorMode ? '#fff' : 'var(--ink)',
              }}
            >
              Aa+
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title="Switch Parchment / Celestial Night theme"
              className="p-2 rounded-xl border cursor-pointer"
              style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}
            >
              {theme === 'parchment' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" style={{ color: 'var(--gold)' }} />}
            </button>

            <button
              type="button"
              onClick={openOnboarding}
              title="Tradition & Guided Setup"
              className="hidden sm:flex p-2 rounded-xl border cursor-pointer"
              style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 pb-24 lg:pb-12">
        {view === 'today' && <TodayPage />}
        {view === 'calendar' && <CalendarPage />}
        {view === 'festivals' && <FestivalsPage />}
        {view === 'muhurat' && <MuhuratPage />}
        {view === 'kundali' && <KundaliPage />}
        {view === 'family' && <FamilySankalpaPage />}
      </main>

      {/* Footer */}
      <footer className="hidden lg:block border-t py-6 text-center text-xs" style={{ borderColor: 'var(--card-border)', color: 'var(--ink-muted)' }}>
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
          <span>Surya Panchang · Built with MIT-licensed Astronomy Engine · 100% Offline & Ad-Free</span>
          <span>Zero fear-mongering · Zero dark patterns · Shared engine across Web & React Native</span>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur-md grid grid-cols-6 py-1.5 px-1"
        style={{ background: 'color-mix(in srgb, var(--card) 94%, transparent)', borderColor: 'var(--card-border)' }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className="flex flex-col items-center justify-center py-1 gap-0.5 cursor-pointer"
              style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <OnboardingModal />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

export default App;
