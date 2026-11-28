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

  function normalizeState(raw) {
    const s = raw || {};
    const people = Array.isArray(s.people) ? s.people.map(function (p, i) {
      return {
        id: (p && p.id) ? p.id : "p" + i,
        name: String((p && p.name) || "").trim() || "Persona " + (i + 1)
      };
    }) : [];
    const expenses = Array.isArray(s.expenses) ? s.expenses.map(function (e, i) {
      const split = (Array.isArray(e && e.split) && e.split.length)
        ? e.split.map(Number)
        : people.map(function (_, j) { return j; });
      return {
        id: (e && e.id) ? e.id : "e" + i,
        desc: String((e && e.desc) || "").trim(),
        payer: Number.isInteger(e && e.payer) ? e.payer : 0,
        amount: Number((e && e.amount) || 0),
        split: split
      };
    }) : [];
    return { people: people, expenses: expenses };
  }

  function encodeState(state) {
    const s = normalizeState(state);
    const json = JSON.stringify(s);
    try {
      return btoa(unescape(encodeURIComponent(json)));
    } catch (e) {
      return "";
    }
  }

  function decodeState(str) {
    if (!str) return { people: [], expenses: [] };
    try {
      const json = decodeURIComponent(escape(atob(str)));
      return normalizeState(JSON.parse(json));
    } catch (e) {
      return { people: [], expenses: [] };
    }
  }

  function computeBalances(state) {
    const s = normalizeState(state);
    const n = s.people.length;
    const net = new Array(n).fill(0);
    for (const e of s.expenses) {
      const amt = Number(e.amount) || 0;
      if (amt <= 0) continue;
      const valid = (e.split && e.split.length ? e.split : s.people.map(function (_, i) { return i; }))
        .filter(function (i) { return i >= 0 && i < n; });
      if (!valid.length) continue;
      const share = amt / valid.length;
      if (e.payer >= 0 && e.payer < n) net[e.payer] += amt;
      for (const i of valid) net[i] -= share;
    }
    for (let i = 0; i < n; i++) net[i] = round2(net[i]);

    const creditors = [];
    const debtors = [];
    net.forEach(function (v, i) {
      if (v > 0.005) creditors.push({ i: i, amt: v });
      else if (v < -0.005) debtors.push({ i: i, amt: -v });
    });
    const c = creditors.map(function (x) { return { i: x.i, amt: x.amt }; });
    const d = debtors.map(function (x) { return { i: x.i, amt: x.amt }; });
    const settlements = [];
    let ci = 0, di = 0;
    while (ci < c.length && di < d.length) {
      const pay = Math.min(c[ci].amt, d[di].amt);
      if (pay > 0.005) {
        settlements.push({ from: d[di].i, to: c[ci].i, amount: round2(pay) });
      }
      c[ci].amt = round2(c[ci].amt - pay);
      d[di].amt = round2(d[di].amt - pay);
      if (c[ci].amt <= 0.005) ci++;
      if (d[di].amt <= 0.005) di++;
    }
    return { net: net, settlements: settlements };
  }

  function formatMoney(n) {
    const v = round2(Number(n) || 0);
    const parts = v.toFixed(2).split(".");
    const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return "$ " + intPart + "," + parts[1];
  }

  function totalExpenses(state) {
    const s = normalizeState(state);
    return round2(s.expenses.reduce(function (a, e) { return a + (Number(e.amount) || 0); }, 0));
  }

  return {
    normalizeState: normalizeState,
    encodeState: encodeState,
    decodeState: decodeState,
    computeBalances: computeBalances,
    formatMoney: formatMoney,
    totalExpenses: totalExpenses,
    round2: round2
  };
});