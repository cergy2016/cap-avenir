export type RiasecFamily = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export type QuestionCategory = 'Profil' | 'RIASEC' | 'Compétences' | 'Contraintes';

export type StudyLevelPref = 'court' | 'intermediaire' | 'long' | 'indecis';
export type MobilityPref = 'local' | 'regional' | 'national' | 'indecis';
export type PriorityPref = 'utile' | 'salaire' | 'creativite' | 'terrain' | 'equilibre' | 'indecis';
export type LearningStylePref = 'alternance' | 'mixte' | 'theorie' | 'indecis';
export type PhysicalPref = 'terrain' | 'bureau' | 'mixte' | 'indecis';
export type SchedulePref = 'classique' | 'decales' | 'flexible' | 'indecis';
export type TeamPref = 'equipe' | 'autonome' | 'mixte' | 'indecis';
export type SalaryPref = 'stable' | 'confortable' | 'eleve' | 'indecis';
export type DigitalComfort = 'eleve' | 'courant' | 'terrain' | 'indecis';

export interface QuestionOption {
  id: string;
  label: string;
  /** Weight in RIASEC scoring (0-4 for standard 5-point scale, or family boosts for competencies) */
  riasecWeight?: number;
  familyBoosts?: Partial<Record<RiasecFamily, number>>;
  /** Semantic value used for profile & constraint matching */
  traitValue?: string;
  weightDescription: string;
}

export interface Question {
  number: number; // 1 to 36
  id: string;
  category: QuestionCategory;
  riasecFamily?: RiasecFamily;
  prompt: string;
  helperText?: string;
  options: QuestionOption[];
}

export type AnswersMap = Record<string, string>; // questionId -> optionId

export type RiasecScores = Record<RiasecFamily, number>; // 0 to 20 per family

export type PathwayCategory = 'rapide' | 'formation' | 'emergent';

export interface Career {
  id: string;
  name: string;
  sector: string;
  riasecCodes: [RiasecFamily, RiasecFamily, RiasecFamily?];
  pathwayCategory: PathwayCategory;
  shortTagline: string;
  missions: string[];
  formationsFrance: string[];
  studyLevel: 'court' | 'intermediaire' | 'long';
  studyLevelLabel: string;
  salaryRange: {
    minNet: number;
    maxNet: number;
    label: string;
  };
  outlook: string;
  alternatives: string[];
  constraints: {
    alternanceFriendly: boolean;
    physicalLevel: 'terrain' | 'bureau' | 'mixte';
    shiftWork: boolean;
    teamMode: 'equipe' | 'autonome' | 'mixte';
    mobilityNeeded: boolean;
    digitalLevel: 'high' | 'medium' | 'low';
  };
}

export interface CareerMatch {
  career: Career;
  compatibilityScore: number; // 0 to 100
  riasecMatchScore: number; // 0 to 100
  constraintMatchScore: number; // 0 to 100
  whyItFits: string;
  matchedDimensions: RiasecFamily[];
}

export interface RiasecProfileInfo {
  code: string; // e.g. "S-A-E"
  compactCode: string; // e.g. "SAE"
  topThree: [RiasecFamily, RiasecFamily, RiasecFamily];
  personalizedTitle: string;
  summary: string;
  strengths: string[];
  isBalanced: boolean;
  balancedMessage?: string;
}

export interface StudentIdentity {
  lastName: string;
  firstName: string;
  birthDate: string; // YYYY-MM-DD
  schoolLevel: string;
  email: string;
}

export interface OrientationResult {
  completedAt: string;
  scores: RiasecScores;
  profile: RiasecProfileInfo;
  recommendations: CareerMatch[]; // top 20 sorted
  pathwayPicks: {
    rapide: CareerMatch;
    formation: CareerMatch;
    emergent: CareerMatch;
  };
}
