import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSampleAnswers, calculateRiasecScores, rankCareers } from './scoring';
import {
  buildFinalReportData,
  buildMailtoHref,
  formatBirthDateFr,
  formatEmailReportText,
  isValidOptionalEmail,
} from './finalReport';

test('buildFinalReportData extrait identité complète, favoris et prochaines étapes', () => {
  const answers = buildSampleAnswers('A');
  const scores = calculateRiasecScores(answers);
  const result = rankCareers(answers, scores, 20);

  const favId = result.recommendations[2].career.id;
  const dismissedId = result.recommendations[1].career.id;

  const report = buildFinalReportData(result, answers, [favId], [dismissedId], {
    lastName: 'Martin',
    firstName: 'Lina',
    birthDate: '2008-05-14',
    schoolLevel: 'Terminale générale',
    email: 'lina.martin@exemple.fr',
  });

  assert.equal(report.fullName, 'Lina MARTIN');
  assert.equal(report.formattedBirthDate, '14/05/2008');
  assert.equal(report.identity.schoolLevel, 'Terminale générale');
  assert.equal(report.identity.email, 'lina.martin@exemple.fr');
  assert.ok(report.profileRows.length >= 6);
  assert.equal(report.favoriteMatches.length, 1);
  assert.equal(report.favoriteMatches[0].career.id, favId);
  assert.ok(!report.topMatches.some((m) => m.career.id === dismissedId));
  assert.equal(report.nextSteps.length, 3);
});

test('formatEmailReportText inclut les informations personnelles dans le mail et le texte complet', () => {
  const answers = buildSampleAnswers('I');
  const scores = calculateRiasecScores(answers);
  const result = rankCareers(answers, scores, 20);
  const report = buildFinalReportData(result, answers, [], [], {
    lastName: 'Dupont',
    firstName: 'Yanis',
    birthDate: '2007-11-02',
    schoolLevel: 'BTS SIO 1re année',
    email: 'yanis@exemple.fr',
  });

  const { subject, mailtoBody, fullText } = formatEmailReportText(report);

  assert.ok(subject.includes('Yanis DUPONT'));
  assert.ok(subject.includes(result.profile.code));
  assert.ok(mailtoBody.length > 200 && mailtoBody.length <= 1750);
  assert.ok(mailtoBody.includes('02/11/2007'));
  assert.ok(mailtoBody.includes('BTS SIO 1re année'));
  assert.ok(mailtoBody.includes('yanis@exemple.fr'));
  assert.ok(fullText.includes('TOP 10 DES PISTES RECOMMANDÉES'));
});

test('formatBirthDateFr, buildMailtoHref et isValidOptionalEmail fonctionnent correctement', () => {
  assert.equal(formatBirthDateFr('2009-03-21'), '21/03/2009');
  assert.equal(isValidOptionalEmail(''), true);
  assert.equal(isValidOptionalEmail('parent@exemple.fr'), true);
  assert.equal(isValidOptionalEmail('invalide@'), false);

  const href = buildMailtoHref('conseiller@cio.fr', 'Mon bilan', 'Bonjour\nTexte');
  assert.ok(href.startsWith('mailto:conseiller%40cio.fr?subject=Mon%20bilan&body='));
});
