(function () {
  "use strict";
  var Calc = window.Calc;
  var state = { people: [], expenses: [] };

  var els = {
    personName: document.getElementById("personName"),
    addPerson: document.getElementById("addPerson"),
    peopleList: document.getElementById("peopleList"),
    peopleEmpty: document.getElementById("peopleEmpty"),
    payer: document.getElementById("payer"),
    amount: document.getElementById("amount"),
    desc: document.getElementById("desc"),
    splitChecks: document.getElementById("splitChecks"),
    addExpense: document.getElementById("addExpense"),
    expenseList: document.getElementById("expenseList"),
    expenseEmpty: document.getElementById("expenseEmpty"),
    calcBtn: document.getElementById("calcBtn"),
    total: document.getElementById("total"),
    balances: document.getElementById("balances"),
    settlements: document.getElementById("settlements"),
    shareBtn: document.getElementById("shareBtn"),
    shareMsg: document.getElementById("shareMsg")
  };

  function uid() { return "x" + Math.random().toString(36).slice(2, 9); }

  function renderPeople() {
    els.peopleList.innerHTML = "";
    state.people.forEach(function (p, i) {
      var li = document.createElement("li");
      li.innerHTML = "<span>" + escapeHtml(p.name) + "</span>";
      var btn = document.createElement("button");
      btn.className = "danger";
      btn.textContent = "Quitar";
      btn.addEventListener("click", function () { removePerson(i); });
      li.appendChild(btn);
      els.peopleList.appendChild(li);
    });
    els.peopleEmpty.style.display = state.people.length ? "none" : "block";
    renderPayer();
    renderSplit();
  }

  function removePerson(i) {
    state.people.splice(i, 1);
    // fix expenses references: drop expenses whose payer invalid, remap split indices
    state.expenses = state.expenses.filter(function (e) {
      return e.payer !== i && e.split.indexOf(i) === -1 ? true : e.payer !== i;
    }).map(function (e) {
      var payer = e.payer > i ? e.payer - 1 : e.payer;
      var split = e.split.filter(function (x) { return x !== i; }).map(function (x) { return x > i ? x - 1 : x; });
      if (!split.length) split = state.people.map(function (_, j) { return j; });
      return { id: e.id, desc: e.desc, payer: payer, amount: e.amount, split: split };
    }).filter(function (e) { return e.payer >= 0 && e.payer < state.people.length; });
    renderPeople();
    renderExpenses();
    syncUrl();
  }

  function renderPayer() {
    var cur = els.payer.value;
    els.payer.innerHTML = "";
    state.people.forEach(function (p, i) {
      var opt = document.createElement("option");
      opt.value = i;
      opt.textContent = p.name;
      els.payer.appendChild(opt);
    });
    if (cur && Number(cur) < state.people.length) els.payer.value = cur;
  }

  function renderSplit() {
    els.splitChecks.innerHTML = "";
    state.people.forEach(function (p, i) {
      var label = document.createElement("label");
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.value = i;
      cb.checked = true;
      cb.addEventListener("change", function () {});
      label.appendChild(cb);
      label.appendChild(document.createTextNode(" " + p.name));
      els.splitChecks.appendChild(label);
    });
  }

  function renderExpenses() {
    els.expenseList.innerHTML = "";
    state.expenses.forEach(function (e, i) {
      var li = document.createElement("li");
      var names = e.split.map(function (x) { return state.people[x] ? state.people[x].name : "?"; }).join(", ");
      var payerName = state.people[e.payer] ? state.people[e.payer].name : "?";
      li.innerHTML = "<div><strong>" + escapeHtml(e.desc || "Gasto") + "</strong><br><span class='chip'>" + escapeHtml(payerName) + " pagó " + Calc.formatMoney(e.amount) + " · divide entre: " + escapeHtml(names) + "</span></div>";
      var btn = document.createElement("button");
      btn.className = "danger";
      btn.textContent = "Quitar";
      btn.addEventListener("click", function () { state.expenses.splice(i, 1); renderExpenses(); syncUrl(); });
      li.appendChild(btn);
      els.expenseList.appendChild(li);
    });
    els.expenseEmpty.style.display = state.expenses.length ? "none" : "block";
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  els.addPerson.addEventListener("click", function () {
    var name = els.personName.value.trim();
    if (!name) return;
    state.people.push({ id: uid(), name: name });
    els.personName.value = "";
    renderPeople();
    syncUrl();
    els.personName.focus();
  });
  els.personName.addEventListener("keydown", function (e) {
    if (e.key === "Enter") els.addPerson.click();
  });

  els.amount.addEventListener("keydown", function (e) {
    if (e.key === "Enter") els.addExpense.click();
  });
  els.desc.addEventListener("keydown", function (e) {
    if (e.key === "Enter") els.addExpense.click();
  });

  els.addExpense.addEventListener("click", function () {
    if (!state.people.length) return;
    var payer = Number(els.payer.value);
    var amount = Number(els.amount.value);
    if (!(amount > 0)) return;
    var split = [];
    els.splitChecks.querySelectorAll("input[type=checkbox]").forEach(function (cb) {
      if (cb.checked) split.push(Number(cb.value));
    });
    if (!split.length) split = state.people.map(function (_, i) { return i; });
    state.expenses.push({
      id: uid(),
      desc: els.desc.value.trim(),
      payer: payer,
      amount: amount,
      split: split
    });
    els.amount.value = "";
    els.desc.value = "";
    els.splitChecks.querySelectorAll("input[type=checkbox]").forEach(function (cb) { cb.checked = true; });
    renderExpenses();
    syncUrl();
    els.amount.focus();
  });

  els.calcBtn.addEventListener("click", function () {
    var res = Calc.computeBalances(state);
    var total = Calc.totalExpenses(state);
    els.total.textContent = "Total gastado: " + Calc.formatMoney(total);
    els.balances.innerHTML = "";
    if (!state.people.length) {
      els.balances.innerHTML = "<li class='empty'>Sin personas.</li>";
    } else {
      res.net.forEach(function (v, i) {
        var li = document.createElement("li");
        var cls = v > 0.005 ? "balance-pos" : (v < -0.005 ? "balance-neg" : "");
        li.innerHTML = "<span>" + escapeHtml(state.people[i].name) + "</span><span class='" + cls + "'>" + Calc.formatMoney(v) + "</span>";
        els.balances.appendChild(li);
      });
    }
    els.settlements.innerHTML = "";
    if (!res.settlements.length) {
      els.settlements.innerHTML = "<p class='empty'>Nada que saldar. 🎉</p>";
    } else {
      res.settlements.forEach(function (s) {
        var div = document.createElement("div");
        div.className = "settle";
        div.textContent = state.people[s.from].name + " le paga " + Calc.formatMoney(s.amount) + " a " + state.people[s.to].name;
        els.settlements.appendChild(div);
      });
    }
  });

  els.shareBtn.addEventListener("click", function () {
    syncUrl();
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        els.shareMsg.textContent = "Enlace copiado. Compartilo con el grupo.";
      }).catch(function () {
        els.shareMsg.textContent = url;
      });
    } else {
      els.shareMsg.textContent = url;
    }
  });

  function syncUrl() {
    var hash = "state=" + Calc.encodeState(state);
    if (window.location.hash !== "#" + hash) {
      history.replaceState(null, "", "#" + hash);
    }
  }

  function seedExample() {
    state.people = [{ id: "p0", name: "Ana" }, { id: "p1", name: "Beto" }, { id: "p2", name: "Carla" }];
    state.expenses = [{ id: "e0", desc: "Cena", payer: 0, amount: 3000, split: [0, 1, 2] }];
  }

  function loadFromUrl() {
    var h = window.location.hash.replace(/^#/, "");
    var params = new URLSearchParams(h);
    var s = params.get("state");
    if (s) {
      var dec = Calc.decodeState(s);
      state.people = dec.people;
      state.expenses = dec.expenses;
    } else {
      seedExample();
    }
  }

  window.addEventListener("hashchange", function () {
    loadFromUrl();
    renderPeople();
    renderExpenses();
  });

  loadFromUrl();
  renderPeople();
  renderExpenses();
  if (state.people.length) {
    els.calcBtn.click();
  }
})();