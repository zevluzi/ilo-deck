import { describe, expect, test } from "bun:test";
import { createEngine } from "../demo/wakalito.js";

const type = (keys: string[]) => {
  const e = createEngine();
  const results = keys.map((k) => e.press(k));
  return { e, results, ...e.view() };
};

describe("Wakalito engine", () => {
  test("e f space types toki", () => {
    expect(type(["e", "f", "space"]).text).toBe("\u{F196C}");
  });

  test("e f t space types the toki pona ligature", () => {
    expect(type(["e", "f", "t", "space"]).text).toBe("\u{F196C}‍\u{F1954}");
  });

  test("a sentence: mi olin e toki pona", () => {
    const keys = ["w", "e", "space", "4", "5", "5", "4", "5", "5", "space", "r", "r", "space", "e", "f", "space", "t", "space"];
    expect(type(keys).text).toBe("\u{F1934}\u{F1945}\u{F1909}\u{F196C}\u{F1954}");
  });

  test("pending strokes show as radicals in order", () => {
    const { text, pending } = type(["e", "f"]);
    expect(text).toBe("");
    expect(pending).toBe("\u{F1C88}\u{F1C8D}");
  });

  test("unknown stroke sequence fails and keeps the strokes", () => {
    const { results, text, pending } = type(["q", "q", "q", "q", "space"]);
    expect(results.at(-1)).toEqual({ ok: false });
    expect(text).toBe("");
    expect(pending).toBe("\u{F1C90}".repeat(4));
  });

  test("space and enter with nothing pending type a space and a new line", () => {
    expect(type(["space", "enter"]).text).toBe(" \n");
  });

  test("backspace removes a radical, then the empty group, then a character", () => {
    const { e } = type(["e", "f", "space", "t"]);
    e.press("backspace");
    expect(e.view()).toEqual({ text: "\u{F196C}", pending: "" });
    e.press("backspace");
    expect(e.view()).toEqual({ text: "\u{F196C}", pending: null });
    e.press("backspace");
    expect(e.view()).toEqual({ text: "", pending: null });
  });

  test("backspace over a comma removes the variation selector too", () => {
    const { e, text } = type(["g", "space"]);
    expect(text).toBe("、︁");
    e.press("backspace");
    expect(e.view().text).toBe("");
  });

  test("space on an empty group does nothing", () => {
    const { e } = type(["e", "backspace"]);
    expect(e.press("space")).toEqual({ ok: false });
    expect(e.view()).toEqual({ text: "", pending: "" });
  });
});
