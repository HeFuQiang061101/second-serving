// Headless logic tests: load index.html's script with DOM stubs and assert core behaviour.
import { readFileSync } from "node:fs";
import assert from "node:assert";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];

// Minimal DOM stubs
const els = {};
function el(id) {
  if (!els[id]) els[id] = {
    id, innerHTML: "", textContent: "", value: "", style: {}, dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {}, scrollIntoView() {}, click() {}, close() {}, showModal() {},
    querySelectorAll: () => [],
  };
  return els[id];
}
globalThis.document = {
  getElementById: el,
  querySelectorAll: () => [],
  createElement: () => el("tmp" + Math.random()),
};
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; } };
globalThis.setInterval = () => 0;

// Expose internals for testing
const exposed = script + `
;globalThis.__t = { risk, match, comboScore, mealCandidates, boardAction, confirmRescue,
  get state() { return state; }, set state(v) { state = v; }, defaultState, isExpired, isUseBy };`;
eval(exposed);
const t = globalThis.__t;
let passed = 0;
function check(name, fn) { fn(); passed++; console.log("ok -", name); }

check("risk score ranks sooner expiry higher", () => {
  const items = t.state.items;
  const yogurt = items.find(i => i.name === "Greek yogurt");
  const noodles = items.find(i => i.name === "Instant noodles");
  assert.ok(t.risk(yogurt) > t.risk(noodles));
  assert.ok(t.risk(yogurt) <= 100 && t.risk(noodles) >= 0);
});
check("allergy is a hard filter", () => {
  t.state.profile.allergens = ["milk"];
  const yogurt = t.state.items.find(i => i.name === "Greek yogurt");
  assert.equal(t.match(yogurt).safe, false);
  t.state.profile.allergens = [];
  assert.equal(t.match(yogurt).safe, true);
});
check("diet is enforced", () => {
  t.state.profile.diet = "vegan";
  const chicken = t.state.items.find(i => i.name === "Chicken breast");
  assert.equal(t.match(chicken).safe, false);
  t.state.profile.diet = "none";
});
check("claim generates pickup code and state machine advances", () => {
  const spinach = t.state.items.find(i => i.name === "Baby spinach");
  t.boardAction("claim", spinach.id);
  assert.equal(spinach.status, "claimed");
  assert.match(spinach.pickupCode, /^\d{4}$/);
  t.boardAction("pickup", spinach.id);
  assert.equal(spinach.status, "picked");
  const before = t.state.ledger.length;
  t.boardAction("confirm", spinach.id);
  assert.equal(spinach.status, "confirmed");
  assert.equal(t.state.ledger.length, before + 1);
});
check("confirmed items leave the meal planner", () => {
  assert.ok(!t.mealCandidates().some(i => i.name === "Baby spinach"));
});
check("expired use-by items are blocked and compost counts as loss", () => {
  const chicken = t.state.items.find(i => i.name === "Chicken breast");
  chicken.expiresAt = Date.now() - 1000; chicken.hours = 0;
  assert.ok(t.isExpired(chicken) && t.isUseBy(chicken));
  const wasted = t.state.wasted;
  t.boardAction("compost", chicken.id);
  assert.equal(t.state.wasted, wasted + 1);
});
check("meal combo scoring prefers balanced urgent sets", () => {
  const items = t.state.items.filter(i => i.status === "available");
  const balanced = ["Salmon fillet", "Bell peppers", "Sourdough loaf"].map(n => items.find(i => i.name === n));
  const snacks = ["Peanut butter", "Hummus", "Cheese slices"].map(n => items.find(i => i.name === n)).filter(Boolean);
  assert.ok(t.comboScore(balanced) > t.comboScore(snacks));
});
check("demo ledger is seeded and rescue rate is computable", () => {
  assert.ok(t.state.ledger.length > 40);
  const rate = t.state.ledger.length / (t.state.ledger.length + t.state.wasted);
  assert.ok(rate > 0.5 && rate < 1);
});
console.log(`\n${passed} tests passed`);
