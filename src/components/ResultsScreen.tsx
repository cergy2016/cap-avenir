import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  GraduationCap,
  Mail,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Undo2,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { RIASEC_FAMILIES, RIASEC_ORDER } from '../data/riasecMeta';
import { filterCareerMatches } from '../logic/scoring';
import { Career, CareerMatch, OrientationResult } from '../types/orientation';
import { CareerDetailDrawer } from './CareerDetailDrawer';
import { RiasecRadarChart } from './RiasecRadarChart';
import { TrustedVideoChannelsCard } from './TrustedVideoChannelsCard';

interface ResultsScreenProps {
  result: OrientationResult;
  favoriteIds: string[];
  dismissedIds: string[];
  onToggleFavorite: (careerId: string) => void;
  onDismissCareer: (careerId: string) => void;
  onRestoreCareer: (careerId: string) => void;
  onSaveResult: () => void;
  onRetakeQuiz: () => void;
  onOpenFinalReport: (options?: { openEmail?: boolean; triggerPrint?: boolean }) => void;
}

function formatWorkConditions(career: Career): string {
  const parts: string[] = [];
  if (career.constraints.physicalLevel === 'terrain') {
    parts.push('Terrain / extérieur');
  } else if (career.constraints.physicalLevel === 'bureau') {
    parts.push('Bureau / studio');
  } else {
    parts.push('Terrain & bureau');
  }

  parts.push(career.constraints.alternanceFriendly ? 'Alternance possible' : 'Formation initiale');

  if (career.constraints.teamMode === 'equipe') {
    parts.push('En équipe');
  } else if (career.constraints.teamMode === 'autonome') {
    parts.push('Autonomie');
  } else {
    parts.push('Équipe & autonomie');
  }

  parts.push(career.constraints.shiftWork ? 'Horaires variables' : 'Horaires réguliers');
  return parts.join(' · ');
}

export function ResultsScreen({
  result,
  favoriteIds,
  dismissedIds,
  onToggleFavorite,
  onDismissCareer,
  onRestoreCareer,
  onSaveResult,
  onRetakeQuiz,
  onOpenFinalReport,
}: ResultsScreenProps) {
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [alternanceOnly, setAlternanceOnly] = useState(false);
  const [exterieurOnly, setExterieurOnly] = useState(false);
  const [highSalaryOnly, setHighSalaryOnly] = useState(false);
  const [creativityOnly, setCreativityOnly] = useState(false);
  const [publicContactOnly, setPublicContactOnly] = useState(false);
  const [studyLevelFilter, setStudyLevelFilter] = useState<'all' | 'court' | 'intermediaire' | 'long'>('all');

  const [showCount, setShowCount] = useState<number>(15);
  const [showCodeGuide, setShowCodeGuide] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<{
    career: Career;
    compatibilityScore?: number;
    whyItFits?: string;
    focusSection?: 'overview' | 'formations';
  } | null>(null);
  const [saveFeedback, setSaveFeedback] = useState(false);

  const activePool = useMemo(() => {
    return result.recommendations.filter((m) => !dismissedIds.includes(m.career.id));
  }, [result.recommendations, dismissedIds]);

  const hasActiveFilter =
    favoritesOnly ||
    alternanceOnly ||
    exterieurOnly ||
    highSalaryOnly ||
    creativityOnly ||
    publicContactOnly ||
    studyLevelFilter !== 'all';

  const filteredCareers = useMemo(() => {
    const filtered = filterCareerMatches(activePool, {
      favoritesOnly,
      favoriteIds,
      alternanceOnly,
      exterieurOnly,
      studyLevel: studyLevelFilter,
      highSalaryOnly,
      creativityOnly,
      publicContactOnly,
    });
    return hasActiveFilter ? filtered.slice(0, 20) : filtered.slice(0, showCount);
  }, [
    activePool,
    favoritesOnly,
    favoriteIds,
    alternanceOnly,
    exterieurOnly,
    studyLevelFilter,
    highSalaryOnly,
    creativityOnly,
    publicContactOnly,
    hasActiveFilter,
    showCount,
  ]);

  const resetAllFilters = () => {
    setFavoritesOnly(false);
    setAlternanceOnly(false);
    setExterieurOnly(false);
    setHighSalaryOnly(false);
    setCreativityOnly(false);
    setPublicContactOnly(false);
    setStudyLevelFilter('all');
  };

  const handleSaveResult = () => {
    onSaveResult();
    setSaveFeedback(true);
    window.setTimeout(() => setSaveFeedback(false), 3500);
  };

  const openCareerDrawer = (
    match: CareerMatch,
    focusSection: 'overview' | 'formations' = 'overview'
  ) => {
    setSelectedMatch({
      career: match.career,
      compatibilityScore: match.compatibilityScore,
      whyItFits: match.whyItFits,
      focusSection,
    });
  };

  const compactCode = result.profile.compactCode || result.profile.topThree.join('');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12">
      {/* 1. En-tête positif, code RIASEC à 3 lettres et actions principales */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <p className="text-sm font-semibold text-[#2563EB]">
              Ton code RIASEC : <span className="font-mono">{compactCode}</span> ({result.profile.code})
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight [text-wrap:balance]">
              {result.profile.personalizedTitle}
            </h1>
            <p className="text-base text-slate-700 leading-relaxed">{result.profile.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenFinalReport()}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              <span>Établir mon bilan final</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenFinalReport({ openEmail: true })}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Mail className="w-4 h-4" />
              <span>Envoyer par mail</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenFinalReport({ triggerPrint: true })}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimer</span>
            </button>

            <button
              type="button"
              onClick={handleSaveResult}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              {saveFeedback ? (
                <>
                  <Check className="w-4 h-4 text-[#059669]" />
                  <span>Résultats enregistrés</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Enregistrer mes résultats</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onRetakeQuiz}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Refaire le test</span>
            </button>
          </div>
        </div>

        {/* Message spécifique si les scores sont équilibrés entre plusieurs familles */}
        {result.profile.isBalanced && result.profile.balancedMessage && (
          <div className="rounded-xl bg-blue-50/70 border border-blue-200 px-4 py-3.5 text-sm text-slate-800 leading-relaxed">
            <strong className="text-[#1D4ED8]">Profil équilibré :</strong>{' '}
            {result.profile.balancedMessage}
          </div>
        )}

        {/* Message encourageant non-déterministe */}
        <div className="rounded-xl bg-[#F7F8FA] border border-slate-200 px-4 py-3.5 text-sm text-slate-700 leading-relaxed">
          <strong className="text-slate-900">À garder en tête :</strong> ce bilan est une boussole
          pour t’aider à découvrir des pistes qui te correspondent aujourd’hui, jamais une décision
          définitive. Tes goûts peuvent évoluer, et chaque métier peut être discuté avec tes
          proches, un professeur ou un(e) psychologue de l’Éducation nationale (Psy-EN / CIO).
        </div>
      </section>

      {/* 2. Profil RIASEC détaillé : 3 dimensions dominantes + graphique des 6 scores + guide */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <RiasecRadarChart scores={result.scores} topThree={result.profile.topThree} />
            <p className="mt-2 text-xs text-slate-500 text-center">
              Code à 3 lettres <span className="font-mono font-semibold text-slate-800">{compactCode}</span> ·{' '}
              {result.profile.topThree.map((f) => RIASEC_FAMILIES[f].name).join(' · ')}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Tes 6 scores RIASEC (sur 20)
            </h2>

            <div className="space-y-3.5">
              {RIASEC_ORDER.map((fam) => {
                const meta = RIASEC_FAMILIES[fam];
                const score = result.scores[fam];
                const pct = Math.round((score / 20) * 100);
                const rankIndex = result.profile.topThree.indexOf(fam);

                return (
                  <div key={fam} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="font-semibold text-slate-900">
                          {meta.name} ({fam})
                        </span>
                        <span className="text-xs text-slate-500 truncate">
                          {rankIndex !== -1 ? `Top ${rankIndex + 1} · ${meta.adjective}` : meta.adjective}
                        </span>
                      </div>
                      <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                        {score} / 20
                      </span>
                    </div>

                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: rankIndex !== -1 ? meta.colorHex : '#94A3B8',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Explication simple des 3 dimensions dominantes */}
        <div className="pt-6 border-t border-slate-200 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Ce que veulent dire tes 3 dimensions dominantes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {result.profile.topThree.map((fam, idx) => {
              const meta = RIASEC_FAMILIES[fam];
              return (
                <div
                  key={fam}
                  className="rounded-xl bg-[#F7F8FA] border border-slate-200/80 p-4 space-y-1.5"
                >
                  <p className="text-xs font-semibold text-slate-500">
                    {idx === 0 ? '1re lettre' : `${idx + 1}e lettre`} · {meta.adjective}
                  </p>
                  <h4 className="font-display text-base font-bold text-slate-900">
                    {meta.name} ({fam}) —{' '}
                    <span className="font-mono tabular-nums">{result.scores[fam]}/20</span>
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">{meta.longDesc}</p>
                </div>
              );
            })}
          </div>

          {/* Explication pédagogique repliable du code RIASEC */}
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowCodeGuide((v) => !v)}
              aria-expanded={showCodeGuide}
              className="w-full px-4 py-3 flex items-center justify-between text-left text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span>Comment lire ton code RIASEC à 3 lettres ({compactCode}) ?</span>
              {showCodeGuide ? (
                <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </button>
            {showCodeGuide && (
              <div className="px-4 pb-4 pt-2 border-t border-slate-100 text-sm text-slate-600 space-y-2 leading-relaxed">
                <p>
                  Le modèle RIASEC classe les envies professionnelles en 6 grandes familles. Ton
                  code <strong className="text-slate-900">{compactCode}</strong> réunit simplement
                  les 3 familles où tu as eu le plus d’affinités : la 1re lettre indique ton moteur
                  principal, les deux suivantes viennent le nuancer.
                </p>
                <p>
                  Ce n’est pas une case fermée : deux personnes avec le même code peuvent aimer des
                  métiers très différents selon qu’elles préfèrent travailler dehors, avec un
                  ordinateur, en alternance ou en études longues.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Trois parcours possibles */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Trois parcours possibles selon ton rythme
          </h2>
          <p className="text-sm text-slate-600">
            Pour un même profil, plusieurs chemins existent en France : insertion rapide, formation
            diplômante ou secteur d’avenir.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Métier accessible rapidement',
              subtitle: 'CAP, Bac Pro ou formation courte',
              match: result.pathwayPicks.rapide,
            },
            {
              title: 'Métier nécessitant une formation',
              subtitle: 'BTS, BUT, Licence, Master ou École',
              match: result.pathwayPicks.formation,
            },
            {
              title: 'Métier émergent ou en tension',
              subtitle: 'Secteur qui recrute ou évolue vite',
              match: result.pathwayPicks.emergent,
            },
          ].map(({ title, subtitle, match }) => (
            <div
              key={title}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#2563EB]">{title}</p>
                <p className="text-xs text-slate-500">{subtitle}</p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {match.career.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {match.career.shortTagline}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {match.career.studyLevelLabel} · {match.career.salaryRange.label}
                </p>
              </div>

              <button
                type="button"
                onClick={() => openCareerDrawer(match, 'overview')}
                className="min-h-[42px] w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
              >
                <span>Explorer ce métier</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Liste des 10 à 20 métiers recommandés + 6 filtres */}
      <section className="space-y-6">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                Tes pistes de métiers à explorer ({filteredCareers.length})
              </h2>
              <p className="text-sm text-slate-600">
                Classés du plus proche de tes réponses au moins proche. Filtre librement selon tes
                envies du moment.
              </p>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[38px] self-start sm:self-auto px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>

          {/* Barre de filtres combinables : favoris, alternance, extérieur, durée d'études, salaire, créativité, contact public */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={favoritesOnly}
              onClick={() => setFavoritesOnly((v) => !v)}
              className={`min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                favoritesOnly
                  ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold'
                  : 'bg-[#F7F8FA] border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Mes favoris ({favoriteIds.length})
            </button>

            <button
              type="button"
              aria-pressed={alternanceOnly}
              onClick={() => setAlternanceOnly((v) => !v)}
              className={`min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                alternanceOnly
                  ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8] font-semibold'
                  : 'bg-[#F7F8FA] border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Alternance
            </button>

            <button
              type="button"
              aria-pressed={exterieurOnly}
              onClick={() => setExterieurOnly((v) => !v)}
              className={`min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                exterieurOnly
                  ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8] font-semibold'
                  : 'bg-[#F7F8FA] border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Travail en extérieur
            </button>

            <button
              type="button"
              aria-pressed={highSalaryOnly}
              onClick={() => setHighSalaryOnly((v) => !v)}
              className={`min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                highSalaryOnly
                  ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8] font-semibold'
                  : 'bg-[#F7F8FA] border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Salaire 3 000 €+
            </button>

            <button
              type="button"
              aria-pressed={creativityOnly}
              onClick={() => setCreativityOnly((v) => !v)}
              className={`min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                creativityOnly
                  ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8] font-semibold'
                  : 'bg-[#F7F8FA] border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Créativité
            </button>

            <button
              type="button"
              aria-pressed={publicContactOnly}
              onClick={() => setPublicContactOnly((v) => !v)}
              className={`min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                publicContactOnly
                  ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8] font-semibold'
                  : 'bg-[#F7F8FA] border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Contact avec le public
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <label htmlFor="results-study-duration" className="text-xs font-medium text-slate-500">
                Durée d’études :
              </label>
              <select
                id="results-study-duration"
                value={studyLevelFilter}
                onChange={(e) =>
                  setStudyLevelFilter(
                    e.target.value as 'all' | 'court' | 'intermediaire' | 'long'
                  )
                }
                className="min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="all">Toutes durées</option>
                <option value="court">Courte (CAP / Bac Pro)</option>
                <option value="intermediaire">Intermédiaire (Bac+2 / +3)</option>
                <option value="long">Longue (Bac+5 et plus)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Rappel pour restaurer les métiers masqués */}
        {dismissedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm">
            <span className="text-slate-600">
              Tu as écarté {dismissedIds.length} métier{dismissedIds.length > 1 ? 's' : ''} de cette
              liste.
            </span>
            <button
              type="button"
              onClick={() => dismissedIds.forEach((id) => onRestoreCareer(id))}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
              <span>Tout réafficher</span>
            </button>
          </div>
        )}

        {filteredCareers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <Compass className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Aucun métier ne combine tous ces filtres
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {favoritesOnly
                ? 'Clique sur « Ajouter à mes favoris » sur les fiches qui t’attirent pour les retrouver ici, ou enlève un filtre.'
                : 'Essaie de désactiver un filtre pour élargir tes pistes personnalisées.'}
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="min-h-[40px] px-4 py-2 text-sm font-semibold text-[#2563EB] bg-blue-50 rounded-xl cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredCareers.map((match) => {
              const isFav = favoriteIds.includes(match.career.id);
              return (
                <article
                  key={match.career.id}
                  data-testid="career-recommendation-card"
                  className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    {/* Titre + Compatibilité */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-xs text-slate-500">
                          {match.career.sector} · RIASEC {match.career.riasecCodes.join('-')}
                        </p>
                        <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                          {match.career.name}
                        </h3>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-lg font-bold text-[#2563EB] tabular-nums">
                          {match.compatibilityScore} %
                        </p>
                        <p className="text-[11px] text-slate-500">compatibilité</p>
                      </div>
                    </div>

                    {/* Pourquoi il correspond au profil */}
                    <p className="text-sm text-slate-800 bg-[#F7F8FA] rounded-xl px-3.5 py-2.5 leading-relaxed">
                      {match.whyItFits}
                    </p>

                    {/* Missions principales */}
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-500">Missions principales</p>
                      <ul className="space-y-1 text-sm text-slate-700 list-disc pl-4">
                        {match.career.missions.slice(0, 2).map((mission, i) => (
                          <li key={i}>{mission}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Durée d'études, Formations, Salaire, Conditions de travail, Alternatives */}
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 pt-2 border-t border-slate-100 text-xs sm:text-sm">
                      <div>
                        <dt className="text-slate-500 font-medium">Durée d’études</dt>
                        <dd className="text-slate-900 font-semibold">
                          {match.career.studyLevelLabel}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500 font-medium">Salaire indicatif</dt>
                        <dd className="text-slate-900 font-semibold tabular-nums">
                          {match.career.salaryRange.label}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-slate-500 font-medium">Formations en France</dt>
                        <dd className="text-slate-700">{match.career.formationsFrance[0]}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-slate-500 font-medium">Conditions de travail</dt>
                        <dd className="text-slate-700">{formatWorkConditions(match.career)}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-slate-500 font-medium">Métiers proches</dt>
                        <dd className="text-slate-700">
                          {match.career.alternatives.join(' · ')}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Boutons d'action */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openCareerDrawer(match, 'overview')}
                      aria-label={`Explorer ce métier : ${match.career.name}`}
                      className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Explorer ce métier</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openCareerDrawer(match, 'formations')}
                      aria-label={`Explorer une formation pour ${match.career.name}`}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>Explorer une formation</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(match.career.id)}
                      aria-label={
                        isFav
                          ? `Retirer ${match.career.name} des favoris`
                          : `Ajouter ${match.career.name} à mes favoris`
                      }
                      className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                        isFav
                          ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isFav ? 'fill-amber-600 text-amber-700' : ''}`}
                      />
                      <span>{isFav ? 'Favori' : 'Ajouter à mes favoris'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDismissCareer(match.career.id)}
                      aria-label={`Ce n'est pas pour moi : ${match.career.name}`}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Ce n’est pas pour moi</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Afficher jusqu'à 20 pistes */}
        {!hasActiveFilter && activePool.length > 15 && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setShowCount((c) => (c === 15 ? 20 : 15))}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <span>
                {showCount === 15
                  ? `Afficher jusqu’à 20 pistes (${Math.min(activePool.length, 20)} disponibles)`
                  : 'Revenir aux 15 premières pistes'}
              </span>
            </button>
          </div>
        )}
      </section>

      {/* 5. Chaînes vidéo fiables en France */}
      <TrustedVideoChannelsCard />

      {/* Tiroir d'exploration détaillé */}
      <CareerDetailDrawer
        career={selectedMatch?.career ?? null}
        compatibilityScore={selectedMatch?.compatibilityScore}
        whyItFits={selectedMatch?.whyItFits}
        focusSection={selectedMatch?.focusSection}
        isFavorite={selectedMatch ? favoriteIds.includes(selectedMatch.career.id) : false}
        onClose={() => setSelectedMatch(null)}
        onToggleFavorite={onToggleFavorite}
        onDismiss={onDismissCareer}
        onSelectAlternative={(altCareer) => {
          const matched = result.recommendations.find((m) => m.career.id === altCareer.id);
          setSelectedMatch({
            career: altCareer,
            compatibilityScore: matched?.compatibilityScore,
            whyItFits: matched?.whyItFits,
            focusSection: 'overview',
          });
        }}
      />
    </div>
  );
}
