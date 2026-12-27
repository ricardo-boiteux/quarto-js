import test from "node:test";
import assert from "node:assert/strict";
import { THEME_KEY, initTheme } from "../src/theme.js";

function setup(theme, storage) {
  const root = { dataset: { theme } };
  const toggle = new EventTarget();
  toggle.checked = false;
  initTheme(toggle, { root, storage });
  const change = (checked) => {
    toggle.checked = checked;
    toggle.dispatchEvent(new Event("change"));
  };
  return { root, toggle, change };
}

test("interruptor reflete o tema inicial", () => {
  assert.equal(setup("dark").toggle.checked, true);
  assert.equal(setup("light").toggle.checked, false);
});

test("alternar aplica e salva o tema", () => {
  const saved = new Map();
  const storage = { setItem: (key, value) => saved.set(key, value) };
  const { root, change } = setup("light", storage);

  change(true);
  assert.equal(root.dataset.theme, "dark");
  assert.equal(saved.get(THEME_KEY), "dark");

  change(false);
  assert.equal(root.dataset.theme, "light");
  assert.equal(saved.get(THEME_KEY), "light");
});

test("alternar funciona com armazenamento bloqueado", () => {
  const storage = { setItem() { throw new Error("bloqueado"); } };
  const { root, change } = setup("light", storage);
  change(true);
  assert.equal(root.dataset.theme, "dark");
});
