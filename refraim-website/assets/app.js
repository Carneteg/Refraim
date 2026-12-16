/* Refraim – förhandsvisning. All data är påhittad. Inget skickas någonstans. */
(function () {
  "use strict";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function now() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ---------- styrning: åtgärder ---------- */
  var ACTIONS = [
    { id: "hamta_faktura", name: "Hämta och bifoga faktura", sys: "Ekonomi", mode: "approve" },
    { id: "spara_paket", name: "Spåra paket och skicka status", sys: "Frakt", mode: "approve" },
    { id: "skicka_kvitto", name: "Skicka kvitto", sys: "Ekonomi", mode: "approve" },
    { id: "skapa_retur", name: "Skapa retur och retursedel", sys: "Order, Frakt", mode: "approve" },
    { id: "kreditera", name: "Kreditera eller återbetala", sys: "Ekonomi", mode: "approve", money: true, limit: "500" },
    { id: "andra_avtal", name: "Ändra avtal eller abonnemang", sys: "Avtal", mode: "approve", locked: true }
  ];
  var ACT = {}; ACTIONS.forEach(function (a) { ACT[a.id] = a; });
  var LOG = [
    ["15:41", "Sara L.", "Skickade spårlänk för order #100391", "Förslag 1 av 2"],
    ["15:32", "Jonas P.", "Krediterade 249 kr på faktura 20467", "Förslag 2 av 3"]
  ];
  var newLog = -1;

  /* ---------- demo: ärenden ---------- */
  var CASES = [
    {
      id: "#51877", title: "Retur, jackan är för liten", sub: "Elin Sjöberg · via e-post", meta: "ÄRENDE #51877 · INKOMMET 15:58",
      msg: "Hej, jackan jag fick igår är för liten. Kan jag skicka tillbaka den och få pengarna tillbaka? Jag hittar inte kvittot.",
      view: [
        ["Kund", "Elin Sjöberg", "Kund sedan 2023 · privatkund"],
        ["Ordrar", "#100482 · 12 dec", "Skaljacka, storlek M · 1 299 kr"],
        ["Fakturor", "Faktura 20591", "1 299 kr · betald 12 dec"],
        ["Leveranser", "Levererad 14 dec", "Utlämnad på ombud"],
        ["Tidigare ärenden", "1 ärende", "Fråga om storlekar · löst"]
      ],
      intent: [["Vill", "returnera skaljackan, order #100482"], ["Önskar", "pengarna tillbaka"], ["Saknar", "kvittot"]],
      opts: [
        { t: "Retur med återbetalning", rec: true,
          pc: [["p", "Köpt 12 dec, inom 30 dagars ångerrätt"], ["p", "Det kunden bad om"], ["c", "Intäkten går förlorad"]],
          res: "1 299 kr betalas tillbaka när varan kommit in",
          run: [["Order", "retur skapas för #100482", "skapa_retur"], ["Frakt", "retursedel skickas till kunden", "skapa_retur"], ["Ekonomi", "kvitto 20591 bifogas i svaret", "skicka_kvitto"], ["Ekonomi", "kredit 1 299 kr bokas när varan kommit in", "kreditera"], ["CRM", "ärendet loggas på kunden", null]],
          reply: "Hej Elin,\n\ntråkigt att jackan var för liten. Vi har skapat en retur och skickat en retursedel till din e-post. Pengarna, 1 299 kr, betalas tillbaka när paketet har kommit fram till oss. Kvittot finns bifogat.\n\nMvh Sara" },
        { t: "Byt till storlek L", rec: false,
          pc: [["p", "Storlek L finns i lager"], ["p", "Byte är gratis enligt era villkor"], ["c", "Kunden bad om pengarna tillbaka"]],
          res: "Ingen återbetalning, ny jacka skickas i dag",
          run: [["Lager", "storlek L reserveras", null], ["Order", "byte skapas utan kostnad", "skapa_retur"], ["Frakt", "retursedel för storlek M skickas", "skapa_retur"], ["CRM", "ärendet loggas på kunden", null]],
          reply: "Hej Elin,\n\ntråkigt att jackan var för liten. Vi skickar en jacka i storlek L i dag, utan kostnad, och en retursedel för den du har. Vill du hellre ha pengarna tillbaka löser vi det också. Kvittot finns bifogat.\n\nMvh Sara" },
        { t: "Återbetala direkt, före returen", rec: false,
          pc: [["p", "Trogen kund: 7 ordrar, 0 returer"], ["p", "Kunden får pengarna i dag"], ["c", "Pengarna går ut innan jackan är tillbaka"]],
          res: "1 299 kr betalas tillbaka i dag, jackan kommer i retur",
          run: [["Order", "retur skapas för #100482", "skapa_retur"], ["Frakt", "retursedel skickas till kunden", "skapa_retur"], ["Ekonomi", "kredit 1 299 kr bokas i dag", "kreditera"], ["CRM", "ärendet loggas på kunden", null]],
          reply: "Hej Elin,\n\nvi har skapat en retur och skickat en retursedel till din e-post. Eftersom du är en trogen kund betalar vi tillbaka 1 299 kr redan i dag, du behöver inte vänta tills paketet har kommit fram. Kvittot finns bifogat.\n\nMvh Sara" }
      ]
    },
    {
      id: "#48213", title: "Dubbeldebitering i november", sub: "Exempelbolaget AB · via e-post", meta: "ÄRENDE #48213 · INKOMMET 09:12",
      msg: "Hej, vi har fått två fakturor för november med samma belopp. Kan ni kreditera den ena? Vi vill gärna ha en ny faktura som stämmer.",
      view: [
        ["Kund", "Exempelbolaget AB", "Avtal Bas · 40 användare"],
        ["Ordrar", "Abonnemang", "Förnyas månadsvis"],
        ["Fakturor", "20480 och 20511", "Båda 4 800 kr · november"],
        ["Leveranser", "Ingen leverans", "Digital tjänst"],
        ["Tidigare ärenden", "2 ärenden", "Senast: ny kontaktperson"]
      ],
      intent: [["Vill", "kreditera en av två fakturor för november"], ["Önskar", "en korrekt faktura"], ["Rör", "pengar, 4 800 kr"]],
      opts: [
        { t: "Kreditera faktura 20511", rec: true,
          pc: [["p", "Dubbel debitering bekräftad i ekonomisystemet"], ["p", "Det kunden bad om"]],
          res: "Kreditfaktura på 4 800 kr skickas",
          run: [["Ekonomi", "kreditfaktura 4 800 kr skapas för 20511", "kreditera"], ["Ekonomi", "kreditfakturan skickas till kunden", "skicka_kvitto"], ["CRM", "ärendet loggas på kunden", null]],
          reply: "Hej,\n\ntack för att ni hörde av er. Faktura 20511 var en dubbeldebitering. Vi har krediterat den och skickat kreditfakturan till er. Faktura 20480 gäller för november.\n\nMvh Sara" },
        { t: "Dra av på nästa faktura", rec: false,
          pc: [["p", "Ingen ny transaktion nu"], ["c", "Kunden väntar till nästa månad"]],
          res: "4 800 kr dras av på decemberfakturan",
          run: [["Ekonomi", "avdrag 4 800 kr läggs på nästa faktura", "kreditera"], ["CRM", "ärendet loggas på kunden", null]],
          reply: "Hej,\n\nfaktura 20511 var en dubbeldebitering. Vi drar av 4 800 kr på er faktura för december, så ni behöver inte göra något.\n\nMvh Sara" }
      ]
    },
    {
      id: "#51880", title: "Var är mitt paket?", sub: "Omar Haddad · via e-post", meta: "ÄRENDE #51880 · INKOMMET 16:02", auto: true,
      msg: "Hej, jag beställde en ryggsäck i måndags. Var är paketet?"
    }
  ];

  var STEPS = ["Samlar kundens bild", "Tolkar frågan", "Föreslår åtgärder", "Skriver svar", "Du klickar Utför"];

  function freshCase() { return { step: 1, sel: null, typed: {}, editing: false, replyText: {}, run: null, runIdx: -1, reject: false }; }
  var ci = 0, S = freshCase(), solved = {}, timers = [];
  function clear() { timers.forEach(clearTimeout); timers = []; }

  function modeTag(aid) {
    if (!aid) return "";
    var a = ACT[aid];
    if (a.mode === "auto") return '<span class="mode auto">' + (a.money ? "Automatisk upp till " + a.limit + " kr" : "Automatisk") + "</span>";
    return '<span class="mode">Kräver godkännande</span>';
  }

  function initDemo() {
    var root = $("[data-demo]"); if (!root) return;
    var q = $("[data-queue]", root), stepsEl = $("[data-steps]", root), stage = $("[data-stage]", root), nav = $("[data-nav]", root);

    function drawQueue() {
      q.innerHTML = CASES.map(function (c, i) {
        var st = solved[i] ? '<span class="q-st done">Utfört</span>' : c.auto && ACT.spara_paket.mode === "auto" ? '<span class="q-st done">Automatiskt</span>' : '<span class="q-st">Väntar</span>';
        return '<li><button type="button" class="q-item" data-case="' + i + '"' + (i === ci ? ' aria-current="true"' : "") + '><span class="q-id">' + esc(c.id) + '</span><span class="q-t">' + esc(c.title) + '</span><span class="q-s">' + esc(c.sub) + "</span>" + st + "</button></li>";
      }).join("");
    }

    function drawSteps() {
      var c = CASES[ci];
      if (c.auto) { stepsEl.hidden = true; return; }
      stepsEl.hidden = false;
      stepsEl.innerHTML = STEPS.map(function (t, i) {
        var n = i + 1, cls = n < S.step || (n === 5 && S.run === "done") ? "done" : "";
        return '<li><button type="button" class="step-b ' + cls + '" data-step="' + n + '"' + (n === S.step ? ' aria-current="step"' : "") + '><span class="s-n">' + (cls ? "✓ " : "") + "Steg " + n + '</span><span class="s-t">' + t + "</span></button></li>";
      }).join("");
    }

    function head(c) {
      return '<div class="case-h"><h3 class="case-t">' + esc(c.title) + '</h3><span class="case-meta">' + esc(c.meta) + '</span></div><p class="msg"><span class="msg-from">' + esc(c.sub.split(" · ")[0]) + " skriver</span>" + esc(c.msg) + "</p>";
    }
    function blk(n, title, side, body) {
      return '<div class="blk cur"><div class="blk-h"><span class="blk-n">' + n + '</span><span class="blk-t">' + title + "</span>" + (side ? '<span class="blk-s">' + side + "</span>" : "") + "</div>" + body + "</div>";
    }

    function drawAuto(c) {
      var auto = ACT.spara_paket.mode === "auto", done = solved[ci];
      var h = head(c);
      var rows = [["Frakt", "spårning hämtas: paketet är på väg, väntas i morgon"], ["Ärendesystem", "svar med spårlänk skickas till kunden"], ["CRM", "ärendet loggas på kunden"]];
      var isDone = auto || done;
      h += blk("✓", auto ? "Löst automatiskt" : done ? "Utfört" : "Återkommande åtgärd", modeTag("spara_paket"),
        '<p style="margin-bottom:10px;font-size:15px;color:#30363D">' + (auto ? "Ni har ställt in Spåra paket som Automatisk. Lagret hanterade ärendet utan att någon behövde klicka." : "Spåra paket kräver godkännande i er inställning. Ställ om den under Styrning för att låta den köras automatiskt.") + "</p>" +
        '<ul class="run">' + rows.map(function (r) { return '<li class="' + (isDone ? "ok" : "") + '"><span class="dot"></span><span class="sys">' + r[0] + '</span><span class="act">' + r[1] + '</span><span class="st">' + (isDone ? "klart" : "väntar") + "</span></li>"; }).join("") + "</ul>");
      stage.innerHTML = h;
      nav.innerHTML = isDone ? '<a class="btn btn-line" href="#styrning">Ändra i Styrning</a><button type="button" class="btn btn-amb" data-go-case="0">Prova returärendet</button>'
        : '<button type="button" class="btn btn-amb" data-auto-ok>Utför</button><a class="btn btn-line" href="#styrning">Ändra i Styrning</a>';
    }

    function draw() {
      var c = CASES[ci];
      drawQueue(); drawSteps();
      if (c.auto) return drawAuto(c);
      if (S.sel === null) S.sel = c.opts.reduce(function (a, o, i) { return o.rec ? i : a; }, 0);
      var o = c.opts[S.sel], h = head(c), lock = !!S.run;
      if (S.step === 1) {
        h += blk(1, "Lagret samlar kundens hela bild", "Från 5 system", '<div class="view">' + c.view.map(function (v) { return '<div class="vc"><span class="vc-k">' + esc(v[0]) + '</span><span class="vc-v">' + esc(v[1]) + '</span><span class="vc-d">' + esc(v[2]) + "</span></div>"; }).join("") + "</div>");
      } else if (S.step === 2) {
        h += blk(2, "AI tolkar frågan", '<span class="ai-tag">AI</span>', '<div class="intent">' + c.intent.map(function (x) { return '<span class="int"><b>' + esc(x[0]) + ":</b> " + esc(x[1]) + "</span>"; }).join("") + "</div>");
      } else if (S.step === 3) {
        var body = '<div class="opts n' + c.opts.length + '">' + c.opts.map(function (op, i) {
          var on = S.sel === i;
          return '<button type="button" class="opt" data-opt="' + i + '" aria-pressed="' + on + '"' + (lock && !on ? " disabled" : "") + '><span class="opt-top"><span class="radio" aria-hidden="true"></span>' + (op.rec ? '<span class="rec">Rekommenderas</span>' : "") + '</span><span class="opt-t">' + esc(op.t) + '</span><ul class="pc">' + op.pc.map(function (p) { return '<li class="' + p[0] + '"><i>' + (p[0] === "p" ? "+" : "–") + "</i><span>" + esc(p[1]) + "</span></li>"; }).join("") + '</ul><span class="res"><strong>Resultat:</strong> ' + esc(op.res) + "</span></button>";
        }).join("") + "</div>";
        body += '<p style="margin-top:12px;font-size:14px;color:#464E57">Kontrollerat mot era regler, till exempel ångerrätt och beloppsgränser. ' + (S.reject ? "<strong>I skarpt läge hanterar handläggaren ärendet själv, och orsaken loggas.</strong>" : '<button type="button" class="linkbtn" data-reject>Inget av förslagen passar</button>') + "</p>";
        h += blk(3, "AI föreslår " + c.opts.length + " åtgärder", "Välj ett", body);
      } else if (S.step === 4) {
        var txt = S.replyText[S.sel] != null ? S.replyText[S.sel] : o.reply;
        h += blk(4, "AI skriver svaret för: " + esc(o.t), '<span class="ai-tag">AI</span>', '<div class="reply" data-reply contenteditable="' + (S.editing ? "true" : "false") + '" aria-label="Svar till kunden">' + (S.typed[S.sel] ? esc(txt) : "") + "</div>" +
          '<p style="margin-top:10px;font-size:13.5px;color:#464E57">Handläggaren granskar och kan ändra innan något skickas.</p>');
      } else {
        var steps = o.run.concat([["Ärendesystem", "svaret skickas och ärendet stängs", null]]);
        h += blk(5, S.run === "done" ? "Utfört i alla system" : "Det här gör lagret när du klickar Utför", esc(o.t), '<ul class="run">' + steps.map(function (r, i) {
          var cls = "", st = "väntar";
          if (S.run === "done" || (S.run === "running" && i < S.runIdx)) { cls = "ok"; st = "klart"; }
          else if (S.run === "running" && i === S.runIdx) { cls = "now"; st = "utför…"; }
          return '<li class="' + cls + '"><span class="dot"></span><span class="sys">' + esc(r[0]) + '</span><span class="act">' + esc(r[1]) + modeTag(r[2]) + '</span><span class="st">' + st + "</span></li>";
        }).join("") + "</ul>");
        if (S.run === "done") h += '<div class="done-box"><div><strong>Så skulle det se ut med era system.</strong><p>Alla steg är utförda och loggade: vem, vad, när och vilket förslag. Loggen syns under Styrning.</p></div><div class="done-act"><a class="btn btn-amb" href="#kontakt">Boka en genomgång</a><button type="button" class="btn btn-line" data-next-case>Prova nästa ärende</button></div></div>';
      }
      stage.innerHTML = h;

      // navigering
      var n = "";
      if (S.step > 1 && !S.run) n += '<button type="button" class="btn btn-line" data-prev>Föregående</button>';
      if (S.step < 5) {
        var busy = S.step === 4 && !S.typed[S.sel];
        if (S.step === 4 && S.typed[S.sel]) n += '<button type="button" class="btn btn-line" data-edit>' + (S.editing ? "Klar med svaret" : "Ändra svaret") + "</button>";
        n += '<button type="button" class="btn btn-amb" data-next' + (busy ? " disabled" : "") + ">Nästa: " + STEPS[S.step].toLowerCase() + "</button>";
        n += '<span class="hint">Steg ' + S.step + " av 5</span>";
      } else if (!S.run) {
        n += '<button type="button" class="btn btn-amb" data-run>Utför ' + esc(o.t.toLowerCase()) + '</button><span class="hint">Inget händer förrän du klickar.</span>';
      } else if (S.run === "running") {
        n += '<span class="hint" style="margin-left:0">Lagret utför stegen…</span>';
      } else {
        n += '<button type="button" class="btn btn-line" data-restart>Börja om ärendet</button>';
      }
      nav.innerHTML = n;

      if (S.step === 4 && !S.typed[S.sel]) typeReply();
    }

    function typeReply() {
      var el = $("[data-reply]", stage), full = CASES[ci].opts[S.sel].reply, k = 0, sel = S.sel;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) { S.typed[sel] = true; return draw(); }
      (function tick() {
        if (S.sel !== sel || S.step !== 4) return;
        k = Math.min(full.length, k + 4);
        el.innerHTML = esc(full.slice(0, k)) + (k < full.length ? '<span class="caret"></span>' : "");
        if (k < full.length) timers.push(setTimeout(tick, 16));
        else { S.typed[sel] = true; draw(); }
      })();
    }

    function saveReply() { var r = $("[data-reply]", stage); if (r && S.editing) S.replyText[S.sel] = r.textContent; }

    function runAll() {
      var c = CASES[ci], o = c.opts[S.sel], total = o.run.length + 1;
      S.run = "running"; S.runIdx = 0; draw();
      for (var i = 1; i <= total; i++) (function (i) {
        timers.push(setTimeout(function () {
          S.runIdx = i;
          if (i === total) {
            S.run = "done"; solved[ci] = true;
            addLog(["Sara L.", "Utförde: " + o.t + " (" + c.id + ")", "Förslag " + (S.sel + 1) + " av " + c.opts.length]);
          }
          draw();
        }, 450 * i));
      })(i);
    }

    function setCase(i) { clear(); ci = i; S = freshCase(); draw(); }

    root.addEventListener("click", function (ev) {
      var t = ev.target.closest("button"); if (!t || !root.contains(t) || t.disabled) return;
      var d = t.dataset;
      if (d.case !== undefined) return setCase(+d.case);
      if (d.goCase !== undefined) return setCase(+d.goCase);
      if (d.nextCase !== undefined) return setCase((ci + 1) % CASES.length);
      if (d.step !== undefined) { if (S.run === "running") return; saveReply(); clear(); S.editing = false; if (S.run === "done") { S.run = null; } S.step = +d.step; return draw(); }
      if (d.next !== undefined) { saveReply(); S.editing = false; S.step++; return draw(); }
      if (d.prev !== undefined) { saveReply(); clear(); S.editing = false; S.step--; return draw(); }
      if (d.opt !== undefined) { S.sel = +d.opt; S.reject = false; return draw(); }
      if (d.reject !== undefined) { S.reject = true; return draw(); }
      if (d.edit !== undefined) { saveReply(); S.editing = !S.editing; draw(); if (S.editing) { var r = $("[data-reply]", stage); if (r) r.focus(); } return; }
      if (d.run !== undefined) return runAll();
      if (d.restart !== undefined) { solved[ci] = false; return setCase(ci); }
      if (d.autoOk !== undefined) { solved[ci] = true; addLog(["Sara L.", "Skickade spårlänk (" + CASES[ci].id + ")", "Förslag 1 av 1"]); return draw(); }
    });

    initDemo.redraw = function () { if (S.run !== "running") draw(); };
    draw();
  }

  /* ---------- styrning ---------- */
  function addLog(row) { LOG.unshift([now()].concat(row)); newLog = 0; drawLog(); }
  function drawLog() {
    var tb = $("[data-log]"); if (!tb) return;
    tb.innerHTML = LOG.slice(0, 6).map(function (r, i) { return '<tr' + (i === newLog ? ' class="log-new"' : "") + ">" + r.map(function (x) { return "<td>" + esc(x) + "</td>"; }).join("") + "</tr>"; }).join("");
    newLog = -1;
  }
  function initGov() {
    var ul = $("[data-gov]"); if (!ul) return;
    function draw() {
      ul.innerHTML = ACTIONS.map(function (a) {
        var auto = a.mode === "auto";
        var h = '<li class="g-item"><span class="g-name" id="g-' + a.id + '">' + esc(a.name) + '<span class="g-sys">' + esc(a.sys) + (a.money ? " · rör pengar" : "") + (a.locked ? " · rör avtal" : "") + "</span></span>" +
          '<span class="seg" role="radiogroup" aria-labelledby="g-' + a.id + '">' +
          '<button type="button" role="radio" class="s-auto" data-gid="' + a.id + '" data-mode="auto" aria-checked="' + auto + '"' + (a.locked ? " disabled" : "") + ">Automatisk</button>" +
          '<button type="button" role="radio" data-gid="' + a.id + '" data-mode="approve" aria-checked="' + !auto + '"' + (a.locked ? " disabled" : "") + ">Kräver godkännande</button></span>";
        if (a.money && auto) h += '<span class="g-lim"><label for="lim-' + a.id + '">Automatiskt upp till</label><select id="lim-' + a.id + '" data-lim="' + a.id + '">' + ["250", "500", "1000", "2500"].map(function (v) { return "<option value=\"" + v + "\"" + (v === a.limit ? " selected" : "") + ">" + v.replace(/\B(?=(\d{3})+$)/g, " ") + " kr</option>"; }).join("") + "</select><span>Över gränsen krävs alltid godkännande.</span></span>";
        if (a.locked) h += '<span class="g-lock">Låst: ändringar i avtal kräver alltid godkännande.</span>';
        return h + "</li>";
      }).join("");
    }
    ul.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-gid]"); if (!b || b.disabled) return;
      var a = ACT[b.dataset.gid], m = b.dataset.mode; if (a.mode === m) return;
      a.mode = m; draw();
      var nb = ul.querySelector('button[data-gid="' + a.id + '"][data-mode="' + m + '"]'); if (nb) nb.focus();
      addLog(["Du", "Ändrade “" + a.name + "” till " + (m === "auto" ? "Automatisk" : "Kräver godkännande"), "Inställning"]);
      if (initDemo.redraw) initDemo.redraw();
    });
    ul.addEventListener("keydown", function (ev) {
      var b = ev.target.closest("button[data-gid]"); if (!b) return;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(ev.key) < 0) return;
      ev.preventDefault(); var o = b.parentNode.querySelector('button:not([aria-checked="' + b.getAttribute("aria-checked") + '"])'); if (o) o.click();
    });
    ul.addEventListener("change", function (ev) {
      var s = ev.target.closest("select[data-lim]"); if (!s) return;
      var a = ACT[s.dataset.lim]; a.limit = s.value;
      addLog(["Du", "Satte beloppsgräns för “" + a.name + "” till " + s.options[s.selectedIndex].text, "Inställning"]);
      if (initDemo.redraw) initDemo.redraw();
    });
    draw(); drawLog();
  }

  /* ---------- formulär: öppnar ett mejl, skickar inget själv ---------- */
  function initForm() {
    var f = $("[data-form]"); if (!f) return;
    var err = $("[data-form-err]", f), ok = $("[data-form-ok]", f);
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var bad = [];
      Array.prototype.forEach.call(f.querySelectorAll("[required]"), function (el) {
        var v = el.checkValidity(); el.setAttribute("aria-invalid", v ? "false" : "true"); if (!v) bad.push(el);
      });
      if (bad.length) { err.hidden = false; err.textContent = "Fyll i alla fält. E-post behöver ha formen namn@foretag.se."; ok.hidden = true; bad[0].focus(); return; }
      err.hidden = true;
      var v = function (n) { return f.elements[n].value.trim(); };
      var body = "Namn: " + v("namn") + "\nE-post: " + v("epost") + "\nOrganisation: " + v("organisation") + "\nAntal handläggare: " + v("antal") + "\nÄrendesystem: " + v("system") + "\nMest aktuella flöde: " + v("flode") + "\n";
      var href = "mailto:tobias@refraim.se?subject=" + encodeURIComponent("Genomgång AI action layer") + "&body=" + encodeURIComponent(body);
      f.setAttribute("data-mailto", href);
      var a = document.createElement("a"); a.href = href; a.style.display = "none"; document.body.appendChild(a); a.click(); a.remove();
      ok.hidden = false; ok.focus();
    });
  }

  function initHeader() {
    var top = $(".top"); if (!top) return;
    function on() { top.classList.toggle("scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", on, { passive: true }); on();
  }

  function initFlows() {
    var NS = "http://www.w3.org/2000/svg";
    document.querySelectorAll(".fc svg path.ln").forEach(function (l, i) {
      var f = document.createElementNS(NS, "path");
      f.setAttribute("d", l.getAttribute("d"));
      f.setAttribute("class", "fl" + (l.classList.contains("ln-ok") ? " fl-ok" : ""));
      f.setAttribute("aria-hidden", "true");
      f.style.animationDelay = (-(i % 5) * 0.22) + "s";
      l.parentNode.insertBefore(f, l.nextSibling);
    });
  }
  function init() { initGov(); initDemo(); initForm(); initHeader(); initFlows(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
