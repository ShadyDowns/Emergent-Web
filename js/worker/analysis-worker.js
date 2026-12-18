/**
 * Analysis worker — runs candidate scans off the main thread.
 * It imports only the pure mathematical engine; no DOM or rendering code.
 */
import {
  analyzeNetwork,
  classifyNetwork,
  generateGraph,
  normalizeSeed,
  serializeEdges,
} from '../math/delta-engine.js';

self.onmessage = (event) => {
  const message = event.data ?? {};
  if (message.type !== 'scan') return;
  try {
    const baseSeed = normalizeSeed(message.seed ?? 1);
    const count = Math.max(20, Math.min(2000, Math.trunc(message.count ?? 400)));
    const started = performance.now();
    const seen = new Set();
    const candidates = [];
    let scanned = 0;

    for (let i = 0; i < count; i++) {
      const seed = (baseSeed + i * 2654435761) >>> 0;
      const n = 4 + (i % 5);
      const m = n + 1 + (i % 5);
      const generated = generateGraph({ seed, n, m, attempts: 4 });
      const canonical = serializeEdges(generated.edges);
      if (seen.has(canonical)) continue;
      seen.add(canonical);
      const analysis = analyzeNetwork({
        n: generated.n,
        edges: generated.edges,
        steps: 24,
      });
      scanned++;
      const classification = classifyNetwork(analysis);
      if (classification.status === 'CANDIDATE' && analysis.cycle && analysis.period > 0) {
        candidates.push({
          n: generated.n,
          edges: generated.edges,
          seed,
          status: 'CANDIDATE',
          score: analysis.score,
          period: analysis.period,
          branches: analysis.branches,
          merges: analysis.merges,
          labels: analysis.labels,
          deltaOut: analysis.deltaOut.slice(0, 12),
        });
        candidates.sort((a, b) => b.score - a.score);
        if (candidates.length > 10) candidates.length = 10;
      }
      if (i % 25 === 0 || i === count - 1) {
        self.postMessage({
          type: 'progress',
          done: Math.round(((i + 1) / count) * 100),
        });
      }
    }

    self.postMessage({
      type: 'done',
      scanned,
      kept: candidates.length,
      results: candidates,
      durationMs: Math.round(performance.now() - started),
    });
  } catch (error) {
    self.postMessage({ type: 'error', message: String(error?.message ?? error) });
  }
};
