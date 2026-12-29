# Surya Panchang

An offline-first, ad-free, **modern Vedic Panchang, Muhurat, Festival Nirnaya, and Kundali** monorepo built with **shared TypeScript core + React (Vite + Tailwind v4 PWA) + React Native (Expo SDK 54)**.

## Monorepo Architecture

```
surya-panchang/
├── packages/
│   └── panchang-core/   # @surya/panchang-core (MIT astronomy-engine, dual ESM/CJS)
├── apps/
│   ├── web/             # @surya/web (React 19 + Vite + Tailwind v4 PWA)
│   └── mobile/          # @surya/mobile (Expo SDK 54 + React Native + SVG)
└── package.json         # npm workspaces root
```

## Key Features Included

- **100% Offline Astronomical Engine (`@surya/panchang-core`)**: MIT-licensed `astronomy-engine` rotated into True Ecliptic of Date (ECT) + Lahiri (Chitrapaksha) Ayanamsa for 42 global cities.
- **24-Hour Live Muhurat Timeline**: Sunrise-to-next-sunrise visual bar with live pulsing "Now" cursor covering *Brahma Muhurta, Abhijit, Amrit Kaal, Vijaya, Godhuli, Nishita, Rahu Kaal, Yamaganda, Gulika,* and *Dur Muhurat*.
- **Personalization ("For Me")**: Daily *Tarabala* & *Chandrabala* score, plus **Family Vedic Birthdays (*Tithi Pravesha*)** and **Annual *Shraddha* Tithis**.
- **Dual-City NRI View**: Compare Tithi, Nakshatra, Sunrise, and active festivals side-by-side (e.g., New York vs. Varanasi).
- **Dynamic Festival & Vrat Rule Engine**: Annual festivals, **Smarta vs. Vaishnava Ekadashi *Nirnaya***, exact **Dwadashi *Parana* windows**, Pradosh, Sankashti, Sankrantis, and one-click **`.ics` Calendar Export**.
- **Auto-Generated Daily *Sankalpa***: Pre-filled for your exact city, date, *Samvatsara, Ayana, Ritu, Masa, Paksha, Tithi, Vara, Nakshatra, Yoga,* and *Karana* in Devanagari, IAST, and English.
- **Shubh Muhurat Finder**: Intent-based search (*Griha Pravesh, Vehicle, Business, Property, Travel, Vivah*) with optional personal Nakshatra filtering.
- **Kundali & Ashtakoota Milan**: Interactive SVG **North & South Indian** charts, **D1 Lagna & D9 Navamsha**, 120-year **Vimshottari Dasha** with Antardashas, **Live Gochar (Transits) & Sade Sati**, and balanced 36-Guna Matchmaking.
- **Accessible & Calm UX**: Warm Parchment & Celestial Night themes, **Senior-Friendly `Aa+` Large Text** toggle, zero ads, and WhatsApp-ready shareable PNG card (Web) / native Share sheet (Mobile).
- **Widget Payload Ready**: `buildWidgetPayload()` produces compact offline data for iOS WidgetKit / Android Glance (with a live preview card in the mobile app).

## Quick Start

```bash
# Install all workspace dependencies
npm install

# Build and test the shared astronomical engine
npm run build:core
npm run test:core

# Run the React Web App / PWA
npm run dev:web

# Build the production Web bundle
npm run build:web

# Start the React Native Expo mobile app
npm run start:mobile

# Run all verification checks
npm run verify
```

> **Note:** Open `C:\Users\Abhishek\.gemini\antigravity\scratch\surya-panchang` as your active workspace in Antigravity for quick editing.
