import { useEffect, useState } from 'react';
import { DirectoryScreen } from './components/DirectoryScreen';
import { FinalReportScreen } from './components/FinalReportScreen';
import { MethodologyScreen } from './components/MethodologyScreen';
import { ActiveView, Navbar } from './components/Navbar';
import { QuizScreen } from './components/QuizScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { VideosScreen } from './components/VideosScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { QUESTIONS } from './data/questions';
import { EMPTY_IDENTITY } from './logic/finalReport';
import { calculateRiasecScores, rankCareers } from './logic/scoring';
import { AnswersMap, OrientationResult, StudentIdentity } from './types/orientation';

const STORAGE_KEYS = {
  answers: 'capavenir_answers_v1',
  result: 'capavenir_result_v1',
  favorites: 'capavenir_favorites_v1',
  dismissed: 'capavenir_dismissed_v1',
  identity: 'capavenir_identity_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'quiz';
      }
    }
    return 'welcome';
  });

  const [answers, setAnswers] = useState<AnswersMap>(() =>
    typeof window !== 'undefined' ? loadJson<AnswersMap>(STORAGE_KEYS.answers, {}) : {}
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [result, setResult] = useState<OrientationResult | null>(() =>
    typeof window !== 'undefined' ? loadJson<OrientationResult | null>(STORAGE_KEYS.result, null) : null
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    typeof window !== 'undefined' ? loadJson<string[]>(STORAGE_KEYS.favorites, []) : []
  );
  const [dismissedIds, setDismissedIds] = useState<string[]>(() =>
    typeof window !== 'undefined' ? loadJson<string[]>(STORAGE_KEYS.dismissed, []) : []
  );
  const [identity, setIdentity] = useState<StudentIdentity>(() =>
    typeof window !== 'undefined'
      ? loadJson<StudentIdentity>(STORAGE_KEYS.identity, EMPTY_IDENTITY)
      : EMPTY_IDENTITY
  );
  const [reportOpenEmail, setReportOpenEmail] = useState(false);

  // Sauvegarde automatique des réponses en cours, favoris et métiers écartés
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.answers, JSON.stringify(answers));
    } catch {
      // Ignore storage quota errors
    }
  }, [answers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.dismissed, JSON.stringify(dismissedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [dismissedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.identity, JSON.stringify(identity));
    } catch {
      // Ignore storage quota errors
    }
  }, [identity]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartFreshQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setDismissedIds([]);
    setActiveView('quiz');
    scrollToTop();
  };

  const handleResumeQuiz = () => {
    const firstUnanswered = QUESTIONS.findIndex((q) => !answers[q.id]);
    setCurrentIndex(firstUnanswered === -1 ? 0 : firstUnanswered);
    setActiveView('quiz');
    scrollToTop();
  };

  const handleSelectAnswer = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleCompleteQuiz = (finalAnswers: AnswersMap) => {
    const scores = calculateRiasecScores(finalAnswers);
    const computed = rankCareers(finalAnswers, scores, 20);
    setResult(computed);
    try {
      window.localStorage.setItem(STORAGE_KEYS.result, JSON.stringify(computed));
    } catch {
      // Ignore
    }
    setActiveView('results');
    scrollToTop();
  };

  const handleSaveResult = () => {
    if (!result) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.result, JSON.stringify(result));
      window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
    } catch {
      // Ignore
    }
  };

  const handleToggleFavorite = (careerId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(careerId) ? prev.filter((id) => id !== careerId) : [...prev, careerId]
    );
  };

  const handleDismissCareer = (careerId: string) => {
    setDismissedIds((prev) => (prev.includes(careerId) ? prev : [...prev, careerId]));
  };

  const handleRestoreCareer = (careerId: string) => {
    setDismissedIds((prev) => prev.filter((id) => id !== careerId));
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      <Navbar
        activeView={activeView}
        hasResults={Boolean(result)}
        favoritesCount={favoriteIds.length}
        onNavigate={(view) => {
          setActiveView(view);
          scrollToTop();
        }}
        onStartQuiz={handleStartFreshQuiz}
      />

      <main className="flex-1">
        {activeView === 'welcome' && (
          <WelcomeScreen
            hasSavedResult={Boolean(result)}
            inProgressCount={answeredCount}
            onStartQuiz={handleStartFreshQuiz}
            onResumeQuiz={handleResumeQuiz}
            onViewResults={() => {
              setActiveView('results');
              scrollToTop();
            }}
            onExploreDirectory={() => {
              setActiveView('directory');
              scrollToTop();
            }}
          />
        )}

        {activeView === 'quiz' && (
          <QuizScreen
            answers={answers}
            currentIndex={currentIndex}
            onSelectAnswer={handleSelectAnswer}
            onNavigateIndex={setCurrentIndex}
            onComplete={handleCompleteQuiz}
            onExitToWelcome={() => {
              setActiveView('welcome');
              scrollToTop();
            }}
          />
        )}

        {activeView === 'results' && result && (
          <ResultsScreen
            result={result}
            favoriteIds={favoriteIds}
            dismissedIds={dismissedIds}
            onToggleFavorite={handleToggleFavorite}
            onDismissCareer={handleDismissCareer}
            onRestoreCareer={handleRestoreCareer}
            onSaveResult={handleSaveResult}
            onRetakeQuiz={handleStartFreshQuiz}
            onOpenFinalReport={(options) => {
              setReportOpenEmail(Boolean(options?.openEmail));
              setActiveView('report');
              scrollToTop();
              if (options?.triggerPrint) {
                window.setTimeout(() => window.print(), 180);
              }
            }}
          />
        )}

        {activeView === 'report' && result && (
          <FinalReportScreen
            result={result}
            answers={answers}
            favoriteIds={favoriteIds}
            dismissedIds={dismissedIds}
            identity={identity}
            initialShowEmailPanel={reportOpenEmail}
            onChangeIdentity={setIdentity}
            onBackToResults={() => {
              setActiveView('results');
              scrollToTop();
            }}
          />
        )}

        {activeView === 'directory' && (
          <DirectoryScreen
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onStartQuiz={handleStartFreshQuiz}
          />
        )}

        {activeView === 'videos' && (
          <VideosScreen onStartQuiz={handleStartFreshQuiz} />
        )}

        {activeView === 'methodology' && (
          <MethodologyScreen onStartQuiz={handleStartFreshQuiz} />
        )}
      </main>

      <footer className="print:hidden border-t border-slate-200 bg-white py-6 px-4 sm:px-6 text-xs sm:text-sm text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p>
            CapAvenir · Outil d’aide à l’orientation (14–25 ans, France) · Aucune donnée personnelle
            sensible collectée.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveView('directory');
                scrollToTop();
              }}
              className="hover:text-slate-900 cursor-pointer"
            >
              Fiches métiers
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('videos');
                scrollToTop();
              }}
              className="hover:text-slate-900 cursor-pointer"
            >
              Vidéos métiers
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('methodology');
                scrollToTop();
              }}
              className="hover:text-slate-900 cursor-pointer"
            >
              Méthode RIASEC
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
