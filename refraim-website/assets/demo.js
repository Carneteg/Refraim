/* Refraim AB – exempelpanelen på startsidan med "Välj din bransch".
   All data är påhittad. Ingen data skickas någonstans; allt sker i webbläsaren.
   Direktlänk till en bransch: /?bransch=transport#demo  */
(function () {
  "use strict";

  var ICON = {
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    doc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    truck: '<path d="M2 6h12v10H2z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    factory: '<path d="M3 21V10l6 4v-4l6 4V5h6v16z"/><path d="M7 18h2M12 18h2"/>',
    house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'
  };

  var TAG = {
    "CRM": ["#1F4E8C", "#E6EEF8"], "ÄRENDEHANTERING": ["#5B3A8C", "#EFE8F8"], "EKONOMI": ["#1E6B3A", "#E5F3EA"],
    "PRODUKTADMIN": ["#8A4A0B", "#FBEEDC"], "WEBBUTIK": ["#8A4A0B", "#FBEEDC"], "FRAKT": ["#5B3A8C", "#EFE8F8"],
    "BETALNING": ["#1E6B3A", "#E5F3EA"], "TRANSPORTSYSTEM": ["#8A4A0B", "#FBEEDC"], "SPÅRNING": ["#5B3A8C", "#EFE8F8"],
    "AFFÄRSSYSTEM": ["#8A4A0B", "#FBEEDC"], "LAGER": ["#5B3A8C", "#EFE8F8"], "PRODUKTDATA": ["#1F4E8C", "#E6EEF8"],
    "ARBETSORDER": ["#8A4A0B", "#FBEEDC"], "PLANERING": ["#5B3A8C", "#EFE8F8"], "AVTAL": ["#1F4E8C", "#E6EEF8"]
  };

  /* q: snabbåtgärder. k = "read" (hämtar, ändrar inget) eller "write" (kräver godkännande). */
  var CASES = [
    {
      id: "ehandel", label: "E-handel", sub: "Retur, faktura, paket", icon: "bag",
      meta: "ÄRENDE #51877 · INKOMMET 15:58 VIA CHATT", title: "Retur, jackan är för liten", time: "16:04",
      sources: [
        ["CRM", "Elin Sjöberg", "Kund sedan 2023 · 7 ordrar<br>0 returer tidigare"],
        ["WEBBUTIK", "Order #100482", "Skaljacka Fjäll, M · 1 299 kr<br>Köpt 12 dec · inom ångerrätten"],
        ["FRAKT", "Levererad 14 dec", "Utlämnad på ombud i Kungsängen"],
        ["BETALNING", "Betald med Klarna", "Faktura 20591 · 1 299 kr"]
      ],
      message: "\"Hej, jackan jag fick igår är för liten. Kan jag skicka tillbaka den och få pengarna tillbaka? Hittar inte heller kvittot.\"",
      intent: ["Vill returnera skaljackan, order #100482", "Vill ha pengarna tillbaka", "Har tappat bort kvittot"],
      opts: [
       { t: "Retur med återbetalning", rec: true, chk: [["ok", "Köpt 12 dec, inom 30 dagars ångerrätt"], ["ok", "Inga tidigare returer"], ["ok", "Under 5 000 kr, ett godkännande räcker"]], eff: "Återbetalning 1 299 kr när varan kommit in",
         steps: [["Webbutik", "retur skapas för order #100482"], ["Frakt", "retursedel med QR-kod skickas"], ["Ekonomi", "kvitto 20591 bifogas i svaret"], ["Betalning", "återbetalning 1 299 kr när varan kommit in", true]],
         reply: "Hej Elin, vi har skapat en retur och skickat en retursedel till din e-post. Visa QR-koden på ett PostNord-ombud. Pengarna, 1 299 kr, betalas tillbaka när paketet har kommit fram till oss. Kvittot finns bifogat. Mvh Sara" },
       { t: "Byt till storlek L", rec: false, chk: [["ok", "Storlek L finns i lager, 3 st"], ["ok", "Byte är gratis enligt era villkor"], ["warn", "Kunden bad om pengarna tillbaka"]], eff: "Ingen återbetalning, ny vara skickas",
         steps: [["Lager", "en jacka i storlek L reserveras"], ["Webbutik", "byte skapas, ny order utan kostnad"], ["Frakt", "retursedel för storlek M skickas"], ["Frakt", "storlek L skickas i dag"]],
         reply: "Hej Elin, tråkigt att jackan var för liten. Vill du hellre ha storlek L? Vi har skickat en retursedel för M och en jacka i L går iväg i dag, utan kostnad. Vill du hellre ha pengarna tillbaka löser vi det också. Kvittot finns bifogat. Mvh Sara" },
       { t: "Erbjud presentkort med 10 % extra", rec: false, chk: [["ok", "Behåller intäkten i butiken"], ["warn", "Kostar 130 kr extra"], ["warn", "Kunden bad om pengarna tillbaka"]], eff: "Presentkort 1 429 kr i stället för återbetalning",
         steps: [["Webbutik", "retur skapas för order #100482"], ["Frakt", "retursedel med QR-kod skickas"], ["Ekonomi", "presentkort 1 429 kr skapas när varan kommit in", true]],
         reply: "Hej Elin, vi har skickat en retursedel till din e-post. Om du vill får du ett presentkort på 1 429 kr i stället för återbetalning, alltså 10 % extra. Säg till om du hellre vill ha pengarna tillbaka. Mvh Sara" }
      ],
      q: [
        { l: "Visa ordrar", k: "read", s: "Webbutik", r: [["#100482 · 12 dec", "Skaljacka Fjäll, M · 1 299 kr"], ["#100311 · 28 nov", "Ullstrumpor 3-pack · 249 kr"], ["#099870 · 3 okt", "Vandringskängor, 42 · 1 899 kr"]] },
        { l: "Hämta faktura", k: "read", s: "Ekonomi", att: "Faktura 20591.pdf", r: [["Faktura", "20591"], ["Belopp", "1 299 kr"], ["Status", "Betald via Klarna 12 dec"]] },
        { l: "Skicka retursedel", k: "write", s: "Frakt", r: [["Fraktbolag", "PostNord, QR-kod"], ["Skickas till", "elin.sjoberg@exempel.se"], ["Gäller", "Order #100482, 1 kolli"]] },
        { l: "Spåra paket", k: "read", s: "Frakt", r: [["Sändning", "00370712345"], ["Senaste händelse", "Utlämnad 14 dec 12:41"], ["Plats", "Ombud, Kungsängen"]] },
        { l: "Återbetala", k: "write", s: "Betalning", r: [["Belopp", "1 299 kr till Klarna"], ["När", "När paketet skannats in på lagret"], ["Gräns", "Under 5 000 kr, ett godkännande räcker"]] }
      ],
      pending: [["#51877", "Retur, jackan är för liten", "Elin Sjöberg", "Skapa retur och skicka retursedel"], ["#51870", "Fel färg levererad", "Omar Haddad", "Skicka ersättningsvara och retursedel"], ["#51862", "Var är mitt paket?", "Lisa Berg", "Skicka spårlänk, paketet är på väg"]],
      cust: { name: "Elin Sjöberg", info: "Privatkund · Kund sedan 2023 · Kundklubb", rows: [["E-post", "elin.sjoberg@exempel.se"], ["Ordrar", "7 st, totalt 6 840 kr"], ["Returer", "0"]], hist: [["14 dec", "Order #100482 levererad"], ["2 dec", "Chatt: fråga om storlekar · löst"], ["28 nov", "Order #100311 levererad"]] }
    },
    {
      id: "foretag", label: "Företag och abonnemang", sub: "Faktura, avtal, licenser", icon: "doc",
      meta: "ÄRENDE #48213 · INKOMMET 09:12 VIA E-POST", title: "Dubbeldebitering i november", time: "09:31",
      sources: [
        ["CRM", "Exempel Handel AB", "Kund sedan 2021 · Avtal Bas, 40 användare<br>Kontakt: Jonas Ek, ekonomiansvarig"],
        ["ÄRENDEHANTERING", "3 ärenden senaste 90 dagarna", "Ett om fakturering i oktober, löst.<br>Inget öppet utöver detta."],
        ["EKONOMI", "Två fakturor för november", "10471 · 2 450 kr · betald<br>10482 · 2 450 kr · förfaller 30 nov"],
        ["PRODUKTADMIN", "Ett aktivt abonnemang", "Bas, 40 licenser, månadsvis.<br>Ingen ändring i november."]
      ],
      message: "\"Hej, vi har fått två fakturor för november på samma belopp. Kan ni kontrollera och ta bort den ena? /Jonas\"",
      intent: ["Två fakturor för november på samma belopp", "Vill att den ena tas bort", "Gäller fakturorna 10471 och 10482"],
      opts: [
       { t: "Kreditera faktura 10482", rec: true, chk: [["ok", "Samma belopp, period och abonnemang som 10471"], ["ok", "Ingen ändring i produktadmin"], ["ok", "Under 5 000 kr, ett godkännande räcker"]], eff: "Kreditnota 2 450 kr, ärendet löst",
         steps: [["Ekonomi", "kreditnota på 10482"], ["Ärendehantering", "svar skickas, status Löst"], ["CRM", "aktivitet på kundkortet"]],
         reply: "Hej Jonas, du har rätt: faktura 10482 skapades två gånger. Vi har krediterat den, så ni behöver inte betala den. Faktura 10471 gäller. Mvh Sara" },
       { t: "Flytta 10482 till december", rec: false, chk: [["ok", "Ingen kreditnota behövs"], ["warn", "Kunden bad att fakturan tas bort"], ["warn", "Ny förfallodag måste godkännas av kunden"]], eff: "10482 gäller december i stället",
         steps: [["Ekonomi", "10482 ändras till period december"], ["Ekonomi", "förfallodag flyttas till 31 dec"], ["Ärendehantering", "svar skickas, status Väntar på kund"]],
         reply: "Hej Jonas, faktura 10482 skapades för tidigt. Vi har ändrat den så att den gäller december, med förfallodag 31 december. Ni behöver alltså inte betala något extra för november. Säg till om ni hellre vill att vi krediterar den. Mvh Sara" },
       { t: "Skicka till ekonomiavdelningen", rec: false, chk: [["ok", "Ekonomi får granska innan något ändras"], ["warn", "Kunden får vänta 1–2 dagar"]], eff: "Ingen ändring nu",
         steps: [["Ärendehantering", "ärendet tilldelas Ekonomi"], ["Ärendehantering", "svar skickas, status Väntar"]],
         reply: "Hej Jonas, tack för att du hörde av dig. Vi har skickat ärendet till vår ekonomiavdelning som kontrollerar fakturorna. Du får besked inom två arbetsdagar. Mvh Sara" }
      ],
      q: [
        { l: "Hämta faktura", k: "read", s: "Ekonomi", att: "Faktura 10471.pdf", r: [["10471", "2 450 kr · betald 2 nov"], ["10482", "2 450 kr · förfaller 30 nov"], ["Period", "Båda gäller november"]] },
        { l: "Visa avtal", k: "read", s: "Avtal", r: [["Avtal", "Bas, 40 användare"], ["Bindning", "Löpande, månadsvis"], ["Pris", "61,25 kr per licens och månad"]] },
        { l: "Skicka fakturakopia", k: "write", s: "Ekonomi", r: [["Faktura", "10471.pdf"], ["Skickas till", "jonas.ek@exempelhandel.se"]] },
        { l: "Kreditera faktura", k: "write", s: "Ekonomi", r: [["Faktura", "10482"], ["Belopp", "2 450 kr"], ["Gräns", "Under 5 000 kr, ett godkännande räcker"]] },
        { l: "Ändra antal licenser", k: "write", s: "Produktadmin", r: [["Nu", "40 licenser"], ["Ändras till", "Anges av handläggaren"], ["Gäller från", "Nästa period enligt avtal"]] }
      ],
      pending: [["#48213", "Dubbeldebitering i november", "Exempel Handel AB", "Kreditera 10482, 2 450 kr"], ["#48209", "Minska till 30 licenser", "Nordkust Bygg AB", "Ändra licenser från 1 jan"], ["#48201", "Byt fakturaadress", "Lindqvist & Co", "Uppdatera adress i ekonomi och CRM"]],
      cust: { name: "Exempel Handel AB", info: "Företagskund · Kund sedan 2021 · Avtal Bas", rows: [["Kontakt", "Jonas Ek, ekonomiansvarig"], ["Licenser", "40 aktiva, 27 inloggade senaste 30 dagarna"], ["Obetalt", "2 450 kr (faktura 10482)"]], hist: [["12 okt", "Fråga om faktura oktober · löst"], ["3 jun", "Ny admin-användare · löst"], ["14 mar", "Utökat 30 → 40 licenser"]] }
    },
    {
      id: "transport", label: "Transport och logistik", sub: "Sändning, ombokning, avvikelse", icon: "truck",
      meta: "ÄRENDE #77140 · INKOMMET 07:46 VIA E-POST", title: "Försenad leverans, vill boka om", time: "07:52",
      sources: [
        ["CRM", "Mälardalens Kakel AB", "Avtalskund sedan 2019<br>Avtal: leverans inom 24 timmar"],
        ["TRANSPORTSYSTEM", "Sändning 3732 0418", "4 pall till Västerås · skulle levererats 14 dec<br>Avvikelse: missad lastning"],
        ["SPÅRNING", "Står på terminal", "Senaste skanning 14 dec 18:42<br>Terminal Eskilstuna"],
        ["EKONOMI", "Fraktavgift 480 kr", "Avtalet ger kreditering vid försening"]
      ],
      message: "\"Vår leverans till Västerås skulle ha kommit igår och vår kund väntar. Var är den? Kan ni köra ut den i morgon förmiddag? /Peter\"",
      intent: ["Sändningen till Västerås är försenad", "Vill veta var den är", "Önskar leverans i morgon förmiddag"],
      opts: [
       { t: "Boka om till i morgon och kreditera", rec: true, chk: [["ok", "Ledig plats på morgondagens tur 06:30"], ["ok", "Avtalet ger kreditering vid försening"], ["ok", "480 kr, under er gräns"]], eff: "Leverans 16 dec 08–12, kreditering 480 kr",
         steps: [["Transportsystem", "ny leveranstid 16 dec 08–12"], ["Spårning", "ny tid och spårlänk till mottagaren"], ["Ekonomi", "kreditering 480 kr på nästa faktura"], ["Ärendehantering", "avvikelse loggad, svar skickas"]],
         reply: "Hej Peter, sändningen missade lastningen i Eskilstuna igår. Vi har bokat om den till i morgon förmiddag, 08–12, och skickat en spårlänk till mottagaren. Fraktavgiften på 480 kr krediteras enligt ert avtal. Ursäkta förseningen. Mvh Sara" },
       { t: "Expressleverans i dag", rec: false, chk: [["ok", "Kan levereras i dag 15–18"], ["warn", "Kostar er cirka 1 900 kr"], ["warn", "Kräver godkännande av teamledare"]], eff: "Leverans i dag, högre kostnad",
         steps: [["Transportsystem", "expressbil bokas, Eskilstuna–Västerås"], ["Spårning", "ny tid 15–18 till mottagaren"], ["Ekonomi", "kreditering 480 kr på nästa faktura"], ["Ärendehantering", "skickas till teamledare för godkännande", true]],
         reply: "Hej Peter, sändningen missade lastningen i Eskilstuna igår. Vi kör ut den med expressbil i dag mellan 15 och 18 och har skickat en spårlänk till mottagaren. Fraktavgiften på 480 kr krediteras. Ursäkta förseningen. Mvh Sara" },
       { t: "Boka om utan kreditering", rec: false, chk: [["ok", "Leverans i morgon 08–12"], ["warn", "Avtalet ger kunden rätt till kreditering"], ["warn", "Risk för ny reklamation"]], eff: "Leverans 16 dec, ingen kreditering",
         steps: [["Transportsystem", "ny leveranstid 16 dec 08–12"], ["Spårning", "ny tid och spårlänk till mottagaren"], ["Ärendehantering", "avvikelse loggad, svar skickas"]],
         reply: "Hej Peter, sändningen missade lastningen i Eskilstuna igår. Vi har bokat om den till i morgon förmiddag, 08–12, och skickat en spårlänk till mottagaren. Ursäkta förseningen. Mvh Sara" }
      ],
      q: [
        { l: "Spåra sändning", k: "read", s: "Spårning", r: [["Sändning", "3732 0418, 4 pall"], ["Senaste skanning", "14 dec 18:42, Terminal Eskilstuna"], ["Avvikelse", "Missad lastning"]] },
        { l: "Hämta fraktfaktura", k: "read", s: "Ekonomi", att: "Fraktfaktura 88123.pdf", r: [["Faktura", "88123"], ["Fraktavgift", "480 kr"], ["Förfaller", "31 dec"]] },
        { l: "Boka om leverans", k: "write", s: "Transportsystem", r: [["Ny tid", "16 dec 08–12"], ["Tur", "Eskilstuna–Västerås, 06:30"], ["Kapacitet", "Ledig plats för 4 pall"]] },
        { l: "Skicka spårlänk", k: "write", s: "Spårning", r: [["Till", "Mottagaren, SMS och e-post"], ["Innehåll", "Ny tid och länk till spårning"]] },
        { l: "Registrera avvikelse", k: "write", s: "Transportsystem", r: [["Typ", "Försening, missad lastning"], ["Orsak", "Terminal Eskilstuna"], ["Påverkar", "Leveransstatistik och avtalsuppföljning"]] }
      ],
      pending: [["#77140", "Försenad leverans, vill boka om", "Mälardalens Kakel AB", "Boka om och kreditera 480 kr"], ["#77131", "Leveransbevis saknas", "Bergs Möbler AB", "Skicka leveransbevis (POD)"], ["#77122", "Skadad pall vid leverans", "Hallsta Färg AB", "Registrera skada och boka upphämtning"]],
      cust: { name: "Mälardalens Kakel AB", info: "Avtalskund · sedan 2019 · Avtal 24 h", rows: [["Kontakt", "Peter Nyström, logistik"], ["Sändningar i år", "412 st"], ["Avvikelser i år", "3 st"]], hist: [["14 dec", "Avvikelse: missad lastning"], ["20 nov", "Försening, en dag · krediterad"], ["2 sep", "Nytt avtal, leverans inom 24 h"]] }
    },
    {
      id: "industri", label: "Industri och grossist", sub: "Orderstatus, certifikat, delleverans", icon: "factory",
      meta: "ÄRENDE #30562 · INKOMMET 10:05 VIA E-POST", title: "Leveransdatum och certifikat", time: "10:11",
      sources: [
        ["CRM", "Norrbygg VVS AB", "Kund sedan 2016 · ramavtal<br>Kontakt: Lina Holm, inköpare"],
        ["AFFÄRSSYSTEM", "Order 45120", "200 st kulventil DN25<br>Bekräftad leverans: vecka 52"],
        ["LAGER", "120 st i lager", "80 st inkommer 18 dec<br>från leverantör"],
        ["PRODUKTDATA", "Certifikat 3.1 finns", "Batch B-2291 · PDF, 2 sidor"]
      ],
      message: "\"Hej, vilket leveransdatum gäller för order 45120? Vi behöver minst 100 ventiler till på torsdag. Skicka gärna materialcertifikat och orderbekräftelse också. /Lina\"",
      intent: ["Frågar om leveransdatum för order 45120", "Behöver minst 100 st till torsdag", "Vill ha certifikat och orderbekräftelse"],
      opts: [
       { t: "Dela ordern: 120 i dag, 80 senare", rec: true, chk: [["ok", "120 st plockbara i dag, kunden behöver 100"], ["ok", "Ramavtalet tillåter delleverans utan frakt"], ["ok", "Certifikat 3.1 finns för batchen"]], eff: "Framme torsdag, resten 19 dec",
         steps: [["Affärssystem", "order delas: 120 st i dag, 80 st 19 dec"], ["Lager", "plockorder för 120 st skapas"], ["Produktdata", "certifikat 3.1 bifogas"], ["Affärssystem", "ny orderbekräftelse skickas"]],
         reply: "Hej Lina, vi delar ordern: 120 ventiler skickas i dag och är hos er på torsdag. Resterande 80 skickas 19 dec. Ingen extra frakt enligt ramavtalet. Orderbekräftelse och certifikat 3.1 finns bifogade. Mvh Sara" },
       { t: "Skicka allt samlat 19 dec", rec: false, chk: [["ok", "En leverans, enklare för lagret"], ["warn", "Kunden behöver 100 st på torsdag"], ["warn", "Missar kundens behov"]], eff: "Allt framme 21 dec",
         steps: [["Affärssystem", "leveransdatum sätts till 19 dec"], ["Produktdata", "certifikat 3.1 bifogas"], ["Affärssystem", "ny orderbekräftelse skickas"]],
         reply: "Hej Lina, hela order 45120 skickas samlat 19 dec och är hos er 21 dec. Orderbekräftelse och certifikat 3.1 finns bifogade. Hör av dig om ni behöver en del tidigare. Mvh Sara" },
       { t: "Fråga säljaren först", rec: false, chk: [["ok", "Säljaren kan ha annan överenskommelse"], ["warn", "Kunden får vänta på svar"]], eff: "Ingen ändring nu",
         steps: [["CRM", "uppgift till kundansvarig säljare"], ["Produktdata", "certifikat 3.1 bifogas"], ["Ärendehantering", "svar skickas, status Väntar"]],
         reply: "Hej Lina, vi kollar med din säljare om vi kan dela leveransen och återkommer i dag. Certifikat 3.1 finns bifogat redan nu. Mvh Sara" }
      ],
      q: [
        { l: "Visa orderstatus", k: "read", s: "Affärssystem", r: [["Order", "45120, 200 st kulventil DN25"], ["Bekräftad", "Vecka 52"], ["I lager nu", "120 st, resten 18 dec"]] },
        { l: "Hämta orderbekräftelse", k: "read", s: "Affärssystem", att: "Orderbekräftelse 45120.pdf", r: [["Dokument", "Orderbekräftelse 45120"], ["Datum", "2 dec"]] },
        { l: "Hämta certifikat 3.1", k: "read", s: "Produktdata", att: "Certifikat 3.1 B-2291.pdf", r: [["Batch", "B-2291"], ["Typ", "Materialcertifikat EN 10204 3.1"]] },
        { l: "Skicka fakturakopia", k: "write", s: "Ekonomi", r: [["Faktura", "Senaste, 64 200 kr"], ["Skickas till", "lina.holm@norrbyggvvs.se"]] },
        { l: "Dela order", k: "write", s: "Affärssystem", r: [["Leverans 1", "120 st, skickas i dag"], ["Leverans 2", "80 st, skickas 19 dec"], ["Frakt", "Ingen extra kostnad enligt ramavtal"]] }
      ],
      pending: [["#30562", "Leveransdatum och certifikat", "Norrbygg VVS AB", "Dela order och skicka underlag"], ["#30555", "Fel artikel levererad", "Kvarnby Rör AB", "Skapa reklamation och skicka rätt artikel"], ["#30548", "Begär prisbekräftelse", "Ståls Verkstad AB", "Skicka prislista enligt ramavtal"]],
      cust: { name: "Norrbygg VVS AB", info: "Ramavtalskund · sedan 2016", rows: [["Kontakt", "Lina Holm, inköpare"], ["Öppna ordrar", "3 st"], ["Reklamationer i år", "1 st"]], hist: [["2 dec", "Order 45120 bekräftad"], ["14 nov", "Reklamation, fel dimension · löst"], ["3 okt", "Ramavtal förlängt till 2027"]] }
    },
    {
      id: "bygg", label: "Bygg och installation", sub: "Besök, arbetsorder, faktura", icon: "house",
      meta: "ÄRENDE #12988 · INKOMMET 13:20 VIA TELEFON", title: "Flytta besök och saknad faktura", time: "13:26",
      sources: [
        ["CRM", "Karin Lund", "Privatkund · villa i Bro<br>E-post ändrad 3 dec"],
        ["ARBETSORDER", "AO-7781 värmepump", "Installation tors 17 dec 08–12<br>Montör: Ali R."],
        ["PLANERING", "Lediga tider", "Tis 22 dec 08–12<br>Ons 23 dec 12–16"],
        ["EKONOMI", "Handpenning 5 000 kr", "Faktura skickad 1 dec<br>till gammal e-postadress"]
      ],
      message: "\"Montören skulle komma på torsdag men jag måste jobba. Går det att flytta till nästa vecka? Och jag har aldrig fått fakturan för handpenningen.\" (antecknat från samtal)",
      intent: ["Vill flytta torsdagens installation", "Önskar en tid nästa vecka", "Har inte fått fakturan för handpenningen"],
      opts: [
       { t: "Flytta till tisdag 22 dec 08–12", rec: true, chk: [["ok", "Samma montör, Ali R., är ledig"], ["ok", "Kunden bad om nästa vecka"], ["ok", "Förfallodag kan flyttas 14 dagar enligt era regler"]], eff: "Nytt besök 22 dec, faktura skickas om",
         steps: [["Planering", "besök flyttas till tis 22 dec 08–12"], ["Arbetsorder", "montören får ny tid"], ["Ekonomi", "e-post uppdateras, faktura skickas om"], ["Ekonomi", "förfallodag flyttas 14 dagar"]],
         reply: "Hej Karin, vi har flyttat installationen till tisdag 22 december kl. 08–12. Fakturan för handpenningen gick till din gamla e-postadress. Vi har skickat den till den nya, och förfallodagen är flyttad två veckor. Mvh Sara" },
       { t: "Flytta till onsdag 23 dec 12–16", rec: false, chk: [["ok", "Samma montör, Ali R."], ["ok", "Eftermiddag, om kunden jobbar förmiddag"], ["warn", "Kort före jul om något saknas"]], eff: "Nytt besök 23 dec, faktura skickas om",
         steps: [["Planering", "besök flyttas till ons 23 dec 12–16"], ["Arbetsorder", "montören får ny tid"], ["Ekonomi", "e-post uppdateras, faktura skickas om"], ["Ekonomi", "förfallodag flyttas 14 dagar"]],
         reply: "Hej Karin, vi har flyttat installationen till onsdag 23 december kl. 12–16. Fakturan för handpenningen har vi skickat till din nya e-postadress, och förfallodagen är flyttad två veckor. Mvh Sara" },
       { t: "Låt kunden välja tid själv", rec: false, chk: [["ok", "Kunden väljer det som passar"], ["warn", "Tiden kan bli upptagen innan hon bokar"]], eff: "Bokningslänk skickas, faktura skickas om",
         steps: [["Planering", "bokningslänk med lediga tider skapas"], ["Planering", "torsdagens besök avbokas"], ["Ekonomi", "e-post uppdateras, faktura skickas om"]],
         reply: "Hej Karin, vi har avbokat torsdagens besök. Här är en länk där du själv väljer en ny tid som passar. Fakturan för handpenningen har vi skickat till din nya e-postadress, och förfallodagen är flyttad två veckor. Mvh Sara" }
      ],
      q: [
        { l: "Visa arbetsorder", k: "read", s: "Arbetsorder", r: [["Arbetsorder", "AO-7781, värmepump"], ["Tid", "Tors 17 dec 08–12"], ["Montör", "Ali R."]] },
        { l: "Hitta lediga tider", k: "read", s: "Planering", r: [["Tis 22 dec", "08–12, Ali R."], ["Ons 23 dec", "12–16, Ali R."], ["Mån 28 dec", "08–12, Jonas P."]] },
        { l: "Hämta faktura", k: "read", s: "Ekonomi", att: "Faktura handpenning 7781.pdf", r: [["Faktura", "Handpenning AO-7781"], ["Belopp", "5 000 kr"], ["Skickad till", "karin.lund@gammal.se"]] },
        { l: "Flytta besök", k: "write", s: "Planering", r: [["Från", "Tors 17 dec 08–12"], ["Till", "Tis 22 dec 08–12"], ["Montör", "Ali R. får SMS"]] },
        { l: "Skicka om faktura", k: "write", s: "Ekonomi", r: [["Till", "karin.lund@exempel.se (ny)"], ["Förfallodag", "Flyttas 14 dagar"]] }
      ],
      pending: [["#12988", "Flytta besök och saknad faktura", "Karin Lund", "Flytta till 22 dec och skicka om faktura"], ["#12981", "Garantiärende, droppande element", "BRF Solgläntan", "Boka servicebesök inom garanti"], ["#12975", "Vill ha offert på tillägg", "Mats Ek", "Skapa ÄTA och skicka offert"]],
      cust: { name: "Karin Lund", info: "Privatkund · villa i Bro", rows: [["Projekt", "Värmepump, AO-7781"], ["E-post", "karin.lund@exempel.se (ny 3 dec)"], ["Obetalt", "5 000 kr handpenning"]], hist: [["3 dec", "E-post ändrad i CRM"], ["1 dec", "Handpenningsfaktura skickad"], ["28 nov", "Avtal signerat"]] }
    }
  ];

  var NAV = [["case", "Mina ärenden", "14"], ["pending", "Väntar på godkännande", "3"], ["customer", "Kunder", ""], ["actions", "Automatiseringar", ""]];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function tag(name) { var c = TAG[name.toUpperCase()] || ["#464E57", "#EEF0F2"]; return '<span class="tag" style="color:' + c[0] + ';background:' + c[1] + '">' + esc(name.toUpperCase()) + "</span>"; }
  function svg(k, size) { return '<svg width="' + (size || 24) + '" height="' + (size || 24) + '" viewBox="0 0 24 24" fill="none" stroke="#16191D" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + "</svg>"; }
  function addMin(t, m) { var p = t.split(":"), x = +p[0] * 60 + +p[1] + m; return ("0" + Math.floor(x / 60) % 24).slice(-2) + ":" + ("0" + x % 60).slice(-2); }

  function init() {
    var root = document.getElementById("demo");
    if (!root) return;
    var one = function (k) { return root.querySelector('[data-demo="' + k + '"]'); };
    var tabs = one("tabs"), nav = one("nav"), panel = one("panel");
    var c = null, view = "case", st = {};
    var timers = [];
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function freshState() { return { qa: null, qaDone: {}, att: [], editing: false, sel: null, typing: false, decision: null, reason: null, stepIdx: -1, pend: {}, open: null }; }

    /* ---------- vyer ---------- */
    function viewCase() {
      var o = st.sel !== null ? c.opts[st.sel] : null;
      var phase = st.decision === "approved" ? 4 : st.decision === "running" ? 4 : o ? 3 : 2;
      var h = '<div><div class="mono" style="font-size:12px;color:#464E57">' + esc(c.meta) + '</div><h3 style="margin:4px 0 0;font-size:28px;letter-spacing:-.02em">' + esc(c.title) + "</h3></div>";

      // flödet
      var F = [["Lagret samlar underlag", 1], ["Lagret ger alternativ", 2], ["Du väljer", 3], ["Lagret utför", 4]];
      h += '<div class="flow">' + F.map(function (f) { var s = f[1] < phase ? "done" : f[1] === phase ? "on" : ""; return '<div class="fs ' + s + '"><b>' + (f[1] < phase ? "✓" : f[1]) + "</b>" + f[0] + "</div>"; }).join("") + "</div>";

      // underlag
      h += '<div style="display:flex;flex-wrap:wrap;gap:14px"><div style="flex:2 1 460px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px">';
      c.sources.forEach(function (s) { h += '<div class="card" style="display:flex;flex-direction:column;gap:6px">' + tag(s[0]).replace('class="tag"', 'class="tag" style="align-self:flex-start"') + '<div style="font-size:17px;font-weight:600">' + esc(s[1]) + '</div><div style="font-size:14px;line-height:1.5;color:#464E57">' + s[2] + "</div></div>"; });
      h += '</div><div class="card" style="flex:1 1 260px;display:flex;flex-direction:column;gap:8px"><div style="font-size:15px;font-weight:600">Kundens meddelande</div><div style="font-size:15px;line-height:1.55;color:#3A4149;background:#F6F7F8;border-radius:10px;padding:14px">' + esc(c.message) + "</div>" +
        '<div class="ai"><div style="display:flex;align-items:center;gap:8px"><span class="aib">AI</span><span style="font-size:14px;font-weight:700">AI har tolkat frågan</span></div>' + c.intent.map(function (x) { return '<div style="font-size:14px;line-height:1.4">· ' + esc(x) + "</div>"; }).join("") + "</div></div></div>";

      // beslutsstöd
      h += '<div class="dec"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><div><div class="mono" style="font-size:12px;letter-spacing:.06em;color:#6B4510">BESLUTSSTÖD</div><div style="font-size:22px;font-weight:700;letter-spacing:-.02em">Vad ska göras? Du väljer.</div></div><div style="font-size:14px;color:#464E57;max-width:420px">AI-lagret har kontrollerat underlaget mot era regler och tagit fram alternativ. Inget händer förrän du har valt och klickat Utför.</div></div><div class="opts">';
      c.opts.forEach(function (op, i) {
        var on = st.sel === i, lock = st.decision === "running" || st.decision === "approved";
        h += '<button type="button" class="opt" data-opt="' + i + '" aria-pressed="' + on + '"' + (lock && !on ? " disabled" : "") + ">" +
          '<span style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="mono" style="font-size:12px;white-space:nowrap">ALTERNATIV ' + (i + 1) + "</span>" + (op.rec ? '<span class="tag" style="background:#16191D;color:#FFFFFF">REKOMMENDERAS</span>' : "") + "</span>" +
          '<span style="font-size:18px;font-weight:700;line-height:1.25">' + esc(op.t) + "</span>" +
          '<span style="display:flex;flex-direction:column;gap:4px">' + op.chk.map(function (k) { return '<span style="font-size:13.5px;line-height:1.4;display:flex;gap:6px"><span style="font-weight:700;color:' + (k[0] === "ok" ? "#1E6B3A" : "#A3471F") + '">' + (k[0] === "ok" ? "✓" : "!") + "</span><span>" + esc(k[1]) + "</span></span>"; }).join("") + "</span>" +
          '<span style="font-size:13.5px;color:#3A4149;border-top:1px solid #E3E6E9;padding-top:8px"><strong>Resultat:</strong> ' + esc(op.eff) + "</span>" +
          '<span class="pk">' + (on ? "✓ DU HAR VALT DETTA" : "Välj detta alternativ →") + "</span></button>";
      });
      h += "</div>";
      if (!st.decision || st.decision === "rejecting") h += '<button type="button" class="btn lt" data-act="reject" style="align-self:flex-start">Inget av alternativen passar</button>';
      if (st.decision === "rejecting") h += '<div class="res"><div style="font-weight:700;margin-bottom:8px">Varför passar inget?</div><div style="display:flex;flex-wrap:wrap;gap:8px">' + ["Fel underlag", "Kunden har redan fått hjälp", "Saknar ett alternativ"].map(function (r) { return '<button type="button" class="btn lt" data-reason="' + esc(r) + '">' + esc(r) + "</button>"; }).join("") + '<button type="button" class="btn lt" data-act="reset">Ångra</button></div></div>';
      if (st.decision === "rejected") h += '<div class="res" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:center"><span>Du hanterar ärendet själv. Orsak: <strong>' + esc(st.reason) + "</strong>. Inget ändrades. Orsaken loggas och används för att förbättra alternativen.</span>" + '<button type="button" class="btn lt" data-act="reset">Visa igen</button></div>';
      h += "</div>";

      // utförande
      if (!o && st.decision !== "rejected") {
        h += '<div style="border:2px dashed #B9BEC4;border-radius:14px;padding:22px;text-align:center;color:#464E57;font-size:15px">Välj ett alternativ ovan. Då visas exakt vad AI-lagret gör i era system och ett färdigt svar till kunden.</div>';
      }
      if (o) {
        h += '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:stretch"><div class="card" style="flex:1 1 360px;display:flex;flex-direction:column;gap:10px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-size:15px;font-weight:600">' + '<span style="display:inline-flex;align-items:center;gap:8px"><span class="aib">AI</span>' + (st.decision === "approved" ? "Skickat svar" : st.typing ? "AI skriver svaret…" : "AI-genererat svar för alternativ " + (st.sel + 1)) + "</span>" + "</div>" + (st.editing ? '<span class="mono" style="font-size:11px;color:#8A4A0B">SKRIV DIREKT I RUTAN</span>' : "") + "</div>" +
          '<div data-reply contenteditable="' + (st.editing ? "true" : "false") + '" style="font-size:15px;line-height:1.55;color:#3A4149;border:1px dashed #B9BEC4;border-radius:10px;padding:14px">' + (st.typing ? "" : esc(st.replyText || o.reply)) + "</div>" +
          (st.decision ? "" : '<div style="font-size:13px;color:#464E57">Skrivet av AI utifrån kundens fråga, underlaget och ert val. Du granskar och kan ändra innan det skickas.</div>');
        if (st.att.length) h += '<div style="display:flex;flex-wrap:wrap;gap:6px">' + st.att.map(function (a) { return '<span class="tag" style="background:#EEF0F2;color:#16191D;font-size:12px">Bilaga: ' + esc(a) + "</span>"; }).join("") + "</div>";
        h += "</div>";
        h += '<div style="flex:1 1 360px;background:#16191D;color:#FBFBF9;border-radius:14px;padding:20px;display:flex;flex-direction:column;gap:12px">' +
          '<div class="mono" style="font-size:11px;letter-spacing:.06em;color:#E8B46A">' + (st.decision === "approved" ? "UTFÖRT" : st.decision === "running" ? "AI-LAGRET UTFÖR NU" : "DET HÄR GÖR AI-LAGRET NÄR DU KLICKAR UTFÖR") + '</div><div style="font-size:19px;font-weight:600">' + esc(o.t) + '</div><div style="display:flex;flex-direction:column;gap:8px">';
        o.steps.forEach(function (s, i) {
          var txt = "väntar på dig", col = "#B9BEC4", cls = "";
          if (st.decision === "approved" || st.decision === "running") {
            if (i < st.stepIdx || st.decision === "approved") { txt = s[2] ? "väntar på nästa steg" : "klart " + c.time; col = s[2] ? "#E8B46A" : "#7FD3A0"; }
            else if (i === st.stepIdx) { txt = "utför…"; col = "#FBFBF9"; cls = "run"; }
          }
          h += '<div style="display:flex;justify-content:space-between;gap:12px;font-size:14px;border-top:1px solid #2F353C;padding-top:8px"><span><strong>' + esc(s[0]) + "</strong> · " + esc(s[1]) + '</span><span class="mono ' + cls + '" style="font-size:12px;color:' + col + ';white-space:nowrap">' + txt + "</span></div>";
        });
        h += '<div style="display:flex;justify-content:space-between;gap:12px;font-size:14px;border-top:1px solid #2F353C;padding-top:8px"><span><strong>Kund</strong> · svaret skickas</span><span class="mono" style="font-size:12px;color:' + (st.decision === "approved" ? "#7FD3A0" : "#B9BEC4") + '">' + (st.decision === "approved" ? "skickat " + c.time : "väntar på dig") + "</span></div></div>";
        if (!st.decision && !st.typing) {
          h += '<div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" class="btn pri" data-act="approve">Utför alternativ ' + (st.sel + 1) + '</button><button type="button" class="btn sec" data-act="edit">' + (st.editing ? "Klar med svaret" : "Ändra svaret") + '</button><button type="button" class="btn sec" data-act="unsel">Välj ett annat</button></div>';
          if (st.editing) h += '<div style="font-size:13px;color:#E8B46A">Skriv om svaret i rutan. Det du ändrar sparas och förbättrar nästa förslag.</div>';
        }
        if (st.decision === "approved") h += '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;font-size:14px;color:#D5D9DD"><span>Valt och godkänt av Sara L. ' + c.time + " · allt loggat</span>" + '<button type="button" class="btn sec" data-act="reset">Visa igen</button></div>';
        h += "</div></div>";
      }

      // egna automatiseringar
      h += '<div class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><div style="font-weight:700;font-size:16px">Fler automatiseringar du kan starta själv</div><div style="font-size:13px;color:#464E57">' +
        '<span class="tag" style="background:#E5F3EA;color:#1E6B3A">HÄMTAR</span> ändrar inget · <span class="tag" style="background:#FBEEDC;color:#8A4A0B">UTFÖR</span> körs när du godkänner</div></div><div style="display:flex;flex-wrap:wrap;gap:8px">';
      c.q.forEach(function (a, i) {
        h += '<button type="button" class="qa" data-qa="' + i + '" aria-pressed="' + (st.qa === i) + '"><span class="k' + (a.k === "write" ? " w" : "") + '">' + (a.k === "write" ? "UTFÖR" : "HÄMTAR") + "</span>" + esc(a.l) + (st.qaDone[i] ? " ✓" : "") + "</button>";
      });
      h += "</div>";
      if (st.qa !== null) h += qaResult(c.q[st.qa], st.qa);
      h += "</div>";
      return h;
    }

    function qaResult(a, i) {
      var done = st.qaDone[i];
      var h = '<div class="res"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center"><div style="font-weight:700;font-size:16px">' + esc(a.l) + "</div>" + tag(a.s) + "</div>";
      if (a.k === "read") h += '<div class="mono" style="font-size:12px;color:#6B4510;margin:6px 0 4px">HÄMTAT FRÅN ' + esc(a.s.toUpperCase()) + " PÅ 0,4 S · INGET ÄNDRAT</div>";
      else h += '<div class="mono" style="font-size:12px;color:#6B4510;margin:6px 0 4px">' + (done ? "UTFÖRT I " + esc(a.s.toUpperCase()) + " " + addMin(c.time, -2) + " · LOGGAT" : "DET HÄR HÄNDER OM DU GODKÄNNER") + "</div>";
      a.r.forEach(function (r) { h += '<div class="row"><span style="color:#464E57">' + esc(r[0]) + '</span><span style="font-weight:600;text-align:right">' + esc(r[1]) + "</span></div>"; });
      h += '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">';
      if (a.k === "read" && a.att) h += st.att.indexOf(a.att) < 0 ? '<button type="button" class="btn lt" data-attach="' + i + '">Bifoga i svaret</button>' : '<span style="font-size:14px;font-weight:600;color:#1E6B3A;align-self:center">Bifogad i svaret ✓</span>';
      if (a.k === "write" && !done) h += '<button type="button" class="btn pri" data-qago="' + i + '">Godkänn och utför</button>';
      h += '<button type="button" class="btn lt" data-qaclose>Stäng</button></div></div>';
      return h;
    }

    function viewPending() {
      var h = '<h3 style="margin:0;font-size:26px;letter-spacing:-.02em">Väntar på godkännande</h3><p style="margin:0;color:#464E57;font-size:15px">AI-lagret har förberett ett förslag i varje ärende. Klicka på ett ärende för att se förslaget.</p><div class="card" style="padding:6px 18px">';
      c.pending.forEach(function (p, i) {
        var done = st.pend[i], open = st.open === i;
        h += '<div style="border-top:' + (i ? "1px solid #EEF0F2" : "0") + ';padding:12px 0"><button type="button" data-pend="' + i + '" style="font:inherit;cursor:pointer;width:100%;background:none;border:0;padding:0;text-align:left;display:flex;justify-content:space-between;gap:12px;align-items:center;min-height:44px">' +
          '<span><span class="mono" style="font-size:12px;color:#464E57">' + esc(p[0]) + '</span><br><strong style="font-size:16px">' + esc(p[1]) + '</strong> <span style="color:#464E57">· ' + esc(p[2]) + "</span></span>" +
          '<span class="tag" style="background:' + (done ? "#E5F3EA;color:#1E6B3A" : "#FFF4E0;color:#6B4510") + '">' + (done ? "UTFÖRT" : "VÄNTAR") + "</span></button>";
        if (open) {
          h += '<div class="res" style="margin-top:8px"><div style="font-size:14px;color:#464E57">Förslag</div><div style="font-weight:700;font-size:17px;margin:2px 0 10px">' + esc(p[3]) + '</div><div style="display:flex;flex-wrap:wrap;gap:8px">';
          if (i === 0) h += '<button type="button" class="btn pri" data-go="case">Öppna ärendet</button>';
          else if (!done) h += '<button type="button" class="btn pri" data-pendok="' + i + '">Godkänn och utför</button>';
          else h += '<span style="font-weight:600;color:#1E6B3A;align-self:center">Utfört och loggat ✓</span>';
          h += "</div></div>";
        }
        h += "</div>";
      });
      return h + "</div>";
    }

    function viewCustomer() {
      var u = c.cust;
      var h = '<h3 style="margin:0;font-size:26px;letter-spacing:-.02em">' + esc(u.name) + '</h3><div style="color:#464E57;font-size:15px">' + esc(u.info) + '</div><div style="display:flex;flex-wrap:wrap;gap:14px">' +
        '<div class="card" style="flex:1 1 300px"><div style="font-weight:700;margin-bottom:6px">Samlat från era system</div>';
      u.rows.forEach(function (r) { h += '<div class="row"><span style="color:#464E57">' + esc(r[0]) + '</span><span style="font-weight:600;text-align:right">' + esc(r[1]) + "</span></div>"; });
      h += '</div><div class="card" style="flex:1 1 300px"><div style="font-weight:700;margin-bottom:6px">Historik</div>';
      u.hist.forEach(function (r) { h += '<div class="row"><span class="mono" style="color:#464E57;font-size:12px">' + esc(r[0]) + "</span><span>" + esc(r[1]) + "</span></div>"; });
      h += '</div></div><div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" class="btn pri" data-go="case">Öppna aktuellt ärende</button><button type="button" class="btn lt" data-go="actions">Visa automatiseringar</button></div>';
      return h;
    }

    function viewActions() {
      var h = '<h3 style="margin:0;font-size:26px;letter-spacing:-.02em">Automatiseringar</h3><p style="margin:0;color:#464E57;font-size:15px;max-width:720px">Det här kan AI-lagret göra i era system i branschen ' + esc(c.label.toLowerCase()) + '. Ni bestämmer vilka som är påslagna. Allt som ändrar något kräver att en handläggare godkänner.</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">';
      c.q.forEach(function (a, i) {
        h += '<div class="card" style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><strong style="font-size:16px">' + esc(a.l) + "</strong>" + tag(a.s) + '</div><div style="font-size:14px;color:#464E57">' +
          (a.k === "write" ? "Utför i " + esc(a.s) + " efter godkännande" : "Hämtar från " + esc(a.s) + ", ändrar inget") + '</div><button type="button" class="btn lt" data-try="' + i + '" style="align-self:flex-start">Prova</button></div>';
      });
      return h + "</div>";
    }

    function draw() {
      // spara ev. redigerad svarstext
      var rep = panel.querySelector("[data-reply]");
      if (rep && st.editing) st.replyText = rep.textContent;
      nav.innerHTML = NAV.map(function (n) { return '<button type="button" class="nb" data-nav="' + n[0] + '"' + (view === n[0] ? ' aria-current="true"' : "") + "><span>" + n[1] + "</span>" + (n[2] ? '<span class="mono" style="font-size:12px">' + n[2] + "</span>" : "") + "</button>"; }).join("");
      panel.innerHTML = view === "pending" ? viewPending() : view === "customer" ? viewCustomer() : view === "actions" ? viewActions() : viewCase();
    }

    function select(nc, keepView) {
      clearTimers();
      c = nc; st = freshState(); if (!keepView) view = "case";
      one("chosen").textContent = c.label;
      tabs.querySelectorAll(".tab").forEach(function (b) {
        var on = b.getAttribute("data-id") === c.id;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        b.querySelector(".cta").textContent = on ? "✓ VISAS NU NEDANFÖR" : "Klicka för att visa →";
      });
      draw();
    }

    function typeReply() {
      clearTimers(); st.typing = true; draw();
      var full = c.opts[st.sel].reply, n = 0, el = panel.querySelector("[data-reply]");
      (function tick() {
        n = Math.min(full.length, n + 3);
        if (el) el.textContent = full.slice(0, n) + (n < full.length ? "▍" : "");
        if (n < full.length) timers.push(setTimeout(tick, 18));
        else { st.typing = false; draw(); }
      })();
    }

    function approve() {
      st.decision = "running"; st.stepIdx = 0; st.editing = false; draw();
      var S = c.opts[st.sel].steps;
      S.forEach(function (_, i) {
        timers.push(setTimeout(function () {
          st.stepIdx = i + 1;
          if (i === S.length - 1) st.decision = "approved";
          draw();
        }, 500 * (i + 1)));
      });
    }

    /* ---------- klick ---------- */
    root.addEventListener("click", function (ev) {
      var t = ev.target.closest("button"); if (!t || !root.contains(t)) return;
      var d = t.dataset;
      if (d.nav) { view = d.nav; draw(); return; }
      if (d.go) { view = d.go; draw(); return; }
      if (d.qa !== undefined) { st.qa = st.qa === +d.qa ? null : +d.qa; draw(); return; }
      if (d.qaclose !== undefined) { st.qa = null; draw(); return; }
      if (d.qago !== undefined) { st.qaDone[+d.qago] = true; draw(); return; }
      if (d.attach !== undefined) { var a = c.q[+d.attach].att; if (st.att.indexOf(a) < 0) st.att.push(a); draw(); return; }
      if (d.try !== undefined) { view = "case"; st.qa = +d.try; draw(); panel.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      if (d.pend !== undefined) { st.open = st.open === +d.pend ? null : +d.pend; draw(); return; }
      if (d.pendok !== undefined) { st.pend[+d.pendok] = true; draw(); return; }
      if (d.opt !== undefined) { if (st.decision === "running" || st.decision === "approved") return; st.sel = +d.opt; st.replyText = null; st.editing = false; st.decision = null; typeReply(); var x = panel.querySelector("[data-reply]"); if (x && window.innerWidth < 800) x.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      if (d.act === "unsel") { st.sel = null; st.replyText = null; st.editing = false; draw(); return; }
      if (d.reason) { st.decision = "rejected"; st.reason = d.reason; draw(); return; }
      if (d.act === "approve") { var r = panel.querySelector("[data-reply]"); if (r && st.editing) st.replyText = r.textContent; approve(); return; }
      if (d.act === "edit") { var r2 = panel.querySelector("[data-reply]"); if (st.editing && r2) st.replyText = r2.textContent; st.editing = !st.editing; draw(); if (st.editing) { var e = panel.querySelector("[data-reply]"); if (e) e.focus(); } return; }
      if (d.act === "reject") { st.editing = false; st.sel = null; st.decision = "rejecting"; draw(); return; }
      if (d.act === "reset") { clearTimers(); var keep = st.att; st = freshState(); st.att = keep; draw(); return; }
    });

    /* ---------- branschval ---------- */
    CASES.forEach(function (cc) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "tab";
      b.setAttribute("role", "tab"); b.setAttribute("data-id", cc.id);
      b.innerHTML = '<span class="ic">' + svg(cc.icon) + '</span><span class="nm">' + esc(cc.label) + '</span><span class="sb">' + esc(cc.sub) + '</span><span class="cta"></span>';
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        select(cc);
        if (window.history && history.replaceState) history.replaceState(null, "", "?bransch=" + cc.id + "#demo");
        if (window.innerWidth < 800) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      tabs.appendChild(b);
    });
    tabs.addEventListener("keydown", function (ev) {
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
      ev.preventDefault();
      var i = CASES.indexOf(c), n = CASES.length, nx = CASES[(i + (ev.key === "ArrowRight" ? 1 : n - 1)) % n];
      select(nx); tabs.querySelector('[data-id="' + nx.id + '"]').focus();
    });

    var want = new URLSearchParams(window.location.search).get("bransch");
    select(CASES.filter(function (x) { return x.id === want; })[0] || CASES[0]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
