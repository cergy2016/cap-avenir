import { CAREERS } from '../data/careers';
import { QUESTIONS } from '../data/questions';
import { RIASEC_FAMILIES, RIASEC_ORDER } from '../data/riasecMeta';
import {
  AnswersMap,
  Career,
  CareerMatch,
  OrientationResult,
  RiasecFamily,
  RiasecProfileInfo,
  RiasecScores,
} from '../types/orientation';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function getSelectedOption(questionId: string, answers: AnswersMap) {
  const question = QUESTIONS.find((q) => q.id === questionId);
  const selectedId = answers[questionId];
  if (!question || !selectedId) return undefined;
  return question.options.find((opt) => opt.id === selectedId);
}

/**
 * 1. Calcule le score exact sur 20 pour chacune des 6 familles RIASEC
 * à partir des 24 questions d'intérêts (4 questions par famille, poids 0 à 4 => 0 à 16 brut -> 0 à 20).
 */
export function calculateRiasecScores(answers: AnswersMap): RiasecScores {
  const rawSums: RiasecScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  for (const question of QUESTIONS) {
    if (question.category !== 'RIASEC' || !question.riasecFamily) continue;
    const option = getSelectedOption(question.id, answers);
    if (option && typeof option.riasecWeight === 'number') {
      rawSums[question.riasecFamily] += option.riasecWeight;
    }
  }

  const normalized: RiasecScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const family of RIASEC_ORDER) {
    normalized[family] = Math.round((rawSums[family] / 16) * 20);
  }

  return normalized;
}

/**
 * Calcule un profil pondéré interne intégrant les signaux de compétences (Q4, Q29, Q30)
 * pour départager les égalités et affiner la recommandation de métiers.
 */
function calculateEffectiveScores(answers: AnswersMap, baseScores: RiasecScores): RiasecScores {
  const effective: RiasecScores = { ...baseScores };

  for (const question of QUESTIONS) {
    if (question.category === 'RIASEC') continue;
    const option = getSelectedOption(question.id, answers);
    if (!option?.familyBoosts) continue;
    for (const [fam, boost] of Object.entries(option.familyBoosts)) {
      const f = fam as RiasecFamily;
      if (typeof boost === 'number') {
        effective[f] = clamp(effective[f] + boost, 0, 22);
      }
    }
  }

  return effective;
}

const PAIR_TITLES: Record<string, string> = {
  RI: 'Bâtisseur curieux & technique',
  RA: 'Créateur manuel & concret',
  RS: 'Acteur de terrain & d’entraide',
  RE: 'Entrepreneur pragmatique & actif',
  RC: 'Technicien fiable & méthodique',
  IA: 'Explorateur créatif & analytique',
  IS: 'Esprit scientifique & humain',
  IE: 'Stratège curieux & ambitieux',
  IC: 'Analyste précis & rigoureux',
  AS: 'Créatif sensible & à l’écoute',
  AE: 'Communicant imaginatif & moteur',
  AC: 'Concepteur organisé & soigneux',
  SE: 'Accompagnant dynamique & fédérateur',
  SC: 'Soutien attentif & structuré',
  EC: 'Pilote de projet fiable & organisé',
};

function getPairTitle(first: RiasecFamily, second: RiasecFamily): string {
  return (
    PAIR_TITLES[`${first}${second}`] ??
    PAIR_TITLES[`${second}${first}`] ??
    `${RIASEC_FAMILIES[first].adjective} & ${RIASEC_FAMILIES[second].name}`
  );
}

/**
 * 2. Identifie les 3 familles dominantes (ex: S-A-E) et génère une explication positive.
 */
export function getTopThreeFamilies(
  scores: RiasecScores,
  effectiveScores?: RiasecScores
): RiasecProfileInfo {
  const rankRef = effectiveScores ?? scores;

  const sorted = [...RIASEC_ORDER].sort((a, b) => {
    if (scores[b] !== scores[a]) return scores[b] - scores[a];
    if (rankRef[b] !== rankRef[a]) return rankRef[b] - rankRef[a];
    return RIASEC_ORDER.indexOf(a) - RIASEC_ORDER.indexOf(b);
  });

  const topThree: [RiasecFamily, RiasecFamily, RiasecFamily] = [sorted[0], sorted[1], sorted[2]];
  const code = topThree.join('-');
  const compactCode = topThree.join('');
  const f1 = RIASEC_FAMILIES[topThree[0]];
  const f2 = RIASEC_FAMILIES[topThree[1]];
  const f3 = RIASEC_FAMILIES[topThree[2]];

  const spreadTopFive = scores[sorted[0]] - scores[sorted[4]];
  const isBalanced = scores[sorted[0]] > 0 && spreadTopFive <= 3;

  const balancedMessage = isBalanced
    ? 'Tes scores sont très équilibrés entre plusieurs familles : tu es polyvalent(e) et curieux(se) de beaucoup de choses ! Ce n’est pas un manque de choix, c’est une vraie richesse. Utilise les filtres ci-dessous (alternance, extérieur, créativité, contact humain…) pour tester ce qui te donne le plus envie au quotidien.'
    : undefined;

  const personalizedTitle = isBalanced
    ? 'Profil polyvalent & curieux'
    : getPairTitle(topThree[0], topThree[1]);

  const summary = `Tes réponses mettent en avant une énergie ${f1.name.toLowerCase()} (${f1.adjective.toLowerCase()}), complétée par des dimensions ${f2.name} et ${f3.name}. Tu t’épanouis particulièrement dans des activités qui mêlent ${f1.keywords.slice(0, 2).join(' et ')}, tout en gardant de la place pour ${f2.keywords[0]} et ${f3.keywords[0]}.`;

  const strengths = [
    f1.longDesc,
    f2.shortDesc,
    f3.shortDesc,
  ];

  return {
    code,
    compactCode,
    topThree,
    personalizedTitle,
    summary,
    strengths,
    isBalanced,
    balancedMessage,
  };
}

function computeConstraintScore(
  career: Career,
  answers: AnswersMap
): { score: number; matchedReasons: string[] } {
  let score = 66;
  const matchedReasons: string[] = [];

  const studyPref = getSelectedOption('q3', answers)?.traitValue;
  const mobilityPref = getSelectedOption('q2', answers)?.traitValue;
  const priorityPref = getSelectedOption('q4', answers)?.traitValue;
  const digitalPref = getSelectedOption('q31', answers)?.traitValue;
  const learningPref = getSelectedOption('q32', answers)?.traitValue;
  const physicalPref = getSelectedOption('q33', answers)?.traitValue;
  const schedulePref = getSelectedOption('q34', answers)?.traitValue;
  const teamPref = getSelectedOption('q35', answers)?.traitValue;
  const salaryPref = getSelectedOption('q36', answers)?.traitValue;

  // Niveau d'études (Q3)
  if (studyPref === 'court') {
    if (career.studyLevel === 'court') {
      score += 20;
      matchedReasons.push('accessible par une formation courte et concrète');
    } else if (career.studyLevel === 'intermediaire') {
      score += 3;
    } else {
      score -= 22;
    }
  } else if (studyPref === 'intermediaire') {
    if (career.studyLevel === 'intermediaire') {
      score += 18;
      matchedReasons.push('adapté à un parcours Bac+2/+3');
    } else if (career.studyLevel === 'court') {
      score += 7;
    } else {
      score -= 10;
    }
  } else if (studyPref === 'long') {
    if (career.studyLevel === 'long') {
      score += 18;
      matchedReasons.push('adapté aux études longues et approfondies');
    } else if (career.studyLevel === 'intermediaire') {
      score += 7;
    } else {
      score -= 9;
    }
  }

  // Mobilité (Q2)
  if (mobilityPref === 'local') {
    if (career.constraints.mobilityNeeded) {
      score -= 12;
    } else {
      score += 8;
      matchedReasons.push('présent localement dans la plupart des villes');
    }
  } else if (mobilityPref === 'regional') {
    score += career.constraints.mobilityNeeded ? -3 : 4;
  } else if (mobilityPref === 'national') {
    if (career.constraints.mobilityNeeded) {
      score += 8;
    }
  }

  // Alternance / apprentissage (Q32)
  if (learningPref === 'alternance') {
    if (career.constraints.alternanceFriendly) {
      score += 14;
      matchedReasons.push('très adapté à l’alternance ou l’apprentissage');
    } else {
      score -= 12;
    }
  } else if (learningPref === 'theorie' && career.studyLevel === 'long') {
    score += 10;
  }

  // Aisance numérique (Q31)
  if (digitalPref === 'eleve') {
    if (career.constraints.digitalLevel === 'high') {
      score += 12;
      matchedReasons.push('tourné vers les outils numériques');
    } else if (career.constraints.digitalLevel === 'low') {
      score -= 4;
    }
  } else if (digitalPref === 'terrain') {
    if (career.constraints.digitalLevel === 'low') {
      score += 12;
    } else if (career.constraints.digitalLevel === 'high') {
      score -= 10;
    }
  }

  // Travail physique / cadre (Q33)
  if (physicalPref === 'terrain') {
    if (career.constraints.physicalLevel === 'terrain') {
      score += 14;
      matchedReasons.push('actif sur le terrain au quotidien');
    } else if (career.constraints.physicalLevel === 'mixte') {
      score += 4;
    } else {
      score -= 14;
    }
  } else if (physicalPref === 'bureau') {
    if (career.constraints.physicalLevel === 'bureau') {
      score += 14;
      matchedReasons.push('exercé au calme en bureau ou studio');
    } else if (career.constraints.physicalLevel === 'mixte') {
      score += 4;
    } else {
      score -= 14;
    }
  } else if (physicalPref === 'mixte') {
    score += career.constraints.physicalLevel === 'mixte' ? 10 : 2;
  }

  // Horaires (Q34)
  if (schedulePref === 'classique') {
    if (!career.constraints.shiftWork) {
      score += 10;
    } else {
      score -= 12;
    }
  } else if (schedulePref === 'decales') {
    if (career.constraints.shiftWork) {
      score += 8;
    }
  } else if (schedulePref === 'flexible') {
    if (career.constraints.teamMode === 'autonome' || career.pathwayCategory === 'emergent') {
      score += 8;
    }
  }

  // Travail en équipe vs autonomie (Q35)
  if (teamPref === 'equipe') {
    if (career.constraints.teamMode === 'equipe') {
      score += 10;
      matchedReasons.push('axé sur le travail en équipe');
    } else if (career.constraints.teamMode === 'autonome') {
      score -= 8;
    }
  } else if (teamPref === 'autonome') {
    if (career.constraints.teamMode === 'autonome') {
      score += 10;
      matchedReasons.push('propice à l’autonomie au quotidien');
    } else if (career.constraints.teamMode === 'equipe') {
      score -= 5;
    }
  } else if (teamPref === 'mixte') {
    if (career.constraints.teamMode === 'mixte') {
      score += 8;
    }
  }

  // Salaire souhaité (Q36)
  if (salaryPref === 'eleve') {
    if (career.salaryRange.maxNet >= 3800) {
      score += 12;
    } else if (career.salaryRange.maxNet < 2600) {
      score -= 10;
    }
  } else if (salaryPref === 'confortable') {
    if (career.salaryRange.maxNet >= 3000) {
      score += 8;
    } else if (career.salaryRange.maxNet < 2400) {
      score -= 4;
    }
  }

  // Priorité (Q4)
  if (priorityPref === 'utile') {
    if (
      career.riasecCodes.includes('S') ||
      career.sector.includes('Écologie') ||
      career.sector.includes('Transition')
    ) {
      score += 8;
    }
  } else if (priorityPref === 'creativite' && career.riasecCodes.includes('A')) {
    score += 8;
  } else if (priorityPref === 'terrain' && career.constraints.physicalLevel === 'terrain') {
    score += 8;
  } else if (priorityPref === 'salaire' && career.salaryRange.maxNet >= 3500) {
    score += 8;
  } else if (priorityPref === 'equilibre' && !career.constraints.shiftWork) {
    score += 8;
  }

  return {
    score: clamp(Math.round(score), 15, 100),
    matchedReasons,
  };
}

function buildWhyItFits(
  career: Career,
  topThree: [RiasecFamily, RiasecFamily, RiasecFamily],
  matchedDimensions: RiasecFamily[],
  constraintReasons: string[]
): string {
  const dimsToMention = matchedDimensions.length > 0 ? matchedDimensions : [career.riasecCodes[0]];
  const dimNames = dimsToMention
    .slice(0, 2)
    .map((d) => `${RIASEC_FAMILIES[d].name} (${d})`)
    .join(' et ');

  let base = `Ce métier fait écho à ton profil ${dimNames}`;
  if (topThree.includes(career.riasecCodes[0])) {
    base = `Ce métier correspond directement à ta dominante ${RIASEC_FAMILIES[career.riasecCodes[0]].name} (${career.riasecCodes[0]})`;
    if (dimsToMention.length > 1) {
      base += ` et à ton côté ${RIASEC_FAMILIES[dimsToMention[1]].name.toLowerCase()}`;
    }
  }

  if (constraintReasons.length > 0) {
    const [r1, r2] = constraintReasons;
    return r2
      ? `${base}, tout en étant ${r1}, et ${r2}.`
      : `${base}, tout en étant ${r1}.`;
  }

  return `${base}. C’est une piste concrète à découvrir si ses missions du quotidien t’attirent.`;
}

/**
 * 3. Calcule le score de compatibilité global (0-100%) et classe les métiers.
 */
export function rankCareers(
  answers: AnswersMap,
  scores: RiasecScores,
  limit = 20
): OrientationResult {
  const effective = calculateEffectiveScores(answers, scores);
  const profile = getTopThreeFamilies(scores, effective);

  const matches: CareerMatch[] = CAREERS.map((career) => {
    const [c1, c2, c3] = career.riasecCodes;
    const weight1 = 1.0;
    const weight2 = 0.65;
    const weight3 = c3 ? 0.35 : 0;

    const maxWeighted = 20 * (weight1 + weight2 + weight3);
    const userWeighted =
      clamp(effective[c1], 0, 20) * weight1 +
      clamp(effective[c2], 0, 20) * weight2 +
      (c3 ? clamp(effective[c3], 0, 20) * weight3 : 0);

    let riasecPct = (userWeighted / maxWeighted) * 100;

    // Bonus d'alignement structurel avec le podium RIASEC du jeune
    if (profile.topThree[0] === c1) riasecPct += 10;
    else if (profile.topThree.includes(c1)) riasecPct += 6;
    if (profile.topThree.includes(c2)) riasecPct += 4;

    const riasecMatchScore = clamp(Math.round(riasecPct), 15, 100);
    const { score: constraintMatchScore, matchedReasons } = computeConstraintScore(career, answers);

    const compatibilityScore = clamp(
      Math.round(riasecMatchScore * 0.68 + constraintMatchScore * 0.32),
      35,
      98
    );

    const matchedDimensions = career.riasecCodes.filter((code): code is RiasecFamily =>
      Boolean(code && profile.topThree.includes(code))
    );

    const whyItFits = buildWhyItFits(career, profile.topThree, matchedDimensions, matchedReasons);

    return {
      career,
      compatibilityScore,
      riasecMatchScore,
      constraintMatchScore,
      whyItFits,
      matchedDimensions,
    };
  });

  matches.sort((a, b) => {
    if (b.compatibilityScore !== a.compatibilityScore) {
      return b.compatibilityScore - a.compatibilityScore;
    }
    return b.riasecMatchScore - a.riasecMatchScore;
  });

  const pickBestForPathway = (
    category: Career['pathwayCategory'],
    excludedIds: Set<string>
  ): CareerMatch => {
    const found =
      matches.find((m) => m.career.pathwayCategory === category && !excludedIds.has(m.career.id)) ??
      matches.find((m) => m.career.pathwayCategory === category) ??
      matches[0];
    excludedIds.add(found.career.id);
    return found;
  };

  const usedIds = new Set<string>();
  const rapide = pickBestForPathway('rapide', usedIds);
  const formation = pickBestForPathway('formation', usedIds);
  const emergent = pickBestForPathway('emergent', usedIds);

  return {
    completedAt: new Date().toISOString(),
    scores,
    profile,
    recommendations: matches.slice(0, clamp(limit, 10, CAREERS.length)),
    pathwayPicks: {
      rapide,
      formation,
      emergent,
    },
  };
}

/**
 * Génère un jeu de réponses réaliste de démonstration pour les tests ou l'aperçu rapide.
 */
export function buildSampleAnswers(dominant: RiasecFamily = 'S'): AnswersMap {
  const answers: AnswersMap = {
    q1: 'lycee_gt',
    q2: 'regional',
    q3: 'intermediaire',
    q4: dominant === 'A' ? 'creativite' : dominant === 'R' ? 'terrain' : 'utile',
    q29: dominant === 'R' ? 'fabriquer' : dominant === 'I' ? 'analyser' : dominant === 'A' ? 'creer' : dominant === 'S' ? 'aider' : dominant === 'E' ? 'piloter' : 'organiser',
    q30: dominant === 'R' ? 'manuel_sport' : dominant === 'I' ? 'sciences_code' : dominant === 'A' ? 'arts_langues' : dominant === 'C' ? 'gestion_tri' : 'relationnel',
    q31: dominant === 'I' || dominant === 'A' ? 'eleve' : 'courant',
    q32: 'alternance',
    q33: dominant === 'R' ? 'terrain' : dominant === 'I' || dominant === 'C' ? 'bureau' : 'mixte',
    q34: 'classique',
    q35: dominant === 'S' ? 'equipe' : 'mixte',
    q36: 'confortable',
  };

  for (const q of QUESTIONS) {
    if (q.category === 'RIASEC' && q.riasecFamily) {
      if (q.riasecFamily === dominant) {
        answers[q.id] = '5';
      } else if (
        (dominant === 'S' && q.riasecFamily === 'A') ||
        (dominant === 'I' && q.riasecFamily === 'R') ||
        (dominant === 'A' && q.riasecFamily === 'E')
      ) {
        answers[q.id] = '4';
      } else {
        answers[q.id] = '2';
      }
    }
  }

  return answers;
}

export interface CareerFilterOptions {
  favoritesOnly?: boolean;
  favoriteIds?: string[];
  alternanceOnly?: boolean;
  exterieurOnly?: boolean;
  studyLevel?: 'all' | 'court' | 'intermediaire' | 'long';
  highSalaryOnly?: boolean;
  creativityOnly?: boolean;
  publicContactOnly?: boolean;
}

export function filterCareerMatches(
  matches: CareerMatch[],
  options: CareerFilterOptions
): CareerMatch[] {
  const {
    favoritesOnly = false,
    favoriteIds = [],
    alternanceOnly = false,
    exterieurOnly = false,
    studyLevel = 'all',
    highSalaryOnly = false,
    creativityOnly = false,
    publicContactOnly = false,
  } = options;

  return matches.filter(({ career }) => {
    if (favoritesOnly && !favoriteIds.includes(career.id)) return false;
    if (alternanceOnly && !career.constraints.alternanceFriendly) return false;
    if (exterieurOnly && career.constraints.physicalLevel !== 'terrain') return false;
    if (studyLevel !== 'all' && career.studyLevel !== studyLevel) return false;
    if (highSalaryOnly && career.salaryRange.maxNet < 3000) return false;
    if (creativityOnly && !career.riasecCodes.includes('A')) return false;
    if (
      publicContactOnly &&
      !career.riasecCodes.includes('S') &&
      !career.riasecCodes.includes('E')
    ) {
      return false;
    }
    return true;
  });
}
