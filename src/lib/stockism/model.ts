export type RiskMode = "conservative" | "balanced" | "aggressive";
export type Category = "momentum" | "volatility" | "sector" | "pattern" | "risk";
export type Channel = "push" | "sms" | "email";
export type Frequency = "realtime" | "hourly" | "daily";
export type Sector = "Technology" | "Energy" | "Financials" | "Healthcare" | "Industrials";
export type Cap = "Large" | "Mid" | "Small";
export type Level = "High" | "Medium" | "Low";
export type Vol = "Low" | "Moderate" | "High";
export type Trend = "Up" | "Down" | "Sideways";
export type SignalKind =
  | "Momentum Setup"
  | "Volatility Spike"
  | "Sector Rotation"
  | "Pattern Match"
  | "Risk Warning";

export type Screen =
  | "home"
  | "signals"
  | "detail"
  | "scanner"
  | "alerts"
  | "portfolio"
  | "settings";

export type Profile = {
  onboarded: boolean;
  capital: number;
  risk: RiskMode;
  categories: Category[];
  channels: Channel[];
  frequency: Frequency;
  intel: boolean;
};

export type Instrument = {
  ticker: string;
  name: string;
  sector: Sector;
  cap: Cap;
  price: number;
  changePct: number;
};


export type AlertItem = {
  id: string;
  ticker: string;
  category: Category;
  title: string;
  minutesAgo: number;
  score: number;
  body: string;
  signalId?: string;
};

export type Position = {
  id: string;
  ticker: string;
  shares: number;
  avg: number;
};

export type Quote = {
  price: number;
  changePct: number;
  base: number;
  series: number[];
};

export const CATEGORIES: { id: Category; label: string; short: string }[] = [
  { id: "momentum", label: "Momentum Setups", short: "Momentum" },
  { id: "volatility", label: "Volatility Spikes", short: "Volatility" },
  { id: "sector", label: "Sector Rotations", short: "Sector" },
  { id: "pattern", label: "Pattern Matches", short: "Pattern" },
  { id: "risk", label: "Risk Warnings", short: "Risk" },
];

export const KIND_CATEGORY: Record<SignalKind, Category> = {
  "Momentum Setup": "momentum",
  "Volatility Spike": "volatility",
  "Sector Rotation": "sector",
  "Pattern Match": "pattern",
  "Risk Warning": "risk",
};

export const DEFAULT_PROFILE: Profile = {
  onboarded: false,
  capital: 5000,
  risk: "balanced",
  categories: ["momentum", "volatility", "sector", "pattern", "risk"],
  channels: ["push"],
  frequency: "realtime",
  intel: true,
};

export const PULSE_LINES = [
  "Momentum rising in mid-cap tech. Volatility stable.",
  "Healthcare bid is firm. Energy still softening.",
  "Financials neutral. Large-cap trend steady.",
  "Small-cap ranges widening. Leadership has not rotated.",
];

export const INSTRUMENTS: Instrument[] = [
  { ticker: "IOT", name: "Samsara", sector: "Technology", cap: "Mid", price: 38.4, changePct: 2.35 },
  { ticker: "AVGO", name: "Broadcom", sector: "Technology", cap: "Large", price: 184.2, changePct: 1.62 },
  { ticker: "PLTR", name: "Palantir", sector: "Technology", cap: "Large", price: 42.15, changePct: 2.84 },
  { ticker: "SMCI", name: "Super Micro", sector: "Technology", cap: "Mid", price: 48.6, changePct: 4.42 },
  { ticker: "CRWD", name: "CrowdStrike", sector: "Technology", cap: "Large", price: 312.4, changePct: 1.05 },
  { ticker: "AMD", name: "AMD", sector: "Technology", cap: "Large", price: 168.9, changePct: 2.18 },
  { ticker: "NVDA", name: "NVIDIA", sector: "Technology", cap: "Large", price: 138.4, changePct: 1.74 },
  { ticker: "LLY", name: "Eli Lilly", sector: "Healthcare", cap: "Large", price: 892.3, changePct: 1.28 },
  { ticker: "UNH", name: "UnitedHealth", sector: "Healthcare", cap: "Large", price: 548.2, changePct: -0.64 },
  { ticker: "XOM", name: "Exxon Mobil", sector: "Energy", cap: "Large", price: 118.4, changePct: -1.12 },
  { ticker: "CVX", name: "Chevron", sector: "Energy", cap: "Large", price: 152.1, changePct: -0.58 },
  { ticker: "COP", name: "ConocoPhillips", sector: "Energy", cap: "Large", price: 109.8, changePct: -1.46 },
  { ticker: "JPM", name: "JPMorgan", sector: "Financials", cap: "Large", price: 228.5, changePct: 0.72 },
  { ticker: "GS", name: "Goldman Sachs", sector: "Financials", cap: "Large", price: 524, changePct: 0.94 },
  { ticker: "CAT", name: "Caterpillar", sector: "Industrials", cap: "Large", price: 396.7, changePct: 0.61 },
  { ticker: "BA", name: "Boeing", sector: "Industrials", cap: "Large", price: 178.2, changePct: -0.38 },
];

export const SEED_ALERTS: AlertItem[] = [
  {
    id: "al-iot",
    ticker: "IOT",
    category: "momentum",
    title: "Momentum Alert — Mid-Cap Tech",
    minutesAgo: 8,
    score: 72,
    body: "Momentum rising. Watch for breakout confirmation.",
    signalId: "sig-iot",
  },
  {
    id: "al-avgo",
    ticker: "AVGO",
    category: "momentum",
    title: "Momentum Alert — Large-Cap Tech",
    minutesAgo: 22,
    score: 74,
    body: "Continuation likely. Volume still supportive.",
    signalId: "sig-avgo",
  },
  {
    id: "al-gs",
    ticker: "GS",
    category: "momentum",
    title: "Momentum Alert — Large-Cap Financials",
    minutesAgo: 47,
    score: 66,
    body: "Financials bid holding. Trend strength moderate.",
    signalId: "sig-gs",
  },
  {
    id: "al-smci",
    ticker: "SMCI",
    category: "volatility",
    title: "Volatility Alert — Mid-Cap Tech",
    minutesAgo: 14,
    score: 61,
    body: "Range expanding. Size smaller until it cools.",
    signalId: "sig-smci",
  },
  {
    id: "al-amd",
    ticker: "AMD",
    category: "volatility",
    title: "Volatility Alert — Large-Cap Tech",
    minutesAgo: 36,
    score: 59,
    body: "Volatility up in semis. Confirmation missing.",
    signalId: "sig-amd",
  },
  {
    id: "al-lly",
    ticker: "LLY",
    category: "sector",
    title: "Sector Alert — Large-Cap Healthcare",
    minutesAgo: 19,
    score: 67,
    body: "Healthcare rotation building. Momentum positive.",
    signalId: "sig-lly",
  },
  {
    id: "al-cat",
    ticker: "CAT",
    category: "sector",
    title: "Sector Alert — Large-Cap Industrials",
    minutesAgo: 54,
    score: 63,
    body: "Industrials participating. Not a leadership shift yet.",
    signalId: "sig-cat",
  },
];

const instrumentMap = new Map(INSTRUMENTS.map((item) => [item.ticker, item]));

export function instrument(ticker: string): Instrument {
  const found = instrumentMap.get(ticker);
  if (!found) throw new Error(`Unknown ticker ${ticker}`);
  return found;
}



function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tickerSeed(ticker: string): number {
  return ticker.split("").reduce((sum, char) => sum + char.charCodeAt(0) * 17, 101);
}

export function makeSeries(ticker: string, price: number, changePct: number): number[] {
  const rand = mulberry32(tickerSeed(ticker));
  const count = 32;
  const start = price / (1 + changePct / 100);
  const drift = (price - start) / count;
  const out: number[] = [];
  let value = start;
  for (let index = 0; index < count; index += 1) {
    value += drift + (rand() - 0.5) * price * 0.006;
    out.push(Math.round(value * 100) / 100);
  }
  out[count - 1] = Math.round(price * 100) / 100;
  return out;
}

export function initialQuotes(): Record<string, Quote> {
  const quotes: Record<string, Quote> = {};
  for (const item of INSTRUMENTS) {
    quotes[item.ticker] = {
      price: item.price,
      changePct: item.changePct,
      base: item.price,
      series: makeSeries(item.ticker, item.price, item.changePct),
    };
  }
  return quotes;
}

export function formatMoney(value: number, digits = 0): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPrice(value: number): string {
  return formatMoney(value, value >= 1000 ? 0 : 2);
}

export function formatPct(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function formatClock(date: Date): string {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function formatStamp(minutesAgo: number, now = new Date()): string {
  return formatClock(new Date(now.getTime() - minutesAgo * 60_000));
}

export function parseCapital(input: string): number | null {
  const cleaned = input.trim().toLowerCase().replace(/\$/g, "").replace(/,/g, "").replace(/\s+/g, "");
  if (!cleaned) return null;
  const parts = cleaned.split(/[-–—]/).map(parsePart);
  if (parts.some((part) => part == null)) return null;
  const numbers = parts as number[];
  if (numbers.length === 1) return numbers[0];
  return Math.round((numbers[0] + numbers[1]) / 2);
}

function parsePart(part: string): number | null {
  const match = part.match(/^(\d+(\.\d+)?)(k|m)?$/);
  if (!match) return null;
  let value = Number(match[1]);
  if (match[3] === "k") value *= 1_000;
  if (match[3] === "m") value *= 1_000_000;
  if (!Number.isFinite(value) || value <= 0 || value > 1_000_000_000) return null;
  return Math.round(value);
}

export function capLabel(cap: Cap): string {
  if (cap === "Large") return "Large-Cap";
  if (cap === "Mid") return "Mid-Cap";
  return "Small-Cap";
}

export function sectorShort(sector: Sector): string {
  return sector === "Technology" ? "Tech" : sector;
}

export function setupTitle(signal: { kind: SignalKind }, item: Instrument): string {
  return `${signal.kind} — ${capLabel(item.cap)} ${sectorShort(item.sector)}`;
}

export function alertTitle(signal: { kind: SignalKind }, item: Instrument): string {
  const kind = signal.kind
    .replace("Setup", "Alert")
    .replace("Spike", "Alert")
    .replace("Match", "Alert")
    .replace("Rotation", "Alert")
    .replace("Warning", "Alert");
  return `${kind} — ${capLabel(item.cap)} ${sectorShort(item.sector)}`;
}


export function capitalInsight(capital: number, mode: "card" | "detail"): string {
  const money = formatMoney(capital);
  if (capital < 15_000) {
    return mode === "card"
      ? `With ${money}: diversify across 2–3 correlated setups.`
      : `With ${money}: stagger entries to reduce volatility impact.`;
  }
  if (capital < 40_000) {
    return `With ${money}: stagger entries. Keep any one name a modest slice of capital.`;
  }
  return `With ${money}: position-sizing model recommended.`;
}

export function secondaryCapitalLine(capital: number): string {
  if (capital >= 40_000) return "With $5,000: stagger entries to reduce volatility impact.";
  return "With $50,000: position-sizing model recommended.";
}

export function trendCopy(signal: { trend: Trend }): string {
  if (signal.trend === "Up") return "Momentum increasing across multiple timeframes.";
  if (signal.trend === "Down") return "Momentum fading across the short window.";
  return "No confirmed direction. Waiting on range resolution.";
}

export function categoryCounts(alerts: AlertItem[]): { category: Category; count: number }[] {
  return CATEGORIES.map((item) => ({
    category: item.id,
    count: alerts.filter((alert) => alert.category === item.id).length,
  })).filter((item) => item.count > 0);
}

export function breakdownText(alerts: AlertItem[]): string {
  const labels: Record<Category, string> = {
    momentum: "momentum",
    volatility: "volatility",
    sector: "sector rotation",
    pattern: "pattern",
    risk: "risk",
  };
  return categoryCounts(alerts)
    .map((item) => `${item.count} ${labels[item.category]}`)
    .join(", ");
}

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((item) => item.id === value);
}

export function isRisk(value: string): value is RiskMode {
  return value === "conservative" || value === "balanced" || value === "aggressive";
}

export function isChannel(value: string): value is Channel {
  return value === "push" || value === "sms" || value === "email";
}

export function isFrequency(value: string): value is Frequency {
  return value === "realtime" || value === "hourly" || value === "daily";
}

export function sectorBoards(quotes: Record<string, Quote>): {
  name: Sector;
  avg: number;
  strength: string;
  score: number;
}[] {
  const names: Sector[] = ["Technology", "Energy", "Financials", "Healthcare", "Industrials"];
  return names.map((name) => {
    const avg = sectorAvg(quotes, name);
    return {
      name,
      avg,
      strength: sectorWord(avg),
      score: Math.max(8, Math.min(96, Math.round(50 + avg * 14))),
    };
  });
}

function sectorWord(avg: number): string {
  if (avg >= 1.2) return "High";
  if (avg >= 0.35) return "Rising Momentum";
  if (avg <= -1.2) return "Weakening";
  if (avg <= -0.35) return "Soft";
  return "Neutral";
}

export function sectorAvg(quotes: Record<string, Quote>, sector: Sector): number {
  const rows = INSTRUMENTS.filter((item) => item.sector === sector);
  return rows.reduce((sum, item) => sum + (quotes[item.ticker]?.changePct ?? 0), 0) / (rows.length || 1);
}

export function bookVolatility(quotes: Record<string, Quote>): { level: string; note: string } {
  const moves = INSTRUMENTS.map((item) => Math.abs(quotes[item.ticker]?.changePct ?? 0));
  const avg = moves.reduce((sum, value) => sum + value, 0) / (moves.length || 1);
  if (avg >= 1.8) return { level: "Elevated", note: "Wide session. Size down on the fast names." };
  if (avg >= 0.7) return { level: "Moderate", note: "Ordinary session range. Breakouts still need volume." };
  return { level: "Low", note: "Tight session. Most of the book is drifting." };
}

export function pulseFromQuotes(quotes: Record<string, Quote>): string | null {
  const spy = quotes.SPY;
  if (!spy) return null;
  return `SPY ${formatPct(spy.changePct)}. Tech ${formatPct(sectorAvg(quotes, "Technology"))}. Energy ${formatPct(sectorAvg(quotes, "Energy"))}.`;
}

export function marketStatus(asOf: number | null, now = Date.now()): { live: boolean; label: string } {
  if (!asOf) return { live: false, label: "Connecting" };
  const ageMin = (now - asOf) / 60_000;
  const live = ageMin < 15 && inRegularSession(now);
  const clock = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  }).format(new Date(asOf));
  return { live, label: live ? "Live" : `${clock} ET` };
}

function inRegularSession(now: number): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(now));
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const day = read("weekday");
  if (day === "Sat" || day === "Sun") return false;
  const minutes = Number(read("hour")) * 60 + Number(read("minute"));
  return minutes >= 9 * 60 + 30 && minutes < 16 * 60;
}
