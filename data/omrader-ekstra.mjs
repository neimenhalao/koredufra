// Ekstra innhold på enkelte dialektsider: egen tittel, underkapitler og synlige spørsmål og svar.
// Alt er skrevet med egne ord etter artiklene i Store norske leksikon (lest i fulltekst 2026-12-18). Ikke legg til noe uten kilde.
// kjennetegn: erstatter punktlista fra data/omrader-tekst.json. seksjoner: kommer etter kjennetegnene. Teksten er ren tekst, ikke HTML.
const FINNMARK = 'https://snl.no/dialekter_og_spr%C3%A5k_i_Finnmark';
const TROMS = 'https://snl.no/dialekter_og_spr%C3%A5k_i_Troms';
const OSTFOLD = 'https://snl.no/dialekter_i_%C3%98stfold';
const VESTFOLD = 'https://snl.no/dialekter_i_Vestfold';
const TELEMARK = 'https://snl.no/dialekter_i_Telemark';

export const EKSTRA = {
  finnmark: {
    tittel: 'Finnmark dialekt: slik snakker de i Finnmark, med lydeksempel',
    h1: 'Dialekten i Finnmark',
    beskrivelse: 'Dialekten i Finnmark kjennes på «ikke», «æ» og «dæm», og på at «bønder» og «bønner» ofte høres like ut. Hør et lydeksempel.',
    ingress: 'Dialekten i Finnmark er nordnorsk og kjennes særlig på «ikke» der andre nordlendinger sier «ikkje», «æ» for «jeg» langs kysten, og «dæm» for «de». Mange sier også «bønder» og «bønner» helt likt.',
    seksjoner: [
      {
        h2: 'Kysten, Varanger og indre Finnmark',
        avsnitt: [
          ['I fjordene i Vest-Finnmark kan du høre j-lyd i «mannj», «ballj» og «kvittj», og korte vokaler som er senket: «fesk», «mett», «sønge». Her heter det ofte «ei skjorta» og «ei boksa».', FINNMARK],
          ['Rundt Varangerfjorden er det lite j-lyd, og folk sier gjerne «fisk», «synge» og «mange båter» med r. I øst heter det også «vit» og «val» der de i vest sier «kvit» og «kval».', FINNMARK],
          ['I indre Finnmark, som Karasjok, Kautokeino og Tana, lever norsk tett sammen med samisk. Der heter det «ei skjorte», og p, t og k kan komme uten pust etter seg.', FINNMARK],
        ],
      },
    ],
    faq: [
      ['Sier de «ikke» eller «ikkje» i Finnmark?', 'De sier «ikke». Det gjør de også i Nord-Troms. Unntaket er bygdene Kiby og Ekkerøy ved Vadsø, som har «ikkje».'],
      ['Hva er forskjellen på dialektene i Finnmark og Troms?', 'Det går ingen skarp grense. Men det meste av Troms sier «ikkje», «mykje» og «heim», mens Finnmark har «ikke», «mye» og «hjem». Mange i Finnmark sier «kommer» og «sover» der de i Troms sier «kjæm» og «søv».'],
      ['Snakker de bokmål i Finnmark?', 'Nei. Mange ord ligner på bokmål, men grammatikken er dialekt: «æ kjøpe» uten r, «fleir båta» og «alle husan».'],
      ['Hvorfor har Finnmark et eget tonefall?', 'De fleste dialekter skiller «bønder» og «bønner» med tonen. Det gjør ikke mye av Finnmark. Det kommer trolig av at samisk og finsk lenge har vært vanlige språk her, og de har ikke slike toner.'],
    ],
    kilder: [TROMS],
  },
  ostfold: {
    tittel: 'Østfold-dialekten: kjennetegn fra «ente» til tjukk l, med lydeksempel',
    h1: 'Dialekten i Østfold',
    beskrivelse: 'Østfold-dialekten kjennes på «ente» eller «ette», «båtær» og en egen l-lyd. Les om Sarpsborg, Fredrikstad, Halden og Moss, og hør et lydeksempel.',
    ingress: 'Østfold-dialekten kjennes på «ente» eller «ette» for «ikke», flertall som «båtær», tjukk l og en vanlig l med litt j-klang. Ytterst i fylket heter det «sten» og «ben», mens det lenger inn heter «stæin» og «bæin».',
    seksjoner: [
      {
        h2: 'Sarpsborg, Fredrikstad, Halden og Moss',
        deler: [
          { h3: 'Dialekten i Sarpsborg', avsnitt: [['Sarpsborg ligger i overgangen mellom indre og ytre Østfold. Den kjente Østfold-l-en, der tungespissen ligger langt fram i munnen, er ekstra tydelig i distriktet rundt Sarpsborg og Fredrikstad. Herfra og sørover sier mange «sten», «ben» og «høk» for stein, bein og hauk.', OSTFOLD]] },
          { h3: 'Dialekten i Fredrikstad', avsnitt: [['Folkemålet i Fredrikstad regnes til det samme overgangsområdet som Sarpsborg, sammen med blant annet Onsøy, Kråkerøy og Rolvsøy. Også her er Østfold-l-en et tydelig kjennetegn, i ord som «ball», «fall» og «sal».', OSTFOLD]] },
          { h3: 'Dialekten i Halden', avsnitt: [['Halden hører til ytre Østfold, der verbene ender på -e: «å kåmme», «å sitte», «å være». Rundt Halden kan du høre t-en på slutten av «huset» og «vannet». Den uttalen finnes ikke andre steder i Norge, men den er kjent fra svenske og danske dialekter.', OSTFOLD]] },
          { h3: 'Dialekten i Moss', avsnitt: [['Moss og Jeløya hører også til overgangsområdet mellom indre og ytre Østfold. Området med «sten» og «ben» begynner ved Råde, sør for Moss.', OSTFOLD]] },
        ],
      },
    ],
    faq: [
      ['Hva betyr «ente»?', '«Ente» betyr «ikke», som i «jæ vet ente». Det er mest vanlig ytterst i Østfold. Lenger inn sier de heller «ette». «Ikke» blir stadig vanligere begge steder.'],
      ['Hva er en Østfold-l?', 'Det er en vanlig l med svak j-klang, i ord som «ball» og «fall». Den er noe annet enn tjukk l, som Østfold deler med resten av Østlandet. I dag hører du Østfold-l også i Oslo og Drammen.'],
      ['Hva er forskjellen på indre og ytre Østfold?', 'I indre Østfold, som Mysen og Askim, heter det «å kåmma», «å sitta» og «stæin». I ytre Østfold, som Halden og Hvaler, heter det «å kåmme», «å sitte» og «sten».'],
    ],
    kilder: ['https://snl.no/vikv%C3%A6rsk'],
  },
  'vestfold-telemark': {
    beskrivelse: 'Vestfold har «båtær» og tjukk l. Telemark går fra «jæi» i Grenland til «eg» og «fjødd» i vest. Les om dialektene hver for seg, og hør et lydeksempel.',
    kjennetegn: [
      {
        h2: 'Dialekten i Vestfold',
        intro: 'Dialekten i Vestfold er vikværsk, den sørligste typen østlandsk. Langs kysten, rundt Larvik, Sandefjord og Tønsberg, ligger talemålet nå nær bokmål. De eldre bygdeformene lever mest i innlandet, som i Andebu og Hedrum.',
        punkter: [
          ['Tjukk l, for eksempel i «soL», «fjøL», «boL» (bord) og «gåL» (gård).', VESTFOLD],
          ['Flertall på -ær og -ane: «båtær», «alle båtane». Mange sier nå «båter» og «båtene».', VESTFOLD],
          ['I bygdene heter det tradisjonelt «føLk», «gøLv» og «trøll», mens kysten har å-lyd i slike ord.', VESTFOLD],
          ['Verb i bygdemålet har to endinger: «å sittæ» og «å lesæ», men «å ligge» og «å skrive». Larvik har -e i alle.', VESTFOLD],
          ['For «ikke» har de indre bygdene hatt både «ikke», «inte» og «itte».', VESTFOLD],
        ],
      },
      {
        h2: 'Dialekten i Telemark',
        intro: 'Dialekten i Telemark skifter mye fra sted til sted, for skillet mellom østnorsk og vestnorsk går tvers gjennom fylket. Grenland snakker vikværsk, som i Vestfold, mens Vest-Telemark har mye felles med indre Agder.',
        punkter: [
          ['I Grenland heter det «jæi» eller «jæ» og «vi». Lenger opp i fylket heter det «eg» eller «e» og «me».', TELEMARK],
          ['Omtrent halve Telemark har tjukk l. Grensen går fra Møsvatn til Seljordsvatnet og videre rett sørover, med tjukk l på østsiden.', TELEMARK],
          ['Vest i fylket, som i Vinje og Fyresdal, blir ll til dd: «fjødd» for fjell.', TELEMARK],
          ['«Hvit» har tre former: «vit» i Grenland, «gvit» i Aust-Telemark og «kvit» i Vest-Telemark.', TELEMARK],
          ['«Sola» er vanlig i øst og ytterst. Lenger inn heter det «solæ», «sole» eller «soli».', TELEMARK],
          ['Notodden skiller seg fra bygdene rundt. Bymålet er vikværsk, fordi mange flyttet dit fra Grenland og Oslofjorden da industrien kom.', TELEMARK],
        ],
      },
    ],
    kilder: ['https://snl.no/vikv%C3%A6rsk'],
  },
};
