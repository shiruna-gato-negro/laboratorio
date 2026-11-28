const { test } = require("node:test");
const assert = require("node:assert");
const Calc = require("../calc.js");

test("normalizeState defaults empty", function () {
  const s = Calc.normalizeState(null);
  assert.deepStrictEqual(s, { people: [], expenses: [] });
});

test("normalizeState fills people names", function () {
  const s = Calc.normalizeState({ people: [{}, { name: "Ana" }] });
  assert.strictEqual(s.people[0].name, "Persona 1");
  assert.strictEqual(s.people[1].name, "Ana");
});

test("encode/decode roundtrip", function () {
  const st = { people: [{ id: "p0", name: "Ana" }, { id: "p1", name: "Beto" }], expenses: [{ id: "e0", desc: "Cena", payer: 0, amount: 100, split: [0, 1] }] };
  const enc = Calc.encodeState(st);
  const dec = Calc.decodeState(enc);
  assert.deepStrictEqual(dec, Calc.normalizeState(st));
});

test("decodeState invalid returns empty", function () {
  assert.deepStrictEqual(Calc.decodeState("!!!"), { people: [], expenses: [] });
  assert.deepStrictEqual(Calc.decodeState(""), { people: [], expenses: [] });
});

test("computeBalances simple equal split", function () {
  const st = { people: [{ name: "A" }, { name: "B" }], expenses: [{ payer: 0, amount: 100, split: [0, 1] }] };
  const r = Calc.computeBalances(st);
  // A paid 100, each owes 50 -> A +50, B -50
  assert.strictEqual(r.net[0], 50);
  assert.strictEqual(r.net[1], -50);
  assert.strictEqual(r.settlements.length, 1);
  assert.deepStrictEqual(r.settlements[0], { from: 1, to: 0, amount: 50 });
});

test("computeBalances proportional (only some split)", function () {
  const st = { people: [{ name: "A" }, { name: "B" }, { name: "C" }], expenses: [{ payer: 1, amount: 60, split: [0, 2] }] };
  const r = Calc.computeBalances(st);
  // B paid 60, split between A and C (30 each) -> B +60, A -30, C -30
  assert.strictEqual(r.net[1], 60);
  assert.strictEqual(r.net[0], -30);
  assert.strictEqual(r.net[2], -30);
});

test("computeBalances multiple expenses settle minimal", function () {
  const st = {
    people: [{ name: "A" }, { name: "B" }, { name: "C" }],
    expenses: [
      { payer: 0, amount: 30, split: [0, 1, 2] },
      { payer: 1, amount: 30, split: [0, 1, 2] }
    ]
  };
  const r = Calc.computeBalances(st);
  // each expense 10 each. A: +30-10-10=+10; B:+30-10-10=+10; C:-10-10=-20
  assert.strictEqual(r.net[0], 10);
  assert.strictEqual(r.net[1], 10);
  assert.strictEqual(r.net[2], -20);
  // C pays 10 to A and 10 to B
  assert.strictEqual(r.settlements.length, 2);
});

test("computeBalances no expenses -> no settlements", function () {
  const st = { people: [{ name: "A" }, { name: "B" }], expenses: [] };
  const r = Calc.computeBalances(st);
  assert.deepStrictEqual(r.net, [0, 0]);
  assert.deepStrictEqual(r.settlements, []);
});

test("totalExpenses", function () {
  const st = { people: [{ name: "A" }], expenses: [{ payer: 0, amount: 12.5, split: [0] }, { payer: 0, amount: 7.5, split: [0] }] };
  assert.strictEqual(Calc.totalExpenses(st), 20);
});

test("formatMoney", function () {
  assert.strictEqual(Calc.formatMoney(1234.5), "$ 1.234,50");
  assert.strictEqual(Calc.formatMoney(0), "$ 0,00");
});