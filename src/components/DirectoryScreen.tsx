import { ArrowRight, Bookmark, PlayCircle, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CAREERS } from '../data/careers';
import { RIASEC_FAMILIES, RIASEC_ORDER } from '../data/riasecMeta';
import { Career, RiasecFamily } from '../types/orientation';
import { CareerDetailDrawer } from './CareerDetailDrawer';
import { TrustedVideoChannelsCard } from './TrustedVideoChannelsCard';

interface DirectoryScreenProps {
  favoriteIds: string[];
  onToggleFavorite: (careerId: string) => void;
  onStartQuiz: () => void;
}

export function DirectoryScreen({
  favoriteIds,
  onToggleFavorite,
  onStartQuiz,
}: DirectoryScreenProps) {
  const [search, setSearch] = useState('');
  const [familyFilter, setFamilyFilter] = useState<RiasecFamily | 'ALL'>('ALL');
  const [studyFilter, setStudyFilter] = useState<'ALL' | 'court' | 'intermediaire' | 'long'>('ALL');
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null);
  const [drawerFocus, setDrawerFocus] = useState<'overview' | 'videos'>('overview');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CAREERS.filter((career) => {
      if (familyFilter !== 'ALL' && !career.riasecCodes.includes(familyFilter)) {
        return false;
      }
      if (studyFilter !== 'ALL' && career.studyLevel !== studyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        career.name.toLowerCase().includes(q) ||
        career.sector.toLowerCase().includes(q) ||
        career.shortTagline.toLowerCase().includes(q) ||
        career.formationsFrance.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [search, familyFilter, studyFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
            Explorer les {CAREERS.length} fiches métiers
          </h1>
          <p className="text-base text-slate-600">
            Découvre les missions, formations en France, salaires indicatifs et débouchés pour des
            secteurs variés : artisanat, santé, numérique, écologie, droit ou commerce.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartQuiz}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Faire le test (36 questions)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <label htmlFor="career-search" className="sr-only">
              Rechercher un métier, un secteur ou un diplôme
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="career-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un métier, secteur, CAP, BTS, Master…"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="md:col-span-6 flex flex-wrap items-center gap-2">
            <label htmlFor="study-filter" className="sr-only">
              Filtrer par durée d’études
            </label>
            <select
              id="study-filter"
              value={studyFilter}
              onChange={(e) =>
                setStudyFilter(e.target.value as 'ALL' | 'court' | 'intermediaire' | 'long')
              }
              className="min-h-[44px] px-3.5 py-2 text-sm bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="ALL">Tous niveaux d’études</option>
              <option value="court">Études courtes (CAP / Bac Pro)</option>
              <option value="intermediaire">Intermédiaire (Bac +2 / Bac +3)</option>
              <option value="long">Études longues (Bac +5 et plus)</option>
            </select>

            <span className="text-xs text-slate-500 tabular-nums ml-auto">
              {filtered.length} métier{filtered.length > 1 ? 's' : ''} affiché
              {filtered.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Filtres RIASEC */}
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl"
          role="tablist"
          aria-label="Filtrer par famille RIASEC"
        >
          <button
            type="button"
            role="tab"
            aria-selected={familyFilter === 'ALL'}
            onClick={() => setFamilyFilter('ALL')}
            className={`min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              familyFilter === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Toutes les familles
          </button>
          {RIASEC_ORDER.map((fam) => (
            <button
              key={fam}
              type="button"
              role="tab"
              aria-selected={familyFilter === fam}
              onClick={() => setFamilyFilter(fam)}
              className={`min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                familyFilter === fam
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {RIASEC_FAMILIES[fam].name} ({fam})
            </button>
          ))}
        </div>
      </div>

      {/* Grille de métiers */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
          <p className="font-display text-lg font-bold text-slate-900">
            Aucun métier ne correspond à cette recherche
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFamilyFilter('ALL');
              setStudyFilter('ALL');
            }}
            className="min-h-[40px] px-4 py-2 text-sm font-semibold text-[#2563EB] bg-blue-50 rounded-xl cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((career) => {
            const isFav = favoriteIds.includes(career.id);
            return (
              <article
                key={career.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">
                    {career.sector} · RIASEC {career.riasecCodes.join('-')}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900">{career.name}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{career.shortTagline}</p>
                  <p className="text-xs font-medium text-slate-500 tabular-nums pt-1">
                    {career.studyLevelLabel} · {career.salaryRange.label}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerFocus('overview');
                      setSelectedCareer(career);
                    }}
                    className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Explorer ce métier</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDrawerFocus('videos');
                      setSelectedCareer(career);
                    }}
                    aria-label={`Voir les vidéos pour ${career.name}`}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 hover:text-[#1D4ED8] bg-[#F7F8FA] hover:bg-blue-50 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Vidéos</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(career.id)}
                    aria-label={
                      isFav
                        ? `Retirer ${career.name} des favoris`
                        : `Ajouter ${career.name} à mes favoris`
                    }
                    className={`min-w-[42px] min-h-[42px] inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                      isFav
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isFav ? 'fill-amber-600 text-amber-700' : ''}`} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <TrustedVideoChannelsCard />

      <CareerDetailDrawer
        career={selectedCareer}
        focusSection={drawerFocus}
        isFavorite={selectedCareer ? favoriteIds.includes(selectedCareer.id) : false}
        onClose={() => setSelectedCareer(null)}
        onToggleFavorite={onToggleFavorite}
        onSelectAlternative={(alt) => {
          setDrawerFocus('overview');
          setSelectedCareer(alt);
        }}
      />
    </div>
  );
}
