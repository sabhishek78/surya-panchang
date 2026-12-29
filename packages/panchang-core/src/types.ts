export type CalendarSystem = 'purnimanta' | 'amanta';
export type Sampradaya = 'smarta' | 'vaishnava';
export type AyanamsaType = 'lahiri' | 'raman' | 'kp';
export type RegionalStyle = 'north' | 'south' | 'tamil' | 'bengali' | 'malayalam' | 'gujarati';
export type SunriseMode = 'upper-limb' | 'disc-center';
export type NodeMode = 'mean' | 'true';

export interface Location {
  id: string;
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  elevation: number;
  ianaTimezone: string;
  defaultCalendarSystem: CalendarSystem;
  regionalLabel: string;
  isIndia: boolean;
}

export interface PanchangOptions {
  calendarSystem: CalendarSystem;
  sampradaya: Sampradaya;
  ayanamsa: AyanamsaType;
  regionalStyle?: RegionalStyle;
  sunriseMode?: SunriseMode;
}

export const DEFAULT_PANCHANG_OPTIONS: PanchangOptions = {
  calendarSystem: 'purnimanta',
  sampradaya: 'smarta',
  ayanamsa: 'lahiri',
  regionalStyle: 'north',
  sunriseMode: 'upper-limb',
};

export interface TimedElement {
  index: number; // 0-based
  number: number; // 1-based display number
  name: string;
  sanskrit: string;
  meaning: string;
  deityOrLord: string;
  startTime: Date;
  endTime: Date;
  isNextDayEnd?: boolean;
  extra?: Record<string, string>;
}

export interface MuhuratWindow {
  id: string;
  name: string;
  sanskrit: string;
  kind: 'auspicious' | 'inauspicious' | 'neutral';
  startTime: Date;
  endTime: Date;
  description: string;
}

export interface ChoghadiyaSlot {
  index: number;
  name: string;
  sanskrit: string;
  lord: string;
  quality: 'best' | 'good' | 'neutral' | 'avoid';
  period: 'day' | 'night';
  startTime: Date;
  endTime: Date;
  note: string;
}

export interface HoraSlot {
  index: number;
  planet: string;
  sanskrit: string;
  period: 'day' | 'night';
  startTime: Date;
  endTime: Date;
  favorableFor: string;
}

export interface VedicTime {
  ghati: number;
  pala: number;
  vipala: number;
  formatted: string;
  sinceSunriseMinutes: number;
}

export interface SpecialYoga {
  id: string;
  name: string;
  sanskrit: string;
  kind: 'auspicious' | 'caution';
  description: string;
  startTime?: Date;
  endTime?: Date;
}

export interface LunarMonthInfo {
  amantaIndex: number; // 0 = Chaitra .. 11 = Phalguna
  displayIndex: number; // shifted for Purnimanta Krishna Paksha
  name: string;
  sanskrit: string;
  isAdhika: boolean;
  regionalSolarIndex: number; // 0 = Mesha .. 11 = Meena
  regionalSolarName: string;
  regionalMonthLabel: string;
}

export interface FestivalEvent {
  id: string;
  name: string;
  sanskrit: string;
  dateKey: string; // YYYY-MM-DD
  category: 'major' | 'ekadashi' | 'vrat' | 'sankranti' | 'lunar';
  description: string;
  nirnayaNote: string;
  sampradayaNote?: string;
  paranaWindow?: {
    start: Date;
    end: Date;
  };
  moonriseTime?: Date;
  highlightColor?: string;
}

export interface EclipseEvent {
  id: string;
  kind: 'lunar' | 'solar';
  eclipseType: 'total' | 'annular' | 'partial' | 'penumbral';
  name: string;
  sanskrit: string;
  dateKey: string; // local civil date in location timezone
  visibleLocally: boolean;
  obscurationPct: number;
  startTime: Date;
  peakTime: Date;
  endTime: Date;
  sutakStart?: Date;
  sutakEnd?: Date;
  visibilityNote: string;
}

export interface PanchangDay {
  dateKey: string;
  weekdayIndex: number; // 0=Sun..6=Sat
  location: Location;
  options: PanchangOptions;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  moonrise: Date | null;
  moonset: Date | null;
  dinamanaMinutes: number;
  ratrimanaMinutes: number;
  moonIllumination: number; // 0..1
  moonElongation: number; // 0..360 (moon - sun)
  moonPhaseName: string;
  paksha: 'Shukla' | 'Krishna';
  tithi: TimedElement;
  nextTithi: TimedElement;
  nakshatra: TimedElement;
  nextNakshatra: TimedElement;
  yoga: TimedElement;
  nextYoga: TimedElement;
  karana: TimedElement;
  nextKarana: TimedElement;
  vara: {
    index: number;
    name: string;
    sanskrit: string;
    lord: string;
    meaning: string;
  };
  lunarMonth: LunarMonthInfo;
  vikramSamvat: number;
  shakaSamvat: number;
  samvatsara: {
    index: number;
    name: string;
    sanskrit: string;
  };
  ayana: {
    name: 'Uttarayana' | 'Dakshinayana';
    sanskrit: string;
  };
  ritu: {
    name: string;
    sanskrit: string;
    season: string;
  };
  sunRashi: {
    index: number;
    name: string;
    sanskrit: string;
    degreeInSign: number;
  };
  moonRashi: {
    index: number;
    name: string;
    sanskrit: string;
    degreeInSign: number;
  };
  muhurats: MuhuratWindow[];
  choghadiya: ChoghadiyaSlot[];
  horas: HoraSlot[];
  specialYogas: SpecialYoga[];
  panchak: boolean;
  bhadra: {
    active: boolean;
    loka?: 'prithvi' | 'swarga' | 'patala';
    lokaLabel?: string;
    startTime?: Date;
    endTime?: Date;
  };
  shivavasa: {
    index: number;
    location: string;
    sanskrit: string;
    status: 'auspicious' | 'caution';
    note: string;
  };
  agnivasa: {
    index: number;
    location: string;
    sanskrit: string;
    status: 'auspicious' | 'caution';
    note: string;
  };
  dishaShoola: {
    direction: string;
    sanskrit: string;
    parihara: string;
  };
  panchakaMod9: {
    remainder: number;
    name: string;
    status: 'safe' | 'avoid';
    note: string;
  };
  festivals: FestivalEvent[];
  ayanamsaDeg: number;
}

export interface FamilyProfile {
  id: string;
  name: string;
  relation: string;
  birthDateIso: string; // YYYY-MM-DD
  birthTime: string; // HH:MM (24h)
  birthLocationId: string;
  janmaNakshatraIndex: number; // 0..26
  janmaRashiIndex: number; // 0..11
  isShraddha?: boolean;
  shraddhaMonthIndex?: number; // 0..11 amanta month
  shraddhaPaksha?: 'Shukla' | 'Krishna';
  shraddhaTithiNumber?: number; // 1..15
}

export interface PersonalGuidance {
  profile: FamilyProfile;
  tarabala: {
    index: number; // 0..8
    name: string;
    sanskrit: string;
    status: 'auspicious' | 'neutral' | 'caution';
    advice: string;
  };
  chandrabala: {
    house: number; // 1..12
    status: 'auspicious' | 'neutral' | 'caution';
    advice: string;
  };
  overallScore: number; // 0..100
  overallSummary: string;
}

export interface SankalpaResult {
  dateKey: string;
  locationName: string;
  computedAtIso: string;
  isLiveMoment: boolean;
  kaliYugaYear: number;
  suryaRashi: string;
  guruRashi: string;
  devanagari: string;
  iast: string;
  english: string;
  components: {
    samvatsara: string;
    ayana: string;
    ritu: string;
    masa: string;
    paksha: string;
    tithi: string;
    vara: string;
    nakshatra: string;
    yoga: string;
    karana: string;
    region: string;
  };
}

export interface GrahaPosition {
  id: string;
  name: string;
  short: string;
  sanskrit: string;
  siderealLon: number;
  rashiIndex: number; // 0..11
  rashiName: string;
  degreeInSign: number;
  nakshatraIndex: number; // 0..26
  nakshatraName: string;
  pada: number; // 1..4
  house: number; // 1..12 whole sign from Lagna
  isRetrograde: boolean;
  dignity: 'Exalted' | 'Moolatrikona' | 'Own Sign' | 'Friendly' | 'Neutral' | 'Enemy' | 'Debilitated';
  isVargottama: boolean;
  isCombust: boolean;
  avastha: string;
  d3RashiIndex: number;
  d3RashiName: string;
  d9RashiIndex: number;
  d9RashiName: string;
  d20RashiIndex: number;
  d20RashiName: string;
  d30RashiIndex: number;
  d30RashiName: string;
}

export interface DashaPratyantar {
  lord: string;
  sanskrit: string;
  startDate: Date;
  endDate: Date;
  days: number;
}

export interface DashaAntardasha {
  lord: string;
  sanskrit: string;
  startDate: Date;
  endDate: Date;
  years: number;
}

export interface DashaPeriod {
  lord: string;
  sanskrit: string;
  startDate: Date;
  endDate: Date;
  years: number;
  antardashas: DashaAntardasha[];
}

export interface TransitHighlight {
  planet: string;
  sanskrit: string;
  transitRashi: string;
  houseFromMoon: number;
  status: 'favorable' | 'neutral' | 'caution';
  note: string;
  vedhaBlocked?: boolean;
  vedhaBy?: string;
  savBindus?: number;
}

export interface KundaliChart {
  birthDateIso: string;
  birthTime: string;
  location: Location;
  ayanamsa: AyanamsaType;
  nodeMode: NodeMode;
  ayanamsaDeg: number;
  lagna: {
    siderealLon: number;
    rashiIndex: number;
    rashiName: string;
    sanskrit: string;
    degreeInSign: number;
    nakshatraName: string;
    pada: number;
    d3RashiIndex: number;
    d3RashiName: string;
    d9RashiIndex: number;
    d9RashiName: string;
    d20RashiIndex: number;
    d20RashiName: string;
    d30RashiIndex: number;
    d30RashiName: string;
  };
  gulika: {
    siderealLon: number;
    rashiIndex: number;
    rashiName: string;
    house: number;
  };
  trisphuta: {
    siderealLon: number;
    rashiIndex: number;
    rashiName: string;
  };
  savByRashi: number[]; // 12 signs (Mesha..Meena), total 337 bindus
  moonRashiIndex: number;
  moonRashiName: string;
  janmaNakshatraIndex: number;
  janmaNakshatraName: string;
  janmaPada: number;
  grahas: GrahaPosition[];
  dashas: DashaPeriod[];
  sadeSatiStatus: {
    active: boolean;
    phase: string;
    note: string;
  };
  transits: TransitHighlight[];
}

export interface KootaScore {
  name: string;
  sanskrit: string;
  maxPoints: number;
  points: number;
  aValue: string;
  bValue: string;
  note: string;
}

export interface MatchmakingResult {
  totalScore: number;
  maxScore: number;
  verdict: string;
  summary: string;
  cancellations: string[];
  scopeNote: string;
  kootas: KootaScore[];
}

export type MuhuratIntent =
  | 'griha-pravesh'
  | 'vehicle'
  | 'business'
  | 'property'
  | 'travel'
  | 'vivah';

export interface MuhuratSuggestion {
  dateKey: string;
  weekday: string;
  tithiName: string;
  nakshatraName: string;
  score: number; // 0..100
  bestWindow: {
    label: string;
    startTime: Date;
    endTime: Date;
  };
  panchakaMod9: {
    remainder: number;
    name: string;
    safe: boolean;
  };
  disqualificationNote?: string;
  reasons: string[];
  cautions: string[];
  personalStatus?: 'auspicious' | 'neutral' | 'caution';
}

export interface LunarAnniversary {
  profile: FamilyProfile;
  dateKey: string;
  tithiLabel: string;
  monthLabel: string;
  daysUntil: number;
  kind: 'vedic-birthday' | 'shraddha';
}

export interface WidgetPayload {
  updatedAtIso: string;
  cityName: string;
  tithiName: string;
  tithiEndsAt: string;
  paksha: 'Shukla' | 'Krishna';
  nakshatraName: string;
  moonIlluminationPct: number;
  sunrise: string;
  sunset: string;
  rahuKaal: string;
  activeWindowLabel: string;
  activeWindowKind: 'auspicious' | 'inauspicious' | 'neutral';
  nextFestival?: {
    name: string;
    dateKey: string;
  };
}
