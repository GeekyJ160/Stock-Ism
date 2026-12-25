import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { computeLiveSignals } from "./signals.ts";
import type { Quote } from "./model.ts";

function quote(price: number, changePct: number, series: number[]): Quote {
  return { price, changePct, base: price, series };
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
});
