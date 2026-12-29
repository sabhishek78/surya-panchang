import React from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const LegalModal: React.FC<Props> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="surface-card max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 relative space-y-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:opacity-70 cursor-pointer"
          aria-label="Close privacy and disclaimer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6" style={{ color: 'var(--good)' }} />
          <h2 className="font-display text-3xl font-bold">Privacy &amp; Methodology</h2>
        </div>

        <section className="space-y-1.5 text-sm">
          <h3 className="font-bold text-base">100% Private &amp; Local-First</h3>
          <p style={{ color: 'var(--ink-muted)' }}>
            All Panchang, Eclipse, Festival, Kundali, and Family anniversary calculations happen{' '}
            <strong>entirely inside your browser</strong>. Your birth details, family profiles, and GPS
            coordinates are never transmitted to any server, never sold, and never used for tracking or ads.
          </p>
        </section>

        <section className="space-y-1.5 text-sm">
          <h3 className="font-bold text-base">Astronomical Methodology (Drik Ganita)</h3>
          <p style={{ color: 'var(--ink-muted)' }}>
            Built on the MIT-licensed <code>astronomy-engine</code> library rotated into True Ecliptic of
            Date (ECT) with Lahiri (Chitrapaksha) Ayanamsa. Festival dates apply classical{' '}
            <em>Dharmasindhu</em> timing rules (<em>Udaya, Arunodaya, Madhyahna, Aparahna, Pradosh, Nishita</em>,
            and <em>Chandrodaya</em>). Local temple or regional Siddhanta traditions may occasionally vary by
            one day near tight Tithi boundaries.
          </p>
        </section>

        <section className="space-y-1.5 text-sm">
          <h3 className="font-bold text-base">Informational Disclaimer</h3>
          <p style={{ color: 'var(--ink-muted)' }}>
            Astrological insights, Tarabala/Chandrabala, Kundali Milan, and Muhurat windows are offered for
            cultural, educational, and traditional planning purposes only — never as medical, legal, or
            financial advice. We pledge zero fear-mongering and zero predatory upsells.
          </p>
        </section>

        <section className="space-y-1.5 text-sm pt-2 border-t" style={{ borderColor: 'var(--card-border)' }}>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Notice a date discrepancy for your region? Use the <strong>Report Discrepancy</strong> link in
            the footer to open a pre-filled GitHub issue so we can refine the rule engine.
          </p>
        </section>
      </div>
    </div>
  );
};
