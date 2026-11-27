// Dialekttesten «Hvor kommer du fra?»: spørsmål, svaralternativer og hvilke dialektområder hvert svar peker mot.
// Vekt 1 = typisk for området, 0,3–0,8 = finnes i deler av området / hos noen. Bare trekk med kilde i Store norske leksikon
// (samme kilder som dialektsidene, data/omrader-tekst.json, pluss oversiktsartiklene østlandsk, vestlandsk, trøndersk, nordnorsk og tjukk l, lest 2026-11-27).
// Et område som ikke er nevnt i noe svaralternativ for et spørsmål, påvirkes ikke av svaret (nøytral vekt i site/js/test.js).
const NORD = ['finnmark', 'troms', 'ofoten-vesteralen-lofoten', 'salten', 'helgeland'];
const VEST = ['romsdal', 'sunnmore', 'nordfjord-sunnfjord', 'sogn', 'bergen', 'hordaland', 'haugalandet', 'stavanger-jaeren'];
const OST = ['vestfold-telemark', 'ostfold', 'innlandet', 'oslo', 'akershus'];
const alle = (list, w, extra = {}) => ({ ...Object.fromEntries(list.map((s) => [s, w])), ...extra });

export const SPORSMAL = [
  {
    id: 'jeg', sp: 'Hva sier du for «jeg»?', hjelp: 'Som i «jeg kommer i morgen».',
    valg: [
      { t: '«eg»', o: alle(VEST, 1, { romsdal: 0.3, sunnmore: 0.3, sogn: 0.7, 'ofoten-vesteralen-lofoten': 0.5, helgeland: 0.5, troms: 0.5, finnmark: 0.2, salten: 0.2, 'vestfold-telemark': 0.4 }) },
      { t: '«e»', o: { sorlandet: 1, salten: 0.6, helgeland: 0.6, troms: 0.5, 'ofoten-vesteralen-lofoten': 0.3, sogn: 0.4, sunnmore: 0.5, trondelag: 0.3, 'vestfold-telemark': 0.3 } },
      { t: '«æ» eller «æg»', o: { finnmark: 1, troms: 0.6, salten: 0.6, 'ofoten-vesteralen-lofoten': 0.4, trondheim: 1, trondelag: 1, nordmore: 1 } },
      { t: '«i», «ei» eller «ai»', o: { romsdal: 1, sunnmore: 1, trondelag: 0.3 } },
      { t: '«je»', o: { innlandet: 1, akershus: 0.8, trondelag: 0.2 } },
      { t: '«jæ» eller «jæi»', o: { akershus: 0.6, 'vestfold-telemark': 0.6, oslo: 0.6, ostfold: 0.6 } },
      { t: '«jeg», som det skrives', o: { oslo: 0.6 } },
    ],
    kilder: ['vestlandsk', 'tr%C3%B8ndersk', 'nordnorsk', 's%C3%B8rlandsk', 'opplandsm%C3%A5l', 'dialekter_i_Akershus', 'dialekter_i_Romsdal', 'dialekter_p%C3%A5_Sunnm%C3%B8re', '%C3%B8stnorsk', 'dialekter_og_spr%C3%A5k_i_Oslo'],
  },
  {
    id: 'ikke', sp: 'Hva sier du for «ikke»?', hjelp: 'Som i «det vet jeg ikke».',
    valg: [
      { t: '«ikkje»', o: alle(VEST, 1, { troms: 1, 'ofoten-vesteralen-lofoten': 0.8, helgeland: 0.8, salten: 0.6, finnmark: 0.15 }) },
      { t: '«ikke»', o: alle(OST, 0.6, { finnmark: 1, troms: 0.3, salten: 0.4 }) },
      { t: '«itj» eller «ikkj»', o: { trondelag: 0.6, trondheim: 0.4 } },
      { t: '«itte» eller «ette»', o: alle(OST, 0.6, { oslo: 0.5 }) },
      { t: '«inte» eller «ente»', o: alle(OST, 0.3, { ostfold: 1, 'vestfold-telemark': 0.5 }) },
    ],
    kilder: ['vestlandsk', 'nordnorsk', '%C3%B8stnorsk', 'tr%C3%B8ndersk', 'dialekter_i_%C3%98stfold', 'dialekter_i_Vestfold', 'dialekter_og_spr%C3%A5k_i_Troms'],
  },
  {
    id: 'infinitiv', sp: 'Hvordan slutter du verbene «å kaste» og «å lese»?', hjelp: 'Tenk på hvordan du sier det, ikke hvordan du skriver det.',
    valg: [
      { t: '«å kaste» og «å lese» (begge på -e)', o: { sunnmore: 1, romsdal: 1, 'nordfjord-sunnfjord': 1, sogn: 0.4, sorlandet: 0.5, ostfold: 0.4, oslo: 0.5, akershus: 0.5, 'vestfold-telemark': 0.4, 'ofoten-vesteralen-lofoten': 0.4 } },
      { t: '«å kasta» og «å lesa» (begge på -a)', o: { hordaland: 1, haugalandet: 1, 'stavanger-jaeren': 1, sogn: 0.8, sorlandet: 0.5 } },
      { t: '«å kastæ» og «å lesæ»', o: { bergen: 1, helgeland: 0.8 } },
      { t: '«å kast» og «å les» (uten ending)', o: { trondelag: 1, nordmore: 1, salten: 1, 'ofoten-vesteralen-lofoten': 0.8, trondheim: 0.7 } },
      { t: '«å kaste», men «å lesa» eller «å læsa»', o: { innlandet: 1, akershus: 1, oslo: 0.7, 'vestfold-telemark': 0.8, ostfold: 0.5, helgeland: 0.5, trondheim: 0.4 } },
    ],
    kilder: ['dialekter_p%C3%A5_Sunnm%C3%B8re', 'dialekter_i_Hordaland', 'Bergen_bym%C3%A5l', 'tr%C3%B8ndersk', 'dialekter_i_Nordland', 'opplandsm%C3%A5l', 'dialekter_i_Akershus', 'dialekter_p%C3%A5_Agder', '%C3%B8stnorsk'],
  },
  {
    id: 'tjukkl', sp: 'Har du «tjukk l» i ord som «sol», «gul» og «blå»?', hjelp: 'Tjukk l er en smattende lyd der tungespissen slås fram mot ganen, som når mange på Østlandet og i Trøndelag sier «soL».',
    valg: [
      { t: 'Ja, «soL» og «bLå»', o: alle(OST, 1, { trondelag: 1, trondheim: 0.8, helgeland: 1, salten: 0.5, romsdal: 0.7, 'ofoten-vesteralen-lofoten': 0.15 }) },
      { t: 'Nei, vanlig l', o: alle(VEST, 1, { romsdal: 0.3, sorlandet: 1, finnmark: 1, troms: 1, 'ofoten-vesteralen-lofoten': 0.8, nordmore: 0.5, salten: 0.5 }) },
    ],
    kilder: ['tjukk_l', '%C3%B8stnorsk', 'nordnorsk', 'tr%C3%B8ndersk', 'dialekter_i_Romsdal'],
  },
  {
    id: 'palatal', sp: 'Hvordan sier du «mann» og «ball»?', hjelp: 'Hør etter om det kommer en j-lyd på slutten.',
    valg: [
      { t: 'Med j-lyd: «mannj», «ballj»', o: { troms: 1, 'ofoten-vesteralen-lofoten': 0.8, salten: 1, finnmark: 0.5, helgeland: 0.6, trondheim: 0.6, trondelag: 1, nordmore: 1, sunnmore: 0.8, romsdal: 0.5, 'nordfjord-sunnfjord': 1, hordaland: 0.5 } },
      { t: 'Med en i-aktig glidelyd: «mæinn», «bæill»', o: { innlandet: 1 } },
      { t: 'Rett fram: «mann», «ball»', o: {} },
    ],
    kilder: ['dialekter_og_spr%C3%A5k_i_Troms', 'dialekter_i_Nordland', 'tr%C3%B8ndersk', 'dialekter_p%C3%A5_Nordm%C3%B8re', 'dialekter_p%C3%A5_Sunnm%C3%B8re', 'dialekter_i_Sogn_og_Fjordane', 'opplandsm%C3%A5l'],
  },
  {
    id: 'de', sp: 'Hva sier du for «de», som i «de kommer i morgen»?',
    valg: [
      { t: '«dei»', o: alle(VEST, 1) },
      { t: '«dæm» eller «dæmm»', o: alle(OST, 0.5, { finnmark: 1, troms: 1, 'ofoten-vesteralen-lofoten': 0.6, salten: 0.6, helgeland: 0.6, trondheim: 1 }) },
      { t: '«dom», «domm» eller «døm»', o: alle(OST, 0.6, { akershus: 1 }) },
      { t: '«di»', o: alle(NORD, 0.5) },
      { t: '«de», som det skrives', o: {} },
    ],
    kilder: ['vestlandsk', 'nordnorsk', 'Trondheim_bym%C3%A5l', 'dialekter_i_Akershus', 'dialekter_og_spr%C3%A5k_i_Finnmark'],
  },
  {
    id: 'vi', sp: 'Hva sier du for «vi»?',
    valg: [
      { t: '«me» eller «mi»', o: { romsdal: 1, sogn: 1, 'stavanger-jaeren': 1, hordaland: 0.7, haugalandet: 0.7, bergen: 0.5, sunnmore: 0.5, 'vestfold-telemark': 0.3 } },
      { t: '«vi»', o: alle(NORD, 1, { 'nordfjord-sunnfjord': 1, nordmore: 1, innlandet: 1, trondheim: 0.7, trondelag: 0.7, 'vestfold-telemark': 0.5 }) },
    ],
    kilder: ['vestlandsk', 'nordnorsk', 'dialekter_i_Romsdal', 'dialekter_i_Sogn_og_Fjordane', 'dialekter_p%C3%A5_J%C3%A6ren', 'dialekter_p%C3%A5_Nordm%C3%B8re', 'opplandsm%C3%A5l', 'dialekter_i_Telemark'],
  },
  {
    id: 'skarre', sp: 'Skarrer du på r-en?', hjelp: 'Skarre-r lages bak i halsen, som i Stavanger og Kristiansand. Rulle-r eller tapp-r lages med tungespissen.',
    valg: [
      { t: 'Ja, skarre-r', o: { sorlandet: 1, 'stavanger-jaeren': 1 } },
      { t: 'Nei, r med tungespissen', o: {} },
    ],
    kilder: ['dialekter_p%C3%A5_Agder', 'Stavanger_bym%C3%A5l'],
  },
  {
    id: 'blote', sp: 'Sier du «kage» og «å bide» der andre sier «kake» og «å bite»?', hjelp: 'Bløte konsonanter: p, t og k blir til b, d og g etter lang vokal.',
    valg: [
      { t: 'Ja, «kage», «å bide», «å tabe»', o: { sorlandet: 1, 'stavanger-jaeren': 1, haugalandet: 0.5 } },
      { t: 'Nei, «kake», «å bite», «å tape»', o: { haugalandet: 0.5 } },
    ],
    kilder: ['dialekter_p%C3%A5_Agder', 'dialekter_p%C3%A5_J%C3%A6ren', 'dialekter_i_Rogaland'],
  },
  {
    id: 'tone', sp: 'Si «sola» høyt. Hvordan går tonen?', hjelp: 'Høgtone: ordet starter høyt og faller, som i Bergen. Lågtone: ordet starter lavt og stiger, som i Oslo.',
    valg: [
      { t: 'Starter høyt og faller', o: alle(VEST, 1, alle(NORD, 1, { nordmore: 1, sorlandet: 0.7 })) },
      { t: 'Starter lavt og stiger', o: alle(OST, 1, { trondheim: 1, trondelag: 1, sorlandet: 0.4 }) },
    ],
    kilder: ['vestlandsk', 'tr%C3%B8ndersk', 'nordnorsk', 'dialekter_p%C3%A5_Agder'],
  },
  {
    id: 'flertall', sp: 'Hva sier du: «mange …» (flertall av «båt»)?',
    valg: [
      { t: '«båta» (uten r)', o: { 'ofoten-vesteralen-lofoten': 1, salten: 0.7, 'stavanger-jaeren': 0.6, hordaland: 0.6 } },
      { t: '«båtar»', o: { bergen: 1, haugalandet: 0.6, 'stavanger-jaeren': 0.5, hordaland: 0.5 } },
      { t: '«båtær»', o: { 'vestfold-telemark': 1, ostfold: 1 } },
      { t: '«båte»', o: { sorlandet: 0.7 } },
      { t: '«båter», som det skrives', o: {} },
    ],
    kilder: ['dialekter_i_Nordland', 'Bergen_bym%C3%A5l', 'Stavanger_bym%C3%A5l', 'dialekter_i_Hordaland', 'dialekter_i_Rogaland', 'dialekter_i_Vestfold', 'dialekter_i_%C3%98stfold', 'dialekter_p%C3%A5_Agder'],
  },
  {
    id: 'dl', sp: 'Hvordan sier du «alle» og «fjell»?',
    valg: [
      { t: '«adle» og «fjedl»', o: { sogn: 1, haugalandet: 1, hordaland: 0.7 } },
      { t: '«allje» og «fjellj»', o: { 'nordfjord-sunnfjord': 1, hordaland: 0.4, romsdal: 0.3 } },
      { t: '«æille» og «fjeill»', o: { innlandet: 1 } },
      { t: '«alle» og «fjell»', o: {} },
    ],
    kilder: ['dialekter_i_Sogn_og_Fjordane', 'dialekter_i_Hordaland', 'dialekter_p%C3%A5_Karm%C3%B8y', 'dialekter_i_Romsdal', 'opplandsm%C3%A5l'],
  },
  {
    id: 'stein', sp: 'Hvordan sier du «stein» og «bein»?',
    valg: [
      { t: '«sten» og «ben»', o: { ostfold: 0.8, trondelag: 0.7, trondheim: 0.6 } },
      { t: '«stain» og «bain»', o: { sogn: 1 } },
      { t: '«stæn» og «bæn»', o: { romsdal: 1 } },
      { t: '«stein» og «bein»', o: {} },
    ],
    kilder: ['dialekter_i_%C3%98stfold', 'tr%C3%B8ndersk', 'dialekter_i_Sogn_og_Fjordane', 'dialekter_i_Romsdal'],
  },
  {
    id: 'presens', sp: 'Hvordan sier du «jeg kjøper melk»?', hjelp: 'Hør etter om det er r på slutten av «kjøper».',
    valg: [
      { t: '«… kjøpe melk» (uten r)', o: { troms: 1, sorlandet: 0.6 } },
      { t: '«… kjøper melk»', o: {} },
    ],
    kilder: ['dialekter_og_spr%C3%A5k_i_Troms', 'dialekter_p%C3%A5_Agder'],
  },
  {
    id: 'dativ', sp: 'Bøyer du ord etter «på» og «til», som «på hesta» eller «med bilom»?', hjelp: 'Dette heter dativ. Mange bygdemål har det, de fleste bymål ikke.',
    valg: [
      { t: 'Ja, det gjør jeg', o: { sunnmore: 1, romsdal: 1, trondelag: 0.6 } },
      { t: 'Nei', o: { trondheim: 0.7 } },
    ],
    kilder: ['dialekter_p%C3%A5_Sunnm%C3%B8re', 'dialekter_i_Romsdal', 'tr%C3%B8ndersk', 'Trondheim_bym%C3%A5l'],
  },
  {
    id: 'korg', sp: 'Hvordan sier du «korg» og «elg»?',
    valg: [
      { t: '«kørj» og «ælj»', o: { innlandet: 1, akershus: 0.7 } },
      { t: '«korg» og «elg»', o: {} },
    ],
    kilder: ['opplandsm%C3%A5l', 'dialekter_i_Akershus'],
  },
  {
    id: 'tonelag', sp: 'Høres «bønder» og «bønner» helt like ut når du sier dem?',
    valg: [
      { t: 'Ja, helt like', o: { finnmark: 1, troms: 0.6, helgeland: 0.3 } },
      { t: 'Nei, tonen er forskjellig', o: {} },
    ],
    kilder: ['nordnorsk', 'dialekter_og_spr%C3%A5k_i_Troms', 'dialekter_i_Nordland'],
  },
  {
    id: 'baot', sp: 'Sier du «baot» og «skaol» for «båt» og «skole»?',
    valg: [
      { t: 'Ja', o: { sogn: 1 } },
      { t: 'Nei', o: {} },
    ],
    kilder: ['dialekter_i_Sogn_og_Fjordane'],
  },
];
