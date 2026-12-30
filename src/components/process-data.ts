/** Treść i piktogramy procesu realizacji - wspólne dla infografiki i strony „Jak działamy”. */
import type { Locale } from '@/i18n';

export function processCopy(lang: Locale) {
  const pl = lang === 'pl';
  return pl
  ? {
      eye: 'Proces realizacji',
      h: 'Od potrzeby do montażu.',
      lede: 'Pięć etapów, jeden zespół i jedna odpowiedzialność za efekt.',
      steps: [
        ['Badanie potrzeb', 'Zaczynamy od briefu: cele, lokalizacje, budżet i termin.'],
        ['Projektowanie', 'Koncept i wzornictwo, aż po specyfikacje gotowe do produkcji.'],
        ['Rozwój techniczny', 'Prototypy i modele. Materiał i metodę rozstrzygamy u siebie.'],
        ['Produkcja', 'Drewno, metal, tworzywa, druk i wykończenie na jednej hali.'],
        ['Logistyka', 'Pakowanie, transport i montaż, od jednego sklepu po globalną kampanię.'],
      ],
    }
  : {
      eye: 'How we deliver',
      h: 'From brief to installation.',
      lede: 'Five stages, one team and one point of responsibility for the result.',
      steps: [
        ['Needs analysis', 'We start with the brief: goals, locations, budget and deadline.'],
        ['Design', 'Concept and industrial design, down to production-ready specifications.'],
        ['Technical development', 'Prototypes and models. Material and method settled in-house.'],
        ['Production', 'Wood, metal, plastics, print and finishing on one floor.'],
        ['Logistics', 'Packing, transport and installation, from one store to a global rollout.'],
      ],
    };
}

// piktogramy: siatka 48, linia 1.75, bez wypełnień
export const icons = [
  // lupa nad kartką z briefem
  '<rect x="8" y="6" width="22" height="30" rx="2"/><path d="M13 14h12M13 20h8"/><circle cx="30" cy="30" r="7"/><path d="m35.2 35.2 6.3 6.3"/>',
  // ołówek i linia szkicu
  '<path d="M31 8l9 9-20 20-11 2 2-11z"/><path d="M27 12l9 9"/><path d="M9 43h30"/>',
  // sześcian - model / prototyp
  '<path d="M24 5l16 9v20l-16 9-16-9V14z"/><path d="M8 14l16 9 16-9M24 23v20"/>',
  // koło zębate - produkcja
  '<circle cx="24" cy="24" r="6.5"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M37.4 10.6l-4.2 4.2M14.8 33.2l-4.2 4.2"/><circle cx="24" cy="24" r="13"/>',
  // ciężarówka - logistyka
  '<path d="M4 12h24v22H4zM28 19h9l7 8v7H28z"/><circle cx="13" cy="36" r="4"/><circle cx="36" cy="36" r="4"/>',
];
