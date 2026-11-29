const { test } = require("node:test");
const assert = require("node:assert");
const Calc = require("../calc.js");

test("comb basico", function () {
  assert.strictEqual(Calc.comb(5, 2), 10);
  assert.strictEqual(Calc.comb(10, 0), 1);
  assert.strictEqual(Calc.comb(3, 5), 0);
  assert.strictEqual(Calc.comb(4, -1), 0);
});

test("Caso 1: N=60 K=4 n=7 -> P(al menos 1) ~ 39,95 %", function () {
  const p = Calc.probAtLeastOne(60, 4, 7);
  assert.strictEqual(Calc.formatPercent(p), "39,95 %");
});

test("Caso 2: N=52 K=4 n=5 -> P(al menos 1) ~ 34,12 %", function () {
  const p = Calc.probAtLeastOne(52, 4, 5);
  assert.strictEqual(Calc.formatPercent(p), "34,12 %");
});

test("Caso 3: K=N -> P(al menos 1)=100 %", function () {
  const p = Calc.probAtLeastOne(30, 30, 7);
  assert.strictEqual(Calc.formatPercent(p), "100,00 %");
});

test("Caso 4: n=0 -> P(al menos 1)=0 %", function () {
  const p = Calc.probAtLeastOne(60, 4, 0);
  assert.strictEqual(Calc.formatPercent(p), "0,00 %");
});

test("Caso 5: k=0 -> P(exactamente 0)", function () {
  const p = Calc.probExactly(60, 4, 7, 0);
  const expected = Calc.comb(56, 7) / Calc.comb(60, 7);
  assert.ok(Math.abs(p - expected) < 1e-9);
});

test("Caso 6: N=1 K=1 n=1 -> 100 %", function () {
  const p = Calc.probAtLeastOne(1, 1, 1);
  assert.strictEqual(Calc.formatPercent(p), "100,00 %");
});

test("Caso 7: validate K>N -> error", function () {
  const r = Calc.validate(60, 61, 7, 1);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.length >= 1);
});

test("Caso 8: validate n>N -> error", function () {
  const r = Calc.validate(60, 4, 61, 1);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.length >= 1);
});

test("Caso 9: validate k>min(K,n) -> error", function () {
  const r = Calc.validate(60, 4, 7, 5);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.length >= 1);
});

test("Caso 10: validate N=0 -> error", function () {
  const r = Calc.validate(0, 0, 0, 0);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.length >= 1);
});

test("Caso 11: formatPercent(0.3995) -> 39,95 %", function () {
  assert.strictEqual(Calc.formatPercent(0.3995), "39,95 %");
});

test("Caso 12: formatOneInN(0.25) -> 1 de cada 4", function () {
  assert.strictEqual(Calc.formatOneInN(0.25), "1 de cada 4");
});

test("validate valido -> ok", function () {
  const r = Calc.validate(60, 4, 7, 1);
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(r.errors, []);
});

test("probAtLeast suma", function () {
  const p = Calc.probAtLeast(60, 4, 7, 2);
  const sum = Calc.probExactly(60,4,7,2)+Calc.probExactly(60,4,7,3)+Calc.probExactly(60,4,7,4);
  assert.ok(Math.abs(p - sum) < 1e-9);
});

test("formatOneInN(0) -> em dash", function () {
  assert.strictEqual(Calc.formatOneInN(0), "—");
});

test("hypergeomProb N=60 K=4 n=7 k=1", function () {
  const p = Calc.hypergeomProb(60, 4, 7, 1);
  assert.ok(p > 0 && p < 1);
});