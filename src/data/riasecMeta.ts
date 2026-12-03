import { RiasecFamily } from '../types/orientation';

export interface RiasecMeta {
  code: RiasecFamily;
  name: string;
  adjective: string;
  shortDesc: string;
  longDesc: string;
  colorHex: string;
  bgTint: string;
  textTint: string;
  keywords: string[];
}

export const RIASEC_FAMILIES: Record<RiasecFamily, RiasecMeta> = {
  R: {
    code: 'R',
    name: 'Réaliste',
    adjective: 'Pratique & Terrain',
    shortDesc: 'Manipuler, construire, réparer, utiliser des outils, travailler dehors.',
    longDesc:
      'Tu aimes le concret, voir le résultat direct de tes actions, utiliser tes mains, des outils ou des machines, et bouger plutôt que rester immobile.',
    colorHex: '#D97706',
    bgTint: '#FEF3C7',
    textTint: '#92400E',
    keywords: ['concret', 'outils', 'terrain', 'fabrication', 'action'],
  },
  I: {
    code: 'I',
    name: 'Investigateur',
    adjective: 'Curieux & Analytique',
    shortDesc: 'Analyser, comprendre, résoudre des problèmes, faire des recherches.',
    longDesc:
      'Tu aimes comprendre comment les choses fonctionnent, chercher des explications, résoudre des énigmes techniques, scientifiques ou numériques.',
    colorHex: '#0284C7',
    bgTint: '#E0F2FE',
    textTint: '#075985',
    keywords: ['analyse', 'compréhension', 'logique', 'sciences', 'recherche'],
  },
  A: {
    code: 'A',
    name: 'Artistique',
    adjective: 'Créatif & Expressif',
    shortDesc: 'Créer, imaginer, écrire, dessiner, concevoir, s’exprimer.',
    longDesc:
      'Tu as besoin d’imaginer, d’apporter ta touche personnelle, de concevoir des visuels, des histoires, des espaces ou des solutions originales.',
    colorHex: '#DB2777',
    bgTint: '#FCE7F3',
    textTint: '#9D174D',
    keywords: ['création', 'imagination', 'design', 'expression', 'originalité'],
  },
  S: {
    code: 'S',
    name: 'Social',
    adjective: 'Humain & À l’écoute',
    shortDesc: 'Aider, accompagner, enseigner, soigner, écouter, travailler avec les gens.',
    longDesc:
      'Tu te sens utile quand tu es au contact des autres : écouter, expliquer, soigner, rassurer ou accompagner quelqu’un dans sa progression.',
    colorHex: '#059669',
    bgTint: '#D1FAE5',
    textTint: '#065F46',
    keywords: ['entraide', 'écoute', 'transmission', 'soin', 'équipe'],
  },
  E: {
    code: 'E',
    name: 'Entreprenant',
    adjective: 'Moteur & Convaincant',
    shortDesc: 'Convaincre, diriger, vendre, organiser, entreprendre.',
    longDesc:
      'Tu aimes prendre des initiatives, convaincre, fédérer une équipe autour d’un projet, négocier ou relever des défis concrets.',
    colorHex: '#EA580C',
    bgTint: '#FFEDD5',
    textTint: '#9A3412',
    keywords: ['initiative', 'projet', 'leadership', 'négociation', 'énergie'],
  },
  C: {
    code: 'C',
    name: 'Conventionnel',
    adjective: 'Structuré & Fiable',
    shortDesc: 'Organiser, classer, gérer, vérifier, respecter des procédures.',
    longDesc:
      'Tu apprécies quand les choses sont claires, fiables et bien organisées : planifier, vérifier les détails, suivre des règles précises et tenir des comptes.',
    colorHex: '#4F46E5',
    bgTint: '#E0E7FF',
    textTint: '#3730A3',
    keywords: ['organisation', 'précision', 'rigueur', 'gestion', 'fiabilité'],
  },
};

export const RIASEC_ORDER: RiasecFamily[] = ['R', 'I', 'A', 'S', 'E', 'C'];
