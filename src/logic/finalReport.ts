import { QUESTIONS } from '../data/questions';
import { RIASEC_FAMILIES, RIASEC_ORDER } from '../data/riasecMeta';
import { AnswersMap, CareerMatch, OrientationResult, StudentIdentity } from '../types/orientation';

export interface ProfileSummaryRow {
  label: string;
  value: string;
}

export interface FinalReportData {
  generatedAtLabel: string;
  identity: StudentIdentity;
  fullName: string;
  formattedBirthDate: string;
  profileRows: ProfileSummaryRow[];
  favoriteMatches: CareerMatch[];
  topMatches: CareerMatch[];
  nextSteps: string[];
  result: OrientationResult;
}

export const EMPTY_IDENTITY: StudentIdentity = {
  lastName: '',
  firstName: '',
  birthDate: '',
  schoolLevel: '',
  email: '',
};

function getOptionLabel(questionId: string, answers: AnswersMap): string | null {
  const q = QUESTIONS.find((item) => item.id === questionId);
  const selectedId = answers[questionId];
  if (!q || !selectedId) return null;
  const opt = q.options.find((o) => o.id === selectedId);
  return opt ? opt.label : null;
}

export function formatBirthDateFr(isoDate: string): string {
  const trimmed = isoDate.trim();
  if (!trimmed) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

export function buildFinalReportData(
  result: OrientationResult,
  answers: AnswersMap,
  favoriteIds: string[],
  dismissedIds: string[],
  identityInput: Partial<StudentIdentity> = {}
): FinalReportData {
  const identity: StudentIdentity = {
    lastName: (identityInput.lastName ?? '').trim(),
    firstName: (identityInput.firstName ?? '').trim(),
    birthDate: (identityInput.birthDate ?? '').trim(),
    schoolLevel: (identityInput.schoolLevel ?? '').trim(),
    email: (identityInput.email ?? '').trim(),
  };

  const fullName = [identity.firstName, identity.lastName.toUpperCase()]
    .filter(Boolean)
    .join(' ');
  const formattedBirthDate = formatBirthDateFr(identity.birthDate);

  const generatedAtLabel = new Date(result.completedAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const profileMappings: Array<{ id: string; label: string }> = [
    { id: 'q1', label: 'Situation actuelle' },
    { id: 'q3', label: 'Durée d’études envisagée' },
    { id: 'q2', label: 'Mobilité géographique' },
    { id: 'q4', label: 'Priorité professionnelle' },
    { id: 'q32', label: 'Façon d’apprendre' },
    { id: 'q33', label: 'Cadre de travail' },
    { id: 'q34', label: 'Rythme et horaires' },
    { id: 'q35', label: 'Travail en équipe / autonomie' },
  ];

  const profileRows: ProfileSummaryRow[] = profileMappings
    .map(({ id, label }) => {
      const value = getOptionLabel(id, answers);
      return value ? { label, value } : null;
    })
    .filter((row): row is ProfileSummaryRow => row !== null);

  const activeRecommendations = result.recommendations.filter(
    (m) => !dismissedIds.includes(m.career.id)
  );

  const favoriteMatches = activeRecommendations.filter((m) =>
    favoriteIds.includes(m.career.id)
  );

  const topMatches = activeRecommendations.slice(0, 10);

  const nextSteps = [
    'Repérer 2 ou 3 métiers favoris dans cette liste et regarder leurs fiches sur Onisep.fr ainsi que des journées types en vidéo (Onisep TV, Parcours Métiers, France Travail, Lumni ou Maintenant j’aime le lundi).',
    'Demander une immersion courte (stage d’observation de 3e/2nde, PMSMP via France Travail ou Mission Locale) pour voir le quotidien sur le terrain.',
    'Vérifier les voies d’accès adaptées à ta situation (CAP, Bac Pro, CFA/alternance, Parcoursup, BTS, BUT ou Université).',
  ];

  return {
    generatedAtLabel,
    identity,
    fullName,
    formattedBirthDate,
    profileRows,
    favoriteMatches,
    topMatches,
    nextSteps,
    result,
  };
}

export interface EmailReportContent {
  subject: string;
  mailtoBody: string;
  fullText: string;
}

export function formatEmailReportText(report: FinalReportData): EmailReportContent {
  const {
    result,
    identity,
    fullName,
    formattedBirthDate,
    favoriteMatches,
    topMatches,
    profileRows,
    nextSteps,
    generatedAtLabel,
  } = report;

  const ownerPrefix = fullName ? `de ${fullName} ` : '';
  const subject = `Bilan d'orientation CapAvenir ${ownerPrefix}— Profil ${result.profile.code}`;

  const identityLines = [
    fullName ? `Nom et prénom : ${fullName}` : '',
    formattedBirthDate ? `Date de naissance : ${formattedBirthDate}` : '',
    identity.schoolLevel ? `Niveau scolaire : ${identity.schoolLevel}` : '',
    identity.email ? `Adresse e-mail : ${identity.email}` : '',
  ].filter(Boolean);

  const riasecLine = RIASEC_ORDER.map(
    (fam) => `${RIASEC_FAMILIES[fam].name} (${fam}) : ${result.scores[fam]}/20`
  ).join(' | ');

  const featuredList = (favoriteMatches.length > 0 ? favoriteMatches : topMatches).slice(0, 5);
  const featuredLabel =
    favoriteMatches.length > 0 ? 'Métiers sélectionnés en favoris' : 'Top 5 des pistes compatibles';

  const compactCareers = featuredList
    .map(
      (m, idx) =>
        `${idx + 1}. ${m.career.name} (${m.compatibilityScore}% · ${m.career.studyLevelLabel} · ${m.career.salaryRange.label})\n   Formation : ${m.career.formationsFrance[0]}`
    )
    .join('\n');

  const mailtoBody = [
    `Bonjour,`,
    ``,
    `Voici le bilan d'orientation CapAvenir réalisé le ${generatedAtLabel}${fullName ? ` pour ${fullName}` : ''}.`,
    ...(identityLines.length > 0 ? ['', ...identityLines] : []),
    ``,
    `PROFIL DOMINANT : ${result.profile.code} — ${result.profile.personalizedTitle}`,
    `${result.profile.summary}`,
    ``,
    `SCORES RIASEC : ${riasecLine}`,
    ``,
    `TROIS PARCOURS POSSIBLES :`,
    `- Accès rapide : ${result.pathwayPicks.rapide.career.name}`,
    `- Avec formation : ${result.pathwayPicks.formation.career.name}`,
    `- Secteur émergent / en tension : ${result.pathwayPicks.emergent.career.name}`,
    ``,
    `${featuredLabel.toUpperCase()} :`,
    compactCareers,
    ``,
    `Ce bilan propose des pistes de réflexion à discuter ensemble et ne constitue pas une décision définitive.`,
  ]
    .join('\n')
    .slice(0, 1750);

  const detailedProfile =
    profileRows.length > 0
      ? profileRows.map((r) => `- ${r.label} : ${r.value}`).join('\n')
      : '- Profil général';

  const fullCareers = topMatches
    .map(
      (m, idx) =>
        `${idx + 1}. ${m.career.name} (${m.compatibilityScore} % compatible · RIASEC ${m.career.riasecCodes.join('-')})\n` +
        `   Niveau requis : ${m.career.studyLevelLabel} | Salaire : ${m.career.salaryRange.label}\n` +
        `   Formations : ${m.career.formationsFrance.join(' / ')}\n` +
        `   Pourquoi : ${m.whyItFits}`
    )
    .join('\n\n');

  const fullText = [
    `BILAN FINAL D'ORIENTATION CAPAVENIR (${generatedAtLabel})`,
    ...identityLines,
    ``,
    `1. PROFIL RIASEC DOMINANT : ${result.profile.code} — ${result.profile.personalizedTitle}`,
    result.profile.summary,
    `Scores : ${riasecLine}`,
    ``,
    `2. PROFIL ET PRÉFÉRENCES PRATIQUES`,
    detailedProfile,
    ``,
    `3. TROIS PARCOURS POSSIBLES`,
    `- Métier accessible rapidement : ${result.pathwayPicks.rapide.career.name} (${result.pathwayPicks.rapide.career.studyLevelLabel})`,
    `- Métier nécessitant une formation : ${result.pathwayPicks.formation.career.name} (${result.pathwayPicks.formation.career.studyLevelLabel})`,
    `- Métier émergent ou en tension : ${result.pathwayPicks.emergent.career.name} (${result.pathwayPicks.emergent.career.studyLevelLabel})`,
    ``,
    favoriteMatches.length > 0
      ? `4. TES MÉTIERS FAVORIS (${favoriteMatches.length})\n` +
        favoriteMatches.map((m) => `★ ${m.career.name} (${m.compatibilityScore} %)`).join('\n') +
        `\n`
      : '',
    `5. TOP 10 DES PISTES RECOMMANDÉES`,
    fullCareers,
    ``,
    `6. PROCHAINES ÉTAPES CONSEILLÉES`,
    ...nextSteps.map((s, i) => `${i + 1}. ${s}`),
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  return {
    subject,
    mailtoBody,
    fullText,
  };
}

export function buildMailtoHref(
  recipientEmail: string,
  subject: string,
  body: string
): string {
  const cleanEmail = recipientEmail.trim();
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);
  return `mailto:${encodeURIComponent(cleanEmail)}?subject=${encodedSubject}&body=${encodedBody}`;
}

export function isValidOptionalEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}
