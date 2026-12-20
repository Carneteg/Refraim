# refraim-website

Webbplatsen för **Refraim AB**. Hela sajten handlar om ett erbjudande: AI action layer för kundtjänster med 5–50 handläggare som använder Zendesk, Freshdesk eller Intercom. Målgrupp är IT-chefer och kundtjänstchefer. Helt statisk: ren HTML, CSS och ett eget skript (`assets/app.js`). Inget byggsteg, inga beroenden, typsnitten ligger självhostade i `assets/fonts`. Google Analytics 4 (`assets/analytics.js`) laddas bara efter samtycke i cookie-bannern. Besök räknas cookiefritt med Vercel Web Analytics (`/_vercel/insights/script.js`, slås på i Vercel-projektet). Se `/integritet`.

| Sida | Adress | Fil |
|---|---|---|
| Startsida | `/` | `index.html` |
| Integritetspolicy | `/integritet` | `integritet.html` |
| Sidan finns inte | – | `404.html` |

```
.
├── index.html, integritet.html, 404.html
├── assets/
│   ├── style.css, v3.css   # utseende (mörk bas, flödesscheman)
│   ├── app.js              # demosteg, växlar och formulär (öppnar mejl)
│   ├── analytics.js        # cookie-banner och Google Analytics efter samtycke
│   ├── og.png              # delningsbild 1200×630
│   ├── favicon.svg
│   └── fonts/              # självhostade typsnitt
├── favicon.svg
├── robots.txt, sitemap.xml
└── vercel.json             # snygga adresser utan .html, omdirigeringar, säkerhetsrubriker, cache
```

## Förhandsgranska lokalt

```bash
npx serve .
```

Öppna sedan http://localhost:3000. `serve` hanterar adresser utan `.html` på samma sätt som Vercel.

---

## Publicera på Vercel

Det här steget tar ungefär fem minuter och **ändrar ingenting hos one.com**. Webbplatsen hamnar först på en egen adress som slutar på `.vercel.app`.

1. Logga in på [vercel.com](https://vercel.com) med ditt GitHub-konto.
2. Klicka **Add New… → Project**.
3. Välj repositoryt **refraim-website** och klicka **Import**. Ser du det inte, klicka **Adjust GitHub App Permissions** och ge Vercel åtkomst till repot.
4. Ställ in projektet så här:

   | Inställning | Värde |
   |---|---|
   | Framework Preset | **Other** |
   | Root Directory | `./` |
   | Build Command | *lämna tomt* |
   | Output Directory | *lämna tomt* (eller `.`) |
   | Install Command | *lämna tomt* |

5. Klicka **Deploy**.
6. Öppna adressen du får, till exempel `refraim-website.vercel.app`, och gå igenom kontrollistan nedan.

Varje gång något ändras i `main` publicerar Vercel en ny version automatiskt. Ändringar i andra grenar blir förhandsversioner med egna länkar.

### Kontrollista efter första publiceringen

- [ ] Startsidan och `/integritet` öppnas, och länkarna fungerar utan `.html` i adressen.
- [ ] Exempelpanelen på startsidan byter ärende när man väljer bransch.
- [ ] Knapparna "Boka 30 minuter" öppnar ett mejl till tobias@refraim.se, och LinkedIn-länken öppnar rätt sida.
- [ ] De gamla adresserna `/anbud`, `/lokala-nyheter`, `/minglemingle` och `/ai-gapet` skickar vidare till `/`.
- [ ] Sidan ser rätt ut på mobilen.
- [ ] En adress som inte finns, till exempel `/test`, visar 404-sidan.

---

## Koppla domänen refraim.se – ett separat steg som du gör själv

Det här görs **inte** automatiskt. Gör det först när `.vercel.app`-adressen är kontrollerad.

> **Viktigt – e-posten hos one.com:** Byt **inte** namnservrar till Vercel, och ta inte bort eller ändra några **MX-, TXT- (SPF/DKIM/DMARC) eller autodiscover-poster**. De styr e-posten till tobias@refraim.se. Det enda som ska ändras är posterna för själva webbplatsen, nedan.

1. Gå till Vercel: **Project → Settings → Domains**. Lägg till `refraim.se` och `www.refraim.se`, och välj att den ena ska skicka vidare till den andra.
2. Vercel visar exakt vilka poster som behövs. Normalt är det två:

   | Typ | Namn | Värde |
   |---|---|---|
   | A | `@` (refraim.se) | det IP-nummer Vercel visar, oftast `76.76.21.21` |
   | CNAME | `www` | det värde Vercel visar, oftast `cname.vercel-dns.com` |

3. Logga in hos one.com och gå till **DNS-inställningar** för refraim.se. **Ändra bara** A-posten för `@` och CNAME-posten för `www`. Rör ingenting annat.
4. Vänta tills Vercel visar **Valid Configuration**. Det tar oftast några minuter, men kan ta upp till ett dygn. SSL-certifikatet skapas automatiskt.
5. Kontrollera att e-posten fortfarande fungerar: skicka ett mejl **till** och **från** tobias@refraim.se.

**Om något går fel med webbplatsen:** sätt tillbaka de gamla värdena för A och CNAME hos one.com. Skriv upp dem innan du ändrar.

---

## Kontakt

Kontaktknapparna öppnar besökarens e-postprogram med ett mejl till **tobias@refraim.se**. Inget lagras på webbplatsen, och därför behövs ingen server. Cookie-bannern gäller enbart Google Analytics.

`assets/site.js` innehåller fortfarande hjälpkod för formulär med `data-mail-subject`. Ingen sida använder den just nu, men den går att återanvända om ett formulär läggs till.

## Att fylla i

- **Organisationsnummer och ort** finns inte med på sidorna än. Lägg till dem i sidfoten (`<footer>`) på varje sida och i kontaktrutan på startsidan.
- **Domänen** är förutsatt att vara `https://refraim.se` i `canonical`, `og:url`, `sitemap.xml` och `robots.txt`. Blir det en annan adress, sök och ersätt `https://refraim.se` i hela projektet.

## Ändra innehåll

All text ligger direkt i HTML-filerna. Färger och typsnitt anges i varje element:

| Vad | Värde |
|---|---|
| Typsnitt, rubriker och brödtext | Schibsted Grotesk (Google Fonts) |
| Typsnitt, etiketter | IBM Plex Mono (Google Fonts) |
| Text | `#16191D` |
| Bakgrund | `#FBFBF9` |
| Blå accent | `#23466F` |
| Orange accent | `#D08A2E` |


## Lösenordsskydd

Hela sajten kräver lösenord via `middleware.js` (HTTP Basic Auth, gratis på alla Vercel-planer). Lösenordet ligger i miljövariabeln `SITE_PASSWORD` i Vercel-projektet. Byt lösenord genom att ändra variabeln och göra en ny publicering. Saknas variabeln visas ingen sida alls. Gör sajten publik igen genom att ta bort `middleware.js` och `package.json`.
