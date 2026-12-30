import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  ChevronDown,
  Compass,
  Flag,
  MapPin,
  Moon,
  ScrollText,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Users,
  WifiOff,
} from 'lucide-react';
import { AppProvider, useApp, type AppView } from './context/AppContext';
import { TodayPage } from './pages/TodayPage';
import { CalendarPage } from './pages/CalendarPage';
import { FestivalsPage } from './pages/FestivalsPage';
import { MuhuratPage } from './pages/MuhuratPage';
import { KundaliPage } from './pages/KundaliPage';
import { FamilySankalpaPage } from './pages/FamilySankalpaPage';
import { TempleStudioPage } from './pages/TempleStudioPage';
import { OnboardingModal } from './components/OnboardingModal';
import { CityPickerModal } from './components/CityPickerModal';
import { LegalModal } from './components/LegalModal';
import { TempleEmbedWidget } from './components/TempleEmbedWidget';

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
    dateKey,
    panchangDay,
    options,
    theme,
    toggleTheme,
    seniorMode,
    toggleSeniorMode,
    openOnboarding,
  } = useApp();

  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);

  const issueTitle = encodeURIComponent(
    `Date/timing discrepancy: ${location.name} (${dateKey})`
  );
  const issueBody = encodeURIComponent(
    `City: ${location.name}, ${location.country} (${location.lat.toFixed(2)}, ${location.lon.toFixed(2)})\n` +
      `Date: ${dateKey}\n` +
      `Calendar system: ${options.calendarSystem} / ${options.sampradaya}\n` +
      `Displayed Tithi: ${panchangDay.tithi.name}\n\n` +
      `Expected value / notes:\n`
  );
  const feedbackUrl = `https://github.com/sabhishek78/surya-panchang/issues/new?title=${issueTitle}&body=${issueBody}`;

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

          {/* City Picker + Accessibility + Theme Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setCityPickerOpen(true)}
              aria-label="Choose city or GPS location"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer hover:opacity-85 max-w-[165px] sm:max-w-[200px]"
              style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
              <span className="truncate">{location.name}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-60" />
            </button>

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
              onClick={() => setView('studio')}
              title="Temple Embed Widget & Printable Annual PDF"
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
              style={{
                background: view === 'studio' ? 'var(--accent-soft)' : 'var(--card)',
                borderColor: view === 'studio' ? 'var(--accent)' : 'var(--card-border)',
                color: view === 'studio' ? 'var(--accent)' : 'var(--ink)',
              }}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Temples</span>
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
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 pb-8">
        {view === 'today' && <TodayPage />}
        {view === 'calendar' && <CalendarPage />}
        {view === 'festivals' && <FestivalsPage />}
        {view === 'muhurat' && <MuhuratPage />}
        {view === 'kundali' && <KundaliPage />}
        {view === 'family' && <FamilySankalpaPage />}
        {view === 'studio' && <TempleStudioPage />}
      </main>

      {/* Footer (visible on desktop & mobile above bottom nav) */}
      <footer
        className="border-t py-5 pb-24 lg:pb-6 text-xs"
        style={{ borderColor: 'var(--card-border)', color: 'var(--ink-muted)' }}
      >
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold"
              style={{ background: 'var(--good-soft)', color: 'var(--good)' }}
            >
              <WifiOff className="w-3 h-3" /> Offline-Ready PWA
            </span>
            <span>Drik Ganita · Zero Tracking · Zero Ads</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-semibold">
            <button
              type="button"
              onClick={() => setView('studio')}
              className="inline-flex items-center gap-1 hover:underline cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              <Building2 className="w-3.5 h-3.5" /> Temples &amp; PDF
            </button>
            <a href="./directory/" className="hover:underline">
              City Directory
            </a>
            <button
              type="button"
              onClick={() => setLegalOpen(true)}
              className="inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Privacy &amp; Disclaimer
            </button>
            <a
              href={feedbackUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              <Flag className="w-3.5 h-3.5" /> Report Discrepancy
            </a>
          </div>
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

      <CityPickerModal open={cityPickerOpen} onClose={() => setCityPickerOpen(false)} />
      <LegalModal open={legalOpen} onClose={() => setLegalOpen(false)} />
      <OnboardingModal />
    </div>
  );
};

export function App() {
  const isEmbedWidget =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('embed') === 'widget';

  if (isEmbedWidget) {
    return <TempleEmbedWidget />;
  }

  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

export default App;
