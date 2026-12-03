import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { QUESTIONS } from '../data/questions';
import { RIASEC_FAMILIES } from '../data/riasecMeta';
import { AnswersMap } from '../types/orientation';

interface QuizScreenProps {
  answers: AnswersMap;
  currentIndex: number;
  onSelectAnswer: (questionId: string, optionId: string) => void;
  onNavigateIndex: (newIndex: number) => void;
  onComplete: (finalAnswers: AnswersMap) => void;
  onExitToWelcome: () => void;
}

export function QuizScreen({
  answers,
  currentIndex,
  onSelectAnswer,
  onNavigateIndex,
  onComplete,
  onExitToWelcome,
}: QuizScreenProps) {
  const [transitioning, setTransitioning] = useState(false);

  const question = QUESTIONS[currentIndex];
  const total = QUESTIONS.length;
  const selectedOptionId = answers[question.id];
  const progressPct = Math.round(((currentIndex + 1) / total) * 100);

  const categorySubLabel =
    question.category === 'RIASEC' && question.riasecFamily
      ? `Intérêts · ${RIASEC_FAMILIES[question.riasecFamily].name}`
      : question.category;

  const handleOptionPick = (optionId: string) => {
    if (transitioning) return;
    const updatedAnswers: AnswersMap = { ...answers, [question.id]: optionId };
    onSelectAnswer(question.id, optionId);

    setTransitioning(true);
    window.setTimeout(() => {
      setTransitioning(false);
      if (currentIndex < total - 1) {
        onNavigateIndex(currentIndex + 1);
      } else {
        onComplete(updatedAnswers);
      }
    }, 150);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (transitioning) return;
      const num = Number(e.key);
      if (num >= 1 && num <= question.options.length) {
        handleOptionPick(question.options[num - 1].id);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onNavigateIndex(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, question, answers, transitioning]);

  return (
    <section
      aria-label="Questionnaire d'orientation"
      className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-12 min-h-[calc(100vh-4rem)] flex flex-col justify-between"
    >
      <div className="space-y-6 sm:space-y-8">
        {/* Barre de progression visible */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
            <span className="font-semibold text-slate-900 tabular-nums">
              Question {question.number} sur {total}
            </span>
            <span className="text-slate-500">
              {categorySubLabel} · <span className="tabular-nums">{progressPct} %</span>
            </span>
          </div>

          <div
            className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={question.number}
            aria-valuemin={1}
            aria-valuemax={total}
            aria-label={`Progression : question ${question.number} sur ${total}`}
          >
            <div
              className="h-full bg-[#2563EB] rounded-full transition-[width] duration-200 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {question.number === 5 && (
            <p className="text-xs text-slate-600">
              Profil posé : passons à ce que tu aimes faire au quotidien (24 questions rapides).
            </p>
          )}
          {question.number === 18 && (
            <p className="text-xs text-slate-600">
              Tu es déjà à la moitié du parcours : réponds à l’instinct, il n’y a aucune mauvaise réponse.
            </p>
          )}
          {question.number === 29 && (
            <p className="text-xs text-slate-600">
              Dernière ligne droite : tes préférences pratiques pour affiner tes pistes de métiers.
            </p>
          )}
          {question.number === total && (
            <p className="text-xs font-medium text-[#2563EB]">
              Dernière question : juste après, tu découvres ton code RIASEC et tes pistes personnalisées !
            </p>
          )}
        </div>

        {/* Carte de question unique */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug [text-wrap:balance]">
              {question.prompt}
            </h1>
            {question.helperText && (
              <p className="text-sm text-slate-500">{question.helperText}</p>
            )}
          </div>

          {/* Réponses sous forme de boutons larges et faciles à cliquer */}
          <div className="space-y-2.5" role="radiogroup" aria-label={question.prompt}>
            {question.options.map((opt, idx) => {
              const isSelected = selectedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleOptionPick(opt.id)}
                  className={`w-full min-h-[54px] text-left px-4 sm:px-5 py-3.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    isSelected
                      ? 'bg-blue-50/90 border-[#2563EB] text-slate-900 shadow-xs'
                      : 'bg-[#F7F8FA] hover:bg-slate-100 border-slate-200 text-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm sm:text-base font-medium leading-snug">
                    <span
                      className={`hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-mono shrink-0 ${
                        isSelected
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white border border-slate-300 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span>{opt.label}</span>
                  </span>

                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Navigation bas de page (accessible au pouce sur mobile) */}
      <div className="pt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (currentIndex > 0) {
              onNavigateIndex(currentIndex - 1);
            } else {
              onExitToWelcome();
            }
          }}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{currentIndex === 0 ? 'Retour à l’accueil' : 'Revenir en arrière'}</span>
        </button>

        {selectedOptionId && (
          <button
            type="button"
            onClick={() => {
              if (currentIndex < total - 1) {
                onNavigateIndex(currentIndex + 1);
              } else {
                onComplete(answers);
              }
            }}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer"
          >
            <span>{currentIndex === total - 1 ? 'Voir mes résultats' : 'Question suivante'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </section>
  );
}
