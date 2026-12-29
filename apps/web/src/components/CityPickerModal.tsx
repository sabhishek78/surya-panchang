import React, { useMemo, useState } from 'react';
import { GLOBAL_CITIES, type Location } from '@surya/panchang-core';
import { Crosshair, MapPin, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const CityPickerModal: React.FC<Props> = ({ open, onClose }) => {
  const { location, setCityId, setCustomLocation, detectGpsLocation } = useApp();
  const [tab, setTab] = useState<'search' | 'custom'>('search');
  const [query, setQuery] = useState('');
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [gpsMsg, setGpsMsg] = useState('');

  // Custom coordinates form
  const [customName, setCustomName] = useState('');
  const [customLat, setCustomLat] = useState(String(location.lat));
  const [customLon, setCustomLon] = useState(String(location.lon));
  const [customTz, setCustomTz] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || location.ianaTimezone
  );
  const [customError, setCustomError] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOBAL_CITIES;
    return GLOBAL_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.regionalLabel.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  const handleGps = async () => {
    setGpsStatus('loading');
    setGpsMsg('');
    try {
      await detectGpsLocation();
      setGpsStatus('idle');
      onClose();
    } catch (err) {
      setGpsStatus('error');
      setGpsMsg(err instanceof Error ? err.message : 'Unable to detect your location.');
    }
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = Number(customLat);
    const lon = Number(customLon);
    if (!Number.isFinite(lat) || lat < -66 || lat > 66) {
      setCustomError('Enter a valid latitude between -66 and 66.');
      return;
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      setCustomError('Enter a valid longitude between -180 and 180.');
      return;
    }
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: customTz });
    } catch {
      setCustomError('Enter a valid IANA timezone (e.g., Asia/Kolkata, America/New_York).');
      return;
    }
    setCustomError('');
    const loc: Location = {
      id: `custom-${lat.toFixed(2)}-${lon.toFixed(2)}`,
      name: customName.trim() || `Custom (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
      region: 'Custom Coordinates',
      country: customTz.startsWith('Asia/Kolkata') ? 'India' : 'Custom',
      lat,
      lon,
      elevation: 0,
      ianaTimezone: customTz,
      defaultCalendarSystem: customTz.startsWith('Asia/Kolkata') ? 'purnimanta' : 'amanta',
      regionalLabel: customTz,
      isIndia: customTz.startsWith('Asia/Kolkata'),
    };
    setCustomLocation(loc);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="surface-card max-w-lg w-full max-h-[85vh] flex flex-col p-5 relative">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-display text-2xl font-bold leading-none">Choose Location</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
              {GLOBAL_CITIES.length}+ global cities, GPS auto-detect, or exact coordinates
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:opacity-70 cursor-pointer" aria-label="Close city picker">
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleGps}
          disabled={gpsStatus === 'loading'}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 mb-3 cursor-pointer disabled:opacity-60"
          style={{ background: 'var(--accent)' }}
        >
          <Crosshair className="w-4 h-4" />
          {gpsStatus === 'loading' ? 'Detecting your location…' : 'Use My Current Location (GPS)'}
        </button>

        {gpsStatus === 'error' && (
          <div className="text-xs mb-3 p-2.5 rounded-xl border" style={{ background: 'var(--bad-soft)', borderColor: 'var(--bad)', color: 'var(--bad)' }}>
            {gpsMsg}
          </div>
        )}

        <div className="inline-flex rounded-xl p-1 border text-xs mb-3 self-start" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
          <button
            type="button"
            onClick={() => setTab('search')}
            className="px-3 py-1 rounded-lg font-semibold cursor-pointer"
            style={{
              background: tab === 'search' ? 'var(--card)' : 'transparent',
              color: tab === 'search' ? 'var(--accent)' : 'var(--ink-muted)',
            }}
          >
            Search Cities ({GLOBAL_CITIES.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('custom')}
            className="px-3 py-1 rounded-lg font-semibold cursor-pointer"
            style={{
              background: tab === 'custom' ? 'var(--card)' : 'transparent',
              color: tab === 'custom' ? 'var(--accent)' : 'var(--ink-muted)',
            }}
          >
            Custom Coordinates
          </button>
        </div>

        {tab === 'search' ? (
          <>
            <div className="relative mb-3">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
              <input
                type="text"
                autoFocus
                placeholder="Search city, state, or country (e.g., Pune, Toronto, Indore)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
              />
            </div>

            <div className="overflow-y-auto flex-1 space-y-1.5 pr-1">
              {filtered.length === 0 ? (
                <div className="text-center text-xs py-8" style={{ color: 'var(--ink-muted)' }}>
                  No matching city found. Try the <strong>Custom Coordinates</strong> tab or GPS above.
                </div>
              ) : (
                filtered.map((c) => {
                  const active = c.id === location.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setCityId(c.id);
                        onClose();
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors"
                      style={{
                        background: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                        borderColor: active ? 'var(--accent)' : 'var(--card-border)',
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }} />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">
                            {c.name}, <span className="font-normal opacity-75">{c.region}</span>
                          </div>
                          <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                            {c.country} · {c.regionalLabel}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono opacity-60 shrink-0">
                        {c.lat.toFixed(1)}°, {c.lon.toFixed(1)}°
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <form onSubmit={handleSaveCustom} className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Place Name</label>
              <input
                type="text"
                placeholder="e.g., Rishikesh Ashram"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full p-2.5 rounded-xl border text-sm"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={customLat}
                  onChange={(e) => setCustomLat(e.target.value)}
                  className="w-full p-2.5 rounded-xl border text-sm font-mono"
                  style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={customLon}
                  onChange={(e) => setCustomLon(e.target.value)}
                  className="w-full p-2.5 rounded-xl border text-sm font-mono"
                  style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>IANA Timezone</label>
              <input
                type="text"
                value={customTz}
                onChange={(e) => setCustomTz(e.target.value)}
                placeholder="Asia/Kolkata"
                className="w-full p-2.5 rounded-xl border text-sm font-mono"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
              />
            </div>
            {customError && (
              <div className="text-xs p-2.5 rounded-xl border" style={{ background: 'var(--bad-soft)', borderColor: 'var(--bad)', color: 'var(--bad)' }}>
                {customError}
              </div>
            )}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              Use These Coordinates
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
