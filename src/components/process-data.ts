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
  // tarcza z trafieniem w środek - ustalenie celu
  '<circle cx="22" cy="26" r="16"/><circle cx="22" cy="26" r="8"/><path d="M22 26L42 6M35 6h7v7"/>',
  // krzywa z węzłami i uchwytem - rysunek projektowy
  '<path d="M7 38C15 8 31 42 41 12"/><rect x="4" y="35" width="6" height="6"/><rect x="38" y="9" width="6" height="6"/><path d="M13 13l22 24"/><circle cx="11.500" cy="11.500" r="2.200"/><circle cx="36.500" cy="38.500" r="2.200"/>',
  // detal z liniami wymiarowymi - rysunek techniczny
  '<path d="M15 6h26v14H29v18H15z"/><path d="M7 6v32M4.500 9L7 6l2.500 3M4.500 35L7 38l2.500-3"/><path d="M15 44h14M15 42v4M29 42v4"/>',
  // wrzeciono frezarki nad płytą
  '<rect x="17" y="4" width="14" height="15" rx="1.500"/><path d="M20 19l2 6h4l2-6M24 25v10"/><path d="M5 35h14M29 35h14M5 35v7h38v-7"/><path d="M13 29l-4-3M35 29l4-3"/>',
  // skrzynia transportowa z taśmą
  '<path d="M6 19l18-9 18 9v18l-18 9-18-9z"/><path d="M6 19l18 9 18-9M24 28v18"/><path d="M15 14.500l18 9v7"/>',
];
