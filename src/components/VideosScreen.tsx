import { ArrowRight, ExternalLink, PlayCircle, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CAREERS } from '../data/careers';
import {
  buildYoutubeSearchUrl,
  CAREER_VIDEO_RESOURCES,
  TRUSTED_VIDEO_CHANNELS,
} from '../data/videoResources';

interface VideosScreenProps {
  onStartQuiz: () => void;
}

const SECTOR_ORDER = [
  'Santé et social',
  'Numérique, design et communication',
  'Commerce, immobilier et gestion',
  'Artisanat, technique et environnement',
  'Sécurité, transport et droit',
];

export function VideosScreen({ onStartQuiz }: VideosScreenProps) {
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('ALL');

  const careerEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CAREERS.map((career) => {
      const res = CAREER_VIDEO_RESOURCES[career.id];
      return {
        career,
        sectorLabel: res?.sectorLabel ?? career.sector,
        queries: res?.queries ?? [],
      };
    })
      .filter((entry) => entry.queries.length > 0)
      .filter((entry) => selectedSector === 'ALL' || entry.sectorLabel === selectedSector)
      .filter((entry) => {
        if (!q) return true;
        return (
          entry.career.name.toLowerCase().includes(q) ||
          entry.sectorLabel.toLowerCase().includes(q) ||
          entry.queries.some((query) => query.toLowerCase().includes(q))
        );
      });
  }, [search, selectedSector]);

  const groupedBySector = useMemo(() => {
    const groups = new Map<string, typeof careerEntries>();
    for (const sector of SECTOR_ORDER) {
      groups.set(sector, []);
    }
    for (const entry of careerEntries) {
      const list = groups.get(entry.sectorLabel) ?? [];
      list.push(entry);
      groups.set(entry.sectorLabel, list);
    }
    return Array.from(groups.entries()).filter(([, items]) => items.length > 0);
  }, [careerEntries]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* En-tête */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB]">
            <PlayCircle className="w-4 h-4" />
            <span>Immersion métiers en vidéo</span>
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
            Découvrir les métiers en vidéo
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Retrouve les 6 chaînes vidéo les plus fiables en France et des recherches YouTube prêtes
            à cliquer pour voir la vraie journée type de chacun des 40 métiers.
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
      </header>

      {/* 1. Chaînes fiables en France */}
      <section aria-labelledby="videos-channels-heading" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="videos-channels-heading"
            className="font-display text-xl sm:text-2xl font-bold text-slate-900"
          >
            Les 6 chaînes à suivre en France
          </h2>
          <p className="text-sm text-slate-600">
            Des vidéos fiables, tournées sur le terrain avec des professionnels ou en immersion à
            360°.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TRUSTED_VIDEO_CHANNELS.map((channel) => (
            <a
              key={channel.id}
              href={buildYoutubeSearchUrl(channel.searchQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-2xl border border-slate-200 hover:border-blue-300 p-5 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-[#1D4ED8]">
                    {channel.name}
                  </h3>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] shrink-0" />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{channel.whyWatch}</p>
              </div>
              <span className="text-xs font-semibold text-[#2563EB]">
                Ouvrir les vidéos sur YouTube
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 2. Recherche & filtres par secteur */}
      <section aria-labelledby="videos-by-career-heading" className="space-y-5">
        <div className="space-y-1">
          <h2
            id="videos-by-career-heading"
            className="font-display text-xl sm:text-2xl font-bold text-slate-900"
          >
            Recherches vidéo par métier ({careerEntries.length})
          </h2>
          <p className="text-sm text-slate-600">
            Clique sur n’importe quelle proposition pour ouvrir directement les vidéos
            correspondantes sur YouTube.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
          <div className="relative max-w-xl">
            <label htmlFor="video-career-search" className="sr-only">
              Rechercher un métier ou un mot-clé vidéo
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="video-career-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un métier (ex. infirmier, boulanger, avocat, drone…)"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-[#F7F8FA] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filtrer les vidéos par secteur"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedSector === 'ALL'}
              onClick={() => setSelectedSector('ALL')}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSector === 'ALL'
                  ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8] font-semibold'
                  : 'bg-[#F7F8FA] border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Tous les secteurs
            </button>
            {SECTOR_ORDER.map((sector) => (
              <button
                key={sector}
                type="button"
                role="tab"
                aria-selected={selectedSector === sector}
                onClick={() => setSelectedSector(sector)}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSector === sector
                    ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8] font-semibold'
                    : 'bg-[#F7F8FA] border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {sector}
              </button>
            ))}
          </div>
        </div>

        {groupedBySector.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <p className="font-display text-lg font-bold text-slate-900">
              Aucun métier ne correspond à ta recherche
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedSector('ALL');
              }}
              className="min-h-[40px] px-4 py-2 text-sm font-semibold text-[#2563EB] bg-blue-50 rounded-xl cursor-pointer"
            >
              Réinitialiser la recherche
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedBySector.map(([sector, entries]) => (
              <div key={sector} className="space-y-3.5">
                <h3 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
                  {sector}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {entries.map(({ career, queries }) => (
                    <article
                      key={career.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                    >
                      <div className="space-y-0.5">
                        <h4 className="font-display text-base font-bold text-slate-900">
                          {career.name}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {career.studyLevelLabel} · RIASEC {career.riasecCodes.join('-')}
                        </p>
                      </div>

                      <div className="space-y-2">
                        {queries.map((query) => (
                          <a
                            key={query}
                            href={buildYoutubeSearchUrl(query)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[42px] w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#F7F8FA] hover:bg-blue-50/70 border border-slate-200 hover:border-blue-200 text-xs sm:text-sm font-medium text-slate-800 hover:text-[#1D4ED8] transition-colors"
                          >
                            <span className="leading-snug">« {query} »</span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
