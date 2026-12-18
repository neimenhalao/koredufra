// Dialekttesten «Hvor kommer du fra?»: spørsmål, svaralternativer og hvilke dialektområder hvert svar peker mot.
// Vekt 1 = typisk for området, 0,2–0,9 = finnes i deler av området / hos noen. Bare trekk med kilde i Store norske leksikon.
// Kildeartiklene er lest i fulltekst 2026-12-18 (bl.a. østnorsk, vikværsk, opplandsmål, nordnorsk, Nordland, Troms, Finnmark og bymålene).
// f: hvordan svaret omtales i resultatet, etter «Du …».
// Områder som er nevnt i minst ett alternativ, får lav vekt på de andre alternativene. Nevner du et område ett sted, må du derfor
// også ta med de andre svarene som er vanlige der. Områder som ikke er nevnt i noe alternativ, påvirkes ikke (se site/js/test-regn.js).
// Kjør node tools/test-sim.mjs etter hver endring.
const NORD = ['finnmark', 'troms', 'ofoten-vesteralen-lofoten', 'salten', 'helgeland'];
const MIDT = ['trondheim', 'trondelag', 'nordmore'];
const VEST = ['romsdal', 'sunnmore', 'nordfjord-sunnfjord', 'sogn', 'bergen', 'hordaland', 'haugalandet', 'stavanger-jaeren'];
const OST = ['vestfold-telemark', 'ostfold', 'innlandet', 'oslo', 'akershus'];
const alle = (list, w, extra = {}) => ({ ...Object.fromEntries(list.map((s) => [s, w])), ...extra });

export const SPORSMAL = [
  {
    id: 'jeg', sp: 'Hva sier du for «jeg»?', hjelp: 'Som i «jeg kommer i morgen».',
    valg: [
      { t: '«eg»', f: 'sier «eg»', o: alle(VEST, 1, { romsdal: 0.3, sunnmore: 0.3, sogn: 0.7, 'ofoten-vesteralen-lofoten': 0.5, helgeland: 0.5, troms: 0.5, finnmark: 0.2, salten: 0.2, 'vestfold-telemark': 0.3 }) },
      { t: '«e»', f: 'sier «e» for «jeg»', o: { sorlandet: 1, salten: 0.6, helgeland: 0.6, troms: 0.5, 'ofoten-vesteralen-lofoten': 0.3, sogn: 0.4, sunnmore: 0.5, trondelag: 0.3, 'vestfold-telemark': 0.2 } },
      { t: '«æ» eller «æg»', f: 'sier «æ»', o: { finnmark: 1, troms: 0.8, salten: 0.6, 'ofoten-vesteralen-lofoten': 0.4, trondheim: 1, trondelag: 1, nordmore: 1, 'stavanger-jaeren': 0.3 } },
      { t: '«i», «ei» eller «ai»', f: 'sier «i/ei» for «jeg»', o: { romsdal: 1, sunnmore: 1, trondelag: 0.3 } },
      { t: '«je»', f: 'sier «je»', o: { innlandet: 1, akershus: 0.8, trondelag: 0.2, ostfold: 0.4 } },
      { t: '«jæ» eller «jæi»', f: 'sier «jæ»', o: { akershus: 0.7, 'vestfold-telemark': 0.8, oslo: 1, ostfold: 0.8 } },
      { t: '«jeg», som det skrives', f: 'sier «jeg»', o: { oslo: 0.6 } },
    ],
    kilder: ['vestlandsk', 'tr%C3%B8ndersk', 'nordnorsk', 's%C3%B8rlandsk', 'opplandsm%C3%A5l', 'dialekter_i_Akershus', 'dialekter_i_Romsdal', 'dialekter_p%C3%A5_Sunnm%C3%B8re', '%C3%B8stnorsk', 'dialekter_og_spr%C3%A5k_i_Oslo', 'dialekter_i_%C3%98stfold', 'dialekter_i_Rogaland'],
  },
  {
    id: 'ikke', sp: 'Hva sier du for «ikke»?', hjelp: 'Som i «det vet jeg ikke».',
    valg: [
      { t: '«ikkje»', f: 'sier «ikkje»', o: alle(VEST, 1, { troms: 1, 'ofoten-vesteralen-lofoten': 0.8, helgeland: 0.8, salten: 0.6, finnmark: 0.15 }) },
      { t: '«ikke»', f: 'sier «ikke»', o: { oslo: 1, akershus: 0.8, 'vestfold-telemark': 0.9, ostfold: 0.7, innlandet: 0.6, finnmark: 1, troms: 0.3, salten: 0.5 } },
      { t: '«itj» eller «ikkj»', f: 'sier «itj»', o: { trondelag: 0.6, trondheim: 0.4 } },
      { t: '«itte» eller «ette»', f: 'sier «itte/ette»', o: { innlandet: 0.8, akershus: 0.5, ostfold: 0.8, 'vestfold-telemark': 0.5, oslo: 0.2 } },
      { t: '«inte» eller «ente»', f: 'sier «inte/ente»', o: { ostfold: 1, 'vestfold-telemark': 0.4 } },
    ],
    kilder: ['vestlandsk', 'nordnorsk', '%C3%B8stnorsk', 'tr%C3%B8ndersk', 'dialekter_i_%C3%98stfold', 'dialekter_i_Vestfold', 'dialekter_og_spr%C3%A5k_i_Troms', 'Bod%C3%B8_bym%C3%A5l'],
  },
  {
    id: 'infinitiv', sp: 'Hvordan slutter du verbene «å kaste» og «å lese»?', hjelp: 'Tenk på hvordan du sier det, ikke hvordan du skriver det.',
    valg: [
      { t: '«å kaste» og «å lese» (begge på -e)', f: 'slutter verbene på -e', o: { sunnmore: 1, romsdal: 1, 'nordfjord-sunnfjord': 1, sogn: 0.4, sorlandet: 0.5, ostfold: 0.8, oslo: 0.9, akershus: 0.6, 'vestfold-telemark': 0.8, innlandet: 0.2, finnmark: 1, troms: 1, 'ofoten-vesteralen-lofoten': 0.6, 'stavanger-jaeren': 0.3 } },
      { t: '«å kasta» og «å lesa» (begge på -a)', f: 'sier «å kasta»', o: { hordaland: 1, haugalandet: 1, 'stavanger-jaeren': 1, sogn: 0.8, sorlandet: 0.5 } },
      { t: '«å kastæ» og «å lesæ»', f: 'sier «å kastæ»', o: { bergen: 1, helgeland: 0.7 } },
      { t: '«å kast» og «å les» (uten ending)', f: 'kutter endingen og sier «å kast»', o: { trondelag: 1, nordmore: 1, salten: 1, 'ofoten-vesteralen-lofoten': 0.7, trondheim: 0.8, helgeland: 0.6 } },
      { t: '«å kaste», men «å lesa» eller «å læsa»', f: 'sier «å kaste», men «å lesa»', o: { innlandet: 1, akershus: 0.8, oslo: 0.4, 'vestfold-telemark': 0.5, ostfold: 0.5, helgeland: 0.4, trondheim: 0.3 } },
    ],
    kilder: ['dialekter_p%C3%A5_Sunnm%C3%B8re', 'dialekter_i_Hordaland', 'Bergen_bym%C3%A5l', 'tr%C3%B8ndersk', 'nordnorsk', 'dialekter_i_Nordland', 'opplandsm%C3%A5l', 'dialekter_i_Akershus', 'dialekter_p%C3%A5_Agder', '%C3%B8stnorsk', 'vikv%C3%A6rsk'],
  },
  {
    id: 'tjukkl', sp: 'Har du «tjukk l» i ord som «sol», «gul» og «blå»?', hjelp: 'Tjukk l er en smattende lyd der tungespissen slås fram mot ganen, som når mange på Østlandet og i Trøndelag sier «soL».',
    valg: [
      { t: 'Ja, «soL» og «bLå»', f: 'har tjukk l', o: alle(OST, 1, { oslo: 0.9, 'vestfold-telemark': 0.9, trondelag: 1, trondheim: 0.9, nordmore: 0.8, helgeland: 1, salten: 0.5, romsdal: 0.7, 'ofoten-vesteralen-lofoten': 0.15 }) },
      { t: 'Nei, vanlig l', f: 'har vanlig l i «sol»', o: alle(VEST, 1, { romsdal: 0.3, sorlandet: 1, finnmark: 1, troms: 1, 'ofoten-vesteralen-lofoten': 0.8, nordmore: 0.4, salten: 0.5, oslo: 0.4, 'vestfold-telemark': 0.3 }) },
    ],
    kilder: ['tjukk_l', '%C3%B8stnorsk', 'nordnorsk', 'tr%C3%B8ndersk', 'dialekter_i_Romsdal', 'dialekter_p%C3%A5_Nordm%C3%B8re', 'vikv%C3%A6rsk', 'dialekter_og_spr%C3%A5k_i_Oslo'],
  },
  {
    id: 'palatal', sp: 'Hvordan sier du «mann» og «ball»?', hjelp: 'Hør etter om det kommer en j-lyd på slutten.',
    valg: [
      { t: 'Med j-lyd: «mannj», «ballj»', f: 'har j-lyd i «mannj»', o: { troms: 1, 'ofoten-vesteralen-lofoten': 0.8, salten: 1, finnmark: 0.5, helgeland: 0.8, trondheim: 0.8, trondelag: 1, nordmore: 1, sunnmore: 0.8, romsdal: 0.6, 'nordfjord-sunnfjord': 1, hordaland: 0.5, innlandet: 0.5 } },
      { t: 'Med en i-aktig glidelyd: «mæinn», «bæill»', f: 'sier «mæinn» for «mann»', o: { innlandet: 1 } },
      { t: 'Nesten som «marn», med samme lyd som i «barn»', f: 'sier «mann» nesten som «marn»', o: { troms: 0.6, salten: 0.6, 'ofoten-vesteralen-lofoten': 0.7, finnmark: 0.3 } },
      { t: 'Rett fram: «mann», «ball»', f: 'sier «mann» uten j-lyd', o: { akershus: 1, oslo: 1, ostfold: 1, 'vestfold-telemark': 1, bergen: 1, 'stavanger-jaeren': 1, sorlandet: 1, finnmark: 0.7, sunnmore: 0.4, hordaland: 0.6, trondheim: 0.3, troms: 0.3, innlandet: 0.2 } },
    ],
    kilder: ['dialekter_og_spr%C3%A5k_i_Troms', 'dialekter_og_spr%C3%A5k_i_Finnmark', 'Troms%C3%B8_bym%C3%A5l', 'Bod%C3%B8_bym%C3%A5l', 'dialekter_i_Nordland', 'tr%C3%B8ndersk', 'dialekter_p%C3%A5_Nordm%C3%B8re', 'dialekter_p%C3%A5_Sunnm%C3%B8re', 'dialekter_i_Sogn_og_Fjordane', 'opplandsm%C3%A5l', 'dialekter_i_Akershus'],
  },
  {
    id: 'kommer', sp: 'Hva sier du: «Han … i morgen» («kommer»)?',
    valg: [
      { t: '«kjæm» eller «kjem»', f: 'sier «kjæm» for «kommer»', o: alle(MIDT, 1, { troms: 1, 'ofoten-vesteralen-lofoten': 1, salten: 1, helgeland: 1, finnmark: 0.4, innlandet: 1, akershus: 0.15, 'vestfold-telemark': 0.2, romsdal: 0.4, sunnmore: 0.4, 'nordfjord-sunnfjord': 0.4, sogn: 0.4, hordaland: 0.4, haugalandet: 0.4 }) },
      { t: '«kjæme» eller «kjem-e»', f: 'sier «kjæme» for «kommer»', o: { romsdal: 0.9, sunnmore: 0.9, 'nordfjord-sunnfjord': 0.9, sogn: 0.9, hordaland: 0.9, haugalandet: 0.9, 'stavanger-jaeren': 0.4, sorlandet: 0.3 } },
      { t: '«kommer», med r', f: 'sier «kommer» med r', o: { oslo: 1, akershus: 1, ostfold: 1, 'vestfold-telemark': 1, innlandet: 0.2, finnmark: 0.8, troms: 0.2, sorlandet: 0.8 } },
      { t: '«komme», uten r', f: 'sier «komme» uten r', o: { 'stavanger-jaeren': 1, sorlandet: 0.5 } },
      { t: '«kommar»', f: 'sier «kommar»', o: { bergen: 1 } },
    ],
    kilder: ['nordnorsk', 'dialekter_og_spr%C3%A5k_i_Finnmark', 'Trondheim_bym%C3%A5l', 'dialekter_p%C3%A5_Nordm%C3%B8re', 'vestlandsk', 'Bergen_bym%C3%A5l', 'dialekter_i_Rogaland', 'dialekter_p%C3%A5_Agder', 'dialekter_i_Akershus', 'vikv%C3%A6rsk', '%C3%B8stnorsk'],
  },
  {
    id: 'sola', sp: 'Hva sier du: «Nå skinner …» («sola»)?',
    valg: [
      { t: '«sola»', f: 'sier «sola»', o: alle([...OST, ...MIDT], 1, { 'vestfold-telemark': 0.9, finnmark: 1, troms: 1, 'ofoten-vesteralen-lofoten': 1, salten: 1, helgeland: 0.6, sorlandet: 1, 'nordfjord-sunnfjord': 1, sunnmore: 1, romsdal: 1, sogn: 0.4, hordaland: 0.7, 'stavanger-jaeren': 0.8, haugalandet: 0.2 }) },
      { t: '«solå» eller «solo»', f: 'sier «solå/solo»', o: { haugalandet: 1, 'stavanger-jaeren': 0.7 } },
      { t: '«soli», «solei» eller «solæ»', f: 'sier «soli/solæ»', o: { sogn: 1, hordaland: 0.6, helgeland: 0.6, 'vestfold-telemark': 0.2, sorlandet: 0.2 } },
      { t: '«solen»', f: 'sier «solen»', o: { bergen: 1, oslo: 0.4, akershus: 0.15, 'stavanger-jaeren': 0.2 } },
    ],
    kilder: ['Bergen_bym%C3%A5l', 'Stavanger_bym%C3%A5l', 'dialekter_i_Rogaland', 'dialekter_i_Sogn_og_Fjordane', 'dialekter_i_Hordaland', 'dialekter_og_spr%C3%A5k_i_Oslo', 'dialekter_i_Telemark', 'nordnorsk', 'dialekter_p%C3%A5_Agder'],
  },
  {
    id: 'de', sp: 'Hva sier du for «de», som i «de kommer i morgen»?',
    valg: [
      { t: '«dei»', f: 'sier «dei»', o: alle(VEST, 1, { bergen: 0.4 }) },
      { t: '«dæm» eller «dæmm»', f: 'sier «dæm»', o: { finnmark: 1, troms: 1, 'ofoten-vesteralen-lofoten': 0.6, salten: 0.8, helgeland: 0.5, trondheim: 1, akershus: 0.6, oslo: 0.7, ostfold: 0.4, 'vestfold-telemark': 0.6, innlandet: 0.3 } },
      { t: '«dom», «domm» eller «døm»', f: 'sier «dom/døm»', o: { akershus: 1, innlandet: 1, oslo: 0.7, ostfold: 0.8, 'vestfold-telemark': 0.5 } },
      { t: '«di»', f: 'sier «di» for «de»', o: { bergen: 1, helgeland: 0.7, 'ofoten-vesteralen-lofoten': 0.6, salten: 0.4, troms: 0.3, finnmark: 0.2, oslo: 0.3 } },
      { t: '«de», som det skrives', f: 'sier «de»', o: {} },
    ],
    kilder: ['vestlandsk', 'nordnorsk', 'Bergen_bym%C3%A5l', 'Trondheim_bym%C3%A5l', 'dialekter_i_Akershus', 'opplandsm%C3%A5l', 'dialekter_i_%C3%98stfold', 'dialekter_og_spr%C3%A5k_i_Oslo', 'dialekter_og_spr%C3%A5k_i_Finnmark', 'dialekter_og_spr%C3%A5k_i_Troms'],
  },
  {
    id: 'vi', sp: 'Hva sier du for «vi»?',
    valg: [
      { t: '«me» eller «mi»', f: 'sier «me» for «vi»', o: { romsdal: 1, sogn: 1, 'stavanger-jaeren': 1, hordaland: 0.9, haugalandet: 0.9, sunnmore: 0.4, trondelag: 0.3, sorlandet: 0.5, 'vestfold-telemark': 0.3 } },
      { t: '«vi»', f: 'sier «vi»', o: alle(NORD, 1, { bergen: 1, 'nordfjord-sunnfjord': 1, nordmore: 1, innlandet: 1, oslo: 1, akershus: 1, ostfold: 1, trondheim: 1, trondelag: 0.8, 'vestfold-telemark': 0.8, sorlandet: 0.7, sunnmore: 0.6, romsdal: 0.3 }) },
    ],
    kilder: ['vestlandsk', 'nordnorsk', 'Bergen_bym%C3%A5l', 'Trondheim_bym%C3%A5l', 'dialekter_i_Romsdal', 'dialekter_i_Sogn_og_Fjordane', 'dialekter_i_Rogaland', 'dialekter_p%C3%A5_Nordm%C3%B8re', 'dialekter_p%C3%A5_Agder', 'opplandsm%C3%A5l', 'dialekter_i_Akershus', 'dialekter_i_Telemark'],
  },
  {
    id: 'skarre', sp: 'Skarrer du på r-en?', hjelp: 'Skarre-r lages bak i halsen, som i Bergen, Stavanger og Kristiansand. Rulle-r eller tapp-r lages med tungespissen.',
    valg: [
      { t: 'Ja, skarre-r', f: 'skarrer på r-en', o: { sorlandet: 1, 'stavanger-jaeren': 1, bergen: 1, haugalandet: 1, hordaland: 0.8, sogn: 0.3, 'nordfjord-sunnfjord': 0.3 } },
      { t: 'Nei, r med tungespissen', f: 'bruker tungespissen på r-en', o: alle([...NORD, ...MIDT, ...OST], 1, { romsdal: 1, sunnmore: 1, 'nordfjord-sunnfjord': 0.7, sogn: 0.8, hordaland: 0.4, sorlandet: 0.15 }) },
    ],
    kilder: ['skarring', 'dialekter_p%C3%A5_Agder', 'Stavanger_bym%C3%A5l', 'dialekter_i_Hordaland', 'dialekter_i_Rogaland'],
  },
  {
    id: 'blote', sp: 'Sier du «kage» og «å bide» der andre sier «kake» og «å bite»?', hjelp: 'Bløte konsonanter: p, t og k blir til b, d og g etter lang vokal.',
    valg: [
      { t: 'Ja, «kage», «å bide», «å tabe»', f: 'har bløte konsonanter, som i «kage»', o: { sorlandet: 1, 'stavanger-jaeren': 1, haugalandet: 0.5 } },
      { t: 'Nei, «kake», «å bite», «å tape»', f: 'sier «kake» med hard k', o: alle(OST, 1, { bergen: 1, haugalandet: 0.6, 'stavanger-jaeren': 0.4, sorlandet: 0.4 }) },
    ],
    kilder: ['dialekter_p%C3%A5_Agder', 'dialekter_p%C3%A5_J%C3%A6ren', 'Stavanger_bym%C3%A5l', 'dialekter_i_Rogaland', 'Bergen_bym%C3%A5l', 'opplandsm%C3%A5l', 'dialekter_i_Akershus', 'dialekter_i_%C3%98stfold', 'dialekter_i_Vestfold'],
  },
  {
    id: 'tone', sp: 'Si «sola» høyt. Hvordan går tonen?', hjelp: 'Høgtone: ordet starter høyt og faller, som i Bergen. Lågtone: ordet starter lavt og stiger, som i Oslo.',
    valg: [
      { t: 'Starter høyt og faller', f: 'starter «sola» høyt', o: alle(VEST, 1, alle(NORD, 1, { nordmore: 1, sorlandet: 0.7 })) },
      { t: 'Starter lavt og stiger', f: 'starter «sola» lavt', o: alle(OST, 1, { trondheim: 1, trondelag: 1, sorlandet: 0.4 }) },
    ],
    kilder: ['vestlandsk', 'tr%C3%B8ndersk', 'nordnorsk', 'dialekter_p%C3%A5_Agder'],
  },
  {
    id: 'flertall', sp: 'Hva sier du: «mange …» (flertall av «båt»)?',
    valg: [
      { t: '«båta» (uten r)', f: 'sier «mange båta»', o: alle([...NORD, ...MIDT], 1, { finnmark: 0.9, sunnmore: 1, sogn: 1, hordaland: 0.8, 'stavanger-jaeren': 0.6, haugalandet: 0.3, sorlandet: 0.2 }) },
      { t: '«båtar»', f: 'sier «mange båtar»', o: { bergen: 1, haugalandet: 0.8, 'stavanger-jaeren': 0.7, hordaland: 0.5, 'vestfold-telemark': 0.3 } },
      { t: '«båtær»', f: 'sier «mange båtær»', o: { 'vestfold-telemark': 0.9, ostfold: 1, akershus: 0.2 } },
      { t: '«båte»', f: 'sier «mange båte»', o: { sorlandet: 0.8 } },
      { t: '«båter», som det skrives', f: 'sier «mange båter»', o: { oslo: 1, akershus: 1, innlandet: 1, 'vestfold-telemark': 0.6, ostfold: 0.5, finnmark: 0.4 } },
    ],
    kilder: ['nordnorsk', 'dialekter_og_spr%C3%A5k_i_Finnmark', 'Bergen_bym%C3%A5l', 'Stavanger_bym%C3%A5l', 'Trondheim_bym%C3%A5l', 'dialekter_i_Hordaland', 'dialekter_i_Rogaland', 'dialekter_i_Vestfold', 'dialekter_i_%C3%98stfold', 'dialekter_i_Akershus', 'opplandsm%C3%A5l', 'dialekter_p%C3%A5_Agder', 'dialekter_p%C3%A5_Sunnm%C3%B8re', 'dialekter_i_Sogn_og_Fjordane'],
  },
  {
    id: 'bestemt', sp: 'Og hva sier du: «alle …» (alle båtene)?',
    valg: [
      { t: '«båtan»', f: 'sier «alle båtan»', o: alle([...NORD, ...MIDT], 1, { sorlandet: 0.3, 'vestfold-telemark': 0.2 }) },
      { t: '«båta»', f: 'sier «alle båta»', o: { innlandet: 1, akershus: 0.9, oslo: 0.9 } },
      { t: '«båtane» eller «båtæne»', f: 'sier «alle båtane»', o: { ostfold: 1, 'vestfold-telemark': 0.9, 'stavanger-jaeren': 1, hordaland: 0.9, haugalandet: 0.6, sorlandet: 0.9, akershus: 0.2 } },
      { t: '«båtene», som det skrives', f: 'sier «alle båtene»', o: { bergen: 1, oslo: 0.6, 'vestfold-telemark': 0.5, ostfold: 0.4, akershus: 0.4 } },
    ],
    kilder: ['nordnorsk', 'Trondheim_bym%C3%A5l', 'dialekter_p%C3%A5_Nordm%C3%B8re', '%C3%B8stnorsk', 'opplandsm%C3%A5l', 'dialekter_i_Akershus', 'dialekter_i_%C3%98stfold', 'vikv%C3%A6rsk', 'dialekter_i_Telemark', 'dialekter_p%C3%A5_J%C3%A6ren', 'dialekter_i_Hordaland', 'Bergen_bym%C3%A5l', 'dialekter_p%C3%A5_Agder', 'dialekter_og_spr%C3%A5k_i_Oslo'],
  },
  {
    id: 'flaske', sp: 'Hva sier du for «ei flaske»?', hjelp: 'Som i «jeg kjøpte ei flaske brus».',
    valg: [
      { t: '«ei flaska»', f: 'sier «ei flaska»', o: { troms: 1, 'ofoten-vesteralen-lofoten': 0.8, finnmark: 0.6, helgeland: 0.5, hordaland: 1, haugalandet: 1, 'stavanger-jaeren': 1, sogn: 0.8, sorlandet: 0.5 } },
      { t: '«ei flaske» eller «en flaske»', f: 'sier «flaske» med -e', o: alle(OST, 1, { finnmark: 0.8, troms: 0.3, salten: 0.4, romsdal: 1, sunnmore: 1, 'nordfjord-sunnfjord': 1, sogn: 0.4, sorlandet: 0.6, 'stavanger-jaeren': 0.2 }) },
      { t: '«ei flask» (uten ending)', f: 'sier «ei flask»', o: { salten: 1, 'ofoten-vesteralen-lofoten': 0.6, trondelag: 1, nordmore: 1, trondheim: 0.8 } },
      { t: '«ei flaskæ»', f: 'sier «ei flaskæ»', o: { helgeland: 0.8 } },
    ],
    kilder: ['nordnorsk', 'dialekter_og_spr%C3%A5k_i_Finnmark', 'dialekter_og_spr%C3%A5k_i_Troms', 'dialekter_i_Nordland', 'Bod%C3%B8_bym%C3%A5l', 'tr%C3%B8ndersk', 'dialekter_p%C3%A5_Nordm%C3%B8re', 'dialekter_p%C3%A5_Sunnm%C3%B8re', 'dialekter_i_Rogaland', 'Stavanger_bym%C3%A5l', 'opplandsm%C3%A5l', 'vikv%C3%A6rsk', 'dialekter_i_Akershus', 'dialekter_p%C3%A5_Agder'],
  },
  {
    id: 'dl', sp: 'Hvordan sier du «alle» og «fjell»?',
    valg: [
      { t: '«adle» og «fjedl»', f: 'sier «adle» for «alle»', o: { sogn: 1, haugalandet: 1, hordaland: 0.7, 'stavanger-jaeren': 0.4 } },
      { t: '«allje» og «fjellj»', f: 'sier «allje» for «alle»', o: { 'nordfjord-sunnfjord': 1, hordaland: 0.4, romsdal: 0.5, sunnmore: 0.6, nordmore: 0.9, trondelag: 0.9, trondheim: 0.7, troms: 0.8, 'ofoten-vesteralen-lofoten': 0.7, salten: 0.8, helgeland: 0.8, finnmark: 0.4 } },
      { t: '«æille» og «fjeill»', f: 'sier «æille» for «alle»', o: { innlandet: 1 } },
      { t: '«alle» og «fjell»', f: 'sier «alle» rett fram', o: { oslo: 1, akershus: 1, ostfold: 1, 'vestfold-telemark': 1, bergen: 1, finnmark: 0.7, troms: 0.3, 'ofoten-vesteralen-lofoten': 0.4, salten: 0.3, helgeland: 0.3, trondheim: 0.4, trondelag: 0.2, sunnmore: 0.5, romsdal: 0.5, hordaland: 0.3, 'stavanger-jaeren': 0.7, haugalandet: 0.3, sogn: 0.3, innlandet: 0.2, sorlandet: 1 } },
    ],
    kilder: ['dialekter_i_Sogn_og_Fjordane', 'dialekter_i_Hordaland', 'dialekter_p%C3%A5_Karm%C3%B8y', 'Stavanger_bym%C3%A5l', 'dialekter_i_Romsdal', 'dialekter_p%C3%A5_Nordm%C3%B8re', 'Trondheim_bym%C3%A5l', 'nordnorsk', 'opplandsm%C3%A5l', '%C3%B8stnorsk', 'dialekter_p%C3%A5_Agder'],
  },
  {
    id: 'stein', sp: 'Hvordan sier du «stein» og «bein»?',
    valg: [
      { t: '«sten» og «ben»', f: 'sier «sten» og «ben»', o: { ostfold: 0.8, trondelag: 0.7, trondheim: 0.6, innlandet: 0.3, oslo: 0.4 } },
      { t: '«stain» og «bain»', f: 'sier «stain» og «bain»', o: { sogn: 1, 'nordfjord-sunnfjord': 0.3 } },
      { t: '«stæn» og «bæn»', f: 'sier «stæn» og «bæn»', o: { romsdal: 1 } },
      { t: '«stein» og «bein»', f: 'sier «stein» og «bein»', o: { bergen: 1, finnmark: 1, troms: 1, 'vestfold-telemark': 1, akershus: 1, oslo: 0.8, innlandet: 0.7, ostfold: 0.5, trondelag: 0.4, trondheim: 0.5, sogn: 0.4, 'nordfjord-sunnfjord': 0.8, 'stavanger-jaeren': 1 } },
    ],
    kilder: ['dialekter_i_%C3%98stfold', 'tr%C3%B8ndersk', 'dialekter_i_Sogn_og_Fjordane', 'dialekter_i_Romsdal', 'Bergen_bym%C3%A5l', 'Stavanger_bym%C3%A5l', 'dialekter_og_spr%C3%A5k_i_Troms', 'dialekter_i_Vestfold', 'dialekter_i_Akershus', 'opplandsm%C3%A5l', 'dialekter_og_spr%C3%A5k_i_Oslo'],
  },
  {
    id: 'dativ', sp: 'Bøyer du ord etter «på» og «med», som «på hesta» eller «med bilom»?', hjelp: 'Dette heter dativ. Mange bygdemål har det, de fleste bymål ikke.',
    valg: [
      { t: 'Ja, det gjør jeg', f: 'bruker dativ, som i «på hesta»', o: { sunnmore: 1, romsdal: 1, trondelag: 0.6, nordmore: 0.5, 'nordfjord-sunnfjord': 0.5, innlandet: 0.3 } },
      { t: 'Nei', f: 'bruker ikke dativ', o: { trondheim: 1, akershus: 1, oslo: 1, ostfold: 1, 'vestfold-telemark': 1, bergen: 1, 'stavanger-jaeren': 1, sorlandet: 1, trondelag: 0.4, nordmore: 0.5, 'nordfjord-sunnfjord': 0.5, innlandet: 0.6 } },
    ],
    kilder: ['dialekter_p%C3%A5_Sunnm%C3%B8re', 'dialekter_i_Romsdal', 'tr%C3%B8ndersk', 'Trondheim_bym%C3%A5l', 'dialekter_p%C3%A5_Nordm%C3%B8re', 'dialekter_i_Sogn_og_Fjordane', 'opplandsm%C3%A5l', 'dialekter_i_Akershus'],
  },
  {
    id: 'korg', sp: 'Hvordan sier du «korg» og «elg»?',
    valg: [
      { t: '«kørj» og «ælj»', f: 'sier «kørj» og «ælj»', o: { innlandet: 1, akershus: 0.6 } },
      { t: '«kørv» for «korg»', f: 'sier «kørv» for «korg»', o: { 'vestfold-telemark': 0.6 } },
      { t: '«korg» eller «kurv», og «elg»', f: 'sier «elg» med g', o: { akershus: 0.5, oslo: 1, ostfold: 1, 'vestfold-telemark': 0.7, bergen: 1, 'stavanger-jaeren': 1, sorlandet: 1 } },
    ],
    kilder: ['opplandsm%C3%A5l', 'dialekter_i_Akershus', 'vikv%C3%A6rsk', 'dialekter_i_Vestfold'],
  },
  {
    id: 'tonelag', sp: 'Høres «bønder» og «bønner» helt like ut når du sier dem?',
    valg: [
      { t: 'Ja, helt like', f: 'sier «bønder» og «bønner» helt likt', o: { finnmark: 1, troms: 0.5, helgeland: 0.3 } },
      { t: 'Nei, tonen er forskjellig', f: 'skiller mellom «bønder» og «bønner»', o: alle([...VEST, ...MIDT, ...OST, 'sorlandet'], 1, { 'ofoten-vesteralen-lofoten': 1, salten: 1, troms: 0.8, helgeland: 0.9, finnmark: 0.3 }) },
    ],
    kilder: ['nordnorsk', 'dialekter_og_spr%C3%A5k_i_Finnmark', 'dialekter_og_spr%C3%A5k_i_Troms', 'dialekter_i_Nordland'],
  },
];
