import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_SHOWCASE_ITEMS } from '../data/curriculum';
import type {
  Act1Milestones,
  ActivityId,
  Classroom,
  ClassroomMember,
  EvaluationAgent,
  EvaluationRecord,
  InstitutionId,
  ScientificImageRecord,
  ScientificThematicArea,
  ShowcaseCategory,
  ShowcaseItem,
  StudentSubmission,
  TeacherNote,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'pensando_canarias_local_v1';
const VALID_ACTIVITIES: ActivityId[] = ['act1', 'act2', 'act3', 'act4', 'act5', 'act6'];
const VALID_INSTITUTIONS: InstitutionId[] = [
  'museo_canario',
  'cueva_pintada',
  'muna',
  'fedac',
  'ulpgc_mdc',
  'ull_riull',
  'antonio_padron',
  'otra',
];
const VALID_THEMATIC_AREAS: ScientificThematicArea[] = [
  'arqueologia',
  'fotografia_historica',
  'oficios_etnografia',
  'agua_territorio',
  'oralidad_arte',
];

export interface ToastMessage {
  id: number;
  tone: 'success' | 'error' | 'info';
  text: string;
}

interface LocalClassroomState {
  classroom: Classroom;
  members: ClassroomMember[];
  submissions: StudentSubmission[];
  showcaseItems: ShowcaseItem[];
  evaluations: EvaluationRecord[];
  teacherNotes: TeacherNote[];
  customArchiveItems: ScientificImageRecord[];
  activeStudentId: string;
  viewMode: 'student' | 'teacher';
}

function isSafeMediaDataUrl(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  return /^data:(image\/(png|jpeg|jpg|webp|gif)|audio\/(webm|ogg|mp4|mpeg|wav|x-m4a|mp3))(;[a-z0-9.=+-]+)*;base64,[a-zA-Z0-9+/=]+$/i.test(
    val
  );
}

function hashTeacherPin(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(0, 8);
  if (!clean) return '';
  const salted = `pc_sa1_pin::${clean}::canarias_6p`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `pin_v1_${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

function isSafeHttpUrl(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  return /^https:\/\/[^\s<>"']+$/i.test(val.trim());
}

function sanitizeImageOrHttpUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  if (isSafeMediaDataUrl(val)) return val;
  if (isSafeHttpUrl(val)) return val.trim();
  return '';
}

function sanitizeMediaFields(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k.endsWith('DataUrl') || k.endsWith('AudioUrl')) {
      out[k] = isSafeMediaDataUrl(v) ? v : undefined;
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      out[k] = sanitizeMediaFields(v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function sanitizeCustomArchiveItem(raw: unknown, idx: number): ScientificImageRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Partial<ScientificImageRecord>;
  const imageUrl = sanitizeImageOrHttpUrl(item.imageUrl);
  if (!imageUrl || typeof item.title !== 'string' || !item.title.trim()) return null;

  const instId: InstitutionId = VALID_INSTITUTIONS.includes(item.institutionId as InstitutionId)
    ? (item.institutionId as InstitutionId)
    : 'otra';

  const actIds = Array.isArray(item.activityIds)
    ? item.activityIds.filter((a): a is ActivityId => VALID_ACTIVITIES.includes(a as ActivityId))
    : [];

  return {
    id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `doc_img_${idx}`,
    figureCode:
      typeof item.figureCode === 'string' && item.figureCode.trim()
        ? item.figureCode.trim().slice(0, 24)
        : `DOC. ${String(idx + 1).padStart(2, '0')}`,
    title: item.title.trim().slice(0, 140),
    institutionId: instId,
    institutionName:
      typeof item.institutionName === 'string' && item.institutionName.trim()
        ? item.institutionName.trim().slice(0, 120)
        : 'Fondo aportado por el docente',
    photographicSource:
      typeof item.photographicSource === 'string' && item.photographicSource.trim()
        ? item.photographicSource.trim().slice(0, 140)
        : 'Imagen subida localmente por el docente',
    sourceRelation: 'lamina_docente',
    thematicArea: VALID_THEMATIC_AREAS.includes(item.thematicArea as ScientificThematicArea)
      ? (item.thematicArea as ScientificThematicArea)
      : undefined,
    archivalFund:
      typeof item.archivalFund === 'string' ? item.archivalFund.trim().slice(0, 140) : '',
    materialTechnique:
      typeof item.materialTechnique === 'string'
        ? item.materialTechnique.trim().slice(0, 160)
        : '',
    collectionName:
      typeof item.collectionName === 'string' ? item.collectionName.trim().slice(0, 140) : '',
    accessionRef:
      typeof item.accessionRef === 'string' ? item.accessionRef.trim().slice(0, 80) : '',
    island: typeof item.island === 'string' ? item.island.trim().slice(0, 60) : 'Canarias',
    locality: typeof item.locality === 'string' ? item.locality.trim().slice(0, 80) : '',
    dating: typeof item.dating === 'string' ? item.dating.trim().slice(0, 80) : '',
    sourceType: 'lamina_docente',
    authorCredit:
      typeof item.authorCredit === 'string' ? item.authorCredit.trim().slice(0, 140) : '',
    license:
      typeof item.license === 'string' && item.license.trim()
        ? item.license.trim().slice(0, 120)
        : 'Uso educativo en aula (cita institucional)',
    imageUrl,
    catalogUrl:
      typeof item.catalogUrl === 'string' && isSafeHttpUrl(item.catalogUrl)
        ? item.catalogUrl.trim()
        : '',
    activityIds: actIds.length > 0 ? actIds : ['act1'],
    studentCaption:
      typeof item.studentCaption === 'string' ? item.studentCaption.trim().slice(0, 320) : '',
    studentConnection:
      typeof item.studentConnection === 'string'
        ? item.studentConnection.trim().slice(0, 260)
        : '',
    scientificContext:
      typeof item.scientificContext === 'string'
        ? item.scientificContext.trim().slice(0, 900)
        : '',
    isCustom: true,
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
  };
}

function createInitialState(): LocalClassroomState {
  const now = new Date().toISOString();
  const classroom: Classroom = {
    id: 'aula_local_6a',
    name: '6º A · Pensando Canarias',
    schoolName: 'CEIP de Canarias',
    courseLabel: 'Tercer ciclo · 6º curso',
    joinCode: 'LOCAL',
    teacherId: 'teacher_local',
    teacherName: 'Docente de aula',
    teacherPin: '',
    teacherPinHash: '',
    act1Milestones: {
      reunionInicial: true,
      excavacion: true,
      negociacionConstructora: false,
      visitaAyuntamiento: false,
      placaCuevaPintada: false,
    },
    createdAt: now,
    updatedAt: now,
  };

  const members: ClassroomMember[] = [
    {
      uid: 'stu_aday',
      displayName: 'Aday',
      role: 'student',
      joinCode: 'LOCAL',
      joinedAt: now,
      updatedAt: now,
    },
    {
      uid: 'stu_naira',
      displayName: 'Naira',
      role: 'student',
      joinCode: 'LOCAL',
      joinedAt: now,
      updatedAt: now,
    },
    {
      uid: 'stu_samira',
      displayName: 'Samira',
      role: 'student',
      joinCode: 'LOCAL',
      joinedAt: now,
      updatedAt: now,
    },
    {
      uid: 'stu_yeray',
      displayName: 'Yeray',
      role: 'student',
      joinCode: 'LOCAL',
      joinedAt: now,
      updatedAt: now,
    },
  ];

  return {
    classroom,
    members,
    submissions: [],
    showcaseItems: DEMO_SHOWCASE_ITEMS,
    evaluations: [],
    teacherNotes: [],
    customArchiveItems: [],
    activeStudentId: 'stu_aday',
    viewMode: 'student',
  };
}

function validateAndHydrateState(raw: unknown): LocalClassroomState {
  const fallback = createInitialState();
  if (!raw || typeof raw !== 'object') return fallback;
  const parsed = raw as Partial<LocalClassroomState>;

  const rawClassroom =
    parsed.classroom && typeof parsed.classroom === 'object' ? parsed.classroom : fallback.classroom;

  const cleanPinHash =
    typeof rawClassroom.teacherPinHash === 'string' &&
    /^pin_v1_[0-9a-f]{16}$/.test(rawClassroom.teacherPinHash)
      ? rawClassroom.teacherPinHash
      : typeof rawClassroom.teacherPin === 'string' && /^\d{4,8}$/.test(rawClassroom.teacherPin)
      ? hashTeacherPin(rawClassroom.teacherPin)
      : '';

  const classroom: Classroom = {
    id: typeof rawClassroom.id === 'string' && rawClassroom.id ? rawClassroom.id : fallback.classroom.id,
    name:
      typeof rawClassroom.name === 'string' && rawClassroom.name.trim()
        ? rawClassroom.name.trim().slice(0, 120)
        : fallback.classroom.name,
    schoolName:
      typeof rawClassroom.schoolName === 'string'
        ? rawClassroom.schoolName.trim().slice(0, 140)
        : fallback.classroom.schoolName,
    courseLabel:
      typeof rawClassroom.courseLabel === 'string' && rawClassroom.courseLabel.trim()
        ? rawClassroom.courseLabel.trim().slice(0, 80)
        : fallback.classroom.courseLabel,
    joinCode: 'LOCAL',
    teacherId: fallback.classroom.teacherId,
    teacherName:
      typeof rawClassroom.teacherName === 'string' && rawClassroom.teacherName.trim()
        ? rawClassroom.teacherName.trim().slice(0, 80)
        : fallback.classroom.teacherName,
    teacherPin: '',
    teacherPinHash: cleanPinHash,
    act1Milestones: {
      reunionInicial: Boolean(rawClassroom.act1Milestones?.reunionInicial),
      excavacion: Boolean(rawClassroom.act1Milestones?.excavacion),
      negociacionConstructora: Boolean(rawClassroom.act1Milestones?.negociacionConstructora),
      visitaAyuntamiento: Boolean(rawClassroom.act1Milestones?.visitaAyuntamiento),
      placaCuevaPintada: Boolean(rawClassroom.act1Milestones?.placaCuevaPintada),
    },
    createdAt: rawClassroom.createdAt || fallback.classroom.createdAt,
    updatedAt: rawClassroom.updatedAt || fallback.classroom.updatedAt,
  };

  const members: ClassroomMember[] =
    Array.isArray(parsed.members) && parsed.members.length > 0
      ? parsed.members
          .filter(
            (m): m is ClassroomMember =>
              Boolean(m && typeof m === 'object' && typeof m.uid === 'string' && typeof m.displayName === 'string')
          )
          .map((m) => ({
            uid: m.uid.slice(0, 60),
            displayName: m.displayName.trim().slice(0, 80) || 'Estudiante',
            role: 'student' as const,
            joinCode: 'LOCAL',
            joinedAt: m.joinedAt,
            updatedAt: m.updatedAt,
          }))
      : fallback.members;

  const safeMembers = members.length > 0 ? members : fallback.members;

  const submissions: StudentSubmission[] = Array.isArray(parsed.submissions)
    ? parsed.submissions
        .filter(
          (s): s is StudentSubmission =>
            Boolean(
              s &&
                typeof s === 'object' &&
                typeof s.id === 'string' &&
                typeof s.studentId === 'string' &&
                VALID_ACTIVITIES.includes(s.activityId)
            )
        )
        .map((s) => ({
          ...s,
          studentName: typeof s.studentName === 'string' ? s.studentName.slice(0, 80) : 'Estudiante',
          status: s.status === 'completed' ? 'completed' : 'draft',
          visibility: s.visibility === 'classroom' ? 'classroom' : 'private',
          summary: typeof s.summary === 'string' ? s.summary.slice(0, 500) : '',
          payload:
            s.payload && typeof s.payload === 'object'
              ? sanitizeMediaFields(s.payload as Record<string, unknown>)
              : {},
        }))
    : [];

  const showcaseItems: ShowcaseItem[] = Array.isArray(parsed.showcaseItems)
    ? parsed.showcaseItems
        .filter(
          (i): i is ShowcaseItem =>
            Boolean(i && typeof i === 'object' && typeof i.id === 'string' && typeof i.category === 'string')
        )
        .map((i) => ({
          ...i,
          authorName: typeof i.authorName === 'string' ? i.authorName.slice(0, 80) : 'Alumnado',
          title: typeof i.title === 'string' ? i.title.slice(0, 160) : 'Aportación',
          body: typeof i.body === 'string' ? i.body.slice(0, 2000) : '',
          metadata:
            i.metadata && typeof i.metadata === 'object'
              ? sanitizeMediaFields(i.metadata as Record<string, unknown>)
              : {},
          teacherCulturalNote:
            typeof i.teacherCulturalNote === 'string' ? i.teacherCulturalNote.slice(0, 1000) : '',
        }))
    : fallback.showcaseItems;

  const evaluations: EvaluationRecord[] = Array.isArray(parsed.evaluations)
    ? parsed.evaluations.filter(
        (e): e is EvaluationRecord =>
          Boolean(
            e &&
              typeof e === 'object' &&
              typeof e.id === 'string' &&
              VALID_ACTIVITIES.includes(e.activityId)
          )
      )
    : [];

  const teacherNotes: TeacherNote[] = Array.isArray(parsed.teacherNotes)
    ? parsed.teacherNotes.filter(
        (n): n is TeacherNote =>
          Boolean(n && typeof n === 'object' && typeof n.id === 'string' && typeof n.content === 'string')
      )
    : [];

  const customArchiveItems: ScientificImageRecord[] = Array.isArray(parsed.customArchiveItems)
    ? parsed.customArchiveItems
        .map((item, idx) => sanitizeCustomArchiveItem(item, idx))
        .filter((x): x is ScientificImageRecord => x !== null)
    : [];

  const activeStudentId =
    typeof parsed.activeStudentId === 'string' &&
    safeMembers.some((m) => m.uid === parsed.activeStudentId)
      ? parsed.activeStudentId
      : safeMembers[0].uid;

  return {
    classroom,
    members: safeMembers,
    submissions,
    showcaseItems,
    evaluations,
    teacherNotes,
    customArchiveItems,
    activeStudentId,
    // Si hay PIN docente configurado, nunca arrancar en modo docente desbloqueado
    viewMode: parsed.viewMode === 'teacher' && !cleanPinHash ? 'teacher' : 'student',
  };
}

function loadState(): LocalClassroomState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return validateAndHydrateState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

interface LocalUser {
  uid: string;
  displayName: string;
}

interface AppContextValue {
  user: LocalUser;
  profile: UserProfile;
  isTeacherAccount: boolean;
  viewMode: 'student' | 'teacher';
  hasTeacherPin: boolean;
  teacherUnlocked: boolean;
  storageBytes: number;
  storageWarning: string | null;
  setViewMode: (mode: 'student' | 'teacher') => void;
  unlockTeacherMode: (pin: string) => boolean;
  lockTeacherMode: () => void;
  setTeacherPin: (pin: string) => void;
  classroom: Classroom;
  members: ClassroomMember[];
  submissions: StudentSubmission[];
  mySubmissionsMap: Partial<Record<ActivityId, StudentSubmission>>;
  showcaseItems: ShowcaseItem[];
  evaluations: EvaluationRecord[];
  teacherNotes: TeacherNote[];
  customArchiveItems: ScientificImageRecord[];
  toast: ToastMessage | null;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  selectStudentProfile: (uid: string) => void;
  addStudentMember: (displayName: string) => void;
  removeStudentMember: (uid: string) => void;
  updateClassroomInfo: (params: {
    name: string;
    schoolName: string;
    courseLabel: string;
    teacherName: string;
  }) => void;
  saveSubmission: (params: {
    activityId: ActivityId;
    status: 'draft' | 'completed';
    visibility: 'private' | 'classroom';
    summary: string;
    payload: Record<string, unknown>;
  }) => Promise<void>;
  publishShowcase: (params: {
    itemId?: string;
    category: ShowcaseCategory;
    title: string;
    body: string;
    metadata?: Record<string, unknown>;
    isUpdate?: boolean;
  }) => Promise<string | null>;
  deleteShowcase: (itemId: string) => Promise<void>;
  addCulturalNote: (itemId: string, note: string) => Promise<void>;
  saveEvaluation: (params: {
    evalId?: string;
    agentType: EvaluationAgent;
    activityId: ActivityId;
    targetStudentId: string;
    targetStudentName: string;
    targetShowcaseId?: string;
    scores: Record<string, number | boolean | string>;
    comment: string;
    existsAlready?: boolean;
  }) => Promise<void>;
  saveTeacherNote: (params: {
    noteType: 'anecdotico' | 'diario';
    activityId: ActivityId | 'general';
    studentId: string;
    studentName: string;
    sessionNumber: number;
    content: string;
  }) => Promise<void>;
  removeTeacherNote: (noteId: string) => Promise<void>;
  updateAct1Milestones: (milestones: Act1Milestones) => Promise<void>;
  addCustomArchiveItem: (
    item: Omit<ScientificImageRecord, 'id' | 'figureCode' | 'sourceType' | 'isCustom' | 'createdAt'>
  ) => void;
  removeCustomArchiveItem: (itemId: string) => void;
  exportBackupJson: () => void;
  importBackupJson: (jsonText: string) => void;
  resetLocalData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LocalClassroomState>(() => loadState());
  const [teacherUnlocked, setTeacherUnlocked] = useState<boolean>(
    () => !state.classroom.teacherPinHash
  );
  const [storageBytes, setStorageBytes] = useState<number>(0);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const hasTeacherPin = Boolean(state.classroom.teacherPinHash);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(state);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      const sizeBytes = new Blob([serialized]).size;
      setStorageBytes(sizeBytes);
      if (sizeBytes > 3_800_000) {
        setStorageWarning(
          'El almacenamiento local está cerca del límite del navegador (~5 MB). Descarga una copia de seguridad JSON desde el Panel Docente.'
        );
      } else {
        setStorageWarning(null);
      }
    } catch {
      setStorageWarning(
        'No se pudieron guardar los últimos cambios por límite de espacio en este navegador. Exporta una copia JSON y elimina audios o láminas pesadas.'
      );
    }
  }, [state]);

  // Sincronización entre pestañas del mismo navegador
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const synced = validateAndHydrateState(JSON.parse(e.newValue));
          setState(synced);
        } catch {
          // Ignorar valores corruptos externos
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, tone, text });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3400);
  }, []);

  const activeMember = useMemo(() => {
    return (
      state.members.find((m) => m.uid === state.activeStudentId) ||
      state.members[0] || {
        uid: 'stu_local',
        displayName: 'Estudiante',
        role: 'student' as const,
        joinCode: 'LOCAL',
      }
    );
  }, [state.members, state.activeStudentId]);

  const isTeacherAccount = state.viewMode === 'teacher' && (!hasTeacherPin || teacherUnlocked);

  const user: LocalUser = useMemo(
    () =>
      isTeacherAccount
        ? { uid: state.classroom.teacherId, displayName: state.classroom.teacherName }
        : { uid: activeMember.uid, displayName: activeMember.displayName },
    [isTeacherAccount, state.classroom.teacherId, state.classroom.teacherName, activeMember]
  );

  const profile: UserProfile = useMemo(
    () => ({
      uid: user.uid,
      displayName: user.displayName,
      role: isTeacherAccount ? 'teacher' : 'student',
      activeClassId: state.classroom.id,
    }),
    [user, isTeacherAccount, state.classroom.id]
  );

  const mySubmissionsMap = useMemo(() => {
    const map: Partial<Record<ActivityId, StudentSubmission>> = {};
    for (const sub of state.submissions) {
      if (sub.studentId === user.uid) {
        map[sub.activityId] = sub;
      }
    }
    return map;
  }, [state.submissions, user.uid]);

  const setViewMode = useCallback(
    (mode: 'student' | 'teacher') => {
      if (mode === 'teacher' && hasTeacherPin && !teacherUnlocked) {
        return;
      }
      setState((prev) => ({ ...prev, viewMode: mode }));
    },
    [hasTeacherPin, teacherUnlocked]
  );

  const unlockTeacherMode = useCallback(
    (pin: string): boolean => {
      const clean = pin.trim();
      const storedHash = state.classroom.teacherPinHash;
      if (!storedHash || hashTeacherPin(clean) === storedHash) {
        setTeacherUnlocked(true);
        setState((prev) => ({ ...prev, viewMode: 'teacher' }));
        notify('Panel Docente desbloqueado.');
        return true;
      }
      notify('El PIN docente no coincide.', 'error');
      return false;
    },
    [state.classroom.teacherPinHash, notify]
  );

  const lockTeacherMode = useCallback(() => {
    setTeacherUnlocked(false);
    setState((prev) => ({ ...prev, viewMode: 'student' }));
    notify('Panel Docente bloqueado. Has vuelto a la vista de alumnado.', 'info');
  }, [notify]);

  const setTeacherPin = useCallback(
    (pin: string) => {
      const digits = pin.replace(/\D/g, '').slice(0, 8);
      if (digits.length > 0 && digits.length < 4) {
        notify('El PIN debe tener entre 4 y 8 dígitos (o dejarse vacío para desactivarlo).', 'error');
        return;
      }
      setState((prev) => ({
        ...prev,
        classroom: {
          ...prev.classroom,
          teacherPin: '',
          teacherPinHash: digits ? hashTeacherPin(digits) : '',
          updatedAt: new Date().toISOString(),
        },
      }));
      setTeacherUnlocked(true);
      notify(
        digits
          ? 'PIN docente activado (almacenado con hash local y excluido de copias JSON).'
          : 'PIN docente desactivado.'
      );
    },
    [notify]
  );

  const selectStudentProfile = useCallback(
    (uid: string) => {
      const found = state.members.find((m) => m.uid === uid);
      if (!found) return;
      setState((prev) => ({ ...prev, activeStudentId: uid, viewMode: 'student' }));
      notify(`Trabajando como ${found.displayName}.`, 'info');
    },
    [state.members, notify]
  );

  const addStudentMember = useCallback(
    (displayName: string) => {
      const clean = displayName.trim().slice(0, 80);
      if (!clean) return;
      const uid = `stu_${Date.now().toString(36)}`;
      const now = new Date().toISOString();
      const member: ClassroomMember = {
        uid,
        displayName: clean,
        role: 'student',
        joinCode: 'LOCAL',
        joinedAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        members: [...prev.members, member],
        activeStudentId: uid,
      }));
      notify(`Estudiante «${clean}» añadido al aula.`);
    },
    [notify]
  );

  const removeStudentMember = useCallback(
    (uid: string) => {
      setState((prev) => {
        if (prev.members.length <= 1) return prev;
        const remaining = prev.members.filter((m) => m.uid !== uid);
        return {
          ...prev,
          members: remaining,
          submissions: prev.submissions.filter((s) => s.studentId !== uid),
          showcaseItems: prev.showcaseItems.filter((i) => i.authorId !== uid),
          evaluations: prev.evaluations.filter(
            (e) => e.targetStudentId !== uid && e.evaluatorId !== uid
          ),
          teacherNotes: prev.teacherNotes.filter((n) => n.studentId !== uid),
          activeStudentId:
            prev.activeStudentId === uid ? remaining[0].uid : prev.activeStudentId,
        };
      });
      notify('Estudiante y sus registros locales retirados de la lista.', 'info');
    },
    [notify]
  );

  const updateClassroomInfo = useCallback(
    (params: { name: string; schoolName: string; courseLabel: string; teacherName: string }) => {
      setState((prev) => ({
        ...prev,
        classroom: {
          ...prev.classroom,
          name: params.name.trim() || prev.classroom.name,
          schoolName: params.schoolName.trim(),
          courseLabel: params.courseLabel.trim() || prev.classroom.courseLabel,
          teacherName: params.teacherName.trim() || prev.classroom.teacherName,
          updatedAt: new Date().toISOString(),
        },
      }));
      notify('Datos del aula actualizados.');
    },
    [notify]
  );

  const saveSubmission = useCallback(
    async (params: {
      activityId: ActivityId;
      status: 'draft' | 'completed';
      visibility: 'private' | 'classroom';
      summary: string;
      payload: Record<string, unknown>;
    }) => {
      const now = new Date().toISOString();
      const subId = `${user.uid}_${params.activityId}`;
      setState((prev) => {
        const exists = prev.submissions.some((s) => s.id === subId);
        const updatedSub: StudentSubmission = {
          id: subId,
          studentId: user.uid,
          studentName: user.displayName,
          activityId: params.activityId,
          status: params.status,
          visibility: params.visibility,
          summary: params.summary.slice(0, 500),
          payload: sanitizeMediaFields(params.payload),
          createdAt: exists
            ? prev.submissions.find((s) => s.id === subId)?.createdAt || now
            : now,
          updatedAt: now,
        };
        return {
          ...prev,
          submissions: exists
            ? prev.submissions.map((s) => (s.id === subId ? updatedSub : s))
            : [updatedSub, ...prev.submissions],
        };
      });
      notify(
        params.status === 'completed'
          ? 'Actividad guardada y marcada como completada.'
          : 'Borrador guardado en este dispositivo.'
      );
    },
    [user, notify]
  );

  const publishShowcase = useCallback(
    async (params: {
      itemId?: string;
      category: ShowcaseCategory;
      title: string;
      body: string;
      metadata?: Record<string, unknown>;
      isUpdate?: boolean;
    }): Promise<string | null> => {
      const now = new Date().toISOString();
      const id =
        params.itemId || `${params.category}_${user.uid.slice(0, 8)}_${Date.now().toString(36)}`;

      setState((prev) => {
        const existing = prev.showcaseItems.find((i) => i.id === id);
        const nextItem: ShowcaseItem = {
          id,
          authorId: existing?.authorId || user.uid,
          authorName: user.displayName,
          category: params.category,
          title: params.title.trim().slice(0, 160) || 'Aportación de clase',
          body: params.body.trim().slice(0, 2000),
          metadata: sanitizeMediaFields(params.metadata || {}),
          teacherCulturalNote: existing?.teacherCulturalNote || '',
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        return {
          ...prev,
          showcaseItems: existing
            ? prev.showcaseItems.map((i) => (i.id === id ? nextItem : i))
            : [nextItem, ...prev.showcaseItems],
        };
      });
      notify('Publicado en el espacio colectivo del aula.');
      return id;
    },
    [user, notify]
  );

  const deleteShowcase = useCallback(
    async (itemId: string) => {
      setState((prev) => ({
        ...prev,
        showcaseItems: prev.showcaseItems.filter((i) => i.id !== itemId),
      }));
      notify('Publicación retirada del mural.', 'info');
    },
    [notify]
  );

  const addCulturalNote = useCallback(
    async (itemId: string, note: string) => {
      setState((prev) => ({
        ...prev,
        showcaseItems: prev.showcaseItems.map((i) =>
          i.id === itemId
            ? {
                ...i,
                teacherCulturalNote: note.trim().slice(0, 1000),
                updatedAt: new Date().toISOString(),
              }
            : i
        ),
      }));
      notify('Aporte cultural docente guardado.');
    },
    [notify]
  );

  const saveEvaluation = useCallback(
    async (params: {
      evalId?: string;
      agentType: EvaluationAgent;
      activityId: ActivityId;
      targetStudentId: string;
      targetStudentName: string;
      targetShowcaseId?: string;
      scores: Record<string, number | boolean | string>;
      comment: string;
      existsAlready?: boolean;
    }) => {
      const now = new Date().toISOString();
      const id =
        params.evalId ||
        `${params.agentType}_${params.activityId}_${params.targetStudentId}_${Date.now().toString(36)}`;

      setState((prev) => {
        const existing = prev.evaluations.find((e) => e.id === id);
        const record: EvaluationRecord = {
          id,
          agentType: params.agentType,
          activityId: params.activityId,
          evaluatorId: user.uid,
          evaluatorName: user.displayName,
          targetStudentId: params.targetStudentId,
          targetStudentName: params.targetStudentName,
          targetShowcaseId: params.targetShowcaseId || '',
          scores: params.scores,
          comment: params.comment.trim().slice(0, 1200),
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        return {
          ...prev,
          evaluations: existing
            ? prev.evaluations.map((e) => (e.id === id ? record : e))
            : [record, ...prev.evaluations],
        };
      });

      const label =
        params.agentType === 'self'
          ? 'Autoevaluación guardada.'
          : params.agentType === 'peer'
          ? 'Coevaluación enviada.'
          : 'Evaluación docente registrada.';
      notify(label);
    },
    [user, notify]
  );

  const saveTeacherNote = useCallback(
    async (params: {
      noteType: 'anecdotico' | 'diario';
      activityId: ActivityId | 'general';
      studentId: string;
      studentName: string;
      sessionNumber: number;
      content: string;
    }) => {
      const now = new Date().toISOString();
      const note: TeacherNote = {
        id: `note_${params.noteType}_${Date.now().toString(36)}`,
        authorId: state.classroom.teacherId,
        noteType: params.noteType,
        activityId: params.activityId,
        studentId: params.studentId,
        studentName: params.studentName,
        sessionNumber: Math.max(0, Math.min(15, Number(params.sessionNumber) || 0)),
        content: params.content.trim().slice(0, 2000),
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        teacherNotes: [note, ...prev.teacherNotes],
      }));
      notify(
        params.noteType === 'anecdotico'
          ? 'Entrada añadida al registro anecdótico.'
          : 'Nota guardada en el diario del profesorado.'
      );
    },
    [state.classroom.teacherId, notify]
  );

  const removeTeacherNote = useCallback(
    async (noteId: string) => {
      setState((prev) => ({
        ...prev,
        teacherNotes: prev.teacherNotes.filter((n) => n.id !== noteId),
      }));
      notify('Anotación eliminada.', 'info');
    },
    [notify]
  );

  const updateAct1Milestones = useCallback(
    async (milestones: Act1Milestones) => {
      setState((prev) => ({
        ...prev,
        classroom: {
          ...prev.classroom,
          act1Milestones: milestones,
          updatedAt: new Date().toISOString(),
        },
      }));
      notify('Hitos colectivos de la Actividad 1 actualizados.');
    },
    [notify]
  );

  const addCustomArchiveItem = useCallback(
    (
      item: Omit<
        ScientificImageRecord,
        'id' | 'figureCode' | 'sourceType' | 'isCustom' | 'createdAt'
      >
    ) => {
      const cleanImage = sanitizeImageOrHttpUrl(item.imageUrl);
      if (!cleanImage || !item.title.trim()) {
        notify('Añade un título y una imagen válida para guardar la lámina.', 'error');
        return;
      }

      setState((prev) => {
        const maxNum = prev.customArchiveItems.reduce((acc, existing) => {
          const match = existing.figureCode.match(/(\d+)/);
          const num = match ? parseInt(match[1], 10) : 0;
          return Number.isFinite(num) ? Math.max(acc, num) : acc;
        }, 0);
        const nextIdx = maxNum + 1;
        const record: ScientificImageRecord = {
          ...item,
          id: `doc_img_${Date.now().toString(36)}`,
          figureCode: `DOC. ${String(nextIdx).padStart(2, '0')}`,
          title: item.title.trim().slice(0, 140),
          institutionName: item.institutionName.trim().slice(0, 120) || 'Institución insular',
          photographicSource:
            item.photographicSource?.trim().slice(0, 140) ||
            'Imagen subida localmente por el docente',
          sourceRelation: 'lamina_docente',
          thematicArea: VALID_THEMATIC_AREAS.includes(item.thematicArea as ScientificThematicArea)
            ? item.thematicArea
            : undefined,
          archivalFund: item.archivalFund?.trim().slice(0, 140) || '',
          materialTechnique: item.materialTechnique?.trim().slice(0, 160) || '',
          collectionName: item.collectionName.trim().slice(0, 140),
          accessionRef: item.accessionRef.trim().slice(0, 80),
          island: item.island.trim().slice(0, 60) || 'Canarias',
          locality: item.locality.trim().slice(0, 80),
          dating: item.dating.trim().slice(0, 80),
          sourceType: 'lamina_docente',
          authorCredit: item.authorCredit.trim().slice(0, 140),
          license: item.license.trim().slice(0, 120) || 'Uso educativo en aula',
          imageUrl: cleanImage,
          catalogUrl: isSafeHttpUrl(item.catalogUrl) ? item.catalogUrl.trim() : '',
          activityIds: item.activityIds.length > 0 ? item.activityIds : ['act1'],
          studentCaption: item.studentCaption.trim().slice(0, 320),
          studentConnection: item.studentConnection.trim().slice(0, 260),
          scientificContext: item.scientificContext.trim().slice(0, 900),
          isCustom: true,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          customArchiveItems: [record, ...prev.customArchiveItems],
        };
      });
      notify('Lámina científica añadida a la Fototeca y a los talleres seleccionados.');
    },
    [notify]
  );

  const removeCustomArchiveItem = useCallback(
    (itemId: string) => {
      setState((prev) => ({
        ...prev,
        customArchiveItems: prev.customArchiveItems.filter((item) => item.id !== itemId),
      }));
      notify('Lámina docente retirada de la Fototeca.', 'info');
    },
    [notify]
  );

  const exportBackupJson = useCallback(() => {
    const sanitizedForExport: LocalClassroomState = {
      ...state,
      classroom: {
        ...state.classroom,
        teacherPin: '',
        teacherPinHash: '',
      },
    };
    const blob = new Blob([JSON.stringify(sanitizedForExport, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pensando-canarias-aula-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Copia de seguridad del aula descargada en JSON (sin PIN docente).');
  }, [state, notify]);

  const importBackupJson = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText);
        if (!parsed || typeof parsed !== 'object' || !parsed.classroom) {
          throw new Error('Archivo no válido');
        }
        const hydrated = validateAndHydrateState(parsed);
        setState(hydrated);
        setTeacherUnlocked(!hydrated.classroom.teacherPinHash);
        notify('Datos del aula importados y validados correctamente.');
      } catch {
        notify('El archivo seleccionado no es una copia válida de Pensando Canarias.', 'error');
      }
    },
    [notify]
  );

  const resetLocalData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    setTeacherUnlocked(true);
    notify('Datos del aula restablecidos al estado inicial.', 'info');
  }, [notify]);

  const value: AppContextValue = {
    user,
    profile,
    isTeacherAccount,
    viewMode: isTeacherAccount ? 'teacher' : 'student',
    hasTeacherPin,
    teacherUnlocked,
    storageBytes,
    storageWarning,
    setViewMode,
    unlockTeacherMode,
    lockTeacherMode,
    setTeacherPin,
    classroom: state.classroom,
    members: state.members,
    submissions: state.submissions,
    mySubmissionsMap,
    showcaseItems: state.showcaseItems,
    evaluations: state.evaluations,
    teacherNotes: state.teacherNotes,
    customArchiveItems: state.customArchiveItems,
    toast,
    notify,
    selectStudentProfile,
    addStudentMember,
    removeStudentMember,
    updateClassroomInfo,
    saveSubmission,
    publishShowcase,
    deleteShowcase,
    addCulturalNote,
    saveEvaluation,
    saveTeacherNote,
    removeTeacherNote,
    updateAct1Milestones,
    addCustomArchiveItem,
    removeCustomArchiveItem,
    exportBackupJson,
    importBackupJson,
    resetLocalData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
