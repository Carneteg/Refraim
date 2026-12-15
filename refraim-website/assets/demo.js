/* Refraim AB – exempelpanelen på startsidan med "Välj din bransch".
   All data är påhittad. Ingen data skickas någonstans.
   Direktlänk till en bransch: /?bransch=transport#demo  */
(function () {
  "use strict";

  var TAG = {
    "CRM": ["#1F4E8C", "#E6EEF8"],
    "ÄRENDEHANTERING": ["#5B3A8C", "#EFE8F8"],
    "EKONOMI": ["#1E6B3A", "#E5F3EA"],
    "PRODUKTADMIN": ["#8A4A0B", "#FBEEDC"],
    "WEBBUTIK": ["#8A4A0B", "#FBEEDC"],
    "FRAKT": ["#5B3A8C", "#EFE8F8"],
    "BETALNING": ["#1E6B3A", "#E5F3EA"],
    "TRANSPORTSYSTEM": ["#8A4A0B", "#FBEEDC"],
    "SPÅRNING": ["#5B3A8C", "#EFE8F8"],
    "AFFÄRSSYSTEM": ["#8A4A0B", "#FBEEDC"],
    "LAGER": ["#5B3A8C", "#EFE8F8"],
    "PRODUKTDATA": ["#1F4E8C", "#E6EEF8"],
    "ARBETSORDER": ["#8A4A0B", "#FBEEDC"],
    "PLANERING": ["#5B3A8C", "#EFE8F8"]
  };

  var CASES = [
    {
      id: "ehandel", sub: "Retur och återbetalning", label: "E-handel",
      meta: "ÄRENDE #51877 · INKOMMET 15:58 VIA CHATT",
      title: "Retur, jackan är för liten",
      sources: [
        ["CRM", "Elin Sjöberg", "Kund sedan 2023 · 7 ordrar<br>0 returer tidigare"],
        ["WEBBUTIK", "Order #100482", "Skaljacka Fjäll, M · 1 299 kr<br>Köpt 12 dec · inom 30 dagars ångerrätt"],
        ["FRAKT", "Levererad 14 dec", "Utlämnad på ombud i Kungsängen"],
        ["BETALNING", "Betald med Klarna", "Faktura 20591 · 1 299 kr"]
      ],
      message: "\"Hej, jackan jag fick igår är för liten. Kan jag skicka tillbaka den och få pengarna tillbaka? Hittar inte heller kvittot.\"",
      reply: "Hej Elin, vi har skapat en retur och skickat en retursedel till din e-post. Visa QR-koden på ett PostNord-ombud. Pengarna, 1 299 kr, betalas tillbaka när paketet har kommit fram till oss. Kvittot finns bifogat. Mvh Sara",
      badge: "KRÄVER GODKÄNNANDE · 4 STEG",
      action: "Skapa retur, beställ retursedel och förbered återbetalning",
      basis: "Underlag: köpt för 3 dagar sedan, inom ångerrätten. Kunden har inga tidigare returer.",
      steps: [
        ["Webbutik", "retur skapas för order #100482"],
        ["Frakt", "retursedel med QR-kod skickas"],
        ["Ekonomi", "kvitto 20591 bifogas i svaret"],
        ["Betalning", "återbetalning 1 299 kr när varan kommit in", true]
      ],
      time: "16:04"
    },
    {
      id: "foretag", sub: "Faktura och abonnemang", label: "Företag och abonnemang",
      meta: "ÄRENDE #48213 · INKOMMET 09:12 VIA E-POST",
      title: "Dubbeldebitering i november",
      sources: [
        ["CRM", "Exempel Handel AB", "Kund sedan 2021 · Avtal Bas, 40 användare<br>Kontakt: Jonas Ek, ekonomiansvarig"],
        ["ÄRENDEHANTERING", "3 ärenden senaste 90 dagarna", "Ett om fakturering i oktober, löst.<br>Inget öppet utöver detta."],
        ["EKONOMI", "Två fakturor för november", "10471 · 2 450 kr · betald<br>10482 · 2 450 kr · förfaller 30 nov"],
        ["PRODUKTADMIN", "Ett aktivt abonnemang", "Bas, 40 licenser, månadsvis.<br>Ingen ändring i november."]
      ],
      message: "\"Hej, vi har fått två fakturor för november på samma belopp. Kan ni kontrollera och ta bort den ena? /Jonas\"",
      reply: "Hej Jonas, du har rätt: faktura 10482 skapades två gånger. Vi har krediterat den, så ni behöver inte betala den. Faktura 10471 gäller. Mvh Sara",
      badge: "KRÄVER GODKÄNNANDE · BELOPP",
      action: "Kreditera faktura 10482 (2 450 kr) och skicka svaret",
      basis: "Underlag: samma belopp, period och abonnemang på 10471 och 10482. Ingen ändring i produktadmin.",
      steps: [
        ["Ekonomi", "kreditnota på 10482"],
        ["Ärendehantering", "svar skickas, status Löst"],
        ["CRM", "aktivitet på kundkortet"]
      ],
      time: "09:31"
    },
    {
      id: "transport", sub: "Försenad sändning", label: "Transport och logistik",
      meta: "ÄRENDE #77140 · INKOMMET 07:46 VIA E-POST",
      title: "Försenad leverans, vill boka om",
      sources: [
        ["CRM", "Mälardalens Kakel AB", "Avtalskund sedan 2019<br>Avtal: leverans inom 24 timmar"],
        ["TRANSPORTSYSTEM", "Sändning 3732 0418", "4 pall till Västerås · skulle levererats 14 dec<br>Avvikelse: missad lastning"],
        ["SPÅRNING", "Står på terminal", "Senaste skanning 14 dec 18:42<br>Terminal Eskilstuna"],
        ["EKONOMI", "Fraktavgift 480 kr", "Avtalet ger kreditering vid försening"]
      ],
      message: "\"Vår leverans till Västerås skulle ha kommit igår och vår kund väntar. Var är den? Kan ni köra ut den i morgon förmiddag? /Peter\"",
      reply: "Hej Peter, sändningen missade lastningen i Eskilstuna igår. Vi har bokat om den till i morgon förmiddag, 08–12, och skickat en spårlänk till mottagaren. Fraktavgiften på 480 kr krediteras enligt ert avtal. Ursäkta förseningen. Mvh Sara",
      badge: "KRÄVER GODKÄNNANDE · BELOPP",
      action: "Boka om till 16 dec 08–12 och kreditera fraktavgiften (480 kr)",
      basis: "Underlag: avvikelse registrerad i transportsystemet. Avtalet ger kreditering vid försening. Ledig kapacitet på morgondagens tur.",
      steps: [
        ["Transportsystem", "ny leveranstid 16 dec 08–12"],
        ["Spårning", "ny tid och spårlänk till mottagaren"],
        ["Ekonomi", "kreditering 480 kr på nästa faktura"],
        ["Ärendehantering", "avvikelse loggad, svar skickas"]
      ],
      time: "07:52"
    },
    {
      id: "industri", sub: "Orderstatus och certifikat", label: "Industri och grossist",
      meta: "ÄRENDE #30562 · INKOMMET 10:05 VIA E-POST",
      title: "Leveransdatum och certifikat",
      sources: [
        ["CRM", "Norrbygg VVS AB", "Kund sedan 2016 · ramavtal<br>Kontakt: Lina Holm, inköpare"],
        ["AFFÄRSSYSTEM", "Order 45120", "200 st kulventil DN25<br>Bekräftad leverans: vecka 52"],
        ["LAGER", "120 st i lager", "80 st inkommer 18 dec<br>från leverantör"],
        ["PRODUKTDATA", "Certifikat 3.1 finns", "Batch B-2291 · PDF, 2 sidor"]
      ],
      message: "\"Hej, vilket leveransdatum gäller för order 45120? Vi behöver minst 100 ventiler till på torsdag. Skicka gärna materialcertifikat och orderbekräftelse också. /Lina\"",
      reply: "Hej Lina, vi delar ordern: 120 ventiler skickas i dag och är hos er på torsdag. Resterande 80 skickas 19 dec. Ingen extra frakt enligt ramavtalet. Orderbekräftelse och certifikat 3.1 finns bifogade. Mvh Sara",
      badge: "KRÄVER GODKÄNNANDE · ÄNDRAD ORDER",
      action: "Dela order 45120 i två leveranser och skicka underlagen",
      basis: "Underlag: 120 st plockbara i dag. Inleverans av resten 18 dec. Ramavtalet tillåter delleverans utan fraktkostnad.",
      steps: [
        ["Affärssystem", "order delas: 120 st i dag, 80 st 19 dec"],
        ["Lager", "plockorder för 120 st skapas"],
        ["Produktdata", "certifikat 3.1 bifogas"],
        ["Affärssystem", "ny orderbekräftelse skickas"]
      ],
      time: "10:11"
    },
    {
      id: "bygg", sub: "Flytta besök och faktura", label: "Bygg och installation",
      meta: "ÄRENDE #12988 · INKOMMET 13:20 VIA TELEFON",
      title: "Flytta besök och saknad faktura",
      sources: [
        ["CRM", "Karin Lund", "Privatkund · villa i Bro<br>E-post ändrad 3 dec"],
        ["ARBETSORDER", "AO-7781 värmepump", "Installation tors 17 dec 08–12<br>Montör: Ali R."],
        ["PLANERING", "Lediga tider", "Tis 22 dec 08–12<br>Ons 23 dec 12–16"],
        ["EKONOMI", "Handpenning 5 000 kr", "Faktura skickad 1 dec<br>till gammal e-postadress"]
      ],
      message: "\"Montören skulle komma på torsdag men jag måste jobba. Går det att flytta till nästa vecka? Och jag har aldrig fått fakturan för handpenningen.\" (antecknat från samtal)",
      reply: "Hej Karin, vi har flyttat installationen till tisdag 22 december kl. 08–12. Fakturan för handpenningen gick till din gamla e-postadress. Vi har skickat den till den nya, och förfallodagen är flyttad två veckor. Mvh Sara",
      badge: "KRÄVER GODKÄNNANDE · 4 STEG",
      action: "Flytta besöket till 22 dec och skicka om fakturan",
      basis: "Underlag: montören har ledigt 22 dec. Fakturan skickades före adressändringen. Förfallodag kan flyttas upp till 14 dagar enligt era regler.",
      steps: [
        ["Planering", "besök flyttas till tis 22 dec 08–12"],
        ["Arbetsorder", "montören får ny tid"],
        ["Ekonomi", "e-post uppdateras, faktura skickas om"],
        ["Ekonomi", "förfallodag flyttas 14 dagar"]
      ],
      time: "13:26"
    }
  ];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }

  function init() {
    var root = document.getElementById("demo");
    if (!root) return;
    var one = function (k) { return root.querySelector('[data-demo="' + k + '"]'); };
    var tabs = one("tabs"), current = null;

    function tabStyle(b, on) {
      b.style.cssText = "font: inherit; text-align: left; cursor: pointer; min-height: 84px; padding: 16px 18px; border-radius: 14px; display: flex; flex-direction: column; gap: 6px; transition: transform .1s; " +
        (on ? "background: #16191D; color: #FBFBF9; border: 2px solid #16191D; box-shadow: 0 6px 18px rgba(22,25,29,.18)" : "background: #FFFFFF; color: #16191D; border: 2px solid #E8C07A");
      var s = b.querySelector("[data-sub]");
      if (s) s.style.color = on ? "#E8B46A" : "#6B4510";
      var m = b.querySelector("[data-mark]");
      if (m) m.textContent = on ? "✓ Vald" : "Visa exempel →";
    }

    function setDone(done) {
      one("actions").hidden = done;
      one("done").hidden = !done;
      root.querySelectorAll('[data-demo="status"]').forEach(function (el) {
        var wait = el.getAttribute("data-wait") === "1";
        el.textContent = done ? (wait ? "väntar på vara" : "klart " + current.time) : "väntar";
        el.style.color = done ? (wait ? "#E8B46A" : "#7FD3A0") : "#B9BEC4";
      });
    }

    function render(c) {
      current = c;
      one("meta").textContent = c.meta;
      one("title").textContent = c.title;
      one("sources").innerHTML = c.sources.map(function (s) {
        var col = TAG[s[0]] || ["#464E57", "#EEF0F2"];
        return '<div style="background: #FFFFFF; border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 8px">' +
          '<div style="font-family: \'IBM Plex Mono\', monospace; font-size: 11px; color: ' + col[0] + '; background: ' + col[1] + '; border-radius: 6px; padding: 3px 8px; align-self: flex-start">' + esc(s[0]) + '</div>' +
          '<div style="font-size: 18px; font-weight: 600">' + esc(s[1]) + '</div>' +
          '<div style="font-size: 14px; line-height: 1.5; color: #464E57">' + s[2] + '</div></div>';
      }).join("");
      one("message").textContent = c.message;
      one("reply").textContent = c.reply;
      one("badge").textContent = c.badge;
      one("action").textContent = c.action;
      one("basis").textContent = c.basis;
      one("steps").innerHTML = c.steps.map(function (s) {
        return '<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 14px"><span><strong>' + esc(s[0]) + '</strong> · ' + esc(s[1]) + '</span>' +
          '<span data-demo="status" data-wait="' + (s[2] ? "1" : "0") + '" style="font-family: \'IBM Plex Mono\', monospace; font-size: 12px; color: #B9BEC4; white-space: nowrap">väntar</span></div>';
      }).join("");
      var ch = one("chosen"); if (ch) ch.textContent = "· " + c.label.toUpperCase();
      one("doneText").textContent = "Godkänt av Sara L. " + c.time + " · loggat";
      setDone(false);
      tabs.querySelectorAll("button").forEach(function (b) {
        var on = b.getAttribute("data-id") === c.id;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        tabStyle(b, on);
      });
    }

    CASES.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("data-id", c.id);
      b.innerHTML = '<span style="font-size: 18px; font-weight: 700; line-height: 1.2">' + esc(c.label) + '</span>' +
        '<span data-sub style="font-size: 14px">' + esc(c.sub) + '</span>' +
        '<span data-mark style="font-family: \'IBM Plex Mono\', monospace; font-size: 12px; margin-top: auto"></span>';
      b.addEventListener("click", function () {
        render(c);
        if (window.innerWidth < 800) {
          var panel = one("panel");
          if (panel && panel.scrollIntoView) panel.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        if (window.history && history.replaceState) {
          history.replaceState(null, "", "?bransch=" + c.id + "#demo");
        }
      });
      tabs.appendChild(b);
    });

    tabs.addEventListener("keydown", function (ev) {
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
      var i = CASES.indexOf(current), n = CASES.length;
      var next = CASES[(i + (ev.key === "ArrowRight" ? 1 : n - 1)) % n];
      render(next);
      tabs.querySelector('[data-id="' + next.id + '"]').focus();
      ev.preventDefault();
    });

    one("approve").addEventListener("click", function () { setDone(true); });
    one("reset").addEventListener("click", function () { setDone(false); });

    var want = new URLSearchParams(window.location.search).get("bransch");
    var start = CASES.filter(function (c) { return c.id === want; })[0] || CASES[1];
    render(start);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
