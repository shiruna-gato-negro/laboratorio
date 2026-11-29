(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Calc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function round2(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }

  function comb(n, r) {
    n = Number(n);
    r = Number(r);
    if (!Number.isFinite(n) || !Number.isFinite(r)) return 0;
    if (n < 0 || r < 0) return 0;
    if (r > n) return 0;
    if (r === 0 || r === n) return 1;
    r = Math.min(r, n - r);
    let res = 1;
    for (let i = 1; i <= r; i++) {
      res = res * (n - r + i) / i;
    }
    return Math.round(res);
  }

  function hypergeomProb(N, K, n, k) {
    N = Number(N); K = Number(K); n = Number(n); k = Number(k);
    const total = comb(N, n);
    if (total <= 0) return 0;
    const num = comb(K, k) * comb(N - K, n - k);
    return num / total;
  }

  function probAtLeastOne(N, K, n) {
    return 1 - hypergeomProb(N, K, n, 0);
  }

  function probAtLeast(N, K, n, k) {
    const maxK = Math.min(Number(K), Number(n));
    let sum = 0;
    for (let i = Number(k); i <= maxK; i++) {
      sum += hypergeomProb(N, K, n, i);
    }
    return sum;
  }

  function probExactly(N, K, n, k) {
    return hypergeomProb(N, K, n, k);
  }

  function validate(N, K, n, k) {
    const errors = [];
    const Ni = Number(N), Ki = Number(K), ni = Number(n), ki = Number(k);
    if (!Number.isInteger(Ni) || Ni < 1) errors.push("El tamaño del mazo (N) debe ser un entero mayor o igual a 1.");
    if (!Number.isInteger(Ki) || Ki < 1 || Ki > Ni) errors.push("Las copias de la carta clave (K) deben cumplir 1 <= K <= N.");
    if (!Number.isInteger(ni) || ni < 1 || ni > Ni) errors.push("El tamaño de la mano (n) debe cumplir 1 <= n <= N.");
    const maxK = Math.min(Ki, ni);
    if (!Number.isInteger(ki) || ki < 0 || ki > maxK) errors.push("k debe cumplir 0 <= k <= min(K, n).");
    return { ok: errors.length === 0, errors: errors };
  }

  function formatPercent(p) {
    const v = Number(p) || 0;
    return (v * 100).toFixed(2).replace(".", ",") + " %";
  }

  function formatOneInN(p) {
    const v = Number(p) || 0;
    if (v <= 0) return "—";
    const n = Math.round(1 / v);
    if (!Number.isFinite(n) || n < 1) return "—";
    return "1 de cada " + n;
  }

  return {
    round2: round2,
    comb: comb,
    hypergeomProb: hypergeomProb,
    probAtLeastOne: probAtLeastOne,
    probAtLeast: probAtLeast,
    probExactly: probExactly,
    validate: validate,
    formatPercent: formatPercent,
    formatOneInN: formatOneInN
  };
});