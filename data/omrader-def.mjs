// Dialektområder i spillet og hvilke kommuner (slik de het da NB Tale ble tatt opp, 2012–2015) som hører til.
// Grupperingen er vår egen, laget for spillet og for oversiktssidene. Den følger i grove trekk vanlige
// regionale inndelinger og NB Tales egne opptaksregioner, men er ikke en fagdialektologisk inndeling.
// land: landsdel (spredning per dag). vansk: 1 = lett å kjenne igjen for de fleste, 3 = vanskelig (rekkefølge per dag).
export const LANDSDEL = { nord: 'Nord-Norge', midt: 'Trøndelag og Nordmøre', vest: 'Vestlandet', sor: 'Sørlandet', ost: 'Østlandet' };
export const OMRADER = [
  { slug: 'finnmark', land: 'nord', vansk: 2, navn: 'Finnmark', grupper: [1], kommuner: ['Hasvik', 'Vadsø', 'Porsanger', 'Lebesby', 'Hammerfest', 'Karasjok', 'Alta', 'Tana', 'Båtsfjord', 'Sør-Varanger'] },
  { slug: 'troms', land: 'nord', vansk: 1, navn: 'Troms', grupper: [1, 2, 24], kommuner: ['Tromsø', 'Harstad', 'Balsfjord', 'Torsken', 'Kåfjord', 'Lyngen', 'Nordreisa', 'Skjervøy', 'Kvænangen'] },
  { slug: 'ofoten-vesteralen-lofoten', land: 'nord', vansk: 3, navn: 'Ofoten, Vesterålen og Lofoten', kort: 'Lofoten/Vesterålen/Ofoten', grupper: [2, 3], kommuner: ['Narvik', 'Tysfjord', 'Bø', 'Sortland', 'Hadsel', 'Vestvågøy'] },
  { slug: 'salten', land: 'nord', vansk: 2, navn: 'Salten', grupper: [3], kommuner: ['Bodø', 'Fauske'] },
  { slug: 'helgeland', i: 'på Helgeland', land: 'nord', vansk: 3, navn: 'Helgeland', grupper: [3, 4], kommuner: ['Rana', 'Leirfjord', 'Vega', 'Grane', 'Brønnøy', 'Alstahaug', 'Vefsn', 'Vevelstad'] },
  { slug: 'trondheim', land: 'midt', vansk: 1, navn: 'Trondheim', grupper: [5, 24], kommuner: ['Trondheim'] },
  { slug: 'trondelag', land: 'midt', vansk: 2, navn: 'Trøndelag', grupper: [4, 5, 24], kommuner: ['Agdenes', 'Hitra', 'Rissa', 'Namsos', 'Hemne', 'Flatanger', 'Skaun', 'Stjørdal', 'Steinkjer', 'Malvik', 'Meldal', 'Orkdal', 'Meråker'] },
  { slug: 'nordmore', i: 'på Nordmøre', land: 'midt', vansk: 3, navn: 'Nordmøre', grupper: [4, 24], kommuner: ['Sunndal', 'Kristiansund', 'Halsa', 'Surnadal'] },
  { slug: 'romsdal', land: 'vest', vansk: 3, navn: 'Romsdal', grupper: [6, 24], kommuner: ['Eide', 'Sandøy', 'Fræna', 'Molde', 'Midsund'] },
  { slug: 'sunnmore', i: 'på Sunnmøre', land: 'vest', vansk: 2, navn: 'Sunnmøre', grupper: [6, 24], kommuner: ['Ålesund', 'Sande', 'Skodje', 'Sykkylven', 'Volda', 'Herøy', 'Ulstein'] },
  { slug: 'nordfjord-sunnfjord', land: 'vest', vansk: 3, navn: 'Nordfjord og Sunnfjord', grupper: [7, 24], kommuner: ['Askvoll', 'Eid', 'Selje', 'Jølster', 'Flora', 'Gloppen', 'Førde', 'Stryn', 'Hornindal'] },
  { slug: 'sogn', land: 'vest', vansk: 3, navn: 'Sogn', grupper: [7, 24], kommuner: ['Leikanger', 'Balestrand', 'Hyllestad', 'Sogndal', 'Gulen'] },
  { slug: 'bergen', land: 'vest', vansk: 1, navn: 'Bergen', grupper: [8, 9, 24], kommuner: ['Bergen', 'Fana'] },
  { slug: 'hordaland', land: 'vest', vansk: 2, navn: 'Hordaland', grupper: [8, 9, 24], kommuner: ['Radøy', 'Lindås', 'Fusa', 'Kvinnherad', 'Stord', 'Vaksdal', 'Fjell', 'Meland'] },
  { slug: 'haugalandet', i: 'på Haugalandet og i Ryfylke', land: 'vest', vansk: 3, navn: 'Haugalandet og Ryfylke', kort: 'Haugalandet/Ryfylke', grupper: [8, 9, 24], kommuner: ['Haugesund', 'Karmøy', 'Hjelmeland'] },
  { slug: 'stavanger-jaeren', i: 'i Stavanger og på Jæren', land: 'vest', vansk: 1, navn: 'Stavanger og Jæren', grupper: [8, 9, 24], kommuner: ['Stavanger', 'Sandnes', 'Time', 'Randaberg'] },
  { slug: 'sorlandet', i: 'på Sørlandet', land: 'sor', vansk: 1, navn: 'Sørlandet', grupper: [10], kommuner: ['Arendal', 'Flekkefjord', 'Vennesla', 'Kristiansand', 'Søgne', 'Sirdal', 'Farsund', 'Lyngdal', 'Hisøy'] },
  { slug: 'vestfold-telemark', land: 'ost', vansk: 2, navn: 'Vestfold og Telemark', grupper: [11, 24], kommuner: ['Tønsberg', 'Sandefjord', 'Larvik', 'Nøtterøy', 'Skien', 'Drangedal'] },
  { slug: 'ostfold', land: 'ost', vansk: 2, navn: 'Østfold', grupper: [11, 24], kommuner: ['Halden', 'Sarpsborg'] },
  { slug: 'innlandet', land: 'ost', vansk: 2, navn: 'Innlandet', grupper: [11], kommuner: ['Ringsaker', 'Østre Toten', 'Lillehammer', 'Hamar', 'Sel', 'Grue'] },
  { slug: 'oslo', land: 'ost', vansk: 1, navn: 'Oslo', grupper: [12, 24], kommuner: ['Oslo'] },
  { slug: 'akershus', land: 'ost', vansk: 2, navn: 'Akershus', grupper: [12, 24], kommuner: ['Asker', 'Bærum', 'Ås', 'Skedsmo', 'Sørum', 'Lørenskog', 'Eidsvoll'] },
];
// Skrivemåter i NB Tales metadata → kommunenavn
// i: preposisjon + navn der det ikke er «i <navn>»
export const iNavn = (o) => o.i || `i ${o.navn}`;
export const NAVNEFIKS = { 'Kværangen': 'Kvænangen', 'Nord-reisa': 'Nordreisa', 'Hyllestand': 'Hyllestad', 'Vulda': 'Volda', 'Østre toten': 'Østre Toten', 'Bø i Vesterålen': 'Bø', 'Kirkenes': 'Sør-Varanger' };
// Visningsnavn for kommuner som er slått sammen siden
export const VISNING = { 'Fana': 'Fana (Bergen)', 'Hisøy': 'Hisøy (Arendal)', 'Bø': 'Bø i Vesterålen', 'Herøy': 'Herøy (Sunnmøre)', 'Sande': 'Sande (Sunnmøre)', 'Eid': 'Eid (Nordfjordeid)' };
// Administrasjonssenter (omtrentlig), brukt der Wikidata ikke ga entydig treff
export const KOORD = {
  Torsken: [69.36, 17.06], Tysfjord: [68.10, 16.37], Agdenes: [63.51, 9.80], Rissa: [63.585, 9.97], Hemne: [63.29, 9.10],
  Meldal: [63.05, 9.71], Orkdal: [63.30, 9.85], Halsa: [63.06, 8.23], Eide: [62.91, 7.43], Sandøy: [62.78, 6.47], Fræna: [62.85, 7.14],
  Midsund: [62.68, 6.67], Skodje: [62.50, 6.69], Eid: [61.91, 5.99], Selje: [62.05, 5.35], Jølster: [61.57, 6.48], Flora: [61.60, 5.03],
  Førde: [61.45, 5.86], Hornindal: [61.97, 6.53], Leikanger: [61.18, 6.81], Balestrand: [61.21, 6.53], Bergen: [60.39, 5.32],
  Fana: [60.32, 5.36], Radøy: [60.64, 5.04], Lindås: [60.55, 5.29], Søgne: [58.08, 7.82], Hisøy: [58.44, 8.72], Nøtterøy: [59.20, 10.41],
  Oslo: [59.91, 10.75], Skedsmo: [59.956, 11.05], Sørum: [59.99, 11.25], Meland: [60.52, 5.24], Bø: [68.695, 14.58],
  Herøy: [62.355, 5.545], Sande: [62.20, 5.58], Sortland: [68.696, 15.413], Sykkylven: [62.39, 6.58], Gloppen: [61.77, 6.21], Ålesund: [62.472, 6.154],
};
