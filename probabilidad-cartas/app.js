(function () {
  "use strict";
  var Calc = window.Calc;

  var els = {
    N: document.getElementById("N"),
    K: document.getElementById("K"),
    n: document.getElementById("n"),
    k: document.getElementById("k"),
    calcBtn: document.getElementById("calcBtn"),
    errors: document.getElementById("errors"),
    results: document.getElementById("results"),
    resultsEmpty: document.getElementById("resultsEmpty"),
    shareBtn: document.getElementById("shareBtn"),
    shareMsg: document.getElementById("shareMsg")
  };

  function readInputs() {
    return {
      N: parseInt(els.N.value, 10),
      K: parseInt(els.K.value, 10),
      n: parseInt(els.n.value, 10),
      k: parseInt(els.k.value, 10)
    };
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderResult(card) {
    var div = document.createElement("div");
    div.className = "result-card";
    div.innerHTML = "<div class='label'>" + escapeHtml(card.label) + "</div>" +
      "<div class='value'>" + escapeHtml(card.value) + "</div>" +
      (card.sub ? "<div class='sub'>" + escapeHtml(card.sub) + "</div>" : "");
    return div;
  }

  function calculate() {
    var v = readInputs();
    if (isNaN(v.k)) v.k = 1;
    var val = Calc.validate(v.N, v.K, v.n, v.k);
    els.errors.textContent = val.errors.join(" ");
    if (!val.ok) {
      els.results.innerHTML = "";
      var p = document.createElement("p");
      p.className = "empty";
      p.textContent = "Corregí los datos para ver el resultado.";
      els.results.appendChild(p);
      return;
    }
    var pAtLeast = Calc.probAtLeast(v.N, v.K, v.n, v.k);
    var pExact = Calc.probExactly(v.N, v.K, v.n, v.k);
    var pZero = Calc.probExactly(v.N, v.K, v.n, 0);
    els.results.innerHTML = "";
    els.results.appendChild(renderResult({
      label: "Probabilidad de tener al menos " + v.k + " copia" + (v.k === 1 ? "" : "s"),
      value: Calc.formatPercent(pAtLeast),
      sub: Calc.formatOneInN(pAtLeast)
    }));
    els.results.appendChild(renderResult({
      label: "Probabilidad de tener exactamente " + v.k + " copia" + (v.k === 1 ? "" : "s"),
      value: Calc.formatPercent(pExact),
      sub: ""
    }));
    els.results.appendChild(renderResult({
      label: "Probabilidad de no ver ninguna copia",
      value: Calc.formatPercent(pZero),
      sub: Calc.formatOneInN(pZero) === "—" ? "" : Calc.formatOneInN(pZero)
    }));
    syncUrl();
  }

  function syncUrl() {
    var v = readInputs();
    var params = "N=" + encodeURIComponent(v.N) +
      "&K=" + encodeURIComponent(v.K) +
      "&n=" + encodeURIComponent(v.n) +
      "&k=" + encodeURIComponent(v.k);
    var hash = "calc=" + btoa(params);
    if (window.location.hash !== "#" + hash) {
      history.replaceState(null, "", "#" + hash);
    }
  }

  function loadFromUrl() {
    var h = window.location.hash.replace(/^#/, "");
    if (!h) return;
    var params = null;
    if (h.indexOf("calc=") === 0) {
      try { params = new URLSearchParams(atob(h.slice(5))); } catch (e) { params = null; }
    } else {
      params = new URLSearchParams(h);
    }
    if (!params) return;
    if (params.has("N")) els.N.value = params.get("N");
    if (params.has("K")) els.K.value = params.get("K");
    if (params.has("n")) els.n.value = params.get("n");
    if (params.has("k")) els.k.value = params.get("k");
  }

  els.calcBtn.addEventListener("click", calculate);
  [els.N, els.K, els.n, els.k].forEach(function (inp) {
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") calculate();
    });
  });

  els.shareBtn.addEventListener("click", function () {
    syncUrl();
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        els.shareMsg.textContent = "Enlace copiado.";
      }).catch(function () {
        els.shareMsg.textContent = url;
      });
    } else {
      els.shareMsg.textContent = url;
    }
  });

  window.addEventListener("hashchange", function () {
    loadFromUrl();
  });

  loadFromUrl();
  // Ejemplo cargado al abrir: si hay datos (por defecto o por URL), calculamos de una.
  if (els.N.value && els.K.value && els.n.value) {
    calculate();
  }
})();