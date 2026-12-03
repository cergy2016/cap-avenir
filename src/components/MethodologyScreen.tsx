import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { QUESTIONS } from '../data/questions';
import { RIASEC_FAMILIES, RIASEC_ORDER } from '../data/riasecMeta';

interface MethodologyScreenProps {
  onStartQuiz: () => void;
}

export function MethodologyScreen({ onStartQuiz }: MethodologyScreenProps) {
  const [showQuestions, setShowQuestions] = useState(false);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <header className="space-y-3">
        <p className="text-sm font-semibold text-[#2563EB]">Transparence pédagogique</p>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
          Comment fonctionne le calcul d’orientation CapAvenir ?
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Notre outil s’appuie sur le modèle scientifique RIASEC (John Holland), largement utilisé
          par les conseillers d’orientation et les CIO en France, enrichi par tes contraintes
          concrètes.
        </p>
      </header>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Les 4 étapes de l’algorithme
        </h2>

        <ol className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
          <li>
            <strong className="text-slate-900">1. Score RIASEC sur 20 pour chaque famille :</strong>{' '}
            les 24 questions d’intérêts (4 par famille) utilisent une échelle à 5 niveaux de 0 (« Pas
            du tout ») à 4 (« Énormément »). La somme brute sur 16 est convertie linéairement en une
            note claire sur 20 pour R, I, A, S, E et C.
          </li>
          <li>
            <strong className="text-slate-900">2. Identification du podium (3 dominantes) :</strong>{' '}
            le système repère tes trois scores les plus élevés (par exemple S-A-E) en s’appuyant sur
            tes points forts (Q29–Q30) uniquement pour départager d’éventuelles égalités.
          </li>
          <li>
            <strong className="text-slate-900">3. Compatibilité RIASEC + Contraintes :</strong>{' '}
            chaque métier est associé à un code à 2 ou 3 lettres (poids décroissant : 100 %, 65 %,
            35 %) et compte pour 68 % du score final. Les 32 % restants ajustent le classement selon
            tes préférences concrètes : durée d’études souhaitée, mobilité, goût pour l’alternance,
            travail physique ou bureau, horaires, travail en équipe/autonomie et salaire visé.
          </li>
          <li>
            <strong className="text-slate-900">4. Des pistes, jamais une étiquette :</strong> le
            classement propose entre 10 et 20 métiers pertinents et met systématiquement en lumière
            trois chemins différents (accès rapide, formation diplômante, secteur émergent).
          </li>
        </ol>

        <div className="pt-2">
          <button
            type="button"
            onClick={onStartQuiz}
            className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer"
          >
            Passer le questionnaire (36 questions)
          </button>
        </div>
      </section>

      {/* Tableau des 6 familles */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Les 6 dimensions du modèle RIASEC
        </h2>
        <div className="divide-y divide-slate-100">
          {RIASEC_ORDER.map((fam) => {
            const meta = RIASEC_FAMILIES[fam];
            return (
              <div key={fam} className="py-3.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                <span className="font-display font-bold text-slate-900 sm:w-44 shrink-0">
                  {meta.name} ({meta.code})
                </span>
                <span className="text-sm text-slate-600">{meta.longDesc}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Référentiel des 36 questions */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowQuestions((v) => !v)}
          aria-expanded={showQuestions}
          className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              Consulter le référentiel complet des 36 questions
            </h2>
            <p className="text-sm text-slate-500">
              4 Profil · 24 RIASEC · 4 Compétences · 4 Contraintes (avec pondérations)
            </p>
          </div>
          {showQuestions ? (
            <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
          )}
        </button>

        {showQuestions && (
          <div className="border-t border-slate-200 divide-y divide-slate-100 px-6 py-2">
            {QUESTIONS.map((q) => (
              <div key={q.id} className="py-4 space-y-2">
                <p className="text-xs font-medium text-slate-500">
                  Question {q.number} · {q.category}
                  {q.riasecFamily ? ` · Famille ${q.riasecFamily}` : ''}
                </p>
                <p className="text-sm sm:text-base font-semibold text-slate-900">{q.prompt}</p>
                <ul className="space-y-1 text-xs sm:text-sm text-slate-600 pl-4 list-disc">
                  {q.options.map((opt) => (
                    <li key={opt.id}>
                      <span className="font-medium text-slate-800">{opt.label}</span> —{' '}
                      <span className="text-slate-500">{opt.weightDescription}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
