import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  Download,
  Mail,
  Printer,
  Send,
  User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { RIASEC_FAMILIES, RIASEC_ORDER } from '../data/riasecMeta';
import { generateShareableHtmlReport } from '../logic/exportSummary';
import {
  buildFinalReportData,
  buildMailtoHref,
  formatEmailReportText,
  isValidOptionalEmail,
} from '../logic/finalReport';
import { AnswersMap, OrientationResult, StudentIdentity } from '../types/orientation';
import { RiasecRadarChart } from './RiasecRadarChart';

interface FinalReportScreenProps {
  result: OrientationResult;
  answers: AnswersMap;
  favoriteIds: string[];
  dismissedIds: string[];
  identity: StudentIdentity;
  initialShowEmailPanel?: boolean;
  onChangeIdentity: (updated: StudentIdentity) => void;
  onBackToResults: () => void;
}

const SCHOOL_LEVEL_SUGGESTIONS = [
  'Collège — 4e',
  'Collège — 3e',
  'Lycée — Seconde',
  'Lycée — Première',
  'Lycée — Terminale',
  'CAP / BEP / Apprentissage',
  'Bac Pro',
  'BTS / BUT (Bac+2 / Bac+3)',
  'Licence / Bachelor',
  'Master / École (Bac+5)',
  'En recherche / Reconversion',
];

export function FinalReportScreen({
  result,
  answers,
  favoriteIds,
  dismissedIds,
  identity,
  initialShowEmailPanel = false,
  onChangeIdentity,
  onBackToResults,
}: FinalReportScreenProps) {
  const [showEmailPanel, setShowEmailPanel] = useState(initialShowEmailPanel);
  const [recipientEmail, setRecipientEmail] = useState(identity.email || '');
  const [emailError, setEmailError] = useState('');
  const [userEmailError, setUserEmailError] = useState('');
  const [copied, setCopied] = useState(false);

  const report = useMemo(
    () => buildFinalReportData(result, answers, favoriteIds, dismissedIds, identity),
    [result, answers, favoriteIds, dismissedIds, identity]
  );

  const emailContent = useMemo(() => formatEmailReportText(report), [report]);
  const targetEmail = recipientEmail.trim() || identity.email.trim();
  const mailtoHref = useMemo(
    () => buildMailtoHref(targetEmail, emailContent.subject, emailContent.mailtoBody),
    [targetEmail, emailContent]
  );

  const updateField = (field: keyof StudentIdentity, value: string) => {
    const next = { ...identity, [field]: value };
    onChangeIdentity(next);
    if (field === 'email') {
      if (userEmailError) setUserEmailError('');
      if (!recipientEmail.trim() || recipientEmail === identity.email) {
        setRecipientEmail(value);
      }
    }
  };

  const handlePrint = () => {
    if (!isValidOptionalEmail(identity.email)) {
      setUserEmailError('Vérifie le format de ton adresse e-mail avant d’imprimer.');
      return;
    }
    setUserEmailError('');
    window.print();
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(emailContent.fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = emailContent.fullText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleDownloadHtml = () => {
    const html = generateShareableHtmlReport(result, favoriteIds, report.identity);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bilan-final-orientation-${result.profile.code.toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleMailtoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isValidOptionalEmail(targetEmail)) {
      e.preventDefault();
      setEmailError('Vérifie le format de l’adresse e-mail (ex. prenom@exemple.fr).');
      return;
    }
    setEmailError('');
  };

  const displayedCareers = report.topMatches.slice(0, 8);
  const hasAnyIdentity = Boolean(
    report.fullName ||
      report.formattedBirthDate ||
      report.identity.schoolLevel ||
      report.identity.email
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 print:p-0 print:max-w-none print:space-y-4">
      {/* Barre d'actions en haut (masquée à l'impression) */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToResults}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors self-start cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux pistes</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimer le bilan</span>
          </button>

          <button
            type="button"
            onClick={() => setShowEmailPanel((prev) => !prev)}
            aria-expanded={showEmailPanel}
            className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
              showEmailPanel
                ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8]'
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Envoyer par mail</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadHtml}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Télécharger (.html)</span>
          </button>
        </div>
      </div>

      {/* Formulaire facultatif d'identification + Panneau d'envoi par e-mail (masqué à l'impression) */}
      <section className="print:hidden bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-[#2563EB]" />
              <span>Informations personnelles pour le bilan (facultatives)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Complète les champs que tu souhaites faire apparaître sur le document imprimé ou
              envoyé par e-mail.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="report-lastname"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nom
            </label>
            <input
              id="report-lastname"
              type="text"
              value={identity.lastName}
              onChange={(e) => updateField('lastName', e.target.value)}
              placeholder="Ex. Martin"
              maxLength={60}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="report-firstname"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Prénom
            </label>
            <input
              id="report-firstname"
              type="text"
              value={identity.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
              placeholder="Ex. Camille"
              maxLength={60}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="report-birthdate"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Date de naissance
            </label>
            <input
              id="report-birthdate"
              type="date"
              value={identity.birthDate}
              onChange={(e) => updateField('birthDate', e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="report-school-level"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Niveau scolaire
            </label>
            <input
              id="report-school-level"
              type="text"
              list="school-level-suggestions"
              value={identity.schoolLevel}
              onChange={(e) => updateField('schoolLevel', e.target.value)}
              placeholder="Ex. Terminale, 3e, BTS…"
              maxLength={80}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            <datalist id="school-level-suggestions">
              {SCHOOL_LEVEL_SUGGESTIONS.map((lvl) => (
                <option key={lvl} value={lvl} />
              ))}
            </datalist>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="report-user-email"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Adresse mail
            </label>
            <input
              id="report-user-email"
              type="email"
              value={identity.email}
              onChange={(e) => updateField('email', e.target.value)}
              onBlur={() => {
                if (!isValidOptionalEmail(identity.email)) {
                  setUserEmailError('Format d’adresse e-mail invalide (ex. camille@mail.fr).');
                }
              }}
              placeholder="camille.martin@exemple.fr"
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {userEmailError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {userEmailError}
              </p>
            )}
          </div>
        </div>

        {!showEmailPanel && (
          <div className="pt-2 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => setShowEmailPanel(true)}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#2563EB] hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Préparer un envoi par e-mail</span>
            </button>
          </div>
        )}

        {showEmailPanel && (
          <div
            aria-label="Envoi du bilan par e-mail"
            className="pt-4 border-t border-slate-200 space-y-4"
          >
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-slate-900">
                Envoyer ce bilan par e-mail
              </h3>
              <p className="text-sm text-slate-600">
                Choisis l’adresse e-mail de destination (la tienne, celle d’un parent ou d’un
                conseiller) ou copie le texte prêt à coller dans ta messagerie.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
              <div className="sm:col-span-7">
                <label
                  htmlFor="recipient-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Adresse e-mail du destinataire
                </label>
                <input
                  id="recipient-email"
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => {
                    setRecipientEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  placeholder="exemple@mail.fr"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                {emailError && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="sm:col-span-5 flex flex-wrap gap-2 sm:pt-6">
                <a
                  href={mailtoHref}
                  onClick={handleMailtoClick}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  <span>Ouvrir mon application mail</span>
                </a>
              </div>
            </div>

            <div className="rounded-xl bg-[#F7F8FA] border border-slate-200 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">
                  Objet : <span className="text-slate-900">{emailContent.subject}</span>
                </p>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#059669]" />
                      <span>Texte copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copier le bilan complet</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs text-slate-600 whitespace-pre-wrap font-sans leading-relaxed max-h-44 overflow-y-auto">
                {emailContent.mailtoBody}
              </pre>
            </div>
          </div>
        )}
      </section>

      {/* Document officiel Bilan Final (imprimable sur papier ou PDF) */}
      <article
        data-testid="final-report-document"
        className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 space-y-8 print:border-0 print:rounded-none print:p-0 print:shadow-none"
      >
        {/* En-tête du bilan */}
        <header className="border-b border-slate-200 pb-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs sm:text-sm text-slate-500">
            <span className="font-semibold text-[#2563EB]">
              CapAvenir · Bilan final d’orientation
            </span>
            <span>Établi le {report.generatedAtLabel}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            {report.fullName
              ? `Bilan de ${report.fullName} — ${result.profile.personalizedTitle}`
              : result.profile.personalizedTitle}
          </h1>

          {hasAnyIdentity && (
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl bg-[#F7F8FA] border border-slate-200/80 p-3.5 text-sm">
              {report.fullName && (
                <div>
                  <dt className="text-xs text-slate-500">Nom et prénom</dt>
                  <dd className="font-semibold text-slate-900">{report.fullName}</dd>
                </div>
              )}
              {report.formattedBirthDate && (
                <div>
                  <dt className="text-xs text-slate-500">Date de naissance</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">
                    {report.formattedBirthDate}
                  </dd>
                </div>
              )}
              {report.identity.schoolLevel && (
                <div>
                  <dt className="text-xs text-slate-500">Niveau scolaire</dt>
                  <dd className="font-semibold text-slate-900">{report.identity.schoolLevel}</dd>
                </div>
              )}
              {report.identity.email && (
                <div>
                  <dt className="text-xs text-slate-500">Adresse e-mail</dt>
                  <dd className="font-semibold text-slate-900 break-all">
                    {report.identity.email}
                  </dd>
                </div>
              )}
            </dl>
          )}

          <p className="text-sm font-semibold text-slate-700">
            Profil RIASEC dominant : {result.profile.code} (
            {result.profile.topThree.map((f) => RIASEC_FAMILIES[f].name).join(' · ')})
          </p>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            {result.profile.summary}
          </p>
        </header>

        {/* 1. Préférences et contraintes pratiques */}
        {report.profileRows.length > 0 && (
          <section className="space-y-3 print:break-inside-avoid">
            <h2 className="font-display text-lg font-bold text-slate-900">
              1. Ton profil et tes préférences pratiques
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {report.profileRows.map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl bg-[#F7F8FA] border border-slate-200/80 px-3.5 py-2.5"
                >
                  <dt className="text-xs font-medium text-slate-500">{row.label}</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* 2. Scores RIASEC */}
        <section className="space-y-4 print:break-inside-avoid">
          <h2 className="font-display text-lg font-bold text-slate-900">
            2. Tes scores par famille RIASEC (sur 20)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5">
              <RiasecRadarChart scores={result.scores} topThree={result.profile.topThree} />
            </div>

            <div className="md:col-span-7 space-y-2.5">
              {RIASEC_ORDER.map((fam) => {
                const meta = RIASEC_FAMILIES[fam];
                const score = result.scores[fam];
                const pct = Math.round((score / 20) * 100);
                const rank = result.profile.topThree.indexOf(fam);
                return (
                  <div key={fam} className="space-y-1">
                    <div className="flex items-baseline justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-slate-900">
                        {meta.name} ({fam}){' '}
                        {rank !== -1 && (
                          <span className="font-normal text-slate-500">· Top {rank + 1}</span>
                        )}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {score} / 20
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: rank !== -1 ? meta.colorHex : '#94A3B8',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Trois parcours possibles */}
        <section className="space-y-3 print:break-inside-avoid">
          <h2 className="font-display text-lg font-bold text-slate-900">
            3. Trois parcours possibles selon ton rythme
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { title: 'Accès rapide', match: result.pathwayPicks.rapide },
              { title: 'Avec formation', match: result.pathwayPicks.formation },
              { title: 'Émergent / en tension', match: result.pathwayPicks.emergent },
            ].map(({ title, match }) => (
              <div
                key={title}
                className="rounded-xl border border-slate-200 p-3.5 bg-[#F7F8FA] space-y-1"
              >
                <p className="text-xs font-semibold text-[#2563EB]">{title}</p>
                <p className="font-display text-sm font-bold text-slate-900">
                  {match.career.name}
                </p>
                <p className="text-xs text-slate-600 tabular-nums">
                  {match.career.studyLevelLabel} · {match.career.salaryRange.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Métiers favoris (si sélectionnés) */}
        {report.favoriteMatches.length > 0 && (
          <section className="space-y-3 print:break-inside-avoid">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-amber-600 fill-amber-500" />
              <span>Tes métiers favoris ({report.favoriteMatches.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {report.favoriteMatches.map((m) => (
                <div
                  key={m.career.id}
                  className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      {m.career.name}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                      {m.compatibilityScore} %
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {m.career.studyLevelLabel} · {m.career.formationsFrance[0]}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Top pistes détaillées */}
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            4. Tes principales pistes de métiers à explorer
          </h2>

          <div className="space-y-3">
            {displayedCareers.map((m, idx) => (
              <div
                key={m.career.id}
                className="rounded-xl border border-slate-200 p-4 space-y-1.5 print:break-inside-avoid"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {idx + 1}. {m.career.name}
                  </h3>
                  <span className="font-mono text-sm font-semibold text-[#2563EB] tabular-nums shrink-0">
                    {m.compatibilityScore} % compatible
                  </span>
                </div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {m.career.sector} · RIASEC {m.career.riasecCodes.join('-')} ·{' '}
                  {m.career.studyLevelLabel} · {m.career.salaryRange.label}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">{m.whyItFits}</p>
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-800">Formations en France :</strong>{' '}
                  {m.career.formationsFrance.join(' / ')}
                </p>
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-800">Alternatives proches :</strong>{' '}
                  {m.career.alternatives.join(', ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Prochaines étapes */}
        <section className="space-y-2.5 pt-2 border-t border-slate-200 print:break-inside-avoid">
          <h2 className="font-display text-lg font-bold text-slate-900">
            5. Prochaines étapes concrètes pour avancer
          </h2>
          <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
            {report.nextSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>

        <footer className="pt-4 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
          Ce bilan final CapAvenir est un point de départ pour nourrir ta réflexion et en discuter
          avec ta famille, tes professeurs ou un(e) psychologue de l’Éducation nationale (CIO /
          Psy-EN). Il ne constitue jamais une décision définitive.
        </footer>
      </article>
    </div>
  );
}
