export type ActivityId = 'act1' | 'act2' | 'act3' | 'act4' | 'act5' | 'act6';

export type UserRole = 'student' | 'teacher';

export type ShowcaseCategory = 'news' | 'drago' | 'cesto' | 'cantar' | 'museo' | 'manifiesto';

export type EvaluationAgent = 'self' | 'peer' | 'teacher';

export type InstitutionId =
  | 'museo_canario'
  | 'cueva_pintada'
  | 'muna'
  | 'fedac'
  | 'ulpgc_mdc'
  | 'ull_riull'
  | 'antonio_padron'
  | 'otra';

export type ScientificImageSourceType = 'fotografia_documental' | 'lamina_docente';

export type ScientificSourceRelation =
  | 'coleccion_directa'
  | 'repositorio_referencia'
  | 'lamina_docente';

export type ScientificThematicArea =
  | 'arqueologia'
  | 'fotografia_historica'
  | 'oficios_etnografia'
  | 'agua_territorio'
  | 'oralidad_arte';

export interface ScientificImageRecord {
  id: string;
  figureCode: string;
  title: string;
  institutionId: InstitutionId;
  institutionName: string;
  photographicSource?: string;
  sourceRelation?: ScientificSourceRelation;
  thematicArea?: ScientificThematicArea;
  archivalFund?: string;
  materialTechnique?: string;
  collectionName: string;
  accessionRef: string;
  island: string;
  locality: string;
  dating: string;
  sourceType: ScientificImageSourceType;
  authorCredit: string;
  license: string;
  imageUrl: string;
  catalogUrl: string;
  wikimediaPageUrl?: string;
  activityIds: ActivityId[];
  studentCaption: string;
  studentConnection: string;
  scientificContext: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface CanarianInstitutionInfo {
  id: InstitutionId;
  shortName: string;
  fullName: string;
  islandScope: string;
  focus: string;
  portalLabel: string;
  portalUrl: string;
  secondaryPortalLabel?: string;
  secondaryPortalUrl?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  role: UserRole;
  activeClassId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Act1Milestones {
  reunionInicial: boolean;
  excavacion: boolean;
  negociacionConstructora: boolean;
  visitaAyuntamiento: boolean;
  placaCuevaPintada: boolean;
}

export interface Classroom {
  id: string;
  name: string;
  schoolName: string;
  courseLabel: string;
  joinCode: string;
  teacherId: string;
  teacherName: string;
  teacherPin?: string;
  teacherPinHash?: string;
  act1Milestones: Act1Milestones;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClassroomMember {
  uid: string;
  displayName: string;
  role: UserRole;
  joinCode: string;
  joinedAt?: unknown;
  updatedAt?: unknown;
}

export interface Act1Payload {
  excavatedCells: string[];
  artifactNotes: Record<string, string>;
  proposalArguments: string;
  mayorMessage: string;
  blogHeadline: string;
  blogSummary: string;
  diffusionTeamRole?: string;
  legacyHandoverNote?: string;
}

export interface Act2Payload {
  familyInterview: {
    personName: string;
    relationship: string;
    yesterdayVsToday: string;
    familyTradition: string;
    originsNote: string;
    audioDataUrl?: string;
  };
  circles: {
    c1Intrapersonal: string;
    c2Interpersonal: string;
    c3MiCultura: string;
    c4Canarias: string;
    selfSymbol: string;
  };
  hexagon: {
    centerName: string;
    centerDrawingNote: string;
    portraitDataUrl?: string;
    tab1Value: string;
    tab2Value: string;
    tab3Fear: string;
    tab4Fear: string;
    tab5Capable: string;
    tab6Capable: string;
  };
}

export interface Act3Payload {
  assignedRoleId: string;
  comprehensionAnswer: string;
  bioRoute: {
    originPlace: string;
    stops: string[];
    currentPlace: string;
    chalkColor: string;
    story: string;
  };
  dragoShared: boolean;
}

export interface SubstitutionIdea {
  id: string;
  traditionalUse: string;
  modernReplacement: string;
  space: 'hogar' | 'aula';
}

export interface Act4Payload {
  artisanQuestions: string;
  artisanReflection: string;
  substitutions: SubstitutionIdea[];
  basketJournal: {
    plannedUse: string;
    difficulty: string;
    proudMoment: string;
  };
}

export interface Act5Payload {
  familyCantar: {
    sourceRelative: string;
    lines: [string, string, string, string];
    interpretation: string;
    audioDataUrl?: string;
  };
  ownCantar: {
    title: string;
    rhymeScheme: 'ABCB' | 'ABAB';
    lines: [string, string, string, string];
    handPracticed: boolean;
    audioDataUrl?: string;
  };
}

export interface Act6Payload {
  beforeItems: string[];
  afterItems: string[];
  beforeImageDataUrl?: string;
  afterImageDataUrl?: string;
  linkedCantarTitle?: string;
  linkedCantarLines?: string[];
  linkedCantarAudioUrl?: string;
  reflectionChange: string;
  manifestoCommitment: string;
  manifestoWish: string;
}

export type ActivityPayload =
  | Act1Payload
  | Act2Payload
  | Act3Payload
  | Act4Payload
  | Act5Payload
  | Act6Payload
  | Record<string, unknown>;

export interface StudentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  activityId: ActivityId;
  status: 'draft' | 'completed';
  visibility: 'private' | 'classroom';
  summary: string;
  payload: Record<string, unknown>;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ShowcaseItem {
  id: string;
  authorId: string;
  authorName: string;
  category: ShowcaseCategory;
  title: string;
  body: string;
  metadata: Record<string, unknown>;
  teacherCulturalNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EvaluationRecord {
  id: string;
  agentType: EvaluationAgent;
  activityId: ActivityId;
  evaluatorId: string;
  evaluatorName: string;
  targetStudentId: string;
  targetStudentName: string;
  targetShowcaseId: string;
  scores: Record<string, number | boolean | string>;
  comment: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeacherNote {
  id: string;
  authorId: string;
  noteType: 'anecdotico' | 'diario';
  activityId: ActivityId | 'general';
  studentId: string;
  studentName: string;
  sessionNumber: number;
  content: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
