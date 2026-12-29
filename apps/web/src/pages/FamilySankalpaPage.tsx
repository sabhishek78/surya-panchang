import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  findNextLunarAnniversaries,
  generateAnniversariesIcs,
  generateDailySankalpa,
  LUNAR_MONTHS,
  NAKSHATRA_META,
  RASHI_META,
} from '@surya/panchang-core';
import { CalendarPlus, Copy, Check, Trash2, Volume2, Volume1, VolumeX, Play, Pause, Square, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadTextFile, fmtShortDate } from '../utils/format';

export const FamilySankalpaPage: React.FC = () => {
  const {
    panchangDay,
    location,
    now,
    gotra,
    setGotra,
    devoteeName,
    setDevoteeName,
    profiles,
    addProfile,
    removeProfile,
    activeProfile,
    setActiveProfileId,
  } = useApp();
  const [script, setScript] = useState<'devanagari' | 'iast' | 'english'>('devanagari');
  const [copied, setCopied] = useState(false);
  const [useLiveMoment, setUseLiveMoment] = useState(true);

  // Audio playback state (chunked speechSynthesis for reliable pause/resume & live volume)
  const [speechState, setSpeechState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [volume, setVolume] = useState(0.9);
  const volumeRef = useRef(0.9);
  const lastNonZeroVolRef = useRef(0.9);
  const chunksRef = useRef<string[]>([]);
  const chunkIndexRef = useRef(0);
  const sessionRef = useRef(0);

  // Add profile form
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Self');
  const [isShraddha, setIsShraddha] = useState(false);
  const [birthDateIso, setBirthDateIso] = useState('1995-05-14');
  const [nakIdx, setNakIdx] = useState(3);
  const [rashiIdx, setRashiIdx] = useState(1);
  const [shraddhaMonth, setShraddhaMonth] = useState(5); // Bhadrapada
  const [shraddhaPaksha, setShraddhaPaksha] = useState<'Shukla' | 'Krishna'>('Krishna');
  const [shraddhaTithi, setShraddhaTithi] = useState(5);

  const sankalpa = useMemo(
    () =>
      generateDailySankalpa(panchangDay, {
        atTime: useLiveMoment ? now : undefined,
        gotra,
        devoteeName,
      }),
    [panchangDay, useLiveMoment, now, gotra, devoteeName]
  );
  const anniversaries = useMemo(
    () => findNextLunarAnniversaries(profiles, location, new Date()),
    [profiles, location]
  );

  const activeText = sankalpa[script];

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const stopSpeech = useCallback(() => {
    sessionRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    chunkIndexRef.current = 0;
    setSpeechState('idle');
  }, []);

  const speakFrom = useCallback(
    (index: number, vol: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const sid = ++sessionRef.current;
      window.speechSynthesis.cancel();

      const chunks = chunksRef.current;
      if (index >= chunks.length) {
        chunkIndexRef.current = 0;
        setSpeechState('idle');
        return;
      }

      chunkIndexRef.current = index;
      const utt = new SpeechSynthesisUtterance(chunks[index]);
      utt.lang = script === 'devanagari' ? 'hi-IN' : 'en-IN';
      utt.rate = 0.85;
      utt.volume = vol;

      utt.onend = () => {
        if (sessionRef.current !== sid) return;
        const nextIdx = index + 1;
        if (nextIdx < chunksRef.current.length) {
          speakFrom(nextIdx, volumeRef.current);
        } else {
          chunkIndexRef.current = 0;
          setSpeechState('idle');
        }
      };

      utt.onerror = () => {
        if (sessionRef.current !== sid) return;
        setSpeechState('idle');
      };

      setSpeechState('playing');
      window.speechSynthesis.speak(utt);
    },
    [script]
  );

  const handlePlayPause = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (speechState === 'playing') {
      sessionRef.current += 1;
      window.speechSynthesis.cancel();
      setSpeechState('paused');
      return;
    }

    if (speechState === 'paused') {
      speakFrom(chunkIndexRef.current, volumeRef.current);
      return;
    }

    const spokenText = script === 'devanagari' ? sankalpa.devanagari : sankalpa.english;
    const chunks = spokenText
      .split(/(?<=[।.,—;])\s+/)
      .map((c) => c.trim())
      .filter(Boolean);
    chunksRef.current = chunks.length > 0 ? chunks : [spokenText];
    chunkIndexRef.current = 0;
    speakFrom(0, volumeRef.current);
  };

  const handleVolumeChange = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolume(clamped);
    volumeRef.current = clamped;
    if (clamped > 0) {
      lastNonZeroVolRef.current = clamped;
    }
    if (speechState === 'playing') {
      speakFrom(chunkIndexRef.current, clamped);
    }
  };

  const handleToggleMute = () => {
    if (volume > 0) {
      handleVolumeChange(0);
    } else {
      handleVolumeChange(lastNonZeroVolRef.current || 0.9);
    }
  };

  // Stop audio when switching scripts, dates, locations, or leaving the page
  useEffect(() => {
    stopSpeech();
    return () => {
      sessionRef.current += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [script, panchangDay.dateKey, location.id, stopSpeech]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProfile({
      id: `fam-${Date.now()}`,
      name: name.trim(),
      relation,
      birthDateIso,
      birthTime: '09:00',
      birthLocationId: location.id,
      janmaNakshatraIndex: nakIdx,
      janmaRashiIndex: rashiIdx,
      isShraddha,
      shraddhaMonthIndex: isShraddha ? shraddhaMonth : undefined,
      shraddhaPaksha: isShraddha ? shraddhaPaksha : undefined,
      shraddhaTithiNumber: isShraddha ? shraddhaTithi : undefined,
    });
    setName('');
  };

  const handleExportIcs = () => {
    const ics = generateAnniversariesIcs(anniversaries, location);
    downloadTextFile(`family-vedic-dates-${location.id}.ics`, ics, 'text/calendar;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      {/* AUTO-GENERATED DAILY SANKALPA */}
      <section className="surface-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Signature Feature · Pre-filled for {location.name}
            </div>
            <h1 className="font-display text-3xl font-bold">Auto-Generated Daily Sankalpa</h1>
          </div>
          <div className="inline-flex rounded-xl p-1 border text-xs" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
            {([
              ['devanagari', 'देवनागरी'],
              ['iast', 'IAST'],
              ['english', 'English'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setScript(id)}
                className="px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                style={{
                  background: script === id ? 'var(--card)' : 'transparent',
                  color: script === id ? 'var(--accent)' : 'var(--ink-muted)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4 text-xs">
          <input
            type="text"
            placeholder="Gotra (optional, stored locally)"
            value={gotra}
            onChange={(e) => setGotra(e.target.value)}
            className="p-2.5 rounded-xl border"
            style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
          />
          <input
            type="text"
            placeholder="Your Name (optional)"
            value={devoteeName}
            onChange={(e) => setDevoteeName(e.target.value)}
            className="p-2.5 rounded-xl border"
            style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
          />
          <button
            type="button"
            onClick={() => setUseLiveMoment((v) => !v)}
            className="px-3 py-2 rounded-xl border font-semibold cursor-pointer"
            style={{
              background: useLiveMoment ? 'var(--good-soft)' : 'var(--bg-subtle)',
              borderColor: useLiveMoment ? 'var(--good)' : 'var(--card-border)',
              color: useLiveMoment ? 'var(--good)' : 'var(--ink-muted)',
            }}
          >
            {useLiveMoment ? '● Live Tatkalika Limbs' : 'Sunrise Limbs'}
          </button>
        </div>

        <div className="text-[11px] mb-2.5 font-mono" style={{ color: 'var(--ink-muted)' }}>
          Kaliyuga {sankalpa.kaliYugaYear} · Surya in {sankalpa.suryaRashi} · Guru in {sankalpa.guruRashi} · {sankalpa.components.tithi} · {sankalpa.components.nakshatra}
        </div>

        <div
          className={`p-5 rounded-2xl border leading-relaxed text-base sm:text-lg ${script === 'devanagari' ? 'font-devanagari' : ''}`}
          style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}
        >
          {activeText}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 mt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            style={{ background: 'var(--accent)' }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Sankalpa'}
          </button>
          <button
            type="button"
            onClick={handlePlayPause}
            className="px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{
              borderColor: speechState === 'playing' ? 'var(--accent)' : 'var(--card-border)',
              background: speechState === 'playing' ? 'var(--accent-soft)' : 'transparent',
              color: speechState === 'playing' ? 'var(--accent)' : 'var(--ink)',
            }}
          >
            {speechState === 'playing' ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> {speechState === 'paused' ? 'Resume' : 'Play Audio'}
              </>
            )}
          </button>
          {speechState !== 'idle' && (
            <button
              type="button"
              onClick={stopSpeech}
              className="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{ borderColor: 'var(--card-border)', color: 'var(--ink)' }}
              aria-label="Stop audio"
            >
              <Square className="w-3 h-3" /> Stop
            </button>
          )}
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border"
            style={{ borderColor: 'var(--card-border)', background: 'var(--bg-subtle)' }}
          >
            <button
              type="button"
              onClick={handleToggleMute}
              className="p-0.5 cursor-pointer"
              aria-label={volume === 0 ? 'Unmute audio' : 'Mute audio'}
              title={volume === 0 ? 'Unmute' : 'Mute'}
            >
              {volume === 0 ? (
                <VolumeX className="w-4 h-4 opacity-70" />
              ) : volume < 0.5 ? (
                <Volume1 className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-label="Sankalpa audio volume"
              className="w-20 sm:w-24 cursor-pointer"
              style={{ accentColor: 'var(--accent)' }}
            />
            <span className="text-[11px] font-mono w-8 text-right tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>
      </section>

      {/* FAMILY PROFILES, VEDIC BIRTHDAYS & SHRADDHA TITHIS */}
      <section className="surface-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-3xl font-bold">Family Profiles & Lunar Anniversaries</h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
              Automatically tracks <strong>Vedic Birthdays (Tithi Pravesha)</strong> & <strong>Annual Shraddha Tithis</strong> in {location.name}
            </p>
          </div>
          {anniversaries.length > 0 && (
            <button
              type="button"
              onClick={handleExportIcs}
              className="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{ borderColor: 'var(--card-border)' }}
            >
              <CalendarPlus className="w-3.5 h-3.5" /> Export All (.ics)
            </button>
          )}
        </div>

        <form onSubmit={handleAdd} className="p-4 rounded-2xl border mb-5 space-y-3" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
              <input type="radio" checked={!isShraddha} onChange={() => setIsShraddha(false)} />
              Living Member (Janma Tithi + Tarabala)
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
              <input type="radio" checked={isShraddha} onChange={() => setIsShraddha(true)} />
              Ancestor (Shraddha · Aparahna Vyapini rule)
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="p-2.5 rounded-xl border text-sm"
              style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
            />
            <input
              type="text"
              placeholder="Relation (e.g. Mother)"
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              className="p-2.5 rounded-xl border text-sm"
              style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
            />
            {!isShraddha ? (
              <>
                <input
                  type="date"
                  value={birthDateIso}
                  onChange={(e) => setBirthDateIso(e.target.value)}
                  className="p-2.5 rounded-xl border text-sm"
                  style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <select value={nakIdx} onChange={(e) => setNakIdx(Number(e.target.value))} className="p-2 rounded-xl border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}>
                    {NAKSHATRA_META.map((n, i) => <option key={n.name} value={i}>{n.name}</option>)}
                  </select>
                  <select value={rashiIdx} onChange={(e) => setRashiIdx(Number(e.target.value))} className="p-2 rounded-xl border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}>
                    {RASHI_META.map((r, i) => <option key={r.short} value={i}>{r.short}</option>)}
                  </select>
                </div>
              </>
            ) : (
              <>
                <select value={shraddhaMonth} onChange={(e) => setShraddhaMonth(Number(e.target.value))} className="p-2.5 rounded-xl border text-sm" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}>
                  {LUNAR_MONTHS.map((m, i) => <option key={m.name} value={i}>{m.name}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-1.5">
                  <select value={shraddhaPaksha} onChange={(e) => setShraddhaPaksha(e.target.value as 'Shukla' | 'Krishna')} className="p-2 rounded-xl border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}>
                    <option value="Krishna">Krishna</option>
                    <option value="Shukla">Shukla</option>
                  </select>
                  <select value={shraddhaTithi} onChange={(e) => setShraddhaTithi(Number(e.target.value))} className="p-2 rounded-xl border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}>
                    {Array.from({ length: 15 }, (_, i) => i + 1).map((t) => (
                      <option key={t} value={t}>Tithi {t}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
            style={{ background: 'var(--accent)' }}
          >
            <UserPlus className="w-3.5 h-3.5" /> Save Profile
          </button>
        </form>

        {/* Upcoming Lunar Anniversaries List */}
        {anniversaries.length === 0 ? (
          <p className="text-sm text-center py-6" style={{ color: 'var(--ink-muted)' }}>
            No profiles saved yet. Add yourself or family members above to track Tarabala, Vedic Birthdays, and Shraddha Tithis offline.
          </p>
        ) : (
          <div className="space-y-2.5">
            {anniversaries.map((item) => {
              const isActive = activeProfile?.id === item.profile.id;
              return (
                <div
                  key={item.profile.id}
                  className="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3"
                  style={{
                    background: isActive ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                    borderColor: isActive ? 'var(--accent)' : 'var(--card-border)',
                  }}
                >
                  <div>
                    <div className="font-bold text-base flex items-center gap-2">
                      {item.profile.name}
                      <span className="text-xs font-medium opacity-75">({item.profile.relation})</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full" style={{ background: 'var(--card)', color: item.kind === 'shraddha' ? 'var(--gold)' : 'var(--accent)' }}>
                        {item.kind === 'shraddha' ? 'Shraddha (Aparahna)' : 'Janma Tithi'}
                      </span>
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {item.monthLabel} · {item.tithiLabel}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-bold text-sm">{fmtShortDate(item.dateKey)}</div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        in {item.daysUntil} days
                      </div>
                    </div>
                    {!item.profile.isShraddha && (
                      <button
                        type="button"
                        onClick={() => setActiveProfileId(item.profile.id)}
                        className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer"
                        style={{ borderColor: 'var(--card-border)', background: 'var(--card)' }}
                      >
                        {isActive ? 'Active' : 'Use for Home'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeProfile(item.profile.id)}
                      className="p-1.5 rounded-lg opacity-60 hover:opacity-100 cursor-pointer"
                      aria-label="Remove profile"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
