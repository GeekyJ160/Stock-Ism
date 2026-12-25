import { beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { useStock } from "./store.ts";
import { DEFAULT_PROFILE, initialQuotes } from "./model.ts";
import { computeLiveSignals, liveSignalById } from "./signals.ts";

function reset() {
  useStock.setState({
    profile: { ...DEFAULT_PROFILE, onboarded: true, risk: "aggressive" },
    positions: [],
    read: [],
    extra: [],
    toast: null,
    quotes: initialQuotes(),
    feed: { ok: false, asOf: null, error: null },
    screen: "home",
    selectedId: null,
    ticks: 0,
  });
}

function nvdaRow(series: number[]) {
  return { ticker: "NVDA", price: 210, changePct: 3.8, series };
}

const NVDA_SERIES = Array.from({ length: 12 }, (_, i) => 202 + i * 0.35);

describe("live provenance in the store", () => {
  beforeEach(reset);

  it("no fetch yet: no live signals, no alerts, no seed alerts", () => {
    const state = useStock.getState();
    assert.deepEqual(state.extra, []);
    assert.deepEqual(computeLiveSignals(state.quotes), []);
    // tick() fires an alert check every 8 ticks; seeded quotes must not
    // produce one before the first successful fetch.
    for (let i = 0; i < 16; i += 1) useStock.getState().tick();
    assert.deepEqual(useStock.getState().extra, []);
    assert.equal(useStock.getState().toast, null);
  });

  it("partial response: only the returned ticker is live, scored, and alerted", () => {
    useStock.getState().applyLive([nvdaRow(NVDA_SERIES)], Date.now());
    const state = useStock.getState();
    assert.equal(state.quotes.NVDA.source, "live");
    assert.equal(state.quotes.PLTR.source, "seed");

    const signals = computeLiveSignals(state.quotes);
    assert.deepEqual(
      signals.map((signal) => signal.ticker),
      ["NVDA"],
    );

    for (let i = 0; i < 8; i += 1) useStock.getState().tick();
    const alerts = useStock.getState().extra;
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].ticker, "NVDA");
    // Alert-to-detail: the alert's signalId must resolve to a live signal
    // (the old seed alerts pointed at sig-* ids that never existed live).
    assert.equal(alerts[0].signalId, "live-nvda");
    assert.ok(liveSignalById(signals, alerts[0].signalId ?? ""));
  });

  it("a short live series is not backfilled from the seed placeholder", () => {
    useStock.getState().applyLive([nvdaRow([210])], Date.now());
    const state = useStock.getState();
    assert.deepEqual(state.quotes.NVDA.series, [210]);
    assert.deepEqual(computeLiveSignals(state.quotes), []);
    for (let i = 0; i < 8; i += 1) useStock.getState().tick();
    assert.deepEqual(useStock.getState().extra, []);
  });
});
