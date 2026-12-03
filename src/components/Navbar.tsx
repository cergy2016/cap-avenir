import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type ActiveView =
  | 'welcome'
  | 'quiz'
  | 'results'
  | 'report'
  | 'directory'
  | 'videos'
  | 'methodology';

interface NavbarProps {
  activeView: ActiveView;
  hasResults: boolean;
  favoritesCount: number;
  onNavigate: (view: ActiveView) => void;
  onStartQuiz: () => void;
}

export function Navbar({
  activeView,
  hasResults,
  favoritesCount,
  onNavigate,
  onStartQuiz,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: ActiveView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="print:hidden sticky top-0 z-30 bg-[#F7F8FA]/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1 : Brand wordmark (1 élément texte simple, sans badge ni sous-titre) */}
        <button
          type="button"
          onClick={() => handleNav('welcome')}
          className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md px-1"
        >
          CapAvenir
        </button>

        {/* Zone 2 : 4 liens concis sur une seule ligne */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleNav('welcome')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'welcome'
                ? 'border-[#2563EB] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Accueil
          </button>
          <button
            type="button"
            onClick={() => handleNav('directory')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'directory'
                ? 'border-[#2563EB] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Métiers
          </button>
          <button
            type="button"
            onClick={() => handleNav('videos')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'videos'
                ? 'border-[#2563EB] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Vidéos
          </button>
          <button
            type="button"
            onClick={() => handleNav('methodology')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'methodology'
                ? 'border-[#2563EB] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Méthode RIASEC
          </button>
          {hasResults && (
            <button
              type="button"
              onClick={() => handleNav('results')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'results' || activeView === 'report'
                  ? 'border-[#2563EB] text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Mon bilan{favoritesCount > 0 ? ` (${favoritesCount})` : ''}
            </button>
          )}
        </nav>

        {/* Zone 3 : 1 action principale + déclencheur mobile */}
        <div className="flex items-center gap-2 shrink-0">
          {activeView !== 'quiz' && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (hasResults && activeView === 'welcome') {
                  onNavigate('results');
                } else {
                  onStartQuiz();
                }
              }}
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
            >
              {hasResults && activeView === 'welcome'
                ? 'Voir mon bilan'
                : 'Commencer mon orientation'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile léger */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => handleNav('welcome')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Accueil
          </button>
          <button
            type="button"
            onClick={() => handleNav('directory')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Explorer les métiers
          </button>
          <button
            type="button"
            onClick={() => handleNav('videos')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Vidéos métiers
          </button>
          <button
            type="button"
            onClick={() => handleNav('methodology')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Méthode RIASEC
          </button>
          {hasResults && (
            <button
              type="button"
              onClick={() => handleNav('results')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2563EB] hover:bg-blue-50"
            >
              Mon bilan ({favoritesCount} favoris)
            </button>
          )}
          {activeView !== 'quiz' && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onStartQuiz();
                }}
                className="w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-xl"
              >
                Commencer mon orientation
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
