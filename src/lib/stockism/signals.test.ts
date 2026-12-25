import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { computeLiveSignals, MIN_LIVE_CLOSES } from "./signals.ts";
import { initialQuotes, type Quote } from "./model.ts";

function quote(
  price: number,
  changePct: number,
  series: number[],
  source: Quote["source"] = "live",
): Quote {
  return { price, changePct, base: price, series, source };
}

function seriesAround(base: number, drift: number, count = 12): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i += 1) out.push(base + drift * i);
  return out;
}

describe("computeLiveSignals", () => {
  it("scores a strong up day as a momentum setup above 50", () => {
    const signals = computeLiveSignals({
      NVDA: quote(210, 3.8, seriesAround(202, 0.35)),
      SPY: quote(600, 0.4, seriesAround(598, 0.2)),
    });
    const nvda = signals.find((s) => s.ticker === "NVDA");
    assert.ok(nvda);
    assert.equal(nvda.kind, "Momentum Setup");
    assert.ok(nvda.score > 50 && nvda.score <= 95);
  });

  it("flags a sharp down day as a risk warning", () => {
    const signals = computeLiveSignals({
      XOM: quote(115, -2.4, seriesAround(118, -0.3)),
      SPY: quote(600, 0.4, seriesAround(598, 0.2)),
    });
    const xom = signals.find((s) => s.ticker === "XOM");
    assert.ok(xom);
    assert.equal(xom.kind, "Risk Warning");
    assert.ok(xom.score < 50);
  });

  it("is deterministic and bounded, and skips tickers with no live quote", () => {
    const quotes = {
      NVDA: quote(210, 3.8, seriesAround(202, 0.35)),
      SPY: quote(600, 0.4, seriesAround(598, 0.2)),
    };
    const a = computeLiveSignals(quotes);
    const b = computeLiveSignals(quotes);
    assert.deepEqual(a, b);
    assert.ok(a.every((s) => s.score >= 5 && s.score <= 95));
    assert.equal(computeLiveSignals({}).length, 0);
  });

  it("sorts by score descending", () => {
    const signals = computeLiveSignals({
      NVDA: quote(210, 3.8, seriesAround(202, 0.35)),
      XOM: quote(115, -2.4, seriesAround(118, -0.3)),
      SPY: quote(600, 0.4, seriesAround(598, 0.2)),
    });
    const scores = signals.map((s) => s.score);
    assert.deepEqual(scores, [...scores].sort((x, y) => y - x));
  });
  it("scores nothing before any fetch: seed quotes are never live", () => {
    assert.deepEqual(computeLiveSignals(initialQuotes()), []);
  });

  it("partial feed response scores only returned tickers, not seed placeholders", () => {
    // Regression: seed state holds every instrument, so a response with
    // only NVDA used to yield 16 signals incl. a synthetic PLTR score.
    const quotes = {
      ...initialQuotes(),
      NVDA: quote(210, 3.8, seriesAround(202, 0.35)),
    };
    const signals = computeLiveSignals(quotes);
    assert.deepEqual(
      signals.map((signal) => signal.ticker),
      ["NVDA"],
    );
    assert.equal(signals[0].id, "live-nvda");
  });

  it("does not score a live quote without enough real closes", () => {
    const signals = computeLiveSignals({
      NVDA: quote(210, 3.8, seriesAround(209, 0.35, MIN_LIVE_CLOSES - 1)),
    });
    assert.deepEqual(signals, []);
  });

  it("ignores a seed SPY for relative strength", () => {
    const signals = computeLiveSignals({
      NVDA: quote(210, 3.8, seriesAround(202, 0.35)),
      SPY: quote(600, 5, seriesAround(580, 1.5), "seed"),
    });
    assert.equal(signals.length, 1);
    assert.equal(signals[0].relativePct, 0);
    assert.ok(!signals[0].note.includes("vs SPY"));
  });
});
