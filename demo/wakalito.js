// Wakalito typing engine. Mirrors the Keyman sp_wakalito_ucsur rules:
// stroke keys build a pending group of radicals, space/enter turns it into a glyph,
// backspace removes the last radical (or the last character when nothing is pending).

import { RADICALS, WORDS } from "./wakalito-data.js";

export const STROKE_KEYS = Object.keys(RADICALS);

// Backspacing over these removes both characters (punctuation + variation selector).
const PAIRS = ["、︁", "。︁"];

export function createEngine() {
  let text = "";
  let pending = null; // null = no group open; "" = empty group 〚〛; "ef" = strokes typed so far

  function press(key) {
    if (STROKE_KEYS.includes(key)) {
      pending = (pending ?? "") + key;
      return { ok: true };
    }
    if (key === "space" || key === "enter") {
      if (pending === null) {
        text += key === "space" ? " " : "\n";
        return { ok: true };
      }
      const match = WORDS[pending];
      if (!match) return { ok: false }; // no glyph for these strokes: Keyman beeps and keeps them
      text += match[0];
      pending = null;
      return { ok: true, word: match[1] };
    }
    if (key === "backspace") {
      if (pending !== null) {
        pending = pending.length ? pending.slice(0, -1) : null;
        return { ok: true };
      }
      const pair = PAIRS.find((p) => text.endsWith(p));
      text = pair ? text.slice(0, -pair.length) : Array.from(text).slice(0, -1).join("");
      return { ok: true };
    }
    return { ok: false };
  }

  function view() {
    return {
      text,
      pending: pending === null ? null : Array.from(pending, (k) => RADICALS[k]).join(""),
    };
  }

  function clear() {
    text = "";
    pending = null;
  }

  return { press, view, clear };
}
