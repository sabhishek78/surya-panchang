import React, { useState } from 'react';
import { GLOBAL_CITIES, NAKSHATRA_META, RASHI_META } from '@surya/panchang-core';
import { useApp } from '../context/AppContext';
import { X } from 'lucide-react';

export const OnboardingModal: React.FC = () => {
  const {
    showOnboarding,
    completeOnboarding,
    location,
    setCityId,
    calendarSystem,
    setCalendarSystem,
    sampradaya,
    setSampradaya,
    sunriseMode,
    setSunriseMode,
    addProfile,
  } = useApp();

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [birthNak, setBirthNak] = useState(3);
  const [birthRashi, setBirthRashi] = useState(1);

  if (!showOnboarding) return null;

  const handleFinish = () => {
    if (name.trim()) {
      addProfile({
        id: `self-${Date.now()}`,
        name: name.trim(),
        relation: 'Self',
        birthDateIso: '1995-01-01',
        birthTime: '09:00',
        birthLocationId: location.id,
        janmaNakshatraIndex: birthNak,
        janmaRashiIndex: birthRashi,
      });
    }
    completeOnboarding();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="surface-card max-w-md w-full p-6 relative">
        <button
          type="button"
          onClick={completeOnboarding}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:opacity-70 cursor-pointer"
          aria-label="Close setup"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--accent)' }}>
          Step {step} of 3 · Guided Setup
        </div>

        {step === 1 && (
          <div>
            <h2 className="font-display text-3xl font-bold mb-2">Where are you located?</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--ink-muted)' }}>
              Every Tithi, Ekadashi, and Rahu Kaal depends on your exact local sunrise & timezone.
            </p>
            <select
              value={location.id}
              onChange={(e) => setCityId(e.target.value)}
              className="w-full p-3 rounded-xl border mb-5"
              style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
            >
              {GLOBAL_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}, {c.country} ({c.regionalLabel})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full py-3 rounded-xl font-semibold text-white cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              Continue →
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="font-display text-3xl font-bold mb-2">Your Calendar Tradition</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--ink-muted)' }}>
              No confusing jargon—choose what your family or local temple follows.
            </p>

            <div className="space-y-3 mb-5">
              <div>
                <div className="text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>Lunar Month System</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['purnimanta', 'amanta'] as const).map((sys) => (
                    <button
                      key={sys}
                      type="button"
                      onClick={() => setCalendarSystem(sys)}
                      className="p-3 rounded-xl border text-left text-sm cursor-pointer"
                      style={{
                        borderColor: calendarSystem === sys ? 'var(--accent)' : 'var(--card-border)',
                        background: calendarSystem === sys ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      }}
                    >
                      <div className="font-semibold capitalize">{sys}</div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        {sys === 'purnimanta' ? 'North India' : 'South / West India'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>Ekadashi Rule (Sampradaya)</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['smarta', 'vaishnava'] as const).map((samp) => (
                    <button
                      key={samp}
                      type="button"
                      onClick={() => setSampradaya(samp)}
                      className="p-3 rounded-xl border text-left text-sm cursor-pointer"
                      style={{
                        borderColor: sampradaya === samp ? 'var(--accent)' : 'var(--card-border)',
                        background: sampradaya === samp ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      }}
                    >
                      <div className="font-semibold capitalize">{samp}</div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        {samp === 'smarta' ? 'Householder' : 'Dashami-free Shuddha'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>Sunrise Calculation</div>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ['upper-limb', 'Upper Limb', 'Standard / refraction'],
                    ['disc-center', 'Disc Center', 'Madhya Bimba (~2m later)'],
                  ] as const).map(([id, title, sub]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSunriseMode(id)}
                      className="p-3 rounded-xl border text-left text-sm cursor-pointer"
                      style={{
                        borderColor: sunriseMode === id ? 'var(--accent)' : 'var(--card-border)',
                        background: sunriseMode === id ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      }}
                    >
                      <div className="font-semibold">{title}</div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>{sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-3 rounded-xl border cursor-pointer"
                style={{ borderColor: 'var(--card-border)' }}
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 py-3 rounded-xl font-semibold text-white cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="font-display text-3xl font-bold mb-2">Personalize Daily Guidance</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--ink-muted)' }}>
              Optional: enter your Janma Nakshatra & Rashi to see daily Tarabala & Chandrabala right on Home.
            </p>
            <div className="space-y-3 mb-5">
              <input
                type="text"
                placeholder="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 rounded-xl border"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--ink-muted)' }}>Janma Nakshatra</label>
                  <select
                    value={birthNak}
                    onChange={(e) => setBirthNak(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  >
                    {NAKSHATRA_META.map((n, i) => (
                      <option key={n.name} value={i}>{n.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--ink-muted)' }}>Janma Rashi</label>
                  <select
                    value={birthRashi}
                    onChange={(e) => setBirthRashi(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  >
                    {RASHI_META.map((r, i) => (
                      <option key={r.short} value={i}>{r.short}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-3 rounded-xl border cursor-pointer"
                style={{ borderColor: 'var(--card-border)' }}
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 py-3 rounded-xl font-semibold text-white cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                Enter Surya Panchang
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
