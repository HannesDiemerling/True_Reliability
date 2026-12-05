/* Abschluss-Parcours Workshop 02: Stationen A (Stichprobe), B (Ausfall), D (Genauigkeit).
   Rahmen: assets/abschluss.js (WSP). Texte: abschluss.qmd. Aussehen: abschluss-w02.css (.w2-…).
   Zahlenlinie: wahre Ersparnis 2,5 Minuten je Fahrt, Standardabweichung 8 Minuten. */
(function () {
  "use strict";
  var WSP = window.WSP; if (!WSP) { return; }
  var h = ergaenzt(WSP.h || {});

  /* Ersatz für Helfer, falls der Rahmen einen (noch) nicht mitbringt. Vorhandene Helfer des Rahmens gelten immer. */
  function ergaenzt(rahmen) {
    var NS = "http://www.w3.org/2000/svg", e = Object.create(rahmen);
    function fehlt(name, fn) { if (typeof rahmen[name] !== "function") { e[name] = fn; } }
    fehlt("el", function (t, c, x) { var k = document.createElement(t); if (c) { k.className = c; } if (x != null) { k.innerHTML = x; } return k; });
    fehlt("sv", function (t, a, p) { var k = document.createElementNS(NS, t); for (var n in (a || {})) { if (a.hasOwnProperty(n)) { k.setAttribute(n, a[n]); } } if (p) { p.appendChild(k); } return k; });
    fehlt("begrenzen", function (x, a, b) { return Math.max(a, Math.min(b, x)); });
    fehlt("zw", function (a, b, t) { return a + (b - a) * t; });
    fehlt("zahl", function (x, n) {
      var s = Math.abs(x).toFixed(n || 0), null_ = parseFloat(s) === 0, t = s.split(".");
      t[0] = t[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      return (x < 0 && !null_ ? "\u2212" : "") + t.join(",");
    });
    fehlt("ruhig", function () { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); });
    fehlt("spaeter", function (ms, fn) { return window.setTimeout(fn, e.ruhig() ? Math.min(ms, 40) : ms); });
    fehlt("weich", function (t) { return 1 - Math.pow(1 - t, 3); });
    fehlt("animiere", function (dauer, kurve, schritt, fertig) {
      var aus = false, t0 = null;
      if (e.ruhig()) { schritt(1); if (fertig) { fertig(); } return function () {}; }
      window.requestAnimationFrame(function bild(jetzt) {
        if (aus) { return; }
        if (t0 == null) { t0 = jetzt; }
        var t = Math.min(1, (jetzt - t0) / dauer);
        schritt((kurve || e.weich)(t));
        if (t < 1) { window.requestAnimationFrame(bild); } else if (fertig) { fertig(); }
      });
      return function () { aus = true; };
    });
    fehlt("federwert", function (start, o) {
      var v = start, z = start, r = 0;
      function bild() { v += (z - v) * 0.22; if (Math.abs(z - v) < 0.3) { v = z; r = 0; } else { r = window.requestAnimationFrame(bild); } o.schritt(v); }
      return {
        ziel: function (x) { z = x; if (e.ruhig()) { v = z; o.schritt(v); } else if (!r) { r = window.requestAnimationFrame(bild); } },
        setze: function (x) { v = z = x; o.schritt(v); }, wert: function () { return v; },
        stopp: function () { if (r) { window.cancelAnimationFrame(r); r = 0; } }
      };
    });
    fehlt("knopf", function (text, o) {
      var b = e.el("button", "wsp-knopf" + (o && o.leise ? " wsp-knopf--leise" : ""), text); b.type = "button";
      if (o && o.klick) { b.addEventListener("click", o.klick); }
      return b;
    });
    fehlt("schalter", function (o) {
      var b = e.el("button", "wsp-knopf wsp-knopf--leise w2-ersatz-schalter", o.name); b.type = "button";
      b.setAttribute("role", "switch"); b.setAttribute("aria-checked", o.an ? "true" : "false");
      b.setze = function (an) { b.setAttribute("aria-checked", an ? "true" : "false"); };
      b.addEventListener("click", function () { var an = b.getAttribute("aria-checked") !== "true"; b.setze(an); o.aendern(an); });
      return b;
    });
    fehlt("skala", function (d0, d1, r0, r1) {
      var f = function (x) { return r0 + (x - d0) / (d1 - d0) * (r1 - r0); };
      f.zurueck = function (p) { return d0 + (p - r0) / (r1 - r0) * (d1 - d0); };
      return f;
    });
    fehlt("flaeche", function (eltern, zeichne) {
      var s = e.sv("svg", { "class": "w2-ersatz-svg" }, eltern);
      function neu() { var b = eltern.clientWidth, hh = eltern.clientHeight; if (b < 2 || hh < 2) { return; } s.setAttribute("width", b); s.setAttribute("height", hh); zeichne(s, b, hh); }
      if (window.ResizeObserver) { new window.ResizeObserver(neu).observe(eltern); } else { window.addEventListener("resize", neu); }
      neu();
      return { svg: s, neu: neu, b: function () { return eltern.clientWidth; }, h: function () { return eltern.clientHeight; } };
    });
    fehlt("ziehen", function (k, o) {
      var s = null;
      function P(ev) { var r = (o.bezug || k).getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top, dx: s ? ev.clientX - s.x : 0, dy: s ? ev.clientY - s.y : 0 }; }
      function ende(ev) { if (!s) { return; } var p = P(ev); s = null; if (o.ende) { o.ende(p, ev); } }
      k.style.touchAction = "none";
      k.addEventListener("pointerdown", function (ev) {
        if (ev.button > 0) { return; }
        s = { x: ev.clientX, y: ev.clientY };
        if (o.start && o.start(P(ev), ev) === false) { s = null; return; }
        try { k.setPointerCapture(ev.pointerId); } catch (_) {}
        ev.preventDefault();
      });
      k.addEventListener("pointermove", function (ev) { if (s && o.zug) { o.zug(P(ev), ev); } });
      k.addEventListener("pointerup", ende); k.addEventListener("pointercancel", ende); k.addEventListener("lostpointercapture", ende);
    });
    fehlt("griff", function (k, o) {
      function neu() { var v = o.wert(); k.setAttribute("aria-valuenow", v); if (o.text) { k.setAttribute("aria-valuetext", o.text(v)); } }
      k.setAttribute("tabindex", "0"); k.setAttribute("role", "slider"); k.setAttribute("aria-label", o.name);
      k.setAttribute("aria-valuemin", o.min); k.setAttribute("aria-valuemax", o.max);
      k.addEventListener("keydown", function (ev) {
        var t = ev.key, v = o.wert(), g = o.grob || o.schritt * 5;
        if (t === "ArrowRight" || t === "ArrowUp") { v += o.schritt; } else if (t === "ArrowLeft" || t === "ArrowDown") { v -= o.schritt; }
        else if (t === "PageUp") { v += g; } else if (t === "PageDown") { v -= g; } else if (t === "Home") { v = o.min; } else if (t === "End") { v = o.max; } else { return; }
        ev.preventDefault(); o.setzen(e.begrenzen(v, o.min, o.max)); neu();
      });
      k.wspGriff = { neu: neu }; neu();
    });
    return e;
  }

  var WAHR = 2.5, SD = 8, Z95 = 1.96;

  /* ---------- Daten: 200 Fahrten, von A und B geteilt ----------
     Zehn Stufen der Strecke (1 ruhig bis 10 schwierig), je Stufe gleich viele Fahrten.
     Mittlere Ersparnis der Stufe c: 8 − c Minuten (ruhig 7, schwierig −2). Die Abweichungen
     sind je Stufe auf Mittel null gebracht und so skaliert, dass alle Fahrten zusammen
     genau Mittel 2,5 und Standardabweichung 8 haben. Fester Seed, eigene Zufallsfolge
     (in Python nachgerechnet). */
  function folge(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function normal(r) {
    var u = 0, v = 0;
    while (u === 0) { u = r(); }
    v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function fahrten(seed, jeStufe, spalten) {
    var r = folge(seed), liste = [], c, i, j, e, m, q = 0, zeilen = jeStufe / spalten, platz, t;
    for (c = 1; c <= 10; c++) {
      e = []; m = 0;
      for (i = 0; i < jeStufe; i++) { e.push(normal(r)); m += e[i]; }
      m /= jeStufe;
      /* Plätze im Feld der Stufe mischen: Spalte und Zeile */
      platz = [];
      for (i = 0; i < jeStufe; i++) { platz.push(i); }
      for (i = jeStufe - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = platz[i]; platz[i] = platz[j]; platz[j] = t; }
      for (i = 0; i < jeStufe; i++) {
        e[i] -= m; q += e[i] * e[i];
        liste.push({
          c: c, e: e[i], v: 0,
          k: c - 0.5 + ((platz[i] % spalten) + 0.12 + 0.76 * r()) / spalten,
          u: (Math.floor(platz[i] / spalten) + 0.06 + 0.88 * r()) / zeilen
        });
      }
    }
    var s = Math.sqrt((SD * SD - 8.25) / (q / liste.length));
    for (i = 0; i < liste.length; i++) { liste[i].v = 8 - liste[i].c + s * liste[i].e; }
    return liste;
  }
  var F = null, MEHR = null;
  function daten() { if (!F) { F = fahrten(20261203, 20, 4); } return F; }
  function datenMehr() { if (!MEHR) { MEHR = fahrten(4711, 180, 12); } return MEHR; }
  WSP.w02 = { daten: daten, datenMehr: datenMehr };   /* zum Nachrechnen */

  function min(x, n) { return h.zahl(x, n == null ? 1 : n) + " min"; }
  function leeren(k) { while (k.firstChild) { k.removeChild(k.firstChild); } }
  function attr(e, o) { for (var k in o) { if (o.hasOwnProperty(k)) { e.setAttribute(k, o[k]); } } return e; }
  function klasse(e, name, an) { if (e.classList) { e.classList.toggle(name, !!an); } }
  function kennzahl(eltern, name, cls) {
    var k = h.el("span", "wsp-kennzahl w2-kz" + (cls ? " " + cls : ""));
    var n = h.el("span", "wsp-kennzahl__name", name), w = h.el("span", "wsp-kennzahl__wert", "–");
    k.appendChild(n); k.appendChild(w); eltern.appendChild(k);
    return { el: k, name: function (t) { if (n.textContent !== t) { n.textContent = t; } }, wert: function (t) { if (w.textContent !== t) { w.textContent = t; } } };
  }
  function hinweis(eltern) {
    var d = h.el("div", "w2-hinweis"); eltern.appendChild(d);
    var jetzt = null;
    return function (html) { if (html !== jetzt) { jetzt = html; d.innerHTML = html; } };
  }
  function achse(g, X, y, von, bis, schritt, titel, x0, x1) {
    h.sv("line", { x1: x0, x2: x1, y1: y, y2: y, "class": "w2-achse" }, g);
    for (var v = von; v <= bis + 1e-9; v += schritt) {
      h.sv("line", { x1: X(v), x2: X(v), y1: y, y2: y + 5, "class": "w2-achse" }, g);
      var t = h.sv("text", { x: X(v), y: y + 18, "text-anchor": "middle", "class": "w2-tick" }, g);
      t.textContent = h.zahl(v, 0);
    }
    if (titel) {
      var tt = h.sv("text", { x: (x0 + x1) / 2, y: y + 35, "text-anchor": "middle", "class": "w2-achstitel" }, g);
      tt.textContent = titel;
    }
  }
  function schmalSetzen(wurzel, ctx) { klasse(wurzel, "w2-schmal", ctx.schmal()); }

  /* =====================================================================
     Station A: Zieh deine Stichprobe
     ===================================================================== */
  WSP.station("w02-a", function (ctx) {
    var D = daten(), N = D.length;
    var wurzel = h.el("div", "w2-st w2-a"), grafik = h.el("div", "w2-grafik"), tafel = h.el("div", "wsp-tafel w2-tafel");
    wurzel.appendChild(grafik); wurzel.appendChild(tafel); ctx.buehne.appendChild(wurzel);
    schmalSetzen(wurzel, ctx);

    var kzMein = kennzahl(tafel, "Dein Rahmen", "w2-kz--mein");
    var kzZuf = kennzahl(tafel, "Zufallsauswahl", "w2-kz--zufall");
    var kzWahr = kennzahl(tafel, "Wahrer Wert, alle 200 Fahrten", "w2-kz--wahr");
    kzWahr.wert(min(WAHR));
    var knZufall = h.knopf("Zufall ziehen lassen", { bild: "wuerfel", klick: function () { stoppZeig(); zufall(); } });
    var reihe = h.el("div", "w2-knoepfe");
    var knRuhig = h.knopf("Nur ruhige", { leise: true, klick: function () { stoppZeig(); rahmenAuf(0.5, 3.5); } });
    var knSchwer = h.knopf("Nur schwierige", { leise: true, klick: function () { stoppZeig(); rahmenAuf(7.5, 10.5); } });
    knRuhig.setAttribute("aria-label", "Rahmen um die ruhigen Strecken legen");
    knSchwer.setAttribute("aria-label", "Rahmen um die schwierigen Strecken legen");
    knZufall.classList.add("w2-kn-zufall");
    tafel.appendChild(knZufall); reihe.appendChild(knRuhig); reihe.appendChild(knSchwer); tafel.appendChild(reihe);
    var sagHinweis = hinweis(tafel);
    sagHinweis(ctx.text("start"));

    /* Zustand */
    var R = null;               /* Rahmen in Feldmaßen: a, b (Stufe 0,5 bis 10,5), c, d (0 bis 1) */
    var meinN = 0, meinM = null, zufM = null, zufN = 0, spuren = [], zufSet = null;
    var wuerfel = folge(55), hatRahmen = false, hatZufall = false, angedeutet = true;
    var B = 0, H = 0, G = {}, e = null, lauf = null, laufT = [];
    var X = null;               /* Skala der Zahlenlinie */

    function bauen(svg) {
      leeren(svg);
      e = {};
      e.oben = h.sv("g", { "class": "w2-a-oben" }, svg);
      e.tRuhig = h.sv("text", { "class": "w2-rand", "text-anchor": "start" }, e.oben); e.tRuhig.textContent = "ruhige Strecken";
      e.tSchwer = h.sv("text", { "class": "w2-rand", "text-anchor": "end" }, e.oben); e.tSchwer.textContent = "schwierige Strecken";
      e.pfeil = h.sv("path", { "class": "w2-pfeil" }, e.oben);
      e.feld = h.sv("rect", { "class": "w2-feld", rx: 14 }, svg);
      e.ringe = h.sv("g", null, svg);
      e.punkte = h.sv("g", { "class": "w2-punkte" }, svg);
      e.p = []; e.ring = [];
      for (var i = 0; i < N; i++) { e.ring.push(h.sv("circle", { "class": "w2-ring" }, e.ringe)); e.p.push(h.sv("circle", { "class": "w2-p w2-s" + D[i].c, r: 4 }, e.punkte)); D[i].drin = false; }
      e.geist = h.sv("rect", { "class": "w2-geist", rx: 8 }, svg);
      e.flaeche = h.sv("rect", { "class": "w2-fang" }, svg);
      e.rahmen = h.sv("rect", { "class": "w2-rahmen", rx: 8, tabindex: 0, role: "group", "aria-label": "Dein Rahmen. Pfeiltasten verschieben ihn, Umschalt und Pfeiltasten ändern die Größe." }, svg);
      e.schild = h.sv("text", { "class": "w2-schild" }, svg);
      e.linie = h.sv("g", { "class": "w2-linie" }, svg);
      e.faden = h.sv("path", { "class": "w2-faden" }, svg);
      e.zeiger = h.sv("g", { "class": "w2-zeiger" }, svg);
      e.wahrL = h.sv("line", { "class": "w2-wahr" }, e.zeiger);
      e.wahrT = h.sv("text", { "class": "w2-wahr-t", "text-anchor": "middle" }, e.zeiger); e.wahrT.textContent = "wahrer Wert 2,5";
      e.spur = h.sv("g", null, e.zeiger);
      e.zuf = h.sv("circle", { "class": "w2-m-zufall", r: 7 }, e.zeiger);
      e.mein = h.sv("circle", { "class": "w2-m-mein", r: 7.5 }, e.zeiger);
      h.ziehen(e.flaeche, { bezug: svg, start: zugStart, zug: zugZug, ende: zugEnde });
      h.ziehen(e.rahmen, { bezug: svg, start: zugStart, zug: zugZug, ende: zugEnde });
      e.rahmen.addEventListener("keydown", tasten);
      e.rahmen.addEventListener("focus", function () { if (!R) { stoppZeig(); rahmenAuf(4, 7, true); } });
    }

    function masse() {
      var schmal = B < 520;
      G.x0 = 6; G.x1 = B - 6; G.y0 = 26; G.nl = 104;
      G.y1 = H - G.nl - 8; G.pad = 14;
      G.fw = G.x1 - G.x0; G.fh = G.y1 - G.y0;
      G.lw = schmal ? 84 : 100;                /* Spalte für die Zeilennamen der Zahlenlinie */
      G.ny = H - G.nl;                          /* Oberkante Zahlenlinie */
      G.r = schmal ? 3.3 : (G.fh > 250 ? 5 : 4.3);
      X = h.skala(-6, 12, G.x0 + G.lw + 10, G.x1 - 16);
    }
    function px(k) { return G.x0 + G.pad + (k - 0.5) / 10 * (G.fw - 2 * G.pad); }
    function py(u) { return G.y0 + G.pad + u * (G.fh - 2 * G.pad); }
    function kAus(x) { return h.begrenzen(0.5 + (x - G.x0 - G.pad) / (G.fw - 2 * G.pad) * 10, 0.3, 10.7); }
    function uAus(y) { return h.begrenzen((y - G.y0 - G.pad) / (G.fh - 2 * G.pad), -0.06, 1.06); }

    function ordnen() {
      masse();
      var schmal = B < 520;
      attr(e.tRuhig, { x: G.x0 + 4, y: 16 }); attr(e.tSchwer, { x: G.x1 - 4, y: 16 });
      var pa = G.x0 + (schmal ? 112 : 124), pb = G.x1 - (schmal ? 136 : 150);
      e.pfeil.setAttribute("d", pb - pa > 40 ? "M" + pa + " 12H" + pb + "M" + (pb - 6) + " 7.5l6 4.5l-6 4.5" : "M0 0");
      attr(e.feld, { x: G.x0, y: G.y0, width: G.fw, height: G.fh });
      attr(e.flaeche, { x: G.x0, y: G.y0, width: G.fw, height: G.fh });
      for (var i = 0; i < N; i++) { attr(e.p[i], { cx: px(D[i].k).toFixed(1), cy: py(D[i].u).toFixed(1), r: G.r }); attr(e.ring[i], { cx: px(D[i].k).toFixed(1), cy: py(D[i].u).toFixed(1), r: G.r + 3.6 }); }
      /* Andeutung: ein gestrichelter Rahmen, der sich aufzieht */
      attr(e.geist, { x: px(1.2).toFixed(1), y: py(0.12).toFixed(1), width: (px(4.2) - px(1.2)).toFixed(1), height: (py(0.72) - py(0.12)).toFixed(1) });
      /* Zahlenlinie */
      leeren(e.linie);
      var z1 = G.ny + 30, z2 = G.ny + 53, ay = G.ny + 66;
      G.z1 = z1; G.z2 = z2;
      h.sv("rect", { x: G.x0, y: z1 - 10.5, width: G.fw, height: 21, rx: 10.5, "class": "w2-bahn" }, e.linie);
      h.sv("rect", { x: G.x0, y: z2 - 10.5, width: G.fw, height: 21, rx: 10.5, "class": "w2-bahn" }, e.linie);
      var t1 = h.sv("text", { x: G.x0 + 11, y: z1 + 4.5, "class": "w2-zeile w2-zeile--mein" }, e.linie); t1.textContent = "Dein Rahmen";
      var t2 = h.sv("text", { x: G.x0 + 11, y: z2 + 4.5, "class": "w2-zeile w2-zeile--zufall" }, e.linie); t2.textContent = "Zufall";
      achse(e.linie, X, ay, -6, 12, 2, schmal ? "Durchschnitt: eingesparte Minuten" : "Durchschnitt der Auswahl: eingesparte Minuten je Fahrt", X(-6), X(12));
      attr(e.wahrL, { x1: X(WAHR), x2: X(WAHR), y1: G.ny + 16, y2: ay });
      attr(e.wahrT, { x: X(WAHR), y: G.ny + 11 });
      attr(e.mein, { cy: z1 }); attr(e.zuf, { cy: z2 });
      if (meinM == null) { e.mein.setAttribute("cx", X(WAHR)); }
      if (zufM == null) { e.zuf.setAttribute("cx", X(WAHR)); }
      zeigen(true);
    }

    function inRahmen(d) { return !!R && d.k >= R.a && d.k <= R.b && d.u >= R.c && d.u <= R.d; }
    function rechne() {
      var s = 0, n = 0;
      for (var i = 0; i < N; i++) { var drin = inRahmen(D[i]); if (drin) { s += D[i].v; n++; } if (D[i].drin !== drin) { D[i].drin = drin; klasse(e.p[i], "ist-drin", drin); } }
      meinN = n; meinM = n ? s / n : null;
    }
    var federMein = null, federZuf = null;
    function setzX(kreis, feder, v, sofort) {
      var ziel = X(h.begrenzen(v, -6, 12));
      if (sofort || !feder) { if (feder) { feder.setze(ziel); } kreis.setAttribute("cx", ziel.toFixed(1)); } else { feder.ziel(ziel); }
    }
    /* Faden vom Rahmen zu seiner Marke auf der Zahlenlinie */
    function faden(mx) {
      if (!R || meinM == null) { e.faden.setAttribute("d", "M0 0"); return; }
      if (mx == null) { mx = parseFloat(e.mein.getAttribute("cx")) || X(WAHR); }
      var fx = (px(R.a) + px(R.b)) / 2, fy = Math.min(py(R.d), G.y1), zy = G.z1 - 9, m = (fy + zy) / 2;
      e.faden.setAttribute("d", "M" + fx.toFixed(1) + " " + fy.toFixed(1) + "C" + fx.toFixed(1) + " " + m.toFixed(1) + " " + mx.toFixed(1) + " " + m.toFixed(1) + " " + mx.toFixed(1) + " " + zy.toFixed(1));
    }
    function zeigen(sofort) {
      if (!e) { return; }
      rechne();
      klasse(wurzel, "hat-rahmen", !!R); klasse(wurzel, "hat-zufall", zufM != null); klasse(wurzel, "ist-neu", angedeutet);
      if (R) {
        var x = px(R.a), y = py(R.c), w = Math.max(2, px(R.b) - x), hh = Math.max(2, py(R.d) - y);
        attr(e.rahmen, { x: x.toFixed(1), y: y.toFixed(1), width: w.toFixed(1), height: hh.toFixed(1) });
        var oben = y - 7 > G.y0 + 12;
        attr(e.schild, { x: (x + 3).toFixed(1), y: (oben ? y - 7 : y + 17).toFixed(1) });
        e.schild.textContent = meinN + (meinN === 1 ? " Fahrt" : " Fahrten");
      } else {
        attr(e.rahmen, { x: px(4).toFixed(1), y: py(0.2).toFixed(1), width: (px(7) - px(4)).toFixed(1), height: (py(0.8) - py(0.2)).toFixed(1) });
        e.schild.textContent = "";
      }
      if (!federMein && h.federwert) {
        federMein = h.federwert(X(WAHR), { schritt: function (v) { e.mein.setAttribute("cx", v.toFixed(1)); faden(v); } });
        federZuf = h.federwert(X(WAHR), { schritt: function (v) { e.zuf.setAttribute("cx", v.toFixed(1)); } });
      }
      klasse(e.mein, "ist-da", meinM != null); klasse(e.zuf, "ist-da", zufM != null);
      if (meinM != null) { setzX(e.mein, federMein, meinM, sofort); }
      if (zufM != null) { setzX(e.zuf, federZuf, zufM, sofort); }
      faden();
      kzMein.name(meinN ? "Dein Rahmen, " + meinN + (meinN === 1 ? " Fahrt" : " Fahrten") : "Dein Rahmen");
      kzMein.wert(meinM != null ? min(meinM) : "–");
      kzZuf.name(zufM != null ? "Zufallsauswahl, " + zufN + " Fahrten" : "Zufallsauswahl");
      kzZuf.wert(zufM != null ? min(zufM) : "–");
      if (sofort) { spurenNeu(); }
    }
    function spurenNeu() {
      leeren(e.spur);
      for (var i = 0; i < spuren.length; i++) { h.sv("circle", { cx: X(h.begrenzen(spuren[i], -6, 12)).toFixed(1), cy: G.z2, r: 4.5, "class": "w2-m-spur" }, e.spur); }
    }

    function sagen() {
      if (meinM != null) { ctx.ansagen("Dein Rahmen: " + meinN + " Fahrten, Durchschnitt " + h.zahl(meinM, 1) + " Minuten. Wahrer Wert: 2,5 Minuten."); }
    }
    function benutzt() {
      angedeutet = false;
      if (!hatRahmen && R && meinN >= 5) { hatRahmen = true; if (!hatZufall) { sagHinweis(ctx.text("rahmen")); } }
    }
    function rahmenAuf(a, b, still) {
      R = { a: a, b: b, c: -0.04, d: 1.04 };
      angedeutet = false; zeigen(); benutzt(); pruefen();
      if (!still) { sagen(); }
    }

    /* Ziehen: im Rahmen verschieben, sonst neu aufziehen */
    var zg = null;
    function zugStart(p) {
      stoppZeig();
      var k = kAus(p.x), u = uAus(p.y);
      if (R && k >= R.a && k <= R.b && u >= R.c && u <= R.d) { zg = { art: "schieben", k: k, u: u, r: { a: R.a, b: R.b, c: R.c, d: R.d } }; }
      else { zg = { art: "neu", k: k, u: u }; }
      angedeutet = false; klasse(wurzel, "ist-zug", true); klasse(wurzel, "ist-neu", false);
    }
    function zugZug(p) {
      if (!zg) { return; }
      var k = kAus(p.x), u = uAus(p.y);
      if (zg.art === "schieben") {
        var dk = h.begrenzen(k - zg.k, 0.3 - zg.r.a, 10.7 - zg.r.b), du = h.begrenzen(u - zg.u, -0.06 - zg.r.c, 1.06 - zg.r.d);
        R = { a: zg.r.a + dk, b: zg.r.b + dk, c: zg.r.c + du, d: zg.r.d + du };
      } else {
        if (Math.abs(p.dx) < 6 && Math.abs(p.dy) < 6) { return; }
        R = { a: Math.min(zg.k, k), b: Math.max(zg.k, k), c: Math.min(zg.u, u), d: Math.max(zg.u, u) };
      }
      zeigen();
    }
    function zugEnde(p) {
      if (!zg) { return; }
      if (zg.art === "neu" && (!p || (Math.abs(p.dx) < 6 && Math.abs(p.dy) < 6))) {
        /* nur getippt: ein Rahmen üblicher Größe um die Stelle */
        var a = h.begrenzen(zg.k - 1.25, 0.3, 8.2), c = h.begrenzen(zg.u - 0.3, -0.06, 0.46);
        R = { a: a, b: a + 2.5, c: c, d: c + 0.6 };
      }
      zg = null; klasse(wurzel, "ist-zug", false);
      zeigen(); benutzt(); pruefen(); sagen();
    }
    function tasten(ev) {
      var t = ev.key, dk = 0, du = 0;
      if (t === "ArrowLeft") { dk = -0.25; } else if (t === "ArrowRight") { dk = 0.25; } else if (t === "ArrowUp") { du = -0.05; } else if (t === "ArrowDown") { du = 0.05; } else { return; }
      ev.preventDefault(); stoppZeig();
      if (!R) { R = { a: 4, b: 7, c: -0.04, d: 1.04 }; }
      if (ev.shiftKey) {
        R.b = h.begrenzen(R.b + dk, R.a + 0.5, 10.7); R.d = h.begrenzen(R.d + du, R.c + 0.15, 1.06);
      } else {
        dk = h.begrenzen(dk, 0.3 - R.a, 10.7 - R.b); du = h.begrenzen(du, -0.06 - R.c, 1.06 - R.d);
        R.a += dk; R.b += dk; R.c += du; R.d += du;
      }
      zeigen(); benutzt(); pruefen(); sagen();
    }

    /* Zufall: so viele Fahrten wie im Rahmen (mindestens 30), quer über das ganze Feld */
    function zufall(still) {
      var n = Math.max(30, Math.min(meinN || 40, N)), idx = [], i, j, t, s = 0;
      for (i = 0; i < N; i++) { idx.push(i); }
      for (i = 0; i < n; i++) { j = i + Math.floor(wuerfel() * (N - i)); t = idx[i]; idx[i] = idx[j]; idx[j] = t; s += D[idx[i]].v; }
      if (zufM != null) { spuren.push(zufM); if (spuren.length > 12) { spuren.shift(); } }
      zufM = s / n; zufN = n;
      if (zufSet) { for (i = 0; i < zufSet.length; i++) { e.ring[zufSet[i]].style.transitionDelay = "0ms"; klasse(e.ring[zufSet[i]], "ist-zufall", false); klasse(e.p[zufSet[i]], "ist-zufall", false); } }
      zufSet = idx.slice(0, n);
      /* der Reihe nach von links nach rechts aufleuchten lassen */
      zufSet.sort(function (a, b) { return D[a].k - D[b].k; });
      void e.ringe.getBoundingClientRect();
      for (i = 0; i < n; i++) { e.ring[zufSet[i]].style.transitionDelay = (h.ruhig() ? 0 : Math.round(i * 480 / n)) + "ms"; klasse(e.ring[zufSet[i]], "ist-zufall", true); klasse(e.p[zufSet[i]], "ist-zufall", true); }
      hatZufall = true; angedeutet = false;
      spurenNeu(); zeigen();
      sagHinweis(ctx.text("zufall"));
      if (!still) { ctx.ansagen("Zufallsauswahl: " + n + " Fahrten, Durchschnitt " + h.zahl(zufM, 1) + " Minuten. Wahrer Wert: 2,5 Minuten."); }
      pruefen();
    }
    function pruefen() { if (hatRahmen && hatZufall && !lauf) { ctx.erreicht(); } }

    /* Zeig es mir */
    function stoppZeig() {
      if (lauf) { lauf(); lauf = null; }
      for (var i = 0; i < laufT.length; i++) { window.clearTimeout(laufT[i]); }
      laufT = [];
    }
    function zeig() {
      stoppZeig();
      angedeutet = false;
      var schritt1 = function (t) { R = { a: 0.5 + 7 * t, b: 3.5 + 7 * t, c: -0.04, d: 1.04 }; zeigen(); };
      R = { a: 0.5, b: 3.5, c: -0.04, d: 1.04 }; zeigen(true);
      lauf = function () {};
      laufT.push(h.spaeter(500, function () {
        lauf = h.animiere(2400, h.weich, schritt1, function () {
          lauf = function () {};
          laufT.push(h.spaeter(450, function () {
            lauf = h.animiere(1100, h.weich, function (t) { schritt1(1 - t); }, function () {
              lauf = function () {};
              hatRahmen = true;
              var k = 0;
              var weiter = function () {
                zufall(true); k++;
                if (k < 4) { laufT.push(h.spaeter(750, weiter)); } else { lauf = null; ctx.erreicht(); ctx.ansagen("Rahmen auf ruhigen Strecken: " + h.zahl(meinM, 1) + " Minuten. Die Zufallsauswahlen liegen um den wahren Wert von 2,5 Minuten."); }
              };
              laufT.push(h.spaeter(350, weiter));
            });
          }));
        });
      }));
    }

    var fl = h.flaeche(grafik, function (svg, b, hoehe) {
      if (!e || e.svg !== svg) { bauen(svg); e.svg = svg; }
      B = b; H = hoehe;
      if (B > 40 && H > 40) { ordnen(); }
    });

    return {
      zeig: zeig,
      verlassen: function () { stoppZeig(); zg = null; klasse(wurzel, "ist-zug", false); },
      groesse: function () { schmalSetzen(wurzel, ctx); },
      zeigen: function () { schmalSetzen(wurzel, ctx); if (fl && fl.neu) { fl.neu(); } }
    };
  });

  /* =====================================================================
     Station B: Wer steigt aus?
     ===================================================================== */
  WSP.station("w02-b", function (ctx) {
    var D = daten(), N = D.length, M = null;
    var wurzel = h.el("div", "w2-st w2-b"), grafik = h.el("div", "w2-grafik"), tafel = h.el("div", "wsp-tafel w2-tafel");
    wurzel.appendChild(grafik); wurzel.appendChild(tafel); ctx.buehne.appendChild(wurzel);
    schmalSetzen(wurzel, ctx);

    var kzAus = kennzahl(tafel, "Ausgewertet", "w2-kz--aus");
    var kzSchein = kennzahl(tafel, "Scheinbare Ersparnis", "w2-kz--schein");
    var kzFach = kennzahl(tafel, "Wahr sind 2,5 min. Gemeldet wird", "w2-kz--fach");
    var fachW = kzFach.el.querySelector(".wsp-kennzahl__wert");
    var viel = false, t = 10, doppelt = false, fertig = false;
    var schalter = h.schalter({ name: "10-mal so viele Fahrten", an: false, aendern: function (an) { stoppZeig(); setzViel(!!an); } });
    var schHuelle = h.el("div", "w2-schalter"); schHuelle.appendChild(schalter); tafel.appendChild(schHuelle);
    var sagHinweis = hinweis(tafel);
    sagHinweis(ctx.text("start"));

    /* sortiert nach Lage, mit laufenden Summen: Mittel links der Grenze in einem Schritt */
    function summen(liste) {
      var a = liste.slice().sort(function (p, q) { return p.k - q.k; }), ks = [], s = [0], i;
      for (i = 0; i < a.length; i++) { ks.push(a[i].k); s.push(s[i] + a[i].v); }
      return { k: ks, s: s };
    }
    var S1 = summen(D), S2 = null;
    function links(S, grenze) {
      var lo = 0, hi = S.k.length;
      while (lo < hi) { var m = (lo + hi) >> 1; if (S.k[m] <= grenze) { lo = m + 1; } else { hi = m; } }
      return lo;
    }
    function stand() {
      var S = viel ? S2 : S1, n = links(S, t + 0.5);
      return { n: n, alle: S.k.length, m: n ? S.s[n] / n : WAHR };
    }

    var B = 0, H = 0, G = {}, e = null, X = null, Y = null, lauf = null, laufT = [], angedeutet = true;

    function bauen(svg) {
      leeren(svg);
      e = {};
      e.achsen = h.sv("g", null, svg);
      e.fehlt = h.sv("rect", { "class": "w2-b-fehlt", rx: 6 }, svg);
      e.fehltT = h.sv("text", { "class": "w2-b-fehlt-t", "text-anchor": "middle" }, svg); e.fehltT.textContent = "Messdaten fehlen";
      e.mehr = h.sv("g", { "class": "w2-b-mehr" }, svg);
      e.punkte = h.sv("g", { "class": "w2-punkte" }, svg);
      e.p = [];
      for (var i = 0; i < N; i++) { e.p.push(h.sv("circle", { "class": "w2-p w2-s" + D[i].c, r: 4 }, e.punkte)); D[i].weg = false; }
      e.alleL = h.sv("line", { "class": "w2-b-alle" }, svg);
      e.scheinL = h.sv("line", { "class": "w2-b-schein" }, svg);
      e.alleT = h.sv("text", { "class": "w2-b-alle-t w2-halo", "text-anchor": "end" }, svg); e.alleT.textContent = "alle Fahrten: 2,5";
      e.scheinT = h.sv("text", { "class": "w2-b-schein-t w2-halo", "text-anchor": "start" }, svg);
      e.fang = h.sv("rect", { "class": "w2-fang w2-fang--quer" }, svg);
      e.griff = h.sv("g", { "class": "w2-b-griff" }, svg);
      e.griffL = h.sv("line", { "class": "w2-b-grenze" }, e.griff);
      e.knauf = h.sv("g", null, e.griff);
      var innen = h.sv("g", { "class": "w2-b-knauf" }, e.knauf);
      h.sv("circle", { "class": "wsp-griff", r: 14 }, innen);
      h.sv("path", { "class": "w2-griff-pfeile", d: "M-3.5 -4.5l-4.5 4.5l4.5 4.5M3.5 -4.5l4.5 4.5l-4.5 4.5" }, innen);
      var zug = {
        bezug: svg,
        start: function (p) { stoppZeig(); angedeutet = false; klasse(wurzel, "ist-neu", false); klasse(wurzel, "ist-zug", true); setzT(X.zurueck(p.x) - 0.5); },
        zug: function (p) { setzT(X.zurueck(p.x) - 0.5); },
        ende: function () { klasse(wurzel, "ist-zug", false); rasten(); }
      };
      h.ziehen(e.fang, zug); h.ziehen(e.griff, zug);
      h.griff(e.griff, {
        name: "Messdaten vollständig bis Schwierigkeit", min: 1, max: 10, schritt: 1, grob: 3,
        wert: function () { return Math.round(t); },
        setzen: function (v) { stoppZeig(); angedeutet = false; setzT(v); pruefen(true); },
        text: function (v) { var s = stand(); return "bis Schwierigkeit " + Math.round(v) + ", scheinbare Ersparnis " + h.zahl(s.m, 1) + " Minuten"; }
      });
    }

    function mehrBauen() {
      if (M) { return; }
      M = datenMehr(); S2 = summen(D.concat(M));
      e.mg = []; e.mp = [];
      var i, g;
      for (i = 0; i < 30; i++) {
        g = h.sv("g", { "class": "w2-mg" }, e.mehr);
        g.style.transitionDelay = (h.ruhig() ? 0 : (Math.floor(i / 3) * 45 + (i % 3) * 140)) + "ms";
        e.mg.push(g);
      }
      for (i = 0; i < M.length; i++) { e.mp.push(h.sv("circle", { "class": "w2-pm w2-s" + M[i].c, r: 1.8 }, e.mg[(M[i].c - 1) * 3 + (i % 3)])); }
      mehrOrdnen();
    }
    function mehrOrdnen() {
      if (!M) { return; }
      for (var i = 0; i < M.length; i++) { attr(e.mp[i], { cx: X(M[i].k).toFixed(1), cy: Y(h.begrenzen(M[i].v, -23, 27)).toFixed(1) }); }
    }

    function ordnen() {
      var schmal = B < 520;
      G.x0 = schmal ? 38 : 50; G.x1 = B - 16; G.y0 = 24; G.y1 = H - 44;
      X = h.skala(0.5, 10.5, G.x0 + 6, G.x1 - 4);
      Y = h.skala(-24, 28, G.y1, G.y0);
      leeren(e.achsen);
      h.sv("rect", { x: G.x0, y: G.y0, width: G.x1 - G.x0, height: G.y1 - G.y0, rx: 12, "class": "w2-feld" }, e.achsen);
      var v, tx;
      for (v = -20; v <= 20; v += 10) {
        h.sv("line", { x1: G.x0, x2: G.x1, y1: Y(v), y2: Y(v), "class": v === 0 ? "w2-null" : "w2-gitter" }, e.achsen);
        tx = h.sv("text", { x: G.x0 - 7, y: Y(v) + 4, "text-anchor": "end", "class": "w2-tick" }, e.achsen); tx.textContent = h.zahl(v, 0);
      }
      for (v = 1; v <= 10; v++) {
        tx = h.sv("text", { x: X(v), y: G.y1 + 16, "text-anchor": "middle", "class": "w2-tick" }, e.achsen); tx.textContent = String(v);
      }
      tx = h.sv("text", { x: (G.x0 + G.x1) / 2, y: G.y1 + 35, "text-anchor": "middle", "class": "w2-achstitel" }, e.achsen);
      tx.textContent = schmal ? "Schwierigkeit (1 ruhig, 10 schwierig)" : "Schwierigkeit der Strecke (1 ruhig, 10 schwierig)";
      tx = h.sv("text", { x: G.x0 - (schmal ? 30 : 38), y: 14, "text-anchor": "start", "class": "w2-achstitel" }, e.achsen);
      tx.textContent = "Eingesparte Minuten je Fahrt";
      G.r = schmal ? 3.2 : 4.2;
      for (var i = 0; i < N; i++) { attr(e.p[i], { cx: X(D[i].k).toFixed(1), cy: Y(h.begrenzen(D[i].v, -23, 27)).toFixed(1), r: G.r }); }
      attr(e.fang, { x: G.x0, y: G.y0, width: G.x1 - G.x0, height: G.y1 - G.y0 });
      attr(e.alleL, { x1: G.x0, x2: G.x1, y1: Y(WAHR), y2: Y(WAHR) });
      attr(e.alleT, { x: G.x1 - 8, y: Y(WAHR) + 17 });
      attr(e.griffL, { y1: G.y0, y2: G.y1 });
      e.knauf.setAttribute("transform", "translate(0," + (G.y0 + 26) + ")");
      mehrOrdnen();
      zeigen();
    }

    function zeigen() {
      if (!e || !X) { return; }
      var grenze = t + 0.5, gx = X(grenze), s = stand(), i, weg;
      for (i = 0; i < N; i++) { weg = D[i].k > grenze; if (D[i].weg !== weg) { D[i].weg = weg; klasse(e.p[i], "ist-weg", weg); } }
      if (M) { for (i = 0; i < 30; i++) { klasse(e.mg[i], "ist-weg", Math.floor(i / 3) + 1 > grenze); } }
      e.griff.setAttribute("transform", "translate(" + gx.toFixed(1) + ",0)");
      attr(e.fehlt, { x: gx.toFixed(1), y: G.y0, width: Math.max(0, G.x1 - gx).toFixed(1), height: G.y1 - G.y0 });
      var breit = G.x1 - gx;
      attr(e.fehltT, { x: ((gx + G.x1) / 2).toFixed(1), y: G.y1 - 10 });
      klasse(e.fehltT, "ist-da", breit > 126);
      var ym = Y(s.m);
      attr(e.scheinL, { x1: G.x0, x2: gx.toFixed(1), y1: ym.toFixed(1), y2: ym.toFixed(1) });
      attr(e.scheinT, { x: G.x0 + 8, y: (ym - 8).toFixed(1) });
      e.scheinT.textContent = "ausgewertet: " + h.zahl(s.m, 1);
      kzAus.wert(h.zahl(s.n, 0) + " von " + h.zahl(s.alle, 0));
      kzSchein.wert(min(s.m));
      /* Nur die Zahl mit gleich breiten Ziffern: In „-Fache“ würde tabular-nums den Bindestrich verbreitern. */
      var fachZ = h.zahl(s.m / WAHR, 1);
      if (fachW.getAttribute("data-z") !== fachZ) {
        fachW.setAttribute("data-z", fachZ);
        fachW.innerHTML = 'das&nbsp;<span class="w2-tnum">' + fachZ + "</span>-Fache";
      }
      /* Hinweis „das Doppelte“ folgt dem Faktor der Tafel, solange er steht */
      var fachH = tafel.querySelector(".w2-hinweis .w2-fach");
      if (fachH) {
        var fachT = h.zahl(s.m / WAHR, 1) === h.zahl(2, 1) ? "das Doppelte" : "das " + h.zahl(s.m / WAHR, 1) + "-Fache";
        if (fachH.textContent !== fachT) { fachH.textContent = fachT; }
      }
      klasse(wurzel, "ist-viel", viel); klasse(wurzel, "ist-neu", angedeutet); klasse(wurzel, "ist-doppelt", s.m >= 4.95);
      if (e.griff.wspGriff) { e.griff.wspGriff.neu(); }
    }
    function setzT(v) { t = h.begrenzen(v, 1, 10); zeigen(); }
    function rasten() {
      var von = t, nach = Math.round(t);
      if (lauf) { lauf(); }
      lauf = h.animiere(260, h.weich, function (q) { setzT(h.zw(von, nach, q)); }, function () { lauf = null; setzT(nach); pruefen(true); });
    }
    function setzViel(an) {
      if (an) { mehrBauen(); void e.mehr.getBoundingClientRect(); }
      viel = an; zeigen(); pruefen(true);
    }
    function pruefen(sagen) {
      var s = stand();
      if (!doppelt && s.m >= 4.95) {
        doppelt = true; sagHinweis(ctx.text("doppelt")); zeigen();
        ctx.auftrag(ctx.text("auftrag2")); klasse(wurzel, "will-viel", true);
      }
      if (viel) { klasse(wurzel, "will-viel", false); }
      if (viel && doppelt && t <= 9) { sagHinweis(ctx.text("viel")); if (!fertig || sagen) { fertig = true; ctx.erreicht(); } }
      if (sagen) { ctx.ansagen("Ausgewertet: " + h.zahl(s.n, 0) + " von " + h.zahl(s.alle, 0) + " Fahrten. Scheinbare Ersparnis " + h.zahl(s.m, 1) + " Minuten, wahrer Wert 2,5."); }
    }

    function stoppZeig() {
      if (lauf) { lauf(); lauf = null; }
      for (var i = 0; i < laufT.length; i++) { window.clearTimeout(laufT[i]); }
      laufT = [];
    }
    function schalterSetzen(an) {
      if (schalter.setze) { schalter.setze(an); return; }
      var k = schalter.getAttribute && schalter.getAttribute("role") === "switch" ? schalter : schalter.querySelector("[role=switch]");
      if (k && (k.getAttribute("aria-checked") === "true") !== an) { k.click(); } else { setzViel(an); }
    }
    function zeig() {
      stoppZeig(); angedeutet = false;
      var von = t, nach = 5;
      var danach = function () {
        lauf = function () {};
        setzT(nach); pruefen(false);
        laufT.push(h.spaeter(1100, function () {
          lauf = null;
          schalterSetzen(true);
          if (!viel) { setzViel(true); }
          ctx.erreicht();
        }));
      };
      if (viel) { schalterSetzen(false); if (viel) { setzViel(false); } }
      lauf = h.animiere(Math.abs(von - nach) < 0.01 ? 10 : 1700, h.weich, function (q) { setzT(h.zw(von, nach, q)); }, danach);
    }

    var fl = h.flaeche(grafik, function (svg, b, hoehe) {
      if (!e || e.svg !== svg) { bauen(svg); e.svg = svg; }
      B = b; H = hoehe;
      if (B > 40 && H > 40) { ordnen(); }
    });

    return {
      zeig: zeig,
      verlassen: function () { stoppZeig(); t = Math.round(t); klasse(wurzel, "ist-zug", false); zeigen(); },
      groesse: function () { schmalSetzen(wurzel, ctx); },
      zeigen: function () { schmalSetzen(wurzel, ctx); if (fl && fl.neu) { fl.neu(); } }
    };
  });

  /* =====================================================================
     Station D: Wie genau soll es sein?
     ===================================================================== */
  WSP.station("w02-d", function (ctx) {
    var wurzel = h.el("div", "w2-st w2-d"), grafik = h.el("div", "w2-grafik"), tafel = h.el("div", "wsp-tafel w2-tafel");
    wurzel.appendChild(grafik); wurzel.appendChild(tafel); ctx.buehne.appendChild(wurzel);
    schmalSetzen(wurzel, ctx);

    var E = 3, gesehen = { a: false, b: false }, fertig = false, angedeutet = true;
    var ZIELE = [{ e: 1.5, name: "a" }, { e: 0.75, name: "b" }];
    function fahrtenFuer(v) { return Math.ceil(Math.pow(Z95 * SD / v, 2) - 1e-9); }
    function breite(v) { return "± " + h.zahl(v, 2) + " min"; }

    var gross = h.el("div", "w2-d-gross"), grossN = h.el("span", "w2-d-n", "28"), grossT = h.el("span", "w2-d-nt", "Fahrten nötig");
    gross.appendChild(grossN); gross.appendChild(grossT); tafel.appendChild(gross);
    var formel = h.el("div", "w2-d-formel"); tafel.appendChild(formel);
    var merk = h.el("div", "w2-d-merk"), zeilen = {};
    ZIELE.forEach(function (z) {
      var r = h.el("div", "w2-d-zeile"), a = h.el("span", "w2-d-zeile__e", "± " + h.zahl(z.e, z.e === 1.5 ? 1 : 2) + " min"), b = h.el("span", "w2-d-zeile__n", "…");
      r.appendChild(a); r.appendChild(b); merk.appendChild(r); zeilen[z.name] = { r: r, n: b };
    });
    tafel.appendChild(merk);
    var sagHinweis = hinweis(tafel);
    sagHinweis(ctx.text("start"));

    var B = 0, H = 0, G = {}, e = null, X = null, lauf = null, laufT = [], zahlAn = 0;
    var ZUG = "M2.6 0H13.5c5.4 0 10.5 4.4 10.5 7.9V9.4H0V2.6A2.6 2.6 0 0 1 2.6 0Z";

    function bauen(svg) {
      leeren(svg);
      e = {};
      e.alles = h.sv("g", null, svg);
      e.achse = h.sv("g", null, e.alles);
      e.marken = h.sv("g", null, e.alles);
      e.band = h.sv("line", { "class": "w2-d-band" }, e.alles);
      e.mitte = h.sv("circle", { "class": "w2-d-mitte", r: 4 }, e.alles);
      e.wert = h.sv("text", { "class": "w2-d-wert", "text-anchor": "middle" }, e.alles);
      e.gl = h.sv("g", { "class": "w2-d-griff w2-d-griff--l" }, e.alles); var il = h.sv("g", { "class": "w2-d-knauf" }, e.gl); h.sv("circle", { "class": "wsp-griff", r: 13 }, il);
      h.sv("path", { "class": "w2-griff-pfeile", d: "M-2 -4.5l4.5 4.5l-4.5 4.5" }, il);
      e.gr = h.sv("g", { "class": "w2-d-griff w2-d-griff--r" }, e.alles); var ir = h.sv("g", { "class": "w2-d-knauf" }, e.gr); h.sv("circle", { "class": "wsp-griff", r: 13 }, ir);
      h.sv("path", { "class": "w2-griff-pfeile", d: "M2 -4.5l-4.5 4.5l4.5 4.5" }, ir);
      e.legende = h.sv("text", { "class": "w2-d-legende" }, e.alles); e.legende.textContent = "1 Zug = 10 Fahrten";
      e.vier = h.sv("text", { "class": "w2-d-vier", "text-anchor": "end" }, e.alles); e.vier.textContent = "viermal so viele wie für ± 1,5";
      e.zuege = h.sv("g", { "class": "w2-d-zuege" }, e.alles);
      e.z = [];
      for (var i = 0; i < 100; i++) {
        var g = h.sv("g", { "class": "w2-zug" + (i < 11 ? " w2-zug--basis" : "") }, e.zuege), k = h.sv("g", { "class": "w2-zug__k" }, g);
        h.sv("path", { d: ZUG }, k);
        h.sv("path", { d: "M14.6 2.2h1.2c1.6 0 3.2 1 4.3 2.6h-5.5z", "class": "w2-zug__f" }, k);
        h.sv("rect", { x: 2.6, y: 2.2, width: 10.6, height: 2.6, rx: 0.8, "class": "w2-zug__f" }, k);
        h.sv("circle", { cx: 5.5, cy: 10.6, r: 1.5, "class": "w2-zug__r" }, k);
        h.sv("circle", { cx: 18, cy: 10.6, r: 1.5, "class": "w2-zug__r" }, k);
        e.z.push(g);
      }
      var seite = function (g, vz) {
        h.ziehen(g, {
          bezug: svg,
          start: function () { stoppZeig(); angedeutet = false; klasse(wurzel, "ist-neu", false); klasse(wurzel, "ist-zug", true); },
          zug: function (p) { setzE(Math.abs(X.zurueck(p.x) - WAHR)); },
          ende: function () { klasse(wurzel, "ist-zug", false); merken(true); }
        });
        h.griff(g, {
          name: vz < 0 ? "Unteres Ende der Spanne" : "Oberes Ende der Spanne",
          min: vz < 0 ? WAHR - 4 : WAHR + 0.5, max: vz < 0 ? WAHR - 0.5 : WAHR + 4, schritt: 0.05, grob: 0.25,
          wert: function () { return WAHR + vz * E; },
          setzen: function (v) { stoppZeig(); angedeutet = false; setzE(Math.abs(v - WAHR)); merken(true); },
          text: function () { return "plus minus " + h.zahl(E, 2) + " Minuten, " + h.zahl(fahrtenFuer(E), 0) + " Fahrten nötig"; }
        });
      };
      seite(e.gl, -1); seite(e.gr, 1);
    }

    function ordnen() {
      var schmal = B < 520, spalten = B < 400 ? 10 : 20, reihen = 100 / spalten;
      var zw = Math.min(34, (B - 24) / spalten), s = Math.min(1.3, (zw - 5) / 24), zh = Math.max(15, 12.2 * s + 7);
      var obenH = 150, gitterH = reihen * zh, legH = 26, luft = Math.max(0, H - obenH - legH - gitterH - 6);
      var oy = Math.min(luft * 0.4, 40), abstand = Math.min(luft * 0.3, 36);
      G.yb = oy + 62; G.ya = oy + 106;
      X = h.skala(-2, 7, 22, B - 22);
      leeren(e.achse); leeren(e.marken);
      achse(e.achse, X, G.ya, -2, 7, 1, "Eingesparte Minuten je Fahrt", X(-2), X(7));
      /* Marken: Mindestwirkung und die beiden gesuchten Breiten */
      var mk = function (x, y, text, cls, lang) {
        h.sv("line", { x1: X(x), x2: X(x), y1: y + 5, y2: lang ? G.ya : G.yb - 16, "class": "w2-d-marke " + cls }, e.marken);
        var t = h.sv("text", { x: X(x), y: y, "text-anchor": "middle", "class": "w2-d-marke-t " + cls }, e.marken); t.textContent = text;
      };
      mk(1, oy + 13, schmal ? "Mindestwirkung 1" : "Mindestwirkung: 1 min", "w2-d-marke--mind", true);
      mk(WAHR + 1.5, oy + 13, "± 1,5", "w2-d-marke--ziel");
      mk(WAHR + 0.75, oy + 31, "± 0,75", "w2-d-marke--ziel");
      attr(e.band, { y1: G.yb, y2: G.yb });
      attr(e.mitte, { cx: X(WAHR), cy: G.yb });
      attr(e.wert, { x: X(WAHR), y: G.yb + 30 });
      var gy = oy + obenH + abstand;
      var x0 = (B - spalten * zw) / 2;
      attr(e.legende, { x: x0 + 2, y: gy + 12 }); attr(e.vier, { x: B - x0 - 2, y: gy + 12 });
      for (var i = 0; i < 100; i++) {
        e.z[i].setAttribute("transform", "translate(" + (x0 + (i % spalten) * zw + (zw - 24 * s) / 2).toFixed(1) + "," + (gy + legH + Math.floor(i / spalten) * zh).toFixed(1) + ") scale(" + s.toFixed(3) + ")");
      }
      G.unten = gy + legH + gitterH;
      zeigen();
    }

    function zeigen() {
      if (!e || !X) { return; }
      var n = fahrtenFuer(E), an = Math.round(n / 10), i, fehler = Z95 * SD / Math.sqrt(n);
      attr(e.band, { x1: X(WAHR - E).toFixed(1), x2: X(WAHR + E).toFixed(1) });
      e.gl.setAttribute("transform", "translate(" + X(WAHR - E).toFixed(1) + "," + G.yb + ")");
      e.gr.setAttribute("transform", "translate(" + X(WAHR + E).toFixed(1) + "," + G.yb + ")");
      e.wert.textContent = breite(E);
      if (an !== zahlAn) {
        for (i = Math.min(an, zahlAn); i < Math.max(an, zahlAn); i++) {
          e.z[i].style.transitionDelay = (h.ruhig() ? 0 : Math.min(260, Math.abs(i - zahlAn) * 9)) + "ms";
          klasse(e.z[i], "ist-an", i < an);
        }
        zahlAn = an;
      }
      grossN.textContent = h.zahl(n, 0);
      formel.innerHTML = "<span>1,96 · 8 ÷ √" + h.zahl(n, 0) + "</span><span>≈ " + h.zahl(fehler, 2) + " min</span>";
      klasse(wurzel, "ist-neu", angedeutet);
      klasse(wurzel, "ist-vier", gesehen.a && Math.abs(E - 0.75) < 0.001);
      if (e.gl.wspGriff) { e.gl.wspGriff.neu(); e.gr.wspGriff.neu(); }
    }
    function setzE(v) { E = Math.round(h.begrenzen(v, 0.5, 4) * 20) / 20; zeigen(); }
    function merken(sagen) {
      var neu = false;
      ZIELE.forEach(function (z) {
        if (Math.abs(E - z.e) < 0.001 && !gesehen[z.name]) {
          gesehen[z.name] = true; neu = true;
          zeilen[z.name].n.textContent = h.zahl(fahrtenFuer(z.e), 0) + " Fahrten";
          klasse(zeilen[z.name].r, "ist-da", true);
        }
      });
      if (gesehen.a && gesehen.b) {
        sagHinweis(ctx.text("vier"));
        if (neu || !fertig) { fertig = true; ctx.erreicht(); }
      } else if (neu) { sagHinweis(ctx.text("halb")); }
      zeigen();
      if (sagen) { ctx.ansagen("Spanne plus minus " + h.zahl(E, 2) + " Minuten: " + h.zahl(fahrtenFuer(E), 0) + " Fahrten nötig."); }
    }

    function stoppZeig() {
      if (lauf) { lauf(); lauf = null; }
      for (var i = 0; i < laufT.length; i++) { window.clearTimeout(laufT[i]); }
      laufT = [];
    }
    function fahr(nach, dauer, dann) {
      var von = E;
      lauf = h.animiere(Math.abs(von - nach) < 0.01 ? 10 : dauer, h.weich, function (q) { setzE(h.zw(von, nach, q)); }, function () {
        lauf = function () {}; setzE(nach); merken(false); laufT.push(h.spaeter(900, dann));
      });
    }
    function zeig() {
      stoppZeig(); angedeutet = false;
      fahr(1.5, 1200, function () { fahr(0.75, 1500, function () { lauf = null; ctx.ansagen("Für plus minus 1,5 Minuten 110 Fahrten, für plus minus 0,75 Minuten 438 Fahrten."); }); });
    }

    var fl = h.flaeche(grafik, function (svg, b, hoehe) {
      if (!e || e.svg !== svg) { bauen(svg); e.svg = svg; zahlAn = 0; }
      B = b; H = hoehe;
      if (B > 40 && H > 40) { ordnen(); }
    });

    return {
      zeig: zeig,
      verlassen: function () { stoppZeig(); klasse(wurzel, "ist-zug", false); },
      groesse: function () { schmalSetzen(wurzel, ctx); },
      zeigen: function () { schmalSetzen(wurzel, ctx); if (fl && fl.neu) { fl.neu(); } }
    };
  });

})();

/* Abschluss-Parcours Workshop 02b: Stationen. Siehe Hub-Repo, Feedback/Parcours-Bauanleitung.md */
(function () {
  "use strict";
  var WSP = window.WSP; if (!WSP) { return; }
  var h = WSP.h;

  function leeren(e) { while (e.firstChild) { e.removeChild(e.firstChild); } }
  function klasse(e, name, an) { if (e) { e.classList[an ? "add" : "remove"](name); } }
  /* Klassen, die die Aufteilung ändern, nie mitten im Zeichnen setzen (sonst meldet der Größenwächter eine Schleife). */
  function klasseDanach(e, name, an) {
    if (e.classList.contains(name) !== !!an) { window.requestAnimationFrame(function () { klasse(e, name, an); }); }
  }

  /* =====================================================================
     Station C: Garten der Pfade (Kapitel 3)
     ===================================================================== */

  /* Alle 24 Pfade der App aus Kapitel 3, mit Python nachgerechnet (numpy, scipy.stats.ttest_ind):
     derselbe Code wie in chap3.qmd, np.random.default_rng(86), zwei Gruppen je 60 Fahrten aus
     Normal(12, 3), wahrer Effekt null. Reihenfolge wie itertools.product in der App:
     Ausreißer (0 behalten, 1 streichen) x Regentage (0 behalten, 1 streichen) x Tage (0 alle, 1 nur Werktage)
     x Fahrten (0 alle, 1 Berufsverkehr, 2 Abendfahrten).
     Je Pfad: [p-Wert, Fahrten altes System, Fahrten SmartRail]. */
  var C_PFADE = [
    [0.369, 60, 60], [0.548, 31, 31], [0.959, 27, 18],
    [0.567, 44, 38], [0.967, 25, 19], [0.350, 23, 12],
    [0.127, 34, 44], [0.100, 14, 22], [0.739, 11, 12],
    [0.135, 24, 28], [0.041, 9, 12], [0.745, 9, 9],
    [0.350, 59, 59], [0.533, 30, 30], [0.812, 26, 17],
    [0.535, 43, 37], [0.921, 24, 18], [0.470, 22, 11],
    [0.115, 33, 43], [0.105, 13, 21], [0.659, 10, 11],
    [0.139, 23, 27], [0.016, 8, 11], [0.758, 8, 8]
  ];
  var C_FRAGEN = [
    { name: "Ausreißer", wahl: ["behalten", "streichen"] },
    { name: "Regentage", wahl: ["behalten", "streichen"] },
    { name: "Wochentage", wahl: ["alle Tage", "nur Werktage"] },
    { name: "Fahrten", wahl: ["alle", "Berufsverkehr", "Abend"] }
  ];
  var C_ANZAHL = [1, 2, 4, 8, 24];           // Knoten je Ebene
  var C_SPREIZ = [0, 0.42, 0.68, 0.9, 1];    // wie weit die Ebene auffächert (unten schmal, oben breit)
  var C_TEAM = [0, 1, 1, 1];                 // der Weg des Teams aus Kapitel 3: p = 0.041

  function cP(p) { return p.toFixed(3); }
  function cEltern(ebene, j) { return ebene === 4 ? Math.floor(j / 3) : Math.floor(j / 2); }
  function cKnoten(wahl, ebene) {             // Index des Knotens auf dem gewählten Pfad
    var j = 0, i;
    for (i = 0; i < ebene; i++) { j = j * (i === 3 ? 3 : 2) + wahl[i]; }
    return j;
  }

  WSP.station("w02-c", function (ctx) {
    var wurzel = h.el("div", "w2-c");
    var oben = h.el("div", "w2-c__oben");
    var garten = h.el("div", "w2-c__garten");
    var info = h.el("div", "w2-c__info");
    var rand = h.el("div", "w2-c__rand");
    var wahlzeile = h.el("div", "w2-c__wahl");
    oben.appendChild(garten); oben.appendChild(info); oben.appendChild(rand);
    wurzel.appendChild(oben); wurzel.appendChild(wahlzeile);
    klasse(wurzel, "ist-schmal", ctx.schmal());
    ctx.buehne.appendChild(wurzel);

    info.innerHTML = '<span class="w2-c__infoname">Dieser Pfad</span>' +
      '<span class="w2-c__p">p = <b class="w2-c__pzahl">…</b></span>' +
      '<span class="w2-c__etikett">noch unterwegs</span>' +
      '<span class="w2-c__fahrten">am Start: 60 und 60&nbsp;Fahrten</span>' +
      '<span class="w2-c__balken" aria-hidden="true"><span><i class="w2-c__balkenalt"></i></span><span><i class="w2-c__balkenneu"></i></span></span>';
    var elP = info.querySelector(".w2-c__pzahl"), elEtikett = info.querySelector(".w2-c__etikett"),
        elFahrten = info.querySelector(".w2-c__fahrten"),
        elAlt = info.querySelector(".w2-c__balkenalt"), elNeu = info.querySelector(".w2-c__balkenneu");
    rand.innerHTML = ctx.text("szene");

    var wahl = [null, null, null, null];
    var tiefe = 0;                 // so viele Entscheidungen sind getroffen (immer von vorn)
    var besuchtK = {};             // "ebene-j": dieser Ast wurde schon einmal gegangen
    var besuchtE = {};             // Ende j wurde schon einmal erreicht
    var nBesucht = 0, aufgedeckt = false, gefunden = false, beruehrt = false;
    var lauf = 0;                  // macht wartende Zeitschritte ungültig
    var schau = 0;                 // dasselbe für die Vorführung
    var pGezeigt = null, stoppP = null;
    var knoepfe = [];              // knoepfe[i][k]
    var G = null;                  // Geometrie und Elemente der aktuellen Zeichnung

    /* ---------- Entscheidungen (echte Knöpfe, Tastatur geht von selbst) ---------- */
    C_FRAGEN.forEach(function (f, i) {
      var gruppe = h.el("div", "w2-c__frage");
      gruppe.setAttribute("role", "group");
      gruppe.setAttribute("aria-label", f.name);
      gruppe.appendChild(h.el("span", "w2-c__fragename", f.name));
      var reihe = h.el("span", "w2-c__knoepfe");
      knoepfe[i] = [];
      f.wahl.forEach(function (text, k) {
        var kn = h.el("button", "w2-c__knopf", text);
        kn.type = "button";
        kn.setAttribute("aria-pressed", "false");
        kn.addEventListener("click", function () { schau++; waehle(i, k); });
        kn.addEventListener("mouseenter", function () { knospeZeigen(i, k, true); });
        kn.addEventListener("mouseleave", function () { knospeZeigen(i, k, false); });
        kn.addEventListener("focus", function () { knospeZeigen(i, k, true); });
        kn.addEventListener("blur", function () { knospeZeigen(i, k, false); });
        reihe.appendChild(kn);
        knoepfe[i][k] = kn;
      });
      gruppe.appendChild(reihe);
      wahlzeile.appendChild(gruppe);
    });

    function knoepfeNeu() {
      C_FRAGEN.forEach(function (f, i) {
        var frei = i <= tiefe || aufgedeckt, gruppe = knoepfe[i][0].parentNode.parentNode;
        klasse(gruppe, "ist-dran", i === tiefe && tiefe < 4);
        klasse(gruppe, "ist-zu", !frei);
        f.wahl.forEach(function (t, k) {
          knoepfe[i][k].disabled = !frei;
          knoepfe[i][k].setAttribute("aria-pressed", wahl[i] === k ? "true" : "false");
        });
      });
      klasse(wurzel, "ist-beruehrt", beruehrt);
    }

    /* ---------- Zustand ändern ---------- */
    function waehle(i, k) {
      if (i > tiefe) { return; }
      beruehrt = true;
      wahl[i] = k;
      if (i === tiefe) { tiefe = i + 1; }
      merkePfad();
      knoepfeNeu();
      pfadZeigen(true);
      if (tiefe >= 4) { angekommen(); }
    }
    function setzePfad(w) {          // ganzen Pfad auf einmal (Klick auf ein Ende)
      wahl = w.slice(); tiefe = 4; beruehrt = true;
      merkePfad(); knoepfeNeu(); pfadZeigen(true); angekommen();
    }
    function merkePfad() {
      var e;
      for (e = 1; e <= tiefe; e++) { besuchtK[e + "-" + cKnoten(wahl, e)] = true; }
    }
    function ende() { return tiefe >= 4 ? cKnoten(wahl, 4) : -1; }

    function angekommen() {
      var j = ende(), d = C_PFADE[j], meins = ++lauf;
      if (!besuchtE[j]) { besuchtE[j] = true; nBesucht++; }
      zeigeP(d[0]);
      elEtikett.textContent = d[0] < 0.05 ? "Etikett: „signifikant“" : "Etikett: „nicht signifikant“";
      elFahrten.innerHTML = "übrig: " + d[1] + " und " + d[2] + "&nbsp;Fahrten";
      elAlt.style.transform = "scaleX(" + (d[1] / 60).toFixed(3) + ")";
      elNeu.style.transform = "scaleX(" + (d[2] / 60).toFixed(3) + ")";
      klasse(info, "ist-treffer", d[0] < 0.05);
      endenNeu();
      ctx.ansagen("Dieser Pfad: p = " + cP(d[0]) + ", " + (d[0] < 0.05 ? "unter" : "nicht unter") + " 0.05. Übrig sind " + d[1] + " und " + d[2] + " Fahrten.");
      if (d[0] < 0.05 && !aufgedeckt) {
        gefunden = true;
        rand.innerHTML = ctx.text("treffer");
        klasse(rand, "ist-tipp", false);
        h.spaeter(1500, function () { if (meins === lauf && !aufgedeckt) { aufdecken(); } });
      } else if (!aufgedeckt && !gefunden) {
        rand.innerHTML = ctx.text(nBesucht >= 4 ? "tipp" : "weiter");
        klasse(rand, "ist-tipp", nBesucht >= 4);
      }
    }
    function zeigeP(p) {
      if (stoppP) { stoppP(); stoppP = null; }
      var von = pGezeigt === null ? 0.5 : pGezeigt;
      pGezeigt = p;
      function setze(v) {
        elP.textContent = v;
        if (G && G.blaseText) { G.blaseText.textContent = "p = " + v; }
      }
      stoppP = h.animiere(420, h.weich, function (t) { setze(cP(von + (p - von) * t)); }, function () { setze(cP(p)); });
      if (h.ruhig()) { setze(cP(p)); }
    }

    function aufdecken() {
      if (aufgedeckt) { return; }
      aufgedeckt = true;
      var meins = ++lauf, ruhig = h.ruhig();
      knoepfeNeu();
      klasse(wurzel, "ist-aufgedeckt", true);
      if (G) {
        // Äste wachsen Ebene für Ebene, dann gehen die Enden von links nach rechts auf
        G.aeste.forEach(function (a) {
          a.el.style.transitionDelay = (ruhig ? 0 : (a.ebene - 1) * 260) + "ms";
          klasse(a.el, "ist-da", true);
        });
        G.enden.forEach(function (e, j) {
          e.innen.style.transitionDelay = (ruhig ? 0 : 1000 + j * 32) + "ms";
          if (e.text) { e.text.style.transitionDelay = (ruhig ? 0 : 1100 + j * 32) + "ms"; }
        });
        endenNeu();
      }
      function fertig() {
        if (meins !== lauf) { return; }
        rand.innerHTML = ctx.text("alle");
        klasse(rand, "ist-tipp", false);
        klasse(rand, "ist-alle", true);
        ctx.ansagen("Alle 24 Enden sind aufgedeckt. 2 davon liegen unter 0.05.");
        ctx.erreicht();
        if (G) {
          G.aeste.forEach(function (a) { a.el.style.transitionDelay = ""; });
          G.enden.forEach(function (e) { e.innen.style.transitionDelay = ""; if (e.text) { e.text.style.transitionDelay = ""; } });
        }
      }
      if (ruhig) { fertig(); } else { h.spaeter(2100, fertig); }
    }

    /* ---------- Zeichnung ---------- */
    h.flaeche(garten, function (svg, b, hh) {
      leeren(svg);
      var schmal = ctx.schmal();
      klasseDanach(wurzel, "ist-schmal", schmal);
      klasseDanach(wurzel, "ist-eng", !schmal && b < 800);
      if (!(b > 40 && hh > 40)) { G = null; return; }
      var rd = schmal ? 9 : 24, cx = b / 2;
      var schritt = (b - 2 * rd) / 24, r = schmal ? 4.5 : 7;
      var eng = !schmal && schritt < 33;          // Zahlen passen nicht nebeneinander: zwei Reihen
      var blaseAb = eng ? 47 : 34;                // so weit sitzt die Blase über dem Ende
      var yEnde = r + blaseAb + 17, yFuss = hh - 2, y0 = hh - (schmal ? 26 : 30);
      var d = (y0 - yEnde) / 4;
      var pos = [], e, j, n;
      for (e = 0; e <= 4; e++) {
        pos[e] = []; n = C_ANZAHL[e];
        for (j = 0; j < n; j++) {
          var mitte = rd + (j + 0.5) * (b - 2 * rd) / n;
          pos[e][j] = { x: cx + (mitte - cx) * C_SPREIZ[e], y: y0 - e * d };
        }
      }
      G = { pos: pos, aeste: [], ast: {}, enden: [], knospen: [], schmal: schmal, eng: eng };
      var gAeste = h.sv("g", { "class": "w2-c__aeste" }, svg);
      var gPfad = h.sv("g", { "class": "w2-c__pfad" }, svg);
      var gEnden = h.sv("g", { "class": "w2-c__enden" }, svg);
      G.gKnospen = h.sv("g", { "class": "w2-c__knospen" }, svg);
      var gBlase = h.sv("g", { "class": "w2-c__blase", "aria-hidden": "true" }, svg);

      // Stamm
      h.sv("path", { "class": "w2-c__stamm", d: "M" + cx + " " + yFuss + "L" + cx + " " + y0 }, gAeste);

      for (e = 1; e <= 4; e++) {
        for (j = 0; j < C_ANZAHL[e]; j++) {
          var p0 = pos[e - 1][cEltern(e, j)], p1 = pos[e][j];
          var dd = "M" + p0.x.toFixed(1) + " " + p0.y.toFixed(1) + "C" + p0.x.toFixed(1) + " " + (p0.y - d * 0.55).toFixed(1) +
            " " + p1.x.toFixed(1) + " " + (p1.y + d * 0.6).toFixed(1) + " " + p1.x.toFixed(1) + " " + p1.y.toFixed(1);
          var a = { ebene: e, j: j, d: dd, el: h.sv("path", { "class": "w2-c__ast", d: dd, pathLength: 1 }, gAeste) };
          a.aktiv = h.sv("path", { "class": "w2-c__ast w2-c__ast--aktiv", d: dd, pathLength: 1 }, gPfad);
          G.aeste.push(a); G.ast[e + "-" + j] = a;
        }
      }
      h.sv("circle", { "class": "w2-c__start", cx: cx, cy: y0, r: 5 }, gPfad);
      // Enden: von Anfang an als blasse Punkte zu sehen, die Zahl erst nach dem Besuch
      for (j = 0; j < 24; j++) {
        var pe = pos[4][j], treffer = C_PFADE[j][0] < 0.05;
        h.sv("circle", { "class": "w2-c__geist", cx: pe.x.toFixed(1), cy: pe.y.toFixed(1), r: schmal ? 2.5 : 3.5 }, gAeste);
        var g = h.sv("g", { "class": "w2-c__ende" + (treffer ? " w2-c__ende--treffer" : ""), transform: "translate(" + pe.x.toFixed(1) + " " + pe.y.toFixed(1) + ")" }, gEnden);
        var innen = h.sv("g", { "class": "w2-c__endeinnen" }, g);
        if (treffer) { h.sv("circle", { "class": "w2-c__schein", r: r + 6 }, innen); }
        h.sv("circle", { "class": "w2-c__punkt", r: r }, innen);
        var tippfeld = h.sv("circle", { "class": "w2-c__tipp", r: Math.max(r + 3, Math.min(schritt / 2, 14)) }, g);
        var text = null;
        if (!schmal || treffer) {
          text = h.sv("text", { "class": "w2-c__zahl", x: pe.x.toFixed(1), y: (pe.y - r - (eng && j % 2 ? 20 : 7)).toFixed(1), "text-anchor": "middle" }, gEnden);
          text.textContent = cP(C_PFADE[j][0]);
        }
        (function (jj) {
          tippfeld.addEventListener("click", function () {
            if (!aufgedeckt) { return; }
            schau++;
            setzePfad([Math.floor(jj / 12), Math.floor(jj / 6) % 2, Math.floor(jj / 3) % 2, jj % 3]);
          });
        })(j);
        G.enden.push({ g: g, innen: innen, text: text });
      }
      // Blase am aktuellen Ende
      G.blase = gBlase;
      var blaseInnen = h.sv("g", { "class": "w2-c__blaseinnen" }, gBlase);
      h.sv("rect", { "class": "w2-c__blasefeld", x: -45, y: -13, width: 90, height: 26, rx: 13 }, blaseInnen);
      G.blaseZipfel = h.sv("path", { "class": "w2-c__blasezipfel", d: "M-5 12.5L0 " + (blaseAb - 3) + "L5 12.5Z" }, blaseInnen);
      G.blaseText = h.sv("text", { "class": "w2-c__blasetext", x: 0, y: 4.5, "text-anchor": "middle" }, blaseInnen);
      G.blaseText.textContent = pGezeigt === null ? "" : "p = " + cP(pGezeigt);
      G.b = b; G.r = r; G.blaseAb = blaseAb;
      pfadZeigen(false);
      endenNeu(true);
    });

    function pfadZeigen(bewegt) {
      if (!G) { return; }
      var e, j, auf = {};
      for (e = 1; e <= tiefe; e++) { auf[e + "-" + cKnoten(wahl, e)] = true; }
      G.aeste.forEach(function (a) {
        var k = a.ebene + "-" + a.j;
        if (!bewegt) { a.aktiv.style.transition = "none"; a.el.style.transition = "none"; }
        klasse(a.aktiv, "ist-da", !!auf[k]);
        if (besuchtK[k] || aufgedeckt) { klasse(a.el, "ist-da", true); }
        if (!bewegt) { a.aktiv.getBoundingClientRect(); a.aktiv.style.transition = ""; a.el.style.transition = ""; }
      });
      // Knospen: die nächsten Abzweigungen an der Spitze
      leeren(G.gKnospen); G.knospen = [];
      if (tiefe < 4) {
        var n = C_FRAGEN[tiefe].wahl.length, basis = cKnoten(wahl, tiefe) * n;
        for (j = 0; j < n; j++) {
          (function (k, i) {
            var a = G.ast[(i + 1) + "-" + (basis + k)], p = G.pos[i + 1][basis + k];
            var g = h.sv("g", { "class": "w2-c__knospe", "aria-hidden": "true" }, G.gKnospen);
            h.sv("path", { "class": "w2-c__trieb", d: a.d }, g);
            var kopf = h.sv("g", { transform: "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ")" }, g);
            var puls = h.sv("g", { "class": "w2-c__knospepuls" }, kopf);
            h.sv("circle", { "class": "w2-c__knospering", r: G.schmal ? 7 : 9 }, puls);
            h.sv("path", { "class": "w2-c__knospeplus", d: "M-3.5 0H3.5M0 -3.5V3.5" }, puls);
            h.sv("circle", { "class": "w2-c__tipp", r: G.schmal && i === 3 ? 7 : 16 }, kopf);
            g.addEventListener("click", function () { schau++; waehle(i, k); });
            G.knospen[k] = g;
          })(j, tiefe);
        }
      }
    }
    function knospeZeigen(i, k, an) {
      if (G && i === tiefe && G.knospen[k]) { klasse(G.knospen[k], "ist-gemeint", an); }
    }
    function endenNeu(sofort) {
      if (!G) { return; }
      var jetzt = ende();
      G.enden.forEach(function (en, j) {
        var da = aufgedeckt || !!besuchtE[j];
        if (sofort) { en.innen.style.transition = "none"; }
        klasse(en.g, "ist-da", da);
        klasse(en.g, "ist-besucht", !!besuchtE[j]);
        klasse(en.g, "ist-jetzt", j === jetzt);
        klasse(en.g, "ist-wahl", aufgedeckt);
        if (en.text) {
          klasse(en.text, "ist-da", da && j !== jetzt);
          klasse(en.text, "ist-treffer", C_PFADE[j][0] < 0.05);
        }
        if (sofort) { en.innen.getBoundingClientRect(); en.innen.style.transition = ""; }
      });
      if (jetzt >= 0) {
        var p = G.pos[4][jetzt], bx = h.begrenzen(p.x, 47, G.b - 47);
        G.blase.setAttribute("transform", "translate(" + bx.toFixed(1) + " " + (p.y - G.r - G.blaseAb).toFixed(1) + ")");
        G.blaseZipfel.setAttribute("transform", "translate(" + (p.x - bx).toFixed(1) + " 0)");
        klasse(G.blase, "ist-treffer", C_PFADE[jetzt][0] < 0.05);
        if (!sofort) {              // neu aufgehen lassen
          klasse(G.blase, "ist-da", false);
          G.blase.getBoundingClientRect();
        }
        klasse(G.blase, "ist-da", true);
      } else {
        klasse(G.blase, "ist-da", false);
      }
    }

    knoepfeNeu();

    function vorfuehren() {
      var meins = ++schau, i = 0;
      lauf++;
      wahl = [null, null, null, null]; tiefe = 0;
      knoepfeNeu(); pfadZeigen(false); endenNeu(true);
      function schritt() {
        if (meins !== schau) { return; }
        waehle(i, C_TEAM[i]);
        i++;
        if (i < 4) { h.spaeter(520, schritt); }
      }
      if (h.ruhig()) { while (i < 4) { waehle(i, C_TEAM[i]); i++; } aufdecken(); } else { h.spaeter(250, schritt); }
    }

    return {
      zeig: function () {
        if (aufgedeckt) {
          schau++;
          setzePfad(C_TEAM);
          ctx.erreicht();
          return;
        }
        vorfuehren();
      },
      verlassen: function () {
        // eine laufende Vorführung oder wartende Aufdeckung nicht halb stehen lassen
        schau++;
        if (gefunden && !aufgedeckt) { aufdecken(); }
      },
      bild: function () {
        var s = h.sv("svg", { viewBox: "0 0 120 80", "class": "w2-c__bild" });
        var xs = [12, 28, 44, 60, 76, 92, 108], i;
        h.sv("path", { "class": "w2-c__bildast", d: "M60 78V62" }, s);
        for (i = 0; i < xs.length; i++) {
          h.sv("path", { "class": "w2-c__bildast", d: "M60 62C60 44 " + xs[i] + " 46 " + xs[i] + " 24" }, s);
          h.sv("circle", { "class": i === 2 || i === 5 ? "w2-c__bildtreffer" : "w2-c__bildende", cx: xs[i], cy: 20, r: i === 2 || i === 5 ? 6 : 4 }, s);
        }
        return s;
      }
    };
  });
  /* =====================================================================
     Station F: Der Satz im Bericht (Kapitel 5)
     ===================================================================== */

  /* Zahlen wie in Kapitel 5: Standardabweichung 8 Minuten, halbe Breite des 95-%-Intervalls = 1,96 * 8 / Wurzel(n).
     Start: Messwert 2,6 und halbe Breite 2,5 (40 Fahrten: 2,48), Intervall 0,1 bis 5,1: Das linke Ende
     liegt klar zwischen null und der Mindestwirkung, nicht genau auf der Null. 1,5 entspricht 110 Fahrten (Kapitel 4),
     3,5 entspricht 20 Fahrten, 0,7 entspricht 500 Fahrten. Mit Python nachgerechnet.
     Die Lage wird an den gezeigten, auf eine Stelle gerundeten Grenzen bestimmt: So passen Zahl und Urteil zusammen. */
  var F_SD = 8, F_MIND = 1, F_VON = -3, F_BIS = 9;
  var F_M = [1, 5], F_HB = [0.7, 3.5];
  var F_ORDNUNG = ["a2", "b1", "c3", "a1", "c1", "b2", "c4", "c2"];   // gemischt, bei jedem Besuch gleich
  var F_PLATZ = { a: "Zahl", b: "Spanne", c: "Maßstab" };

  function fRund(x) { var r = Math.round(x * 10) / 10; return r === 0 ? 0 : r; }
  function fLage(m, hb) {
    var lo = fRund(fRund(m) - fRund(hb));
    return lo >= F_MIND ? "ueber" : (lo >= 0 ? "zwischen" : "unternull");
  }
  function fFahrten(hb) {
    var n = Math.pow(1.96 * F_SD / hb, 2);
    return n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10;
  }
  var F_PASST = {
    a1: function () { return true; }, a2: function () { return false; },
    b1: function () { return true; }, b2: function () { return false; },
    c1: function (l) { return l === "ueber"; },
    c2: function (l) { return l === "zwischen"; },
    c3: function (l) { return l === "unternull"; },
    c4: function () { return false; }
  };

  WSP.station("w02-f", function (ctx) {
    var wurzel = h.el("div", "w2-f");
    var skalaEl = h.el("div", "w2-f__skala");
    var unten = h.el("div", "w2-f__unten");
    var bericht = h.el("div", "w2-f__bericht");
    var kasten = h.el("div", "w2-f__kasten");
    wurzel.appendChild(skalaEl); wurzel.appendChild(unten);
    unten.appendChild(bericht); unten.appendChild(kasten);
    ctx.buehne.appendChild(wurzel);

    var m = 2.6, hb = 2.5;          // Messwert und halbe Breite
    var gesetzt = { a: null, b: null, c: null };
    var zuletzt = null;             // zuletzt gesetzter Baustein
    var ersteLage = null, fertig = false, beruehrt = false;
    var schau = 0, stoppLauf = null, letztesEnde = 0;
    var S = null;                   // Elemente und Skala der aktuellen Zeichnung

    /* ---------- Bausteine aus der .qmd lesen: **Kurzform** Satz *Hinweis* ---------- */
    var steine = {};
    F_ORDNUNG.forEach(function (id) {
      var t = h.el("div", "", ctx.text(id)), st = t.querySelector("strong"), em = t.querySelector("em");
      // nur der Text: Begriffsmarken des Glossars gehören nicht in Knöpfe
      var kurz = st ? st.textContent : id, hinweis = em ? em.textContent : "";
      if (st) { st.parentNode.removeChild(st); }
      if (em) { em.parentNode.removeChild(em); }
      steine[id] = { id: id, platz: id.charAt(0), kurz: kurz, satz: t.textContent.replace(/^\s+|\s+$/g, ""), hinweis: hinweis };
    });
    function fuellen(html) {
      var lo = fRund(fRund(m) - fRund(hb)), hi = fRund(fRund(m) + fRund(hb));
      return html.replace(/%m%/g, h.zahl(fRund(m), 1)).replace(/%lo%/g, h.zahl(lo, 1)).replace(/%hi%/g, h.zahl(hi, 1));
    }

    /* ---------- Bericht ---------- */
    bericht.appendChild(h.el("span", "w2-f__kopf", "Bericht an den Vorstand"));
    var zeilen = {};
    ["a", "b", "c"].forEach(function (pl) {
      var z = h.el("div", "w2-f__zeile w2-f__zeile--" + pl);
      var satz = h.el("button", "w2-f__satz ist-leer", F_PLATZ[pl]);
      satz.type = "button"; satz.disabled = true;
      var marke = h.el("span", "w2-f__marke");
      z.appendChild(satz); z.appendChild(marke);
      bericht.appendChild(z);
      satz.addEventListener("click", function () { if (gesetzt[pl]) { schau++; nimm(pl); } });
      zeilen[pl] = { z: z, satz: satz, marke: marke, urteil: null };
    });
    var hinweis = h.el("div", "w2-f__hinweis");
    bericht.appendChild(hinweis);

    /* ---------- Baukasten ---------- */
    kasten.appendChild(h.el("span", "w2-f__kopf", "Bausteine"));
    var reihe = h.el("div", "w2-f__steine");
    kasten.appendChild(reihe);
    F_ORDNUNG.forEach(function (id) {
      var s = steine[id], kn = h.el("button", "w2-f__stein");
      kn.type = "button";
      kn.setAttribute("aria-pressed", "false");
      s.el = kn;
      reihe.appendChild(kn);
      kn.addEventListener("click", function (ev) {
        // der Klick gleich nach dem Loslassen gehört zum Ziehen (Tastatur: detail ist 0)
        if (ev.detail !== 0 && Date.now() - letztesEnde < 400) { return; }
        schau++;
        if (gesetzt[s.platz] === id) { nimm(s.platz); } else { setze(id); }
      });
      if (!ctx.schmal()) {
        h.ziehen(kn, {
          bezug: wurzel,
          start: function () {
            if (gesetzt[s.platz] === id) { return false; }
            schau++;
            klasse(kn, "ist-zug", true);
          },
          zug: function (p) {
            kn.style.transform = "translate(" + p.dx.toFixed(1) + "px," + p.dy.toFixed(1) + "px) rotate(-2deg)";
            klasse(bericht, "ist-ziel", ueberBericht(kn));
          },
          ende: function (p) {
            var weit = Math.abs(p.dx) + Math.abs(p.dy) > 8, drin = ueberBericht(kn);
            klasse(kn, "ist-zug", false);
            klasse(bericht, "ist-ziel", false);
            kn.style.transform = "";
            letztesEnde = Date.now();
            if (!weit || drin) { setze(id); }
          }
        });
      }
    });
    function ueberBericht(kn) {
      var a = kn.getBoundingClientRect(), b = bericht.getBoundingClientRect();
      var x = a.left + a.width / 2, y = a.top + a.height / 2;
      return x > b.left && x < b.right && y > b.top && y < b.bottom;
    }

    function setze(id) {
      var s = steine[id];
      beruehrt = true;
      gesetzt[s.platz] = id; zuletzt = id;
      var z = zeilen[s.platz];
      klasse(z.z, "ist-neu", false);
      z.z.getBoundingClientRect();
      klasse(z.z, "ist-neu", true);
      neu(true);
    }
    function nimm(pl) {
      if (zuletzt === gesetzt[pl]) { zuletzt = null; }
      gesetzt[pl] = null;
      neu(true);
    }

    /* ---------- alles nach dem Zustand richten ---------- */
    function neu(ansage) {
      var lage = fLage(m, hb), alle = true, stoert = null;
      F_ORDNUNG.forEach(function (id) {
        var s = steine[id], an = gesetzt[s.platz] === id, kurz = fuellen(s.kurz);
        if (s.gezeigt !== kurz) { s.el.textContent = kurz; s.gezeigt = kurz; }
        s.el.setAttribute("aria-pressed", an ? "true" : "false");
        klasse(s.el, "ist-gesetzt", an);
      });
      ["a", "b", "c"].forEach(function (pl) {
        var z = zeilen[pl], id = gesetzt[pl];
        if (!id) {
          alle = false;
          z.satz.textContent = F_PLATZ[pl]; z.satz.disabled = true;
          z.satz.removeAttribute("aria-label");
          klasse(z.satz, "ist-leer", true);
          klasse(z.z, "ist-passt", false); klasse(z.z, "ist-nicht", false);
          if (z.urteil !== null) { leeren(z.marke); z.urteil = null; }
          return;
        }
        var passt = F_PASST[id](lage);
        z.satz.textContent = fuellen(steine[id].satz); z.satz.disabled = false;
        z.satz.setAttribute("aria-label", z.satz.textContent + " (" + (passt ? "passt" : "passt nicht ganz") + "). Antippen nimmt den Baustein zurück.");
        klasse(z.satz, "ist-leer", false);
        klasse(z.z, "ist-passt", passt); klasse(z.z, "ist-nicht", !passt);
        if (z.urteil !== passt) {
          leeren(z.marke);
          var u = h.urteil(passt, passt ? "Passt" : "Passt nicht ganz");
          if (typeof u === "string") { z.marke.innerHTML = u; } else if (u) { z.marke.appendChild(u); }
          z.urteil = passt;
        }
        if (!passt) { alle = false; if (!stoert || id === zuletzt) { stoert = id; } }
      });
      var art = stoert ? "nicht" : (alle ? "passt" : "offen");
      var etwas = !!(gesetzt.a || gesetzt.b || gesetzt.c);
      var schluessel = art + (stoert || "") + (etwas ? "1" : "0");
      if (hinweis.getAttribute("data-art") !== schluessel) {
        hinweis.setAttribute("data-art", schluessel);
        hinweis.className = "w2-f__hinweis w2-f__hinweis--" + art;
        if (stoert) { hinweis.textContent = steine[stoert].hinweis; } else { hinweis.innerHTML = ctx.text(alle ? "passt" : (etwas ? "weiter" : "start")); }
        if (ansage && art !== "offen") { ctx.ansagen(hinweis.textContent); }
      }
      klasse(bericht, "ist-rund", alle);
      klasse(wurzel, "ist-beruehrt", beruehrt);
      if (alle) {
        if (ersteLage === null) {
          ersteLage = lage;
          ctx.auftrag(ctx.text("auftrag2"));
        } else if (lage !== ersteLage && !fertig) {
          fertig = true;
          ctx.erreicht();
        }
      }
      lageZeigen();
    }

    /* ---------- Skala ---------- */
    var skala = h.flaeche(skalaEl, function (svg, b, hh) {
      leeren(svg);
      klasseDanach(wurzel, "ist-eng", !ctx.schmal() && b < 800);
      if (!(b > 40 && hh > 40)) { S = null; return; }
      var li = 18, re = 18, X = h.skala(F_VON, F_BIS, li, b - re);
      var yA = hh - 36, yB = Math.round(24 + (yA - 24) * 0.42), v;
      S = { X: X, b: b, yB: yB, pxJe: X(1) - X(0) };
      h.sv("rect", { "class": "w2-f__zone", x: 0, y: 4, width: X(F_MIND), height: yA - 4, rx: 6 }, svg);
      h.sv("line", { "class": "w2-f__null", x1: X(0), y1: 6, x2: X(0), y2: yA }, svg);
      h.sv("line", { "class": "w2-f__mind", x1: X(F_MIND), y1: 4, x2: X(F_MIND), y2: yA }, svg);
      var t0 = h.sv("text", { "class": "w2-f__marke0", x: X(0) - 7, y: 18, "text-anchor": "end" }, svg);
      t0.textContent = "keine Wirkung";
      var t1 = h.sv("text", { "class": "w2-f__marke1", x: X(F_MIND) + 7, y: 18 }, svg);
      t1.textContent = b < 420 ? "Mindestwirkung" : "Mindestwirkung: 1 Minute";
      // Achse
      h.sv("line", { "class": "w2-f__achse", x1: X(F_VON), y1: yA, x2: X(F_BIS), y2: yA }, svg);
      for (v = F_VON; v <= F_BIS; v++) {
        h.sv("line", { "class": "w2-f__achse", x1: X(v), y1: yA, x2: X(v), y2: yA + 5 }, svg);
        var tz = h.sv("text", { "class": "w2-f__tick" + (v === 0 || v === 1 ? " w2-f__tick--fest" : ""), x: X(v), y: yA + 18, "text-anchor": "middle" }, svg);
        tz.textContent = h.zahl(v, 0);
      }
      var ta = h.sv("text", { "class": "w2-f__achstitel", x: X((F_VON + F_BIS) / 2), y: yA + 33, "text-anchor": "middle" }, svg);
      ta.textContent = "Eingesparte Minuten je Fahrt";

      // Intervall
      var gI = h.sv("g", { "class": "w2-f__intervall" }, svg);
      S.balken = h.sv("rect", { "class": "w2-f__balken", y: yB - 7, height: 14, rx: 7 }, gI);
      S.mess = h.sv("line", { "class": "w2-f__mess", y1: yB - 14, y2: yB + 14 }, gI);
      S.lo = h.sv("text", { "class": "w2-f__grenze", y: yB - 17, "text-anchor": "middle" }, gI);
      S.hi = h.sv("text", { "class": "w2-f__grenze", y: yB - 17, "text-anchor": "middle" }, gI);
      /* Beschriftung fest rechts der Mindestwirkung, bündig mit dem Ende der Achse: So kreuzt sie
         keine Linie und springt beim Bedienen nicht. Die Fassung richtet sich nach dem längsten
         möglichen Text (Messwert 5,0, 500 Fahrten), gemessen beim Zeichnen. */
      S.unter = h.sv("text", { "class": "w2-f__unter", x: (b - re).toFixed(1), y: yB + 37, "text-anchor": "end" }, gI);
      var platz = b - re - X(F_MIND) - 10;
      S.unterArt = 2;
      while (S.unterArt > 0 && textBreite(S.unter, unterText(S.unterArt, F_M[1], F_HB[0])) > platz) { S.unterArt--; }
      S.koerper = h.sv("rect", { "class": "w2-f__koerper", y: yB - 16, height: 32 }, gI);
      S.gL = h.sv("g", { "class": "w2-f__griff" }, gI);
      S.gR = h.sv("g", { "class": "w2-f__griff" }, gI);
      [S.gL, S.gR].forEach(function (g) {
        h.sv("circle", { "class": "w2-f__grifffeld", r: 20, cy: yB }, g);
        h.sv("circle", { "class": "wsp-griff w2-f__griffpunkt", r: 9, cy: yB }, g);
        h.sv("path", { "class": "w2-f__griffpfeil", d: "M-2 " + (yB - 3.5) + "L-5 " + yB + "L-2 " + (yB + 3.5) + "M2 " + (yB - 3.5) + "L5 " + yB + "L2 " + (yB + 3.5) }, g);
      });

      var m0 = 0;
      function hand() { schau++; if (stoppLauf) { stoppLauf(); stoppLauf = null; } beruehrt = true; }
      h.ziehen(S.koerper, {
        bezug: svg,
        start: function () { hand(); m0 = m; klasse(wurzel, "ist-zug", true); },
        zug: function (p) { m = h.begrenzen(m0 + p.dx / S.pxJe, F_M[0], F_M[1]); neu(false); },
        ende: function () { m = fRund(m); klasse(wurzel, "ist-zug", false); neu(true); }
      });
      h.griff(S.koerper, {
        name: "Messwert verschieben", min: F_M[0], max: F_M[1], schritt: 0.1, grob: 0.5,
        wert: function () { return fRund(m); },
        setzen: function (w) { hand(); m = fRund(h.begrenzen(w, F_M[0], F_M[1])); neu(true); },
        text: function () { return grenzText(); }
      });
      [[S.gL, -1, "Linkes Ende: Breite des Intervalls"], [S.gR, 1, "Rechtes Ende: Breite des Intervalls"]].forEach(function (e) {
        h.ziehen(e[0], {
          bezug: svg,
          start: function () { hand(); klasse(wurzel, "ist-zug", true); },
          zug: function (p) { hb = h.begrenzen(e[1] * (S.X.zurueck(p.x) - m), F_HB[0], F_HB[1]); neu(false); },
          ende: function () { hb = fRund(hb); klasse(wurzel, "ist-zug", false); neu(true); }
        });
        h.griff(e[0], {
          // Wert des Schiebers ist die Lage des Endes relativ zum Messwert: Pfeil rechts schiebt jedes Ende nach rechts
          name: e[2], min: e[1] < 0 ? -F_HB[1] : F_HB[0], max: e[1] < 0 ? -F_HB[0] : F_HB[1], schritt: 0.1, grob: 0.5,
          wert: function () { return e[1] * fRund(hb); },
          setzen: function (w) { hand(); hb = fRund(h.begrenzen(e[1] * w, F_HB[0], F_HB[1])); neu(true); },
          text: function () { return grenzText(); }
        });
      });
      lageZeigen();
    });
    /* Die Fassung der Beschriftung wird an der Schrift gemessen: Kommt die Schrift erst nach dem
       ersten Zeichnen, wird einmal neu gezeichnet. */
    if (document.fonts && document.fonts.status !== "loaded" && document.fonts.ready) {
      document.fonts.ready.then(function () { skala.neu(); });
    }
    /* Beschriftung unter dem Intervall in drei Längen: mit Messwert, ohne, ganz kurz */
    function unterText(art, mw, hbw) {
      var n = h.zahl(fFahrten(fRund(hbw)), 0);
      if (art === 0) { return "Breite wie bei " + n + " Fahrten"; }
      return (art === 2 ? "Messwert " + h.zahl(fRund(mw), 1) + " · " : "") + "so breit wie bei rund " + n + " Fahrten";
    }
    function textBreite(el, t) {
      var w = 0;
      el.textContent = t;
      try { w = el.getComputedTextLength(); } catch (_) { w = 0; }
      return w > 0 ? w : t.length * 7;
    }
    function grenzText() {
      return fuellen("Messwert %m%, Intervall von %lo% bis %hi% Minuten, so breit wie bei rund ") + h.zahl(fFahrten(fRund(hb)), 0) + " Fahrten";
    }
    function lageZeigen() {
      if (!S) { return; }
      var X = S.X, x0 = X(m - hb), x1 = X(m + hb), xm = X(m);
      S.balken.setAttribute("x", x0.toFixed(1)); S.balken.setAttribute("width", (x1 - x0).toFixed(1));
      S.koerper.setAttribute("x", (x0 + 12).toFixed(1)); S.koerper.setAttribute("width", Math.max(4, x1 - x0 - 24).toFixed(1));
      S.mess.setAttribute("x1", xm.toFixed(1)); S.mess.setAttribute("x2", xm.toFixed(1));
      S.gL.setAttribute("transform", "translate(" + x0.toFixed(1) + " 0)");
      S.gR.setAttribute("transform", "translate(" + x1.toFixed(1) + " 0)");
      S.lo.setAttribute("x", x0.toFixed(1)); S.hi.setAttribute("x", x1.toFixed(1));
      S.lo.textContent = fuellen("%lo%"); S.hi.textContent = fuellen("%hi%");
      S.unter.textContent = unterText(S.unterArt, m, hb);
      [S.koerper, S.gL, S.gR].forEach(function (e) { if (e.wspGriff) { e.wspGriff.neu(); } });
    }

    neu(false);

    /* ---------- Vorführung ---------- */
    function fahre(zielM, zielHb, dann) {
      var m0 = m, hb0 = hb;
      if (stoppLauf) { stoppLauf(); }
      stoppLauf = h.animiere(1100, h.weich, function (t) {
        m = m0 + (zielM - m0) * t; hb = hb0 + (zielHb - hb0) * t; neu(false);
      }, function () { stoppLauf = null; m = zielM; hb = zielHb; neu(true); if (dann) { dann(); } });
    }
    function vorfuehren() {
      var meins = ++schau, schritte = [];
      function lageStein() { var l = fLage(m, hb); return l === "ueber" ? "c1" : (l === "zwischen" ? "c2" : "c3"); }
      if (gesetzt.a !== "a1") { schritte.push(function (w) { setze("a1"); h.spaeter(550, w); }); }
      if (gesetzt.b !== "b1") { schritte.push(function (w) { setze("b1"); h.spaeter(550, w); }); }
      schritte.push(function (w) { if (gesetzt.c !== lageStein()) { setze(lageStein()); h.spaeter(900, w); } else { w(); } });
      schritte.push(function (w) {
        // an eine andere Stelle: schmaler (mehr Fahrten) oder, wenn schon alles über 1 liegt, breiter
        if (fertig) { w(); return; }
        if (ersteLage === "ueber") { fahre(2.5, 3.2, function () { h.spaeter(700, w); }); } else { fahre(2.5, 1.2, function () { h.spaeter(700, w); }); }
      });
      schritte.push(function (w) { if (gesetzt.c !== lageStein()) { setze(lageStein()); } w(); });
      var i = 0;
      (function weiter() {
        if (meins !== schau) { return; }
        if (i < schritte.length) { schritte[i++](weiter); } else if (!fertig) { fertig = true; ctx.erreicht(); }
      })();
    }

    return {
      zeig: function () { beruehrt = true; vorfuehren(); },
      verlassen: function () {
        schau++;
        if (stoppLauf) { stoppLauf(); stoppLauf = null; m = fRund(m); hb = fRund(hb); neu(false); }
      },
      bild: function () {
        var s = h.sv("svg", { viewBox: "0 0 120 80", "class": "w2-f__bild" });
        h.sv("rect", { "class": "w2-f__zone", x: 0, y: 8, width: 40, height: 50, rx: 4 }, s);
        h.sv("line", { "class": "w2-f__mind", x1: 40, y1: 8, x2: 40, y2: 58 }, s);
        h.sv("line", { "class": "w2-f__achse", x1: 4, y1: 58, x2: 116, y2: 58 }, s);
        h.sv("rect", { "class": "w2-f__balken", x: 50, y: 28, width: 54, height: 10, rx: 5 }, s);
        h.sv("line", { "class": "w2-f__mess", x1: 77, y1: 22, x2: 77, y2: 44 }, s);
        return s;
      }
    };
  });
})();
