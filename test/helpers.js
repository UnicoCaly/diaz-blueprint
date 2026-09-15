/**
 * Shared test helpers: the DBP voice / honesty word lists and a fetch stub.
 * (Not a *.test.js file, so node --test only loads it through imports.)
 */
import assert from 'node:assert/strict';

// Outward AVOID list (wiki/brand/dbp-voice.md + CLAUDE.md), plus words never used for DBP.
export const AVOID_WORDS = [
  'industry-leading', 'best-in-class', 'cutting-edge', 'solutions', 'leverage',
  'synergy', 'luxury', 'premium', 'exclusive', 'act now', "don't miss out",
  'don’t miss out', 'limited time', 'seamless', 'elevated', 'eco-conscious',
  'architect', 'licensed',
];

export const OVERPROMISE_PHRASES = [
  'we guarantee', 'we promise', 'guaranteed approval', 'guaranteed permit',
  'guarantee your', 'approval guaranteed', 'definitely buildable',
  'will be approved', "we'll get it approved", 'promise you',
];

export function assertVoice(strings, label) {
  const blob = strings.filter(Boolean).join(' · ').toLowerCase();
  for (const word of [...AVOID_WORDS, ...OVERPROMISE_PHRASES]) {
    assert.ok(!blob.includes(word), `${label}: contains banned/over-promising term "${word}"`);
  }
  assert.ok(!blob.includes('!'), `${label}: no exclamation marks in outward copy`);
}

export function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Replace globalThis.fetch with a scripted stub for the duration of fn().
 * `script` is an array of handlers (one per call, the last one repeats) or a single
 * handler; each gets (url, init) and returns a Response, throws, or returns a promise.
 */
export async function withFetch(script, fn) {
  const handlers = Array.isArray(script) ? script : [script];
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    const h = handlers[Math.min(calls.length, handlers.length - 1)];
    calls.push({ url: String(url), init });
    return h(String(url), init);
  };
  try {
    await fn(calls);
  } finally {
    globalThis.fetch = original;
  }
  return calls;
}

// A fetch that never answers until its AbortSignal fires (to exercise timeouts).
export function hangUntilAborted(_url, init) {
  return new Promise((_resolve, reject) => {
    const signal = init && init.signal;
    if (!signal) return;
    signal.addEventListener('abort', () => {
      const err = new Error('The operation was aborted');
      err.name = 'AbortError';
      reject(err);
    });
  });
}
