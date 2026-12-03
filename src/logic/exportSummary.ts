import { RIASEC_FAMILIES, RIASEC_ORDER } from '../data/riasecMeta';
import { formatBirthDateFr } from './finalReport';
import { OrientationResult, StudentIdentity } from '../types/orientation';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/**
 * Génère un document HTML autonome, propre et imprimable contenant
 * les informations du jeune, le profil RIASEC et les pistes de métiers retenues.
 */
export function generateShareableHtmlReport(
  result: OrientationResult,
  favoriteIds: string[],
  identityInput: Partial<StudentIdentity> = {}
): string {
  const dateLabel = new Date(result.completedAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const firstName = (identityInput.firstName ?? '').trim();
  const lastName = (identityInput.lastName ?? '').trim();
  const fullName = [firstName, lastName.toUpperCase()].filter(Boolean).join(' ');
  const birthDateFr = formatBirthDateFr(identityInput.birthDate ?? '');
  const schoolLevel = (identityInput.schoolLevel ?? '').trim();
  const email = (identityInput.email ?? '').trim();

  const identityMetaItems = [
    fullName ? `<strong>Nom et prénom :</strong> ${escapeHtml(fullName)}` : '',
    birthDateFr ? `<strong>Date de naissance :</strong> ${escapeHtml(birthDateFr)}` : '',
    schoolLevel ? `<strong>Niveau scolaire :</strong> ${escapeHtml(schoolLevel)}` : '',
    email ? `<strong>Adresse e-mail :</strong> ${escapeHtml(email)}` : '',
  ].filter(Boolean);

  const identityBlock =
    identityMetaItems.length > 0
      ? `<div style="margin-top:12px;padding:12px 14px;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;font-size:14px;color:#334155;display:grid;gap:6px;">
          ${identityMetaItems.map((item) => `<div>${item}</div>`).join('')}
         </div>`
      : '';

  const riasecRows = RIASEC_ORDER.map((fam) => {
    const meta = RIASEC_FAMILIES[fam];
    const score = result.scores[fam];
    const pct = Math.round((score / 20) * 100);
    return `
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:4px;">
          <strong>${escapeHtml(meta.name)} (${fam})</strong>
          <span>${score} / 20</span>
        </div>
        <div style="height:10px;background:#e2e8f0;border-radius:6px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${meta.colorHex};"></div>
        </div>
      </div>
    `;
  }).join('');

  const topCareers = result.recommendations.slice(0, 15);
  const careerCards = topCareers
    .map((m, idx) => {
      const isFav = favoriteIds.includes(m.career.id);
      return `
        <article style="border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:14px;background:#ffffff;break-inside:avoid;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;">
            <h3 style="margin:0;font-size:17px;color:#0f172a;">${idx + 1}. ${escapeHtml(m.career.name)} ${isFav ? '★ Favori' : ''}</h3>
            <strong style="color:#2563eb;font-size:15px;">${m.compatibilityScore}% compatible</strong>
          </div>
          <p style="margin:6px 0 10px;color:#475569;font-size:13px;">
            ${escapeHtml(m.career.sector)} · RIASEC ${m.career.riasecCodes.join('-')} · ${escapeHtml(m.career.studyLevelLabel)} · ${escapeHtml(m.career.salaryRange.label)}
          </p>
          <p style="margin:0 0 8px;font-size:14px;color:#1e293b;">${escapeHtml(m.whyItFits)}</p>
          <p style="margin:0 0 4px;font-size:13px;color:#334155;"><strong>Formations :</strong> ${escapeHtml(m.career.formationsFrance.join(' / '))}</p>
          <p style="margin:0;font-size:13px;color:#334155;"><strong>Métiers proches :</strong> ${escapeHtml(m.career.alternatives.join(', '))}</p>
        </article>
      `;
    })
    .join('');

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Mon bilan d'orientation CapAvenir — ${escapeHtml(result.profile.code)}</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:32px 16px;line-height:1.5;">
  <main style="max-width:780px;margin:0 auto;">
    <header style="margin-bottom:24px;border-bottom:1px solid #cbd5e1;padding-bottom:16px;">
      <p style="margin:0 0 6px;color:#2563eb;font-weight:600;font-size:14px;">CapAvenir · Bilan d'orientation du ${escapeHtml(dateLabel)}</p>
      <h1 style="margin:0 0 8px;font-size:26px;">${fullName ? `Bilan de ${escapeHtml(fullName)} — ` : ''}${escapeHtml(result.profile.personalizedTitle)}</h1>
      <p style="margin:0;color:#334155;font-size:15px;">Profil dominant : <strong>${escapeHtml(result.profile.code)}</strong> — ${escapeHtml(result.profile.summary)}</p>
      ${identityBlock}
    </header>

    <section style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:18px;margin-bottom:24px;">
      <h2 style="margin:0 0 12px;font-size:18px;">Tes scores RIASEC (sur 20)</h2>
      ${riasecRows}
    </section>

    <section style="margin-bottom:24px;">
      <h2 style="margin:0 0 12px;font-size:18px;">Tes pistes de métiers à explorer</h2>
      ${careerCards}
    </section>

    <footer style="font-size:13px;color:#475569;border-top:1px solid #cbd5e1;padding-top:14px;">
      Ce bilan propose des pistes pour nourrir ta réflexion et en discuter avec tes proches, tes professeurs ou un(e) psychologue de l'Éducation nationale (Psy-EN / CIO). Ce n'est jamais une décision définitive.
    </footer>
  </main>
</body>
</html>`;
}
