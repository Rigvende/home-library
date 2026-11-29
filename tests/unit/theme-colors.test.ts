import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const css = readFileSync(
  path.join(process.cwd(), "app", "globals.css"),
  "utf8",
);

function colorToken(name: string) {
  const match = css.match(
    new RegExp(`--${name}:\\s*(#[\\da-fA-F]{6})\\s*;`),
  );
  assert.ok(match, `Missing hex color token --${name}`);
  return match[1];
}

function channels(color: string) {
  return [1, 3, 5].map((offset) => Number.parseInt(color.slice(offset, offset + 2), 16));
}

function luminance(color: string) {
  const linear = channels(color).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground: string, background: string) {
  const values = [luminance(foreground), luminance(background)].sort(
    (left, right) => right - left,
  );
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("semantic theme colors use neutral grayscale values", () => {
  for (const token of [
    "background",
    "foreground",
    "muted",
    "card",
    "accent",
    "accent-soft",
    "border",
  ]) {
    const [red, green, blue] = channels(colorToken(token));
    assert.equal(red, green, `--${token} is not grayscale`);
    assert.equal(green, blue, `--${token} is not grayscale`);
  }
});

test("theme aliases use semantic tokens and text pairs meet WCAG contrast", () => {
  for (const token of [
    "background",
    "foreground",
    "muted",
    "card",
    "accent",
    "accent-soft",
    "border",
  ]) {
    assert.match(
      css,
      new RegExp(`--color-${token}:\\s*var\\(--${token}\\)`),
    );
  }

  const background = colorToken("background");
  const foreground = colorToken("foreground");
  const muted = colorToken("muted");
  const card = colorToken("card");
  const accent = colorToken("accent");
  const accentSoft = colorToken("accent-soft");

  assert.ok(contrastRatio(foreground, background) >= 4.5);
  assert.ok(contrastRatio(muted, background) >= 4.5);
  assert.ok(contrastRatio(foreground, card) >= 4.5);
  assert.ok(contrastRatio(accent, accentSoft) >= 4.5);
  assert.ok(contrastRatio("#ffffff", accent) >= 4.5);
});
