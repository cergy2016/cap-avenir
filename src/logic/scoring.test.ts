import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREERS } from '../data/careers';
import { QUESTIONS } from '../data/questions';
import { RIASEC_ORDER } from '../data/riasecMeta';
import {
  buildSampleAnswers,
  calculateRiasecScores,
  filterCareerMatches,
  getTopThreeFamilies,
  rankCareers,
} from './scoring';
import { AnswersMap } from '../types/orientation';

test('le questionnaire contient exactement 36 questions bien réparties', () => {
  assert.equal(QUESTIONS.length, 36);

  QUESTIONS.forEach((q, idx) => {
    assert.equal(q.number, idx + 1);
    assert.ok(q.prompt.length > 10);
    assert.ok(q.options.length >= 3);
  });

  const profilCount = QUESTIONS.filter((q) => q.category === 'Profil').length;
  const riasecCount = QUESTIONS.filter((q) => q.category === 'RIASEC').length;
  const compCount = QUESTIONS.filter((q) => q.category === 'Compétences').length;
  const contrainteCount = QUESTIONS.filter((q) => q.category === 'Contraintes').length;

  assert.equal(profilCount, 4);
  assert.equal(riasecCount, 24);
  assert.equal(compCount, 4);
  assert.equal(contrainteCount, 4);

  for (const fam of RIASEC_ORDER) {
    const famQuestions = QUESTIONS.filter((q) => q.category === 'RIASEC' && q.riasecFamily === fam);
    assert.equal(famQuestions.length, 4, `Famille ${fam} doit avoir 4 questions`);
    for (const q of famQuestions) {
      assert.equal(q.options.length, 5);
    }
  }
});

test('la base de métiers contient au minimum les 40 métiers demandés', () => {
  assert.ok(CAREERS.length >= 40);
  const ids = new Set(CAREERS.map((c) => c.id));
  assert.equal(ids.size, CAREERS.length);

  const requiredKeywords = [
    'Infirmier',
    'Développeur web',
    'Éducateur spécialisé',
    'Mécanicien automobile',
    'Électricien',
    'Graphiste',
    'Community manager',
    'Comptable',
    'Auxiliaire de puériculture',
    'Agent immobilier',
    'Boulanger',
    'Cuisinier',
    'Jardinier paysagiste',
    'Technicien de maintenance',
    'Data analyst',
    'Professeur',
    'Avocat',
    'Architecte',
    'Conducteur de travaux',
    'Vétérinaire',
    'Coiffeur',
    'Agent de voyage',
    'Chargé de communication',
    'Développeur de jeux vidéo',
    'Technicien en énergies renouvelables',
    'Aide-soignant',
    'Entrepreneur',
    'Designer UX/UI',
    'Journaliste',
    'Agent de sécurité',
    'Conducteur de train',
    'Pilote de drone',
    'Expert-comptable',
    'kinésithérapeute',
    'Ingénieur en environnement',
    'Artisan du bâtiment',
    'Vendeur en magasin',
    'ressources humaines',
    'Logisticien',
    'Assistant de service social',
  ];

  for (const keyword of requiredKeywords) {
    const found = CAREERS.some((c) => c.name.toLowerCase().includes(keyword.toLowerCase()));
    assert.ok(found, `Métier manquant : ${keyword}`);
  }
});

test('le scoring RIASEC borne correctement les scores entre 0 et 20', () => {
  const minAnswers: AnswersMap = {};
  const maxAnswers: AnswersMap = {};
  for (const q of QUESTIONS) {
    if (q.category === 'RIASEC') {
      minAnswers[q.id] = '1';
      maxAnswers[q.id] = '5';
    }
  }

  const minScores = calculateRiasecScores(minAnswers);
  const maxScores = calculateRiasecScores(maxAnswers);

  for (const fam of RIASEC_ORDER) {
    assert.equal(minScores[fam], 0);
    assert.equal(maxScores[fam], 20);
  }
});

test('un profil Social + études courtes privilégie les métiers humains accessibles rapidement', () => {
  const answers = buildSampleAnswers('S');
  answers.q3 = 'court';
  answers.q33 = 'terrain';
  answers.q34 = 'decales';

  const scores = calculateRiasecScores(answers);
  assert.equal(scores.S, 20);

  const result = rankCareers(answers, scores, 15);
  assert.equal(result.profile.topThree[0], 'S');
  assert.ok(result.recommendations.length >= 10 && result.recommendations.length <= 20);

  const topNames = result.recommendations.slice(0, 6).map((m) => m.career.id);
  assert.ok(
    topNames.includes('aide-soignant') || topNames.includes('auxiliaire-puericulture'),
    `Top 6 devrait inclure un métier d'aide court, reçu: ${topNames.join(', ')}`
  );
  assert.ok(result.pathwayPicks.rapide);
  assert.ok(result.pathwayPicks.formation);
  assert.ok(result.pathwayPicks.emergent);
});

test('un profil Investigateur + numérique élevé + études longues met en avant Data / Dev / Environnement', () => {
  const answers = buildSampleAnswers('I');
  answers.q3 = 'long';
  answers.q31 = 'eleve';
  answers.q33 = 'bureau';
  answers.q2 = 'national';

  const scores = calculateRiasecScores(answers);
  const result = rankCareers(answers, scores, 15);

  assert.equal(result.profile.topThree[0], 'I');
  const topIds = result.recommendations.slice(0, 5).map((m) => m.career.id);
  assert.ok(
    topIds.includes('data-analyst') || topIds.includes('developpeur-web') || topIds.includes('developpeur-jeux-video'),
    `Top 5 devrait inclure un métier tech/data, reçu: ${topIds.join(', ')}`
  );
});

test('détecte correctement un profil équilibré entre plusieurs familles', () => {
  const balanced = getTopThreeFamilies({ R: 12, I: 11, A: 12, S: 11, E: 10, C: 9 });
  assert.equal(balanced.isBalanced, true);
  assert.ok(balanced.balancedMessage && balanced.balancedMessage.length > 30);
  assert.equal(balanced.compactCode.length, 3);

  const contrasted = getTopThreeFamilies({ R: 18, I: 15, A: 5, S: 6, E: 4, C: 10 });
  assert.equal(contrasted.isBalanced, false);
});

test('filterCareerMatches filtre correctement par alternance, extérieur, durée, salaire, créativité et contact public', () => {
  const answers = buildSampleAnswers('S');
  const scores = calculateRiasecScores(answers);
  const result = rankCareers(answers, scores, 40);

  const altOnly = filterCareerMatches(result.recommendations, { alternanceOnly: true });
  assert.ok(altOnly.length > 0 && altOnly.every((m) => m.career.constraints.alternanceFriendly));

  const extOnly = filterCareerMatches(result.recommendations, { exterieurOnly: true });
  assert.ok(extOnly.length > 0 && extOnly.every((m) => m.career.constraints.physicalLevel === 'terrain'));

  const courtOnly = filterCareerMatches(result.recommendations, { studyLevel: 'court' });
  assert.ok(courtOnly.length > 0 && courtOnly.every((m) => m.career.studyLevel === 'court'));

  const highSal = filterCareerMatches(result.recommendations, { highSalaryOnly: true });
  assert.ok(highSal.length > 0 && highSal.every((m) => m.career.salaryRange.maxNet >= 3000));

  const creatOnly = filterCareerMatches(result.recommendations, { creativityOnly: true });
  assert.ok(creatOnly.length > 0 && creatOnly.every((m) => m.career.riasecCodes.includes('A')));

  const publicOnly = filterCareerMatches(result.recommendations, { publicContactOnly: true });
  assert.ok(
    publicOnly.length > 0 &&
      publicOnly.every((m) => m.career.riasecCodes.includes('S') || m.career.riasecCodes.includes('E'))
  );
});
