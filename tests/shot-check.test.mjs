import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkShot } from "../examples/shot-check/check.mjs";

const fixture = path => fileURLToPath(new URL("../examples/shot-check/" + path, import.meta.url));
const read = path => JSON.parse(readFileSync(fixture(path), "utf8"));
const shot = read("shot.json"), prompt = read("providers/prompt.json"), motion = read("providers/motion.json");
const one = (priority, accept) => ({ schemaVersion: 1, id: "s", constraints: [{ control: "lens", priority, accept }] });
const cap = delivery => ({ schemaVersion: 1, id: "p", capabilities: { lens: delivery } });
test("the same shot is blocked or ready according to the fixture", () => {
  const a = checkShot(shot, prompt), b = checkShot(shot, motion);
  assert.equal(a.status, "blocked");
  assert.deepEqual(a.controls.map(c => c.outcome), ["blocked", "review", "unconstrained"]);
  assert.equal(b.status, "ready");
});
test("an unlisted capability requires review for a soft constraint", () => {
  assert.equal(checkShot(one("SOFT"), motion).status, "review");
});
test("hard derived delivery requires explicit acceptance", () => {
  assert.equal(checkShot(one("HARD"), cap("derived")).status, "blocked");
  assert.equal(checkShot(one("HARD", ["derived"]), cap("derived")).status, "ready");
});
test("approved emulation does not also approve derived delivery", () => {
  assert.equal(checkShot(one("HARD", ["emulated"]), cap("derived")).status, "blocked");
});
test("unsupported and free delivery have distinct semantics", () => {
  assert.equal(checkShot(one("FREE"), cap("unsupported")).controls[0].outcome, "unconstrained");
  assert.throws(() => checkShot(one("HARD", ["unsupported"]), cap("unsupported")));
});
test("reject malformed or duplicate controls and unknown versions", () => {
  for (const invalid of [null, {}, { ...shot, schemaVersion: 2 }, { ...shot, constraints: [] }, { ...shot, constraints: [shot.constraints[0], shot.constraints[0]] }, one("hard")]) {
    assert.throws(() => checkShot(invalid, motion));
  }
  assert.throws(() => checkShot(shot, cap("imagined")));
  assert.throws(() => checkShot(shot, null));
});
test("lookups do not inherit capability names", () => {
  const odd = { ...shot, constraints: [{ control: "constructor", priority: "HARD" }] };
  assert.equal(checkShot(odd, motion).controls[0].delivery, "unsupported");
});
test("CLI returns JSON on 0/1 and a diagnostic on invalid input", () => {
  const run = (...args) => spawnSync(process.execPath, [fixture("cli.mjs"), ...args], { encoding: "utf8" });
  for (const [name, code] of [["prompt", 1], ["motion", 0]]) {
    const p = run(fixture("shot.json"), fixture("providers/" + name + ".json"));
    assert.equal(p.status, code);
    assert.equal(JSON.parse(p.stdout).provider, "mock-" + name);
  }
  const bad = run(fixture("shot.json"), fixture("cli.mjs"));
  assert.equal(bad.status, 2);
  assert.equal(bad.stdout, "");
  assert.ok(bad.stderr.length);
});
