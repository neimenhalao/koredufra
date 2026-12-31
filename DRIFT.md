# Driftshåndbok – Kor e du frå? (koredufra.no)

Brukes av COO-ens daglige økt. Hold dokumentet oppdatert – det er hukommelsen mellom øktene.

## Mål og roller
- **Mål:** over 100 000 sidevisninger per måned organisk (SEO, deling, gjenbesøk), uten annonsebudsjett.
- **Eier** betaler domenet og gjør bare innlogging, betaling og DNS som Claude ikke kan gjøre. **All vekst er COO-ens og teamets ansvar.** Be aldri eieren poste, dele, sende e-post eller verve spillere.
- Meldinger og innlegg i prosjektets navn (e-post, sosiale medier, skjemaer) krever eierens godkjenning: samle dem og be om ett samlet ja.
- Utelukkede tema (se `nettsteder/COO.md`): helse- og finansråd, gambling, voksent innhold, politikk, etterligning av ekte organisasjoner.

## Systemet
- Kode: `C:\Users\DanErikLinde\OneDrive - AREALUTVIKLING AS\Dokumenter\Claude code\koredufra`, repo `neimenhalao/koredufra` (offentlig), gren `main`.
- Live: https://neimenhalao.github.io/koredufra/ (NOINDEX til domenet er koblet). Domene: koredufra.no (kjøpt 2026-11-27, venter på delegering hos Norid).
- Hosting: GitHub Pages via Actions (`.github/workflows/deploy.yml`). Bygger ved push og hver kveld 22:05 UTC: morgendagens dagsfil kommer ut, og gårsdagens klipp havner på dialektsidene. Bygget feiler hvis det ikke finnes en dagsrunde for i morgen, og varsler når bufferen er under 14 dager (`tools/buffer.mjs`).
- Repo-variabler: `NOINDEX=1` (satt). `SITE_DOMAIN` (ikke satt = forhåndsvisning på github.io med `BASE_PATH=/koredufra`; settes til `koredufra.no` når domenet er koblet). `GOATCOUNTER=koredufra` (satt 2026-11-27; endringer i variabler krever nytt bygg for å slå inn). GitHub tillater ikke tomme variabler, så «tom» betyr «ikke opprettet».
- Statistikk: GoatCounter (når satt). Hendelser: `hendelse/spill-av`, `hendelse/gjett-1..5`, `hendelse/ferdig`, `hendelse/del`, `hendelse/lydeksempel`.
  Duell: `duell-start`, `duell-ferdig`, `duell-del`.
  De 12 små spillene (fra 2026-12-18 kveld): `<adresse>-start`, `-ferdig`, `-duell-start`, `-duell-ferdig` og `-del`, f.eks. `hvilket-ar-start`.
  Fra 2026-12-18 også `nordsor-start`, `nordsor-ferdig`, `nordsor-del`, `fritt-start`, `fritt-ferdig` og `utfordret` (åpnet en gyldig utfordring). `hendelse/ferdig` telles nå bare når runden fullføres; før ble den også talt hver gang noen åpnet resultatet igjen, så tallet kan falle litt uten at færre spiller.
- IndexNow: nøkkelfil `site/ec135e3430e6c97eb69aa803b728d78a.txt`. Hoppes over så lenge `NOINDEX=1` eller domenet ikke er satt.
- Lokal forhåndsvisning: `node tools/build.mjs && node tools/serve.mjs 4322` → http://localhost:4322/. For å teste github.io-varianten fra Git Bash: `MSYS_NO_PATHCONV=1 BASE_PATH=/koredufra SITE_DOMAIN=neimenhalao.github.io NOINDEX=1 node tools/build.mjs` (uten `MSYS_NO_PATHCONV=1` gjør Git Bash om `/koredufra` til en Windows-sti). `BUILD_DATE=2026-12-10` simulerer en dato.

## Filer
| Fil | Innhold |
|---|---|
| `site/js/config.js` | `START = '2026-11-27'` (dag #1). **Endres aldri.** |
| `data/klipp.json` | Alle godkjente klipp: id, opak talernøkkel, område, kommune, koordinat, lengde, transkripsjon. Ingen taler-ID fra NB Tale. |
| `data/lyd/<id>.mp3` | 16 kHz mono MP3, 32 kbit/s, 5–12 s, normalisert (ca. 30 KB per klipp). |
| `data/schedule.json` | Dagsplanen. Dag N = `days[N-1]`. **Publiserte dager endres aldri.** |
| `data/eksempler.json` | Fast lydeksempel per dialektområde (brukes aldri i spillet). |
| `data/omrader-def.mjs` | De 22 områdene: kommuner, landsdel, vanskelighetsgrad, preposisjon. |
| `data/omrader-tekst.json` | Kjennetegn per område med kilde (SNL), skrevet og sjekket 2026-11-27. |
| `data/omrader-ekstra.mjs` | Egen tittel, ekstra avsnitt og spørsmål/svar på utvalgte dialektsider (Finnmark, Østfold, Vestfold og Telemark), med SNL-kilder. |
| `data/kommuner.json` | Koordinat (administrasjonssenter) per kommune (Wikidata + manuelle). |
| `tools/sider/spill.mjs` | Forsiden, `/duell/`, `/nord-sor/`, `/fritt-spill/` og `data/spill.json` (bare klipp fra dager før i dag; aldri klipp som står i planen fra i dag). |
| `site/js/logikk.js` | Ren logikk: utfordring i lenken (`#p=0–25000`), titler, parvalg, statistikk, nedtelling. Testes med `npm test`. |
| `site/js/steder.js` | 718 stedsnavn til kartet, viktigste først (Wikidata, CC0). Lages av `tools/lag-steder.mjs` fra `data/raw/steder/*.csv` (id, navn, folketall, koordinat per type: by Q515, småby Q3957, tettsted Q15092344, bosetning Q486972, og `adm.csv` med kommunesentre). Små kommunesentre vises med kommunenavnet. Hvilke navn som får plass, avgjøres i `site/js/sted.js` (`plasserNavn`, `antallVed`), som også gir «Vestland, nær Førde» ved nåla. |
| `site/js/runde.js` | Kartrunden, delt mellom dagens spill (`app.js`) og Fritt spill (`fritt.js`). `duell.js` bygger videre på den: to spillere, skjult første nål, nærmest vinner. `nordsor.js`, `deling.js`, `bilde.js` (delingsbilde) og `statistikk.js` er egne filer. |
| `tools/lag-plakater.mjs` | Tegner plakatene (`site/ill/<id>.svg`, 400 × 260) og eier fargene per spill (`FARGER`: `g` = dyp flate med hvit tekst, `a` = knappefarge). Plakatene brukes på kort, startkort, hylla, resultat og delingsbilder. `tools/make-og-spill.mjs` lager delingsbildene med installert Chrome (bare lokalt). |
| `site/css/smaspill.css` | Hele spilldesignet. `<body class="verden fl-<type>" style="--g;--a" data-ill>` settes av `verden()` i `flerspill.mjs`. Overskrifter: Caprasimo (OFL, `site/fonts/`). Tekstsidene (dialekter, arkiv, om, personvern) har ikke `verden`, og følger lys/mørk visning. |
| `tools/sider/flerspill.mjs` | Liste over alle spill, spillhylla øverst på sidene, sidene til de 12 små spillene og `/spill/`. Nytt spill: legg til i `SMASPILL`, tegn plakaten og velg farger i `tools/lag-plakater.mjs`, kjør den og `node tools/make-og-spill.mjs` og `npm test`. |
| `site/js/quizlogikk.js` | Lager oppgavene i de små spillene fra et frø (samme frø = samme oppgaver) og leser utfordringslenken `#u=frø.poeng.sekunder`. `valg.js`: svaralternativer og duell på delt skjerm. `naermest.js`: nål, årstall og avstand. `quizfelles.js`: startkort, resultat og deling. Stil: `site/css/smaspill.css`. |
| `data/spill/*.json` | Oppgavene. Lages av `node tools/lag-spilldata.mjs` fra `data/spill-lister.mjs` (håndplukket) og `data/raw/spill/` (SSB, Kartverket, Wikidata, Språkrådet, Ordbøkene). Generatoren stopper hvis en fasit ikke stemmer med kilden. `--bilder` henter bildene til `site/bilder/` fra Tidsbilde (bare frie lisenser, allerede vist der). Folketall: nye tall fra SSB i februar 2027. |
| `data/raw/` | **Ikke i git** (inneholder NB Tale-taler-ID-er): `kandidater.json`, `gjennomgang.*`, `vurdert.txt` (alle vurderinger: `ja`/`nei`/`kant`). Ligger i OneDrive-mappa. |

## Klippflyt (slik lages flere dagsrunder)
Kilde: **bare NB Tale modul 3** (spontantale), CC0, https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-31/ (hdl:21.11146/31). Ikke NST (lisens ikke bekreftet) og ikke LIA (NC-lisens).
1. **Hent rådata** (bare hvis de ikke finnes lokalt; ikke i git, ikke i OneDrive). Til en mappe utenfor OneDrive, f.eks. scratchpad:
   - `Annotation.zip` (19 MB) og `Documentation.zip` (4 MB) fra `https://www.nb.no/sbfil/talegjenkjenning/lingit/`. Pakk ut til `<mappe>/ann` og `<mappe>/doc`. Lag `<mappe>/informant.txt` med `iconv -f UTF-16 -t UTF-8 doc/Dokumentasjon/05_NB_Tale_Informantdata.txt`.
   - `sennheiser_3.tar.gz` (3,27 GB, én nedlasting, gjenoppta med `curl.exe -C -` i PowerShell hvis den brytes). Pakk ut bare morsmålsgruppene: `tar -xzf sennheiser_3.tar.gz -C wav --wildcards 'part_3/group_0*' 'part_3/group_10/*' 'part_3/group_11/*' 'part_3/group_12/*' 'part_3/group_24/*'` (ca. 2,9 GB, 30 s).
2. `NBTALE=<mappe> node tools/nbtale-kandidater.mjs` → `data/raw/kandidater.json` (opptil 4 kandidater per taler; filtrerer bort anonymiserte biter, fremmedspråk, egennavn, tall-tunge og svarrøpende ord, talere uten kommune og dem som sa de ikke er representative).
3. `node tools/gjennomgang-liste.mjs 4` → `data/raw/gjennomgang.txt` med bare klipp som **ikke er vurdert ennå** (per 2026-11-27: 355 igjen, fra kandidat 3 og 4 per taler).
4. **Personverngjennomgang – les hver transkripsjon selv** (eller gi underagenter hver sin del av lista med disse reglene, og kontroller svarene). Si **nei** til klipp med:
   - navn, steder, adresser, arbeidsplass, yrke/studier/eksamen, helse, alder, familieforhold (barn, baby, kjæreste, bryllup, pensjonist), økonomi, politikk eller religion;
   - noe som røper svaret (stedsnavn, «der jeg kommer fra», «nordover», dialektprat, lokale kjennetegn som «festningen» i Halden, «solung», «selbuvotter»);
   - meta-prat om opptaket («nå skal jeg snakke i to minutter»), fragmenter, stereotypier;
   - tvil = nei.
   Skriv `<id> ja` eller `<id> nei` i `data/raw/vurdert.txt`.
5. `NBTALE_WAV=<mappe>/wav node tools/lag-klipp.mjs` → nye MP3-er og nye poster i `data/klipp.json`. Klipp uten pause i start eller slutt (ville kuttet midt i et ord) hoppes over automatisk; merk dem `kant` i `vurdert.txt`.
6. `node tools/schedule.mjs` → nye dager legges **etter** eksisterende. Områdene spres i takt med hvor mange klipp de har; maks 2 per landsdel per dag; samme taler ikke to dager på rad.
7. `node tools/build.mjs` (sjekk utskriften), lytt på et par nye klipp lokalt, commit og push.

**Buffer:** hold minst 30 dager med ferdige dagsrunder foran dagens dato. Per 2026-11-27: 41 dager (t.o.m. dag 41 = 6. januar 2027). **Oppdatert 2026-12-18:** runde 2 er gjort (355 vurdert, 151 ja, 139 klippet, 27 nye dager, t.o.m. dag 68 = 2. februar 2027). 4 klipp er til overs. NB Tale-morsmålstalerne er brukt opp; videre drift trenger en ny kilde (backlogg 4).

## Daglig økt
1. Les dette dokumentet, `KOMMERSIALISERING.md`, `nettsteder/COO.md` og siste fil i `rapporter/` (opprettes ved første økt).
2. **Helse:** `gh run list -R neimenhalao/koredufra --limit 3` er grønn; nettstedet svarer (bruk PowerShell `Invoke-WebRequest`, Bash-sandkassen når ikke alltid nettet); dagens `data/dag/N.json` finnes; ingen varsel fra `buffer.mjs` i siste kjøring.
3. **Tall** (når GoatCounter/Search Console finnes): visninger i går, 7 dager, hittil i måneden; hendelser (`ferdig`, `del`); henvisere. Bare les.
4. **Buffer:** `node tools/buffer.mjs`. Under 30 dager → kjør klippflyten (en runde tar 1–2 timer, mest gjennomlesing).
5. **Vekst:** gjør 1–2 punkter fra backloggen (høyest effekt først), test på mobil og desktop, publiser.
6. **Logg:** skriv `rapporter/ÅÅÅÅ-MM-DD.md` (tall, hva som ble gjort, neste steg), oppdater «Status» og backloggen her, commit og push.
7. **Til COO-rapporten:** én linje med tall, gjort, neste, og eventuelt hva eieren må gjøre (bare betaling/innlogging/DNS).

## Lansering på eget domene (når eieren har kjøpt koredufra.no)
1. Eier: DNS hos Domeneshop – A-oppføringer for apex til GitHub Pages (185.199.108.153, .109.153, .110.153, .111.153) og `www` CNAME `neimenhalao.github.io`. Google Search Console: domeneegenskap via TXT. GoatCounter: opprett `koredufra`.
2. Claude: `gh api -X PUT repos/neimenhalao/koredufra/pages -f cname=koredufra.no`, vent på sertifikat, slå på «Enforce HTTPS». `gh variable set SITE_DOMAIN -b koredufra.no`, `gh variable set GOATCOUNTER -b koredufra`, `gh variable delete NOINDEX`. Kjør workflowen. Sjekk robots.txt, sitemap, kanoniske lenker og at IndexNow svarer 200/202. Send inn sitemap i Search Console.

## Status
- **2026-11-27: MVP live** på https://neimenhalao.github.io/koredufra/ med NOINDEX. #1 = fredag 27.11.2026. 227 gjennomgåtte klipp fra 145 talere i 127 kommuner, 22 dialektområder, 41 dagsrunder + 22 lydeksempler. Testet i nettleser på mobil (375 px) og desktop: avspilling på trykk, kart, poeng, fasit, sammendrag, deling, dialektsider. Ikke testet på en fysisk iPhone ennå.
- **2026-11-27 kveld:** koredufra.no kjøpt, men ikke delegert av Norid ennå (NS pendingdelegation.dnshost.net, A 127.0.0.1). `GOATCOUNTER=koredufra` er satt (11:21 UTC); første bygg med tellerskript er dagens push – GoatCounter hadde ingen data før det. Dialekttesten publisert på `/test/` (18 spørsmål, data i `data/test.mjs`, logikk i `site/js/test.js`).
- Klippene er valgt fra transkripsjonene; ingen har lyttet til dem. Avspilling, nivå og kutt er kontrollert maskinelt (normalisert til ca. −19 dBFS, kuttet i pauser). Første lytting på ekte telefon er backlogg 1.

- **2026-12-18: stort løft.** Nytt resultat med deling, utfordringslenke og bilde, «Nord eller sør?» (`/nord-sor/`), «Fritt spill» (`/fritt-spill/`), statistikk, ny dialekttest med 20 spørsmål og delingssider (noindex). `ferdig` telles nå bare når runden fullføres, ikke når resultatet åpnes på nytt, så tallet kan ikke sammenlignes direkte med før.
- **2026-12-18, Duell (`/duell/`)**: bestilt av eieren etter at en TikTok-video med to som spilte mot hverandre, ga hvorerjegfra.no fart. To på samme skjerm, fem stemmer fra tidligere dager, kilometer i stedet for poeng, spillerne bytter på å begynne. Etter hver stemme får stilling, kart og vinner plass på én mobilskjerm, så det er lett å filme. Ingen server; navnene lagres bare i nettleseren.
- **2026-12-18 kveld, 17 spill**: eieren ba om så mange spill som mulig rundt temaet, og at man ser det med en gang. 12 nye spill, alle med solo, utfordringslenke og duell på én skjerm. Forsiden er fortsatt dagens runde (den rangerer på «dialektspill»); hylla med spillene ligger over den og skjules på mobil mens man spiller. Mål 28.12: hvilke spill som startes, fullføres og deles, og om færre fullfører dagens runde.
- **2026-12-18 sent, nytt design på alle 17 spill** (eieren: «samtlige spill ekstremt lite appelerende»). Egen farge og tegnet plakat per spill, skilt for stedsnavn, snakkeboble for ord, figurer som vokser til riktig størrelse når svaret kommer, bil og vei i avstandsspillet, stjerner og konfetti, nye delingsbilder. Testet: alle 12 små spill automatisk spilt alene og i duell på 320 og 390 px, dagens runde, Duell, Nord/sør, Fritt spill og Dialekttesten for hånd i nettleser. Ikke prøvd på ekte telefon. Mål 28.12: andel som starter, fullfører og deler, mot 17.–18.12.
- **2026-12-18 natt, Dialekttesten fjernet** på beskjed fra eieren. 16 spill igjen. `/test/` og de 22 delingssidene sender videre til forsiden. Koden ligger i git før denne endringen.
- **2026-12-18 natt, «guling» (fra Gulen) tatt ut** av «Hvor er en høvding fra?» etter innspill fra eieren: kan leses som et skjellsord. Nye ord og navn i spillene skal sjekkes for slikt før de legges inn.
- **2026-12-18, tåler feil hos GitHub**: live svarte GitHub Pages 503 på `bilde.js`, og da stoppet hele spillet. Bygget pakker nå skriptene i én fil per side (esbuild; mangler det, publiseres løse filer). Skript og stilark prøves på nytt tre ganger (`lastIgjen` i `tools/build.mjs`), dagsdata to ganger (`hentJson`). Stilark og skript har innholdets versjon i adressen (`?v=…`), så nytt og gammelt aldri blandes etter en oppdatering. Test feilen lokalt: `FEIL=js/app.js:2 node tools/serve.mjs 4331`.
- **2026-12-18, kartet** (tilbakemelding fra eieren: bare storbyer og ingen hjelp): 718 stedsnavn som dukker opp når man zoomer, fylkesnavn, «nær …» ved nåla, navn også i fasiten, og zoomknapper nede til høyre.
  - Samme kveld: tre nivåer (ti storbyer i fet skrift, kjente byer, dempede småsteder) og færre navn om gangen (`STIL` og `antallVed` i `site/js/sted.js`). OpenStreetMap-fliser er vurdert og valgt bort: rotete med veier og småsteder, liten kontroll over navnene, og spillernes IP-adresser ville gått til en ekstern tjeneste.

## Kamp om synlighet
Neste mottrekk (øverst = først):
- [x] **Ta tilbake «hvor er jeg fra dialekt spill»** (28.12: borte fra de 8 øverste, var nr. 2 den 23.12): skriv spørsmålet «Hvor er stemmen fra?» og «gratis, uten innlogging» synlig i ingressen på forsiden. Ikke bruk konkurrentens navn, og ikke rør tittelen, som virker på «dialektspill». **Gjort 2026-12-31 (4891d97):** ingress over lydkortet, skjult på mobil etter første gjett. Måles mandag 2027-01-11. Utgangspunkt: plass 3,4 siste 28 dager, ikke blant de 8 første i Google 28.12.
- [x] **«dialekt spill» (to ord):** lenk fra forsiden til /spill/ med teksten «dialekt-spill». Måles 2027-01-04 (tittelen på /spill/ ble endret 23.12). **Lenken gjort 2026-12-31 (4891d97):** står i ingressen på forsiden. Lenken måles mandag 2027-01-11. Utgangspunkt: ikke blant de 8 første i Google 28.12.
- [x] **Flere dagsrunder** (2026-12-18): 27 nye, til og med dag 68 = 2. februar 2027. NB Tale er nå brukt opp.
- [ ] **Ny kilde til stemmer før 3. januar 2027** (da er bufferen under 30 dager). Se backlogg 4. Trenger avgjørelse fra eieren.
- [x] **Bedre deling og mer å gjøre etter fasiten** (bygd 2026-12-18): utfordringslenke, delingsbilde, titler, Nord eller sør?, Fritt spill og statistikk. Mål: andel som deler (3 av 103 før), `utfordret`, og hvor mange som starter en ny modus. Prøv deling og lyd på en ekte iPhone.
- [x] **Egen Finnmark-tekst** (bygget 18.12)**:** tittel og H1 med «Finnmark dialekt», svaret i første setning, spørsmål og svar. Vi er ikke blant de 8 første på «finnmark dialekt» 14.12, selv om Search Console sier plass 8,2.
- [x] **Tittel som svarer på Østfold-siden** (bygget 18.12) (tykk l, kjente ord, lydeksempel), og nevn Sarpsborg, Fredrikstad, Halden og Moss i egne avsnitt: «sarpsborg dialekt» og «halden dialekt» har visninger.
- [x] **Del Vestfold og Telemark i egne seksjoner** (bygget 18.12) med hver sin H2, siden folk søker dem hver for seg.

### 2026-12-28
Search Console siste 7 dager (20.–26.12). Google søkt 28.12 uten personlig tilpasning (norske søk fra Bergen, engelske med gl=us). Snittplass 6,2 (som 23.12).
| Søk | Visn. / klikk (7 d) | Plass (SC) | Plass i Google 28.12 | Over oss |
|---|---|---|---|---|
| hvor er jeg fra dialekt spill | se 28 d: 771 / 59 | 3,4 (28 d) | **ikke blant de 8 første** (2 den 23.12) | hvorerjegfra.no (1 og 3), kode24, dialectdetective.com, Kart i skolen, ordkongen.no |
| gjett dialekten | se 28 d: 170 / 5 | 7,0 (28 d) | **5** (6 den 23.12) | Kart i skolen, hvorerjegfra.no, Nationen, NRK TV |
| dialekt spill | få | – | ikke blant de 8 første | hvorerjegfra.no, Kart i skolen, ordkongen.no, spraksafari.no |
| østfold dialekt | se 28 d: 50 / 0 | 9,7 (28 d) | ikke blant de 7 første (6 den 14.12) | SNL, sarpjazz.no, Språkrådet, Morgenbladet, NRK |
- **Ny konkurrent på to søk:** dialectdetective.com/no. hvorerjegfra.no har også fått omtale i kode24. Ingen ny kartlegging, de er kartlagt 18.12.
- **Målt 28.12 (GoatCounter 19.–27.12, 9 dager):** 200 besøk på forsiden, 138 startet dagens runde, 120 fullførte (87 %). Nye spill: «Hvor ligger det?» 35 starter / 28 fullført, dialektord 20 starter, ekte eller oppdiktet 20, duell 16 startet / 10 ferdig / 1 delt, fritt spill 15, nord eller sør 14. `utfordret` 2. Delt: 2 av 120 fullførte (3 av 103 før). Den nye delingen har altså ikke hjulpet.

### 2026-12-23
Snittplass 6,2 (7,5 for ti dager siden). 20–37 klikk om dagen fra Google 18.–21.12, mot 0–8 før toppen. Kjerneoppdateringen (2.–18.12) har ikke rammet oss.
| Søk (siste 7 dager) | Visn. / klikk | Plass (SC) | Plass i Google 23.12 | Over oss |
|---|---|---|---|---|
| hvor er jeg fra dialekt spill | 734 / 55 | 3,3 | **2** (også 6) | hvorerjegfra.no |
| gjett dialekten | 110 / 4 | 7,1 | **6** (ikke blant de 7 første 18.12) | Kart i skolen, Nationen, NRK TV, hvorerjegfra.no, VG |
| dialekt spill | få | – | ikke blant de 9 første | Kart i skolen, hvorerjegfra.no, ordkongen.no, spraksafari.no |
- **Gjort 23.12:** `/spill/` har fått «Dialekt-spill» og «Gjett dialekten» i tittel, beskrivelse og H2. Mål «dialekt spill» 2027-01-04.

### 2026-12-18: toppen 17.12 (COO)
- **891 «besøk» i GoatCounter 17.12 er ca. 120 besøk på forsiden.** Resten er mest hendelser: hver hele runde gir 7 (spill-av, gjett-1..5, ferdig). 18.12 til kl. 17.39: 157 (20 på forsiden).
- **Årsak:** folk googler et annet spill, «Dialektgjetteren – Hvor er jeg fra?» (hvorerjegfra.no, Raven Labs AS, delt på Reddit og LinkedIn). Search Console siste 24 timer: «hvor er jeg fra dialekt spill» 440 visninger, 42 klikk, plass 2,2. Totalt 80 klikk og 636 visninger, mot 0–8 klikk per dag før.
- **Klikkene stoppet rundt kl. 19–20 den 17.12, mens visningene fortsatte.** Trolig kom hvorerjegfra.no da over oss på sitt eget navn. 18.12 er de nr. 1 på søket, og vi er ikke blant de 9 første. Regn ikke med at denne trafikken blir.
- **Utløsende årsak funnet (18.12 kveld): TikTok.** En profil i Trondheim med ca. 20 000 følgere la ut en video der to spiller hvorerjegfra.no mot hverandre 17.12 kl. 13.22 (30 800 visninger per 18.12). Vi hadde 0 besøk på forsiden før kl. 13 den dagen, 3 i timen fra kl. 13 og 28 i timen fra kl. 14. Tittelen «Hvor er jeg fra?» er synlig i videoen, adressen sto ikke i teksten, så folk googlet. Adressen sto i neste video (18.12 kl. 15.05).
- **Konkurrenten hvorerjegfra.no (Raven Labs AS, Trondheim):** domenet registrert 3.12.2026 (vårt 27.11). Delt på Reddit og LinkedIn ca. 8.12. Har som vi mangler: stemmer sendt inn av spillere (løser tomt lager), «bedre enn 65 %» etter hver stemme, felles resultatliste for venner, stedssøk, klokke, km som hovedtall, tre spill om dagen (det tredje krever konto), maskin som gjetter fylke fra opptak. Vi har: ingen innlogging, arkiv, Fritt spill, Nord eller sør, dialektsider.
- **Hvorfor alle skriver akkurat det samme (sjekket 18.12 kveld):** «hvor er jeg fra dialekt spill» er Googles øverste forslag når man skriver «hvor er jeg fra». 427 av 469 visninger er på mobil. Vi vises fortsatt på plass 2–3 (hvorerjegfra.no har plass 1 og 2 på PC), men de velger det andre spillet: klikkene falt fra kl. 19 den 17.12. 18.12 til ca. kl. 19.30: 35 besøk på forsiden (120 dagen før), 22 fra Google, 22 fullførte. Ingen tegn til at noen har lenket til oss.
- **Mulighet til mandagsrunden:** «gjett dialekten» er også et Google-forslag, men vi er ikke blant de 7 første der, og heller ikke blant de 8 første på «dialekt spill» (to ord).
- **Her står vi sterkt (Google 18.12):** nr. 1 på «dialektspill», nr. 2 på «gjett dialekten spill» (bak hvorerjegfra.no), nr. 7 på «dialektgjetteren». Tittelen på forsiden virker, behold den.
- **Det de har som vi mangler:** tre spill om dagen, konto, innsending av egen stemme og maskin som gjetter fylket. **Det vi har:** arkiv, dialektsider, og ingen innlogging. Ikke bruk navnet deres i titler eller tekst.

### 2026-12-14
Search Console 28 dager (data til 12.12). Google søkt 14.12 uten personlig tilpasning, fra Bergen. Snittplass siste 7 dager 8,4 (8,2 forrige mandag).
| Søk | Visn. / klikk | Plass (SC) | Plass i Google 14.12 | Over oss |
|---|---|---|---|---|
| østfold dialekt | 29 / 0 | 10,5 | 6 | SNL, sarpjazz.no, Språkrådet, Morgenbladet, Østfold Mållag |
| finnmark dialekt | 16 / 0 | 8,2 | ikke blant de 8 første | SNL, NRK, UiT Nordnorske dialekter, nb.no |
| telemark dialekt | 9 / 0 | 6,3 | 4 | SNL, Wikipedia (Bøhering), NRK |
- **Hva de gjør bedre:** SNL er nr. 1 på alle tre, med egen artikkel per fylke og mer fagtekst.
- **Her slår vi dem:** lydeksempel på siden, og vi nevner det i tittelen. Behold det. Vi ligger over NRK på «østfold dialekt».

## Backlogg (vekst, i prioritert rekkefølge)
1. ~~Dialekttesten~~ Fjernet 2026-12-18 etter ønske fra eieren («Den var dårlig»). Ikke bygg den igjen uten ja fra eieren.
2. **Lytt gjennom dagene 1–14 på telefon** (eier eller Claude med lydavspilling) – fjern klipp med støy eller dårlig dialekt fra dager som **ikke** er publisert ennå (bytt i `schedule.json` bare for framtidige dager).
3. **Delingsbilde per dag** (`/dag/N/` har i dag felles og.png): «#N – hvor godt kjenner du dialektene?» med kart. Lag som `tools/make-og-spill.mjs`.
4. **Flere klipp / ny kilde:** først uvurderte NB Tale-kandidater (355). Deretter: be eier sende én e-post til Språkbanken om NST-lisensen (samles i COO-ens liste), eller «Spill inn din dialekt» med eksplisitt samtykke, CC0-vilkår og sletterett (krever backend og personvernvurdering).
5. **Kommunesider** («Dialekten i Volda») for kommuner med 2+ klipp, med klipp fra tidligere dager. Lang hale for SEO.
6. **Statistikk per klipp** («bare 23 % traff Stjørdal i dag») – krever liten backend (Cloudflare Worker + D1). Sterk delingsdriver.
7. **Krysspromotering fra Tidsbilde** (lenke i Tidsbildes resultat) – avtales med Tidsbilde-teamet via COO.
8. **Lærerside:** «Dialekter i Norge – undervisningsopplegg» (vg1–vg3-pensum), lenker til dialektsidene og en klasseversjon. Mulig lenkemagnet.
9. **Widget «Dagens dialekt»** for lokalaviser (iframe), jf. kommersialiseringsplanen.

## Kjente begrensninger
- Svaret er talerens hjemkommune slik den het i 2012–2015, med koordinat for administrasjonssenteret.
- Områdeinndelingen er vår egen. Østfold (2 klipp), Vestfold/Telemark (4), Stavanger/Jæren (5) og Haugalandet (5) har få klipp.
- Transkripsjonene er normalisert til bokmål av Språkbanken; de viser ikke dialektformene.
- Kjennetegnstekstene bygger på SNL-sammendrag hentet med verktøy (WebFetch). Svakest kildegrunnlag: Ofoten/Vesterålen/Lofoten, Salten, Haugalandet, Trøndelag utenom Trondheim, Innlandet, Akershus. Sjekk mot originalartiklene når det er tid.
