import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREERS } from './careers';
import {
  buildYoutubeSearchUrl,
  CAREER_VIDEO_RESOURCES,
  getCareerVideoQueries,
  TRUSTED_VIDEO_CHANNELS,
} from './videoResources';

test('les 6 chaînes vidéo fiables sont bien renseignées', () => {
  assert.equal(TRUSTED_VIDEO_CHANNELS.length, 6);
  const names = TRUSTED_VIDEO_CHANNELS.map((c) => c.name);
  assert.ok(names.includes('Onisep TV'));
  assert.ok(names.includes('France Travail'));
  assert.ok(names.includes('Parcours Métiers'));
  assert.ok(names.includes('Maintenant j’aime le lundi'));
  assert.ok(names.includes('Lumni'));
  assert.ok(names.includes('Métiers en immersion 360°'));
});

test('chaque métier du référentiel possède au moins 2 suggestions de vidéos YouTube', () => {
  for (const career of CAREERS) {
    const queries = getCareerVideoQueries(career.id);
    assert.ok(
      queries.length >= 2,
      `Le métier ${career.id} (${career.name}) doit avoir au moins 2 suggestions vidéo`
    );
    for (const q of queries) {
      const url = buildYoutubeSearchUrl(q);
      assert.ok(url.startsWith('https://www.youtube.com/results?search_query='));
    }
  }
  assert.equal(Object.keys(CAREER_VIDEO_RESOURCES).length, CAREERS.length);
});
