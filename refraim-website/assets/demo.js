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
       { t: "Återbetala direkt, före returen", rec: false, chk: [["ok", "Trogen kund: 7 ordrar, 0 returer"], ["ok", "Kunden får pengarna i dag"], ["warn", "Pengarna går ut innan jackan är tillbaka"]], eff: "Återbetalning 1 299 kr i dag, jackan kommer i retur",
         steps: [["Webbutik", "retur skapas för order #100482"], ["Frakt", "retursedel med QR-kod skickas"], ["Betalning", "återbetalning 1 299 kr till Klarna i dag"], ["Ekonomi", "kvitto 20591 bifogas i svaret"]],
         reply: "Hej Elin, vi har skapat en retur och skickat en retursedel till din e-post. Eftersom du är en trogen kund betalar vi tillbaka 1 299 kr redan i dag, du behöver inte vänta tills paketet har kommit fram. Kvittot finns bifogat. Mvh Sara" }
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

  /* Fler ärenden i kön per bransch (påhittade). */
  var MORE = {
ehandel: [
 { nr: "#51870", title: "Fel färg levererad", who: "Omar Haddad", ch: "E-post", at: "15:41", time: "16:06",
   message: "\"Jag beställde den gröna ryggsäcken men fick en svart. Kan ni skicka rätt färg? Behöver den till helgen.\"",
   intent: ["Fick fel färg på ryggsäck, order #100477", "Vill ha rätt färg", "Behöver den före helgen"],
   sources: [["WEBBUTIK", "Order #100477", "Ryggsäck Tur 28 l, grön · 899 kr"], ["LAGER", "Grön finns", "12 st i lager · plockfel registrerat 13 dec"], ["FRAKT", "Express möjlig", "Framme fredag om den skickas i dag"]],
   opts: [
     { t: "Skicka grön med express + retursedel", rec: true, chk: [["ok", "Plockfel hos oss, kunden ska inte betala"], ["ok", "Express hinner före helgen"]], eff: "Grön framme fredag, svart kommer i retur",
       steps: [["Lager", "grön ryggsäck reserveras"], ["Webbutik", "ersättningsorder utan kostnad"], ["Frakt", "expressfrakt bokas"], ["Frakt", "retursedel för svart skickas"]],
       reply: "Hej Omar, förlåt för felet. En grön ryggsäck skickas med express i dag och är hos dig på fredag. Du har också fått en retursedel för den svarta. Mvh Sara" },
     { t: "Skicka grön med vanlig frakt + retursedel", rec: false, chk: [["ok", "Billigare för er"], ["!", "Framme måndag, efter helgen"], ["!", "Kunden behöver den till helgen"]], eff: "Grön framme måndag, svart kommer i retur",
       steps: [["Lager", "grön ryggsäck reserveras"], ["Webbutik", "ersättningsorder utan kostnad"], ["Frakt", "vanlig frakt bokas"], ["Frakt", "retursedel för svart skickas"]],
       reply: "Hej Omar, förlåt för felet. En grön ryggsäck skickas i dag och är hos dig på måndag. Du har också fått en retursedel för den svarta. Mvh Sara" }
   ] },
 { nr: "#51862", title: "Var är mitt paket?", who: "Lisa Berg", ch: "Chatt", at: "15:30", time: "16:07",
   message: "\"Hej! Jag har inte fått mitt paket än, det skulle komma i måndags. Vet ni var det är?\"",
   intent: ["Paketet har inte kommit, order #100455", "Vill veta var det är"],
   sources: [["WEBBUTIK", "Order #100455", "Löparskor · 1 499 kr · skickad 12 dec"], ["FRAKT", "Försenad hos PostNord", "Ny beräknad leverans 16 dec"]],
   opts: [
     { t: "Skicka spårlänk och ny tid", rec: true, chk: [["ok", "Paketet är på väg, ny tid 16 dec"], ["ok", "Inget att ersätta än"]], eff: "Kunden får spårlänk, ingen kostnad",
       steps: [["Frakt", "spårlänk hämtas"], ["Ärendehantering", "påminnelse 17 dec om paketet inte kommit"]],
       reply: "Hej Lisa, paketet är försenat hos PostNord men på väg. Ny beräknad leverans är i morgon, 16 december. Här är spårlänken. Kommer det inte hör vi av oss. Mvh Sara" },
     { t: "Kontakta fraktbolaget först", rec: false, chk: [["ok", "Bekräftar var paketet är"], ["!", "Spårningen visar redan ny tid"], ["!", "Kunden får vänta på svar"]], eff: "Fråga till PostNord, kunden får besked i morgon",
       steps: [["Frakt", "efterlysning skickas till PostNord"], ["Ärendehantering", "svar skickas, status Väntar"]],
       reply: "Hej Lisa, tack för att du hörde av dig. Vi har frågat PostNord var ditt paket är och återkommer senast i morgon. Mvh Sara" }
   ] },
 { nr: "#51855", title: "Rabattkoden fungerade inte", who: "Anna Lindgren", ch: "E-post", at: "15:12", time: "16:08",
   message: "\"Jag försökte använda koden VINTER20 men den gick inte igenom. Kan ni dra av rabatten i efterhand?\"",
   intent: ["Rabattkod VINTER20 fungerade inte", "Vill ha rabatten i efterhand"],
   sources: [["WEBBUTIK", "Order #100466", "Ullkofta · 1 100 kr · köpt 14 dec"], ["KAMPANJ", "VINTER20 aktiv", "Gäller 1–31 dec, 20 % på stickat"]],
   opts: [
     { t: "Återbetala 220 kr", rec: true, chk: [["ok", "Koden gällde varan och datumet"], ["ok", "Under er gräns för goodwill"]], eff: "220 kr tillbaka till kortet",
       steps: [["Betalning", "220 kr återbetalas"], ["Webbutik", "rabatten noteras på ordern"]],
       reply: "Hej Anna, koden borde ha fungerat. Vi har betalat tillbaka 220 kr till ditt kort, det syns inom 3–5 bankdagar. Mvh Sara" },
     { t: "Skicka till ekonomi för kontroll", rec: false, chk: [["ok", "Ekonomi ser varför koden nekades"], ["!", "Koden gällde redan enligt villkoren"], ["!", "Kunden får vänta 1–2 dagar"]], eff: "Ingen återbetalning nu",
       steps: [["Ärendehantering", "ärendet tilldelas Ekonomi"], ["Ärendehantering", "svar skickas, status Väntar"]],
       reply: "Hej Anna, tack för att du hörde av dig. Vi har bett vår ekonomiavdelning kontrollera rabattkoden. Du får besked inom två arbetsdagar. Mvh Sara" }
   ] }
],
foretag: [
 { nr: "#48209", title: "Minska till 30 licenser", who: "Nordkust Bygg AB", ch: "E-post", at: "08:55", time: "09:33",
   message: "\"Vi vill gå ner från 40 till 30 licenser från årsskiftet. Vad behöver vi göra? /Maria\"",
   intent: ["Vill minska från 40 till 30 licenser", "Från 1 januari"],
   sources: [["AVTAL", "Avtal Bas", "Uppsägning per månad, 30 dagar"], ["PRODUKTADMIN", "40 licenser", "26 användare aktiva senaste 30 dagarna"]],
   opts: [
     { t: "Ändra till 30 från 1 jan", rec: true, chk: [["ok", "Avtalet tillåter, 30 dagars varsel uppfyllt"], ["ok", "26 aktiva användare ryms"]], eff: "30 licenser från 1 jan",
       steps: [["Produktadmin", "30 licenser från 1 jan"], ["Ekonomi", "januarifakturan justeras"], ["CRM", "ändringen noteras"]],
       reply: "Hej Maria, klart. Från 1 januari har ni 30 licenser, och januarifakturan blir lägre. Ni har 26 aktiva användare i dag, så ingen behöver tas bort. Mvh Sara" },
     { t: "Föreslå mindre paket med 30 licenser", rec: false, chk: [["ok", "Lägre pris per licens"], ["!", "Kräver nytt avtal"]], eff: "Offert skickas, ingen ändring än",
       steps: [["CRM", "uppgift till säljare"], ["Ärendehantering", "svar skickas, status Väntar"]],
       reply: "Hej Maria, vi kan ändra till 30 licenser från 1 januari. Det finns också ett paket som blir billigare för 30 användare, så din säljare hör av sig med ett förslag i dag. Mvh Sara" }
   ] },
 { nr: "#48201", title: "Byt fakturaadress", who: "Lindqvist & Co", ch: "Formulär", at: "08:40", time: "09:34",
   message: "\"Vi har flyttat. Ny fakturaadress: Storgatan 12, 111 22 Stockholm. /Per\"",
   intent: ["Ny fakturaadress", "Storgatan 12, 111 22 Stockholm"],
   sources: [["CRM", "Lindqvist & Co", "Per Lindqvist är behörig kontakt"], ["EKONOMI", "Nästa faktura 1 jan", "Gammal adress registrerad"]],
   opts: [
     { t: "Uppdatera i ekonomi och CRM", rec: true, chk: [["ok", "Avsändaren är behörig kontakt"], ["ok", "Hinner före nästa faktura"]], eff: "Ny adress på januarifakturan",
       steps: [["Ekonomi", "fakturaadress ändras"], ["CRM", "adress ändras"]],
       reply: "Hej Per, tack. Fakturaadressen är nu Storgatan 12, 111 22 Stockholm, och den gäller från januarifakturan. Mvh Sara" },
     { t: "Be om bekräftelse först", rec: false, chk: [["ok", "Extra säkert vid adressbyte"], ["!", "Fördröjer en dag"]], eff: "Ingen ändring förrän kunden bekräftar",
       steps: [["Ärendehantering", "bekräftelselänk skickas"]],
       reply: "Hej Per, för säkerhets skull ber vi dig bekräfta adressbytet via länken i det här mejlet. Sedan uppdaterar vi direkt. Mvh Sara" }
   ] },
 { nr: "#48196", title: "Kan inte logga in", who: "Ekström Revision AB", ch: "Chatt", at: "08:31", time: "09:35",
   message: "\"Jag kommer inte in, det står att kontot är låst. /Sofia\"",
   intent: ["Kontot är låst", "Vill komma in igen"],
   sources: [["PRODUKTADMIN", "Sofia Ek", "Låst efter 5 felaktiga försök 08:20"], ["CRM", "Ekström Revision AB", "Sofia är användare, inte admin"]],
   opts: [
     { t: "Lås upp och skicka återställningslänk", rec: true, chk: [["ok", "Låst av felaktiga försök, inget misstänkt"], ["ok", "Länken går till registrerad e-post"]], eff: "Sofia kan logga in igen",
       steps: [["Produktadmin", "kontot låses upp"], ["Produktadmin", "länk för nytt lösenord skickas"]],
       reply: "Hej Sofia, kontot var låst efter för många försök. Vi har låst upp det och skickat en länk för nytt lösenord till din e-post. Mvh Sara" },
     { t: "Be företagets admin låsa upp", rec: false, chk: [["ok", "Admin har kontroll"], ["!", "Tar längre tid för Sofia"]], eff: "Admin får en uppgift",
       steps: [["Ärendehantering", "meddelande till kundens admin"]],
       reply: "Hej Sofia, ditt konto är låst. Er administratör kan låsa upp det, vi har skickat en påminnelse till hen. Mvh Sara" }
   ] }
],
transport: [
 { nr: "#77131", title: "Leveransbevis saknas", who: "Bergs Möbler AB", ch: "E-post", at: "07:30", time: "07:54",
   message: "\"Vår kund säger att de inte fått leveransen 11 dec. Kan ni skicka leveransbevis? /Eva\"",
   intent: ["Vill ha leveransbevis", "Sändning 11 dec"],
   sources: [["SPÅRNING", "Levererad 11 dec 10:14", "Signerad av J. Ali, foto finns"], ["TRANSPORTSYSTEM", "Sändning 88231", "2 kollin, Uppsala"]],
   opts: [
     { t: "Skicka leveransbevis med signatur och foto", rec: true, chk: [["ok", "Signatur och foto finns"], ["ok", "Ingen avvikelse registrerad"]], eff: "Kunden får POD direkt",
       steps: [["Spårning", "POD med signatur och foto hämtas"], ["Ärendehantering", "skickas till kunden"]],
       reply: "Hej Eva, sändningen levererades 11 december kl. 10:14 och signerades av J. Ali. Leveransbevis med foto finns bifogat. Mvh Sara" },
     { t: "Starta utredning", rec: false, chk: [["ok", "Om mottagaren bestrider"], ["!", "Inget tyder på fel"]], eff: "Utredning, svar inom 2 dagar",
       steps: [["Transportsystem", "utredning öppnas"], ["Ärendehantering", "svar skickas, status Väntar"]],
       reply: "Hej Eva, vi utreder leveransen och återkommer inom två arbetsdagar. Mvh Sara" }
   ] },
 { nr: "#77122", title: "Skadad pall vid leverans", who: "Hallsta Färg AB", ch: "E-post", at: "07:12", time: "07:55",
   message: "\"En pall kom fram trasig i går, två hinkar läckte. Bilder bifogade. /Jonas\"",
   intent: ["Skadad pall, två hinkar läckte", "Bilder finns"],
   sources: [["SPÅRNING", "Levererad 14 dec", "Anmärkning på fraktsedel: skadad pall"], ["AVTAL", "Ansvar vid transportskada", "Anmälan inom 7 dagar"]],
   opts: [
     { t: "Registrera skada och ersätt", rec: true, chk: [["ok", "Anmärkning gjord vid leverans"], ["ok", "Anmält inom 7 dagar"]], eff: "Skadeärende och ersättning enligt avtal",
       steps: [["Transportsystem", "skadeanmälan med bilder"], ["Ekonomi", "ersättning enligt avtal förbereds", true]],
       reply: "Hej Jonas, tack för bilderna. Vi har registrerat skadan, och eftersom den noterades vid leveransen ersätts den enligt avtalet. Du får besked om beloppet i veckan. Mvh Sara" },
     { t: "Boka upphämtning för besiktning", rec: false, chk: [["ok", "Säkrar bevis"], ["!", "Mer jobb för kunden"]], eff: "Upphämtning bokas",
       steps: [["Transportsystem", "upphämtning bokas"], ["Ärendehantering", "svar skickas"]],
       reply: "Hej Jonas, vi hämtar den skadade pallen i morgon för besiktning och återkommer sedan om ersättningen. Mvh Sara" }
   ] },
 { nr: "#77118", title: "Ändra leveransadress", who: "Sörmlands Trä AB", ch: "Telefon", at: "06:58", time: "07:56",
   message: "\"Kan ni leverera sändningen i morgon till vårt lager i Flen i stället? (antecknat från samtal)\"",
   intent: ["Vill ändra leveransadress", "Lagret i Flen, i morgon"],
   sources: [["TRANSPORTSYSTEM", "Sändning 88302", "Ska till Katrineholm 16 dec"], ["PLANERING", "Tur via Flen", "Plats finns på turen"]],
   opts: [
     { t: "Ändra adress till Flen", rec: true, chk: [["ok", "Ligger på samma tur"], ["ok", "Ingen extra kostnad"]], eff: "Levereras i Flen 16 dec",
       steps: [["Transportsystem", "leveransadress ändras"], ["Spårning", "ny adress till mottagaren"]],
       reply: "Hej, klart. Sändningen levereras i morgon till ert lager i Flen i stället för Katrineholm, utan extra kostnad. Mvh Sara" },
     { t: "Leverera i Katrineholm som planerat", rec: false, chk: [["ok", "Ingen ändring"], ["!", "Kunden bad om Flen"]], eff: "Ingen ändring",
       steps: [["Ärendehantering", "svar skickas"]],
       reply: "Hej, sändningen levereras i Katrineholm som planerat. Hör av dig om du ändå vill ändra. Mvh Sara" }
   ] }
],
industri: [
 { nr: "#30555", title: "Fel artikel levererad", who: "Kvarnby Rör AB", ch: "E-post", at: "09:48", time: "10:13",
   message: "\"Vi fick kopplingar 22 mm men beställde 28 mm. Behöver rätt i veckan. /Ali\"",
   intent: ["Fel dimension levererad", "Behöver 28 mm i veckan"],
   sources: [["AFFÄRSSYSTEM", "Order 45098", "Beställt 28 mm, plockat 22 mm"], ["LAGER", "28 mm finns", "340 st i lager"]],
   opts: [
     { t: "Skicka 28 mm i dag och hämta 22 mm", rec: true, chk: [["ok", "Plockfel hos oss"], ["ok", "Finns i lager"]], eff: "Rätt artikel framme i morgon",
       steps: [["Affärssystem", "reklamation skapas"], ["Lager", "28 mm plockas och skickas"], ["Transportsystem", "upphämtning av 22 mm"]],
       reply: "Hej Ali, förlåt för felet. Kopplingar 28 mm skickas i dag och är framme i morgon. Vi hämtar 22 mm samtidigt, utan kostnad. Mvh Sara" },
     { t: "Kreditera och låt kunden beställa om", rec: false, chk: [["ok", "Enkelt"], ["!", "Kunden får vänta"]], eff: "Kredit på ordern",
       steps: [["Ekonomi", "kreditnota på ordern"]],
       reply: "Hej Ali, vi har krediterat ordern. Lägg gärna en ny beställning på 28 mm så skickar vi den direkt. Mvh Sara" }
   ] },
 { nr: "#30548", title: "Begär prisbekräftelse", who: "Ståls Verkstad AB", ch: "E-post", at: "09:30", time: "10:14",
   message: "\"Kan ni bekräfta priset på 500 st flänsar DN50 enligt vårt ramavtal? /Karl\"",
   intent: ["Vill ha prisbekräftelse", "500 st flänsar DN50"],
   sources: [["AVTAL", "Ramavtal 2026", "Flänsar DN50: 84 kr/st från 250 st"], ["LAGER", "DN50", "620 st i lager"]],
   opts: [
     { t: "Skicka prisbekräftelse enligt avtal", rec: true, chk: [["ok", "Avtalspris gäller från 250 st"], ["ok", "Finns i lager"]], eff: "Bekräftelse 84 kr/st",
       steps: [["Affärssystem", "prisbekräftelse skapas"], ["Ärendehantering", "skickas till kunden"]],
       reply: "Hej Karl, enligt ramavtalet är priset 84 kr per fläns DN50 vid 500 st. Prisbekräftelse bifogas, och vi har allt i lager. Mvh Sara" },
     { t: "Skicka till säljare för volympris", rec: false, chk: [["ok", "Kan ge bättre pris"], ["!", "Kunden bad bara om avtalspris"]], eff: "Säljaren återkommer",
       steps: [["CRM", "uppgift till säljare"]],
       reply: "Hej Karl, din säljare återkommer i dag med pris på 500 flänsar DN50. Mvh Sara" }
   ] },
 { nr: "#30541", title: "Saknar följesedel", who: "Gävle Mekaniska AB", ch: "E-post", at: "09:12", time: "10:15",
   message: "\"Följesedeln saknades i leveransen i går. Kan ni mejla den? /Emma\"",
   intent: ["Saknar följesedel", "Leverans 14 dec"],
   sources: [["AFFÄRSSYSTEM", "Order 45110", "Levererad 14 dec"], ["PRODUKTDATA", "Följesedel FS-45110", "PDF finns"]],
   opts: [
     { t: "Mejla följesedeln", rec: true, chk: [["ok", "PDF finns"], ["ok", "Kontakten är behörig"]], eff: "Följesedel skickas direkt",
       steps: [["Produktdata", "följesedel hämtas"], ["Ärendehantering", "skickas till kunden"]],
       reply: "Hej Emma, här är följesedeln för order 45110. Mvh Sara" },
     { t: "Mejla följesedel och certifikat", rec: false, chk: [["ok", "Kunden slipper fråga igen"], ["!", "Inte efterfrågat"]], eff: "Båda dokumenten skickas",
       steps: [["Produktdata", "följesedel och certifikat hämtas"], ["Ärendehantering", "skickas till kunden"]],
       reply: "Hej Emma, här är följesedeln för order 45110. Vi har också bifogat materialcertifikatet. Mvh Sara" }
   ] }
],
bygg: [
 { nr: "#12981", title: "Garantiärende, droppande element", who: "BRF Solgläntan", ch: "E-post", at: "12:50", time: "13:28",
   message: "\"Ett element i trapphus B droppar. Det installerades i våras. /Styrelsen\"",
   intent: ["Element droppar i trapphus B", "Installerat i våras"],
   sources: [["ARBETSORDER", "AO-7420", "Installation april 2026"], ["AVTAL", "Garanti 2 år", "Gäller till april 2028"], ["PLANERING", "Ledig tid", "Tor 17 dec 08–10"]],
   opts: [
     { t: "Boka servicebesök inom garanti", rec: true, chk: [["ok", "Inom garantitiden"], ["ok", "Ledig tid i veckan"]], eff: "Besök tor 17 dec, ingen kostnad",
       steps: [["Planering", "besök tor 17 dec 08–10"], ["Arbetsorder", "garantiorder skapas"]],
       reply: "Hej, elementet omfattas av garantin. Vi kommer torsdag 17 december kl. 08–10, utan kostnad. Mvh Sara" },
     { t: "Be om bild först", rec: false, chk: [["ok", "Kan lösas utan besök"], ["!", "Fördröjer om det läcker"]], eff: "Väntar på bild",
       steps: [["Ärendehantering", "begäran om bild skickas"]],
       reply: "Hej, kan ni skicka en bild på elementet och kopplingen? Då ser vi om vi kan lösa det direkt eller behöver komma ut. Mvh Sara" }
   ] },
 { nr: "#12975", title: "Vill ha offert på tillägg", who: "Mats Ek", ch: "Telefon", at: "12:31", time: "13:29",
   message: "\"Vi vill ha golvvärme i badrummet också. Vad kostar det? (antecknat från samtal)\"",
   intent: ["Vill lägga till golvvärme i badrum", "Frågar om pris"],
   sources: [["ARBETSORDER", "AO-7790", "Badrumsrenovering, start 12 jan"], ["AVTAL", "Prislista ÄTA", "Golvvärme badrum: från 14 500 kr"]],
   opts: [
     { t: "Skapa ÄTA och skicka offert", rec: true, chk: [["ok", "Hinner före start 12 jan"], ["ok", "Pris enligt prislista"]], eff: "Offert 14 500 kr att signera",
       steps: [["Arbetsorder", "ÄTA skapas på AO-7790"], ["Ekonomi", "offert skickas för signering"]],
       reply: "Hej Mats, golvvärme i badrummet kostar 14 500 kr enligt vår prislista. Offerten ligger i din e-post, signera den så tar vi med det vid start 12 januari. Mvh Sara" },
     { t: "Boka platsbesök först", rec: false, chk: [["ok", "Exakt pris"], ["!", "Tar längre tid"]], eff: "Besök bokas",
       steps: [["Planering", "platsbesök bokas"]],
       reply: "Hej Mats, vi bokar ett kort besök för att se badrummet och ger sedan ett exakt pris. Mvh Sara" }
   ] },
 { nr: "#12969", title: "Fråga om ROT-avdrag", who: "Eva Sund", ch: "E-post", at: "12:10", time: "13:30",
   message: "\"Varför står inte ROT-avdraget på fakturan? /Eva\"",
   intent: ["ROT-avdrag saknas på fakturan"],
   sources: [["EKONOMI", "Faktura 6631", "28 000 kr arbete, ROT ej ifyllt"], ["CRM", "Eva Sund", "Personnummer och fastighet registrerade"]],
   opts: [
     { t: "Skicka ny faktura med ROT", rec: true, chk: [["ok", "Uppgifter för ROT finns"], ["ok", "Arbetet är ROT-berättigat"]], eff: "Ny faktura, 8 400 kr lägre",
       steps: [["Ekonomi", "faktura 6631 krediteras"], ["Ekonomi", "ny faktura med ROT skickas"]],
       reply: "Hej Eva, ROT-avdraget saknades. Vi har skickat en ny faktura där avdraget på 8 400 kr är med, den gamla är makulerad. Mvh Sara" },
     { t: "Be om uppgifter först", rec: false, chk: [["ok", "Om uppgifter behöver bekräftas"], ["!", "Uppgifterna finns redan"]], eff: "Väntar på kund",
       steps: [["Ärendehantering", "begäran om uppgifter skickas"]],
       reply: "Hej Eva, bekräfta gärna fastighetsbeteckningen så skickar vi en ny faktura med ROT-avdraget. Mvh Sara" }
   ] }
]
};

  /* Ärenden som lagret har hanterat automatiskt enligt kundens inställningar. */
  var AUTO = {
    ehandel: [["Spårlänk skickad", "Lisa Berg · 15:52"], ["Orderbekräftelse skickad igen", "Anton Ek · 15:30"], ["Kvitto skickat", "Maja Lind · 14:58"]],
    foretag: [["Fakturakopia skickad", "Bergs Bygg AB · 09:02"], ["Inloggningslänk skickad", "Nordvik AB · 08:51"], ["Kontaktuppgift uppdaterad", "Ekhaga AB · 08:40"]],
    transport: [["Spårningsstatus skickad", "Lagerkompaniet · 07:41"], ["Fraktsedel skickad igen", "Byggvaror Öst · 07:30"], ["POD skickad", "Kakelhuset · 07:12"]],
    industri: [["Orderbekräftelse skickad", "Lindqvist Mek · 09:58"], ["Produktblad skickat", "VVS-Gruppen · 09:44"], ["Leveransstatus skickad", "Norrbygg VVS · 09:30"]],
    bygg: [["Bekräftelse på besökstid", "Per Ström · 13:10"], ["Fakturakopia skickad", "Anna Ek · 12:55"], ["Påminnelse om besök", "Leif Ås · 12:40"]]
  };

  var ECHO = { "CHATT": "Chatt", "E-POST": "E-post", "TELEFON": "Telefon" };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function tag(name) { var c = TAG[name.toUpperCase()] || ["#464E57", "#EEF0F2"]; return '<span class="tag" style="color:' + c[0] + ';background:' + c[1] + '">' + esc(name.toUpperCase()) + "</span>"; }
  function svg(k, size) { return '<svg width="' + (size || 24) + '" height="' + (size || 24) + '" viewBox="0 0 24 24" fill="none" stroke="#16191D" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + "</svg>"; }
  function addMin(t, m) { var p = t.split(":"), x = +p[0] * 60 + +p[1] + m; return ("0" + Math.floor(x / 60) % 24).slice(-2) + ":" + ("0" + x % 60).slice(-2); }

  /* Bygger ärendekön för en bransch: huvudärendet först, sedan fler. */
  function queueFor(b) {
    var m = b.meta.match(/#(\d+).*?(\d\d:\d\d).*VIA (\S+)/) || [];
    var main = { nr: "#" + (m[1] || ""), at: m[2] || "", ch: ECHO[m[3]] || m[3] || "", who: b.cust.name, title: b.title, time: b.time,
      message: b.message, intent: b.intent, sources: b.sources, opts: b.opts, q: b.q, main: true };
    return [main].concat(MORE[b.id] || []);
  }

  function init() {
    var root = document.getElementById("demo");
    if (!root) return;
    var one = function (k) { return root.querySelector('[data-demo="' + k + '"]'); };
    var tabs = one("tabs"), queue = one("queue"), panel = one("panel");
    var B = null, Q = [], cur = 0, S = [], c = null, st = {}, auto = {};
    var timers = [];
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function freshState(cs) {
      var r = 0; cs.opts.forEach(function (o, i) { if (o.rec) r = i; });
      return { qa: null, qaDone: {}, att: [], editing: false, sel: r, typing: false, decision: null, reason: null, stepIdx: -1, showSrc: false, replyText: null };
    }
    function isDone(i) { return S[i] && S[i].decision === "approved"; }
    function isOwn(i) { return S[i] && S[i].decision === "rejected"; }

    /* ---------- ärendekön ---------- */
    function viewQueue() {
      var done = Q.filter(function (_, i) { return isDone(i); }).length;
      var h = '<div class="qh"><div class="mono" style="font-size:11px;letter-spacing:.08em;color:#464E57">ÄRENDEKÖ · ' + Q.length + ' ÖPPNA</div>' +
        '<div style="font-size:14px;line-height:1.4;margin-top:4px"><span class="aib">AI</span> Förslag klara i <strong>' + Q.length + " av " + Q.length + "</strong> ärenden" + (done ? " · <strong>" + done + " utförda</strong>" : "") + "</div></div>";
      Q.forEach(function (q, i) {
        var chip = isDone(i) ? '<span class="chip ok">UTFÖRT ✓</span>' : isOwn(i) ? '<span class="chip own">HANTERAS AV DIG</span>' : '<span class="chip ai">FÖRSLAG KLART</span>';
        var rec = q.opts.filter(function (o) { return o.rec; })[0] || q.opts[0];
        h += '<button type="button" class="qi" data-case="' + i + '" aria-current="' + (i === cur) + '">' +
          '<span style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="mono" style="font-size:11.5px;color:#464E57">' + esc(q.nr) + " · " + esc(q.at) + "</span>" + chip + "</span>" +
          '<span style="font-size:16px;font-weight:700;line-height:1.25">' + esc(q.title) + "</span>" +
          '<span style="font-size:13.5px;color:#464E57">' + esc(q.who) + " · " + esc(q.ch) + "</span>" +
          '<span class="qs"><span style="color:#23466F;font-weight:600">Förslag:</span> ' + esc(rec.t) + "</span></button>";
      });
      var A = AUTO[B.id] || [];
      h += '<div class="autobox"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><strong style="font-size:14px">Automatiskt i dag</strong><span class="mono" style="font-size:11px;color:#1E6B3A">' + (A.length + 9) + ' ÄRENDEN</span></div>' +
        '<div style="font-size:12.5px;color:#464E57;margin:2px 0 6px">Åtgärder ni har satt till Automatisk. Allt loggas.</div>' +
        A.map(function (a) { return '<div class="row" style="font-size:13px"><span>✓ ' + esc(a[0]) + '</span><span class="mono" style="font-size:11px;color:#464E57;white-space:nowrap">' + esc(a[1]) + "</span></div>"; }).join("") + "</div>";
      return h;
    }

    /* ---------- valt ärende ---------- */
    function viewCase() {
      var o = st.sel !== null ? c.opts[st.sel] : null, lock = st.decision === "running" || st.decision === "approved";
      var h = '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:flex-end"><div><div class="mono" style="font-size:12px;color:#464E57">ÄRENDE ' + esc(c.nr) + " · " + esc(c.ch.toUpperCase()) + " · INKOMMET " + esc(c.at) + '</div><h3 style="margin:4px 0 0;font-size:28px;letter-spacing:-.02em;line-height:1.15">' + esc(c.title) + '</h3><div style="font-size:15px;color:#464E57;margin-top:2px">' + esc(c.who) + "</div></div>" +
        '<div class="mono" style="font-size:12px;color:#464E57">ÄRENDE ' + (cur + 1) + " AV " + Q.length + "</div></div>";

      // kundens fråga + AI-tolkning + underlag
      h += '<div class="card" style="display:flex;flex-wrap:wrap;gap:16px">' +
        '<div style="flex:1 1 300px;display:flex;flex-direction:column;gap:6px"><div style="font-size:13px;font-weight:600;color:#464E57">Kundens meddelande</div><div style="font-size:15px;line-height:1.55;color:#3A4149;background:#F6F7F8;border-radius:10px;padding:12px 14px">' + esc(c.message) + "</div></div>" +
        '<div class="ai" style="flex:1 1 260px"><div style="display:flex;align-items:center;gap:8px"><span class="aib">AI</span><span style="font-size:14px;font-weight:700">AI har tolkat frågan</span></div>' + c.intent.map(function (x) { return '<div style="font-size:14px;line-height:1.4">· ' + esc(x) + "</div>"; }).join("") + "</div>" +
        '<div style="flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid #EEF0F2;padding-top:12px"><span style="font-size:13px;color:#464E57">Underlag hämtat från:</span>' + c.sources.map(function (s) { return tag(s[0]); }).join(" ") +
        '<button type="button" class="lnk" data-act="src">' + (st.showSrc ? "Dölj underlag" : "Visa underlag") + "</button></div>";
      if (st.showSrc) {
        h += '<div style="flex:1 1 100%;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">';
        c.sources.forEach(function (s) { h += '<div style="background:#F6F7F8;border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:4px">' + tag(s[0]).replace('class="tag"', 'class="tag" style="align-self:flex-start"') + '<div style="font-size:15px;font-weight:600">' + esc(s[1]) + '</div><div style="font-size:13.5px;line-height:1.45;color:#464E57">' + s[2] + "</div></div>"; });
        h += "</div>";
      }
      h += "</div>";

      // AI föreslår
      h += '<div class="dec"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><div style="display:flex;align-items:center;gap:10px"><span class="aib" style="font-size:12px;padding:3px 8px">AI</span><span style="font-size:22px;font-weight:700;letter-spacing:-.02em">AI föreslår ' + c.opts.length + ' åtgärder. Du väljer.</span></div><div style="font-size:14px;color:#464E57;max-width:430px">Kontrollerat mot era regler. Det rekommenderade är förvalt. Klicka på ett annat för att se vad det skulle göra.</div></div><div class="opts">';
      c.opts.forEach(function (op, i) {
        var on = st.sel === i;
        h += '<button type="button" class="opt" data-opt="' + i + '" aria-pressed="' + on + '"' + (lock && !on ? " disabled" : "") + ">" +
          '<span style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="mono" style="font-size:12px;white-space:nowrap">FÖRSLAG ' + (i + 1) + "</span>" + (op.rec ? '<span class="tag" style="background:#16191D;color:#FFFFFF">REKOMMENDERAS</span>' : "") + "</span>" +
          '<span style="font-size:18px;font-weight:700;line-height:1.25">' + esc(op.t) + "</span>" +
          '<span style="display:flex;flex-direction:column;gap:4px">' + op.chk.map(function (k) { var ok = k[0] === "ok"; return '<span style="font-size:13.5px;line-height:1.4;display:flex;gap:6px"><span style="font-weight:700;color:' + (ok ? "#1E6B3A" : "#A3471F") + '">' + (ok ? "✓" : "!") + "</span><span>" + esc(k[1]) + "</span></span>"; }).join("") + "</span>" +
          '<span style="font-size:13.5px;color:#3A4149;border-top:1px solid #E3E6E9;padding-top:8px"><strong>Resultat:</strong> ' + esc(op.eff) + "</span>" +
          '<span class="pk">' + (on ? "✓ VALT" : "Välj detta förslag →") + "</span></button>";
      });
      h += "</div>";
      if (!lock && st.decision !== "rejected") h += '<button type="button" class="lnk" data-act="reject" style="align-self:flex-start">Inget av förslagen passar</button>';
      if (st.decision === "rejecting") h += '<div class="res"><div style="font-weight:700;margin-bottom:8px">Varför passar inget?</div><div style="display:flex;flex-wrap:wrap;gap:8px">' + ["Fel underlag", "Kunden har redan fått hjälp", "Saknar ett alternativ"].map(function (r) { return '<button type="button" class="btn lt" data-reason="' + esc(r) + '">' + esc(r) + "</button>"; }).join("") + '<button type="button" class="btn lt" data-act="reset">Ångra</button></div></div>';
      if (st.decision === "rejected") h += '<div class="res" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:center"><span>Du hanterar ärendet själv. Orsak: <strong>' + esc(st.reason) + "</strong>. Inget ändrades. Orsaken loggas och förbättrar förslagen.</span>" + '<span style="display:flex;gap:8px"><button type="button" class="btn lt" data-act="reset">Visa förslagen igen</button>' + nextBtn("lt") + "</span></div>";
      h += "</div>";

      // svar + utförande
      if (o && st.decision !== "rejected" && st.decision !== "rejecting") {
        h += '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:stretch"><div class="card" style="flex:1 1 360px;display:flex;flex-direction:column;gap:10px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="display:inline-flex;align-items:center;gap:8px;font-size:15px;font-weight:600"><span class="aib">AI</span>' + (st.decision === "approved" ? "Skickat svar" : st.typing ? "AI skriver svaret…" : "AI-genererat svar för förslag " + (st.sel + 1)) + "</span>" + (st.editing ? '<span class="mono" style="font-size:11px;color:#8A4A0B">SKRIV DIREKT I RUTAN</span>' : "") + "</div>" +
          '<div data-reply contenteditable="' + (st.editing ? "true" : "false") + '" style="font-size:15px;line-height:1.55;color:#3A4149;border:1px dashed #B9BEC4;border-radius:10px;padding:14px;min-height:96px">' + (st.typing ? "" : esc(st.replyText || o.reply)) + "</div>" +
          (st.decision ? "" : '<div style="font-size:13px;color:#464E57">Skrivet av AI utifrån frågan, underlaget och förslaget. Du granskar och kan ändra innan det skickas.</div>');
        if (st.att.length) h += '<div style="display:flex;flex-wrap:wrap;gap:6px">' + st.att.map(function (a) { return '<span class="tag" style="background:#EEF0F2;color:#16191D;font-size:12px">Bilaga: ' + esc(a) + "</span>"; }).join("") + "</div>";
        h += "</div>";
        h += '<div style="flex:1 1 360px;background:#16191D;color:#FBFBF9;border-radius:14px;padding:20px;display:flex;flex-direction:column;gap:12px">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span class="mono" style="font-size:11px;letter-spacing:.06em;color:#E8B46A">' + (st.decision === "approved" ? "UTFÖRT I ERA SYSTEM" : st.decision === "running" ? "LAGRET UTFÖR NU" : "DET HÄR GÖR LAGRET NÄR DU KLICKAR UTFÖR") + '</span><span class="mono" style="font-size:11px;color:#B9BEC4">INSTÄLLNING: KRÄVER GODKÄNNANDE</span></div><div style="font-size:19px;font-weight:600">' + esc(o.t) + '</div><div style="display:flex;flex-direction:column;gap:8px">';
        o.steps.forEach(function (s, i) {
          var txt = "väntar på dig", col = "#B9BEC4", cls = "";
          if (lock) {
            if (i < st.stepIdx || st.decision === "approved") { txt = s[2] ? "väntar på nästa steg" : "klart " + c.time; col = s[2] ? "#E8B46A" : "#7FD3A0"; }
            else if (i === st.stepIdx) { txt = "utför…"; col = "#FBFBF9"; cls = "run"; }
          }
          h += '<div style="display:flex;justify-content:space-between;gap:12px;font-size:14px;border-top:1px solid #2F353C;padding-top:8px"><span><strong>' + esc(s[0]) + "</strong> · " + esc(s[1]) + '</span><span class="mono ' + cls + '" style="font-size:12px;color:' + col + ';white-space:nowrap">' + txt + "</span></div>";
        });
        h += '<div style="display:flex;justify-content:space-between;gap:12px;font-size:14px;border-top:1px solid #2F353C;padding-top:8px"><span><strong>Kund</strong> · svaret skickas</span><span class="mono" style="font-size:12px;color:' + (st.decision === "approved" ? "#7FD3A0" : "#B9BEC4") + '">' + (st.decision === "approved" ? "skickat " + c.time : "väntar på dig") + "</span></div></div>";
        if (!st.decision && !st.typing) {
          h += '<div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" class="btn pri" data-act="approve">Utför förslag ' + (st.sel + 1) + '</button><button type="button" class="btn sec" data-act="edit">' + (st.editing ? "Klar med svaret" : "Ändra svaret") + "</button></div>";
          if (st.editing) h += '<div style="font-size:13px;color:#E8B46A">Skriv om svaret i rutan. Det du ändrar sparas och förbättrar nästa förslag.</div>';
        }
        if (st.decision === "approved") h += '<div style="font-size:14px;color:#D5D9DD">Valt och godkänt av Sara L. ' + c.time + " · allt loggat</div>";
        h += "</div></div>";
        if (st.decision === "approved") {
          var left = Q.filter(function (_, i) { return !isDone(i) && !isOwn(i); }).length;
          h += '<div class="res" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:center"><span style="font-size:15px"><strong>Klart.</strong> ' + (left ? left + " ärenden kvar i kön, alla med förslag klara." : "Kön är tom. Så skulle det se ut med era system.") + "</span>" +
            '<span style="display:flex;flex-wrap:wrap;gap:8px">' + (left ? nextBtn("pri") : '<a class="btn pri" href="#kontakt" style="text-decoration:none">Boka 30 minuter</a>') + '<button type="button" class="btn lt" data-act="reset">Visa igen</button></span></div>';
        }
      }

      // automatiseringar och inställningar (huvudärendet)
      if (c.q) {
        h += '<div class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><div><div style="font-weight:700;font-size:16px">Automatiseringar för det här ärendet</div><div style="font-size:13px;color:#464E57">Ni ställer in varje åtgärd: <strong>Automatisk</strong> eller <strong>Kräver godkännande</strong>. Klicka på inställningen för att ändra.</div></div></div><div style="display:flex;flex-direction:column">';
        c.q.forEach(function (a, i) {
          var au = auto[B.id + i];
          h += '<div class="arow"><button type="button" class="qa" data-qa="' + i + '" aria-pressed="' + (st.qa === i) + '"><span class="k' + (a.k === "write" ? " w" : "") + '">' + (a.k === "write" ? "UTFÖR" : "HÄMTAR") + "</span>" + esc(a.l) + (st.qaDone[i] ? " ✓" : "") + "</button>" + tag(a.s) +
            '<button type="button" class="set' + (au ? " on" : "") + '" data-set="' + i + '" aria-pressed="' + !!au + '"><span class="dot"></span>' + (au ? "Automatisk" : "Kräver godkännande") + "</button></div>";
          if (st.qa === i) h += qaResult(a, i);
        });
        h += "</div></div>";
      }
      return h;
    }

    function nextBtn(cls) {
      for (var k = 1; k <= Q.length; k++) { var j = (cur + k) % Q.length; if (!isDone(j) && !isOwn(j)) return '<button type="button" class="btn ' + cls + '" data-case="' + j + '">Nästa ärende: ' + esc(Q[j].title) + " →</button>"; }
      return "";
    }

    function qaResult(a, i) {
      var done = st.qaDone[i], au = auto[B.id + i];
      var h = '<div class="res" style="margin:6px 0 10px"><div class="mono" style="font-size:12px;color:#6B4510;margin:0 0 4px">';
      if (a.k === "read") h += "HÄMTAT FRÅN " + esc(a.s.toUpperCase()) + " PÅ 0,4 S · INGET ÄNDRAT";
      else h += done ? "UTFÖRT I " + esc(a.s.toUpperCase()) + " " + addMin(c.time, -2) + " · LOGGAT" : au ? "KÖRS AUTOMATISKT ENLIGT ER INSTÄLLNING" : "DET HÄR HÄNDER OM DU GODKÄNNER";
      h += "</div>";
      a.r.forEach(function (r) { h += '<div class="row"><span style="color:#464E57">' + esc(r[0]) + '</span><span style="font-weight:600;text-align:right">' + esc(r[1]) + "</span></div>"; });
      h += '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">';
      if (a.k === "read" && a.att) h += st.att.indexOf(a.att) < 0 ? '<button type="button" class="btn lt" data-attach="' + i + '">Bifoga i svaret</button>' : '<span style="font-size:14px;font-weight:600;color:#1E6B3A;align-self:center">Bifogad i svaret ✓</span>';
      if (a.k === "write" && !done) h += '<button type="button" class="btn pri" data-qago="' + i + '">' + (au ? "Kör nu" : "Godkänn och utför") + "</button>";
      h += '<button type="button" class="btn lt" data-qaclose>Stäng</button></div></div>';
      return h;
    }

    function draw() {
      var rep = panel.querySelector("[data-reply]");
      if (rep && st.editing) st.replyText = rep.textContent;
      queue.innerHTML = viewQueue();
      panel.innerHTML = viewCase();
    }

    function openCase(i) {
      clearTimers();
      if (st && st.typing) st.typing = false;
      cur = i; c = Q[i]; st = S[i]; draw();
    }

    function select(nb) {
      clearTimers();
      B = nb; Q = queueFor(nb); S = Q.map(freshState); cur = 0; c = Q[0]; st = S[0];
      (B.q || []).forEach(function (a, i) { if (auto[B.id + i] === undefined) auto[B.id + i] = a.k === "read"; });
      one("chosen").textContent = B.label;
      tabs.querySelectorAll(".tab").forEach(function (b) {
        var on = b.getAttribute("data-id") === B.id;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        b.querySelector(".cta").textContent = on ? "✓ VISAS NU NEDANFÖR" : "Klicka för att visa →";
      });
      draw();
    }

    function typeReply() {
      clearTimers(); st.typing = true; draw();
      var full = c.opts[st.sel].reply, n = 0, el = panel.querySelector("[data-reply]"), mine = st;
      (function tick() {
        if (mine !== st) return;
        n = Math.min(full.length, n + 3);
        if (el) el.textContent = full.slice(0, n) + (n < full.length ? "▍" : "");
        if (n < full.length) timers.push(setTimeout(tick, 18));
        else { st.typing = false; draw(); }
      })();
    }

    function approve() {
      st.decision = "running"; st.stepIdx = 0; st.editing = false; draw();
      var steps = c.opts[st.sel].steps, mine = st;
      steps.forEach(function (_, i) {
        timers.push(setTimeout(function () {
          mine.stepIdx = i + 1;
          if (i === steps.length - 1) mine.decision = "approved";
          if (mine === st) draw();
        }, 450 * (i + 1)));
      });
    }

    /* ---------- klick ---------- */
    root.addEventListener("click", function (ev) {
      var t = ev.target.closest("button"); if (!t || !root.contains(t)) return;
      var d = t.dataset;
      if (d.case !== undefined) { openCase(+d.case); if (t.closest('[data-demo="panel"]')) panel.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      if (d.set !== undefined) { var key = B.id + d.set; auto[key] = !auto[key]; draw(); return; }
      if (d.qa !== undefined) { st.qa = st.qa === +d.qa ? null : +d.qa; draw(); return; }
      if (d.qaclose !== undefined) { st.qa = null; draw(); return; }
      if (d.qago !== undefined) { st.qaDone[+d.qago] = true; draw(); return; }
      if (d.attach !== undefined) { var a = c.q[+d.attach].att; if (st.att.indexOf(a) < 0) st.att.push(a); draw(); return; }
      if (d.opt !== undefined) { if (st.decision === "running" || st.decision === "approved") return; if (st.sel === +d.opt && !st.typing) return; st.sel = +d.opt; st.replyText = null; st.editing = false; st.decision = null; typeReply(); return; }
      if (d.reason) { st.decision = "rejected"; st.reason = d.reason; draw(); return; }
      if (d.act === "src") { st.showSrc = !st.showSrc; draw(); return; }
      if (d.act === "approve") { var r = panel.querySelector("[data-reply]"); if (r && st.editing) st.replyText = r.textContent; approve(); return; }
      if (d.act === "edit") { var r2 = panel.querySelector("[data-reply]"); if (st.editing && r2) st.replyText = r2.textContent; st.editing = !st.editing; draw(); if (st.editing) { var e = panel.querySelector("[data-reply]"); if (e) e.focus(); } return; }
      if (d.act === "reject") { st.editing = false; st.decision = "rejecting"; draw(); return; }
      if (d.act === "reset") { clearTimers(); var keep = st.att; st = S[cur] = freshState(c); st.att = keep; draw(); return; }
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
      });
      tabs.appendChild(b);
    });
    tabs.addEventListener("keydown", function (ev) {
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
      ev.preventDefault();
      var i = CASES.indexOf(B), n = CASES.length, nx = CASES[(i + (ev.key === "ArrowRight" ? 1 : n - 1)) % n];
      select(nx); tabs.querySelector('[data-id="' + nx.id + '"]').focus();
    });

    var want = new URLSearchParams(window.location.search).get("bransch");
    select(CASES.filter(function (x) { return x.id === want; })[0] || CASES[0]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
