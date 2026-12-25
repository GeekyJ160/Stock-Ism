import {
  INSTRUMENTS,
  formatPct,
  type Level,
  type Quote,
  type RiskMode,
  type SignalKind,
  type Trend,
  type Vol,
} from "./model.ts";

/**
 * Signals computed at render time from the live Yahoo Finance quote feed
 * (the same spark feed the app polls every 15 seconds). Provenance is
 * enforced per quote: only quotes actually received from the feed
 * (source === "live") with enough real intraday closes are scored. Seed
 * placeholders for tickers the feed has not returned — including on a
 * partial response — never produce a score, trend, volatility read, or
 * alert. The feed does not report volume, so volume is deliberately not
 * part of the score.
 *
 * The score is a heuristic, never a probability model. It is labeled
 * "Setup score" everywhere it appears.
 */
export type LiveSignal = {
  id: string;
  ticker: string;
  kind: SignalKind;
  trend: Trend;
  trendStrength: Level;
  volatility: Vol;
  /** Heuristic 5–95 setup score from live quotes. Not a probability. */
  score: number;
  changePct: number;
  /** Intraday move from the first to the last close in the live series. */
  trendPct: number;
  /** Intraday high-low range as a percentage of the series mean. */
  rangePct: number;
  /** Day move minus SPY's day move. */
  relativePct: number;
  /** Share of intraday steps moving with the trend, 0–100. */
  consistency: number;
  riskLevel: "Low" | "Medium" | "High";
  note: string;
  commentary: string;
};

export const SIGNAL_METHODOLOGY =
  "Setup score is a heuristic computed from today's live Yahoo quotes: day move, intraday trend, " +
  "and move versus SPY. It is not a probability model and never uses seeded values. When the live " +
  "feed is unavailable, this tab shows no scores instead of placeholders. This feed does not report " +
  "volume, so volume is not part of the score.";

/** Minimum real intraday closes before trend/volatility are meaningful. */
export const MIN_LIVE_CLOSES = 5;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

export function computeLiveSignals(quotes: Record<string, Quote>): LiveSignal[] {
  // Relative strength is only real when SPY itself came from the feed.
  const spy = quotes.SPY;
  const spyMove = spy?.source === "live" && Number.isFinite(spy.changePct) ? spy.changePct : null;
  const signals: LiveSignal[] = [];
  for (const item of INSTRUMENTS) {
    const quote = quotes[item.ticker];
    if (!quote || quote.source !== "live") continue;
    if (!Number.isFinite(quote.price) || !Number.isFinite(quote.changePct)) continue;
    const series = quote.series.filter((value) => Number.isFinite(value) && value > 0);
    if (series.length < MIN_LIVE_CLOSES) continue;
    const first = series[0];
    const last = series[series.length - 1];
    if (first <= 0) continue;
    const mean = series.reduce((sum, value) => sum + value, 0) / series.length;
    const rangePct = round(((Math.max(...series) - Math.min(...series)) / mean) * 100);
    const trendPct = round(((last - first) / first) * 100);
    const trend: Trend = trendPct > 0.15 ? "Up" : trendPct < -0.15 ? "Down" : "Sideways";
    const trendStrength: Level =
      Math.abs(trendPct) >= 1 ? "High" : Math.abs(trendPct) >= 0.4 ? "Medium" : "Low";
    const volatility: Vol = rangePct >= 3 ? "High" : rangePct >= 1.2 ? "Moderate" : "Low";
    const changePct = quote.changePct;
    const relativePct = spyMove == null ? 0 : round(changePct - spyMove);
    const score = Math.round(
      clamp(
        50 +
          clamp(changePct * 6, -30, 30) +
          clamp(trendPct * 8, -20, 20) +
          clamp(relativePct * 4, -15, 15),
        5,
        95,
      ),
    );
    let kind: SignalKind;
    if (changePct <= -1.5) kind = "Risk Warning";
    else if (rangePct >= 3) kind = "Volatility Spike";
    else if (changePct >= 1 && trend === "Up") kind = "Momentum Setup";
    else if (relativePct >= 1.5) kind = "Sector Rotation";
    else kind = "Pattern Match";
    const riskLevel: "Low" | "Medium" | "High" =
      volatility === "High" || changePct <= -2
        ? "High"
        : volatility === "Moderate" || changePct < 0
          ? "Medium"
          : "Low";
    let favorable = 0;
    for (let index = 1; index < series.length; index += 1) {
      if (trend === "Down" ? series[index] < series[index - 1] : series[index] > series[index - 1]) {
        favorable += 1;
      }
    }
    const steps = series.length - 1;
    const consistency =
      trend === "Sideways"
        ? Math.round((Math.max(favorable, steps - favorable) / steps) * 100)
        : Math.round((favorable / steps) * 100);
    const direction = changePct >= 0 ? "up" : "down";
    const note =
      `${item.ticker} is ${direction} ${formatPct(changePct)} today, ` +
      `intraday trend ${formatPct(trendPct)}` +
      (spyMove == null ? "." : `, ${formatPct(relativePct)} vs SPY.`);
    const commentary =
      trend === "Up"
        ? `Live tape: ${item.ticker} is rising with a ${trendStrength.toLowerCase()} intraday trend and a ${rangePct}% session range.`
        : trend === "Down"
          ? `Live tape: ${item.ticker} is fading with a ${rangePct}% session range. Size with the weakness in mind.`
          : `Live tape: ${item.ticker} is flat intraday inside a ${rangePct}% session range. No confirmed direction yet.`;
    signals.push({
      id: `live-${item.ticker.toLowerCase()}`,
      ticker: item.ticker,
      kind,
      trend,
      trendStrength,
      volatility,
      score,
      changePct,
      trendPct,
      rangePct,
      relativePct,
      consistency,
      riskLevel,
      note,
      commentary,
    });
  }
  return signals.sort((a, b) => b.score - a.score);
}

export function liveSignalById(signals: LiveSignal[], id: string): LiveSignal | undefined {
  return signals.find((signal) => signal.id === id);
}

export function liveSignalForTicker(signals: LiveSignal[], ticker: string): LiveSignal | undefined {
  return signals.find((signal) => signal.ticker === ticker);
}

export function liveInProfile(signal: LiveSignal, risk: RiskMode): boolean {
  if (risk === "aggressive") return true;
  if (risk === "balanced") return signal.score >= 58 && signal.riskLevel !== "High";
  return signal.score >= 65 && signal.volatility !== "High" && signal.kind !== "Risk Warning";
}
