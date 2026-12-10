import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Check,
  ClipboardCheck,
  Download,
  FileText,
  HardDrive,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Shield,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ACTIVITIES,
  BASIC_KNOWLEDGE_BLOCKS,
  CURRICULAR_COMPETENCIES,
  CURRICULAR_CRITERIA,
  SA_METADATA,
} from '../data/curriculum';
import type { ActivityId } from '../types';
import { SubmissionReadableView } from './SubmissionReadableView';

type TeacherTab = 'progreso' | 'rubricas' | 'criterios' | 'diario' | 'curriculo' | 'aula';

function averageScore(scores: Record<string, number | boolean | string>): number | null {
  const nums = Object.values(scores).filter((v): v is number => typeof v === 'number');
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function csvCell(raw: string): string {
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function TeacherDashboard({
  onOpenBibliography,
}: {
  onOpenBibliography?: () => void;
} = {}) {
  const {
    classroom,
    members,
    submissions,
    evaluations,
    teacherNotes,
    hasTeacherPin,
    storageBytes,
    setTeacherPin,
    lockTeacherMode,
    addStudentMember,
    removeStudentMember,
    updateClassroomInfo,
    saveEvaluation,
    saveTeacherNote,
    removeTeacherNote,
    exportBackupJson,
    importBackupJson,
    resetLocalData,
    notify,
  } = useApp();

  const baseId = useId();
  const [tab, setTab] = useState<TeacherTab>('progreso');
  const [selectedActivityId, setSelectedActivityId] = useState<ActivityId>('act1');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(members[0]?.uid || '');
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({});
  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [savingEval, setSavingEval] = useState(false);

  // Notas docentes (anecdótico / diario)
  const [noteType, setNoteType] = useState<'anecdotico' | 'diario'>('anecdotico');
  const [noteActivity, setNoteActivity] = useState<ActivityId | 'general'>('act1');
  const [noteStudentId, setNoteStudentId] = useState<string>('');
  const [noteSession, setNoteSession] = useState<number>(1);
  const [noteContent, setNoteContent] = useState('');

  // Configuración del aula local + PIN local
  const [className, setClassName] = useState(classroom.name);
  const [schoolName, setSchoolName] = useState(classroom.schoolName);
  const [courseLabel, setCourseLabel] = useState(classroom.courseLabel);
  const [teacherName, setTeacherName] = useState(classroom.teacherName);
  const [pinDraft, setPinDraft] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Resync classroom form inputs whenever classroom changes (e.g., JSON import or reset)
  useEffect(() => {
    setClassName(classroom.name);
    setSchoolName(classroom.schoolName);
    setCourseLabel(classroom.courseLabel);
    setTeacherName(classroom.teacherName);
  }, [classroom.name, classroom.schoolName, classroom.courseLabel, classroom.teacherName]);

  // Keep selectedStudentId valid if a student was removed
  useEffect(() => {
    if (members.length > 0 && !members.some((m) => m.uid === selectedStudentId)) {
      setSelectedStudentId(members[0].uid);
    }
  }, [members, selectedStudentId]);

  const activeActivity =
    ACTIVITIES.find((a) => a.id === selectedActivityId) || ACTIVITIES[0];

  const activeStudent =
    members.find((m) => m.uid === selectedStudentId) || members[0] || null;

  const activeSubmission = useMemo(() => {
    if (!activeStudent) return null;
    return (
      submissions.find(
        (s) => s.studentId === activeStudent.uid && s.activityId === selectedActivityId
      ) || null
    );
  }, [submissions, activeStudent, selectedActivityId]);

  const existingTeacherEval = useMemo(() => {
    if (!activeStudent) return null;
    return (
      evaluations.find(
        (e) =>
          e.agentType === 'teacher' &&
          e.activityId === selectedActivityId &&
          e.targetStudentId === activeStudent.uid
      ) || null
    );
  }, [evaluations, selectedActivityId, activeStudent]);

  // Auto-load saved rubric scores & feedback whenever activity OR student changes (via matrix OR dropdowns)
  useEffect(() => {
    if (existingTeacherEval) {
      const parsed: Record<string, number> = {};
      Object.entries(existingTeacherEval.scores || {}).forEach(([k, v]) => {
        if (typeof v === 'number') parsed[k] = v;
      });
      setRubricScores(parsed);
      setTeacherFeedback(existingTeacherEval.comment || '');
    } else {
      setRubricScores({});
      setTeacherFeedback('');
    }
  }, [existingTeacherEval, selectedActivityId, activeStudent?.uid]);

  const handleLoadStudentForRubric = (uid: string, actId: ActivityId) => {
    setSelectedStudentId(uid);
    setSelectedActivityId(actId);
    setTab('rubricas');
  };

  const allCriteriaSelected = activeActivity.rubric.every(
    (crit) => typeof rubricScores[crit.id] === 'number'
  );

  const handleSaveTeacherEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent || !allCriteriaSelected) return;
    setSavingEval(true);
    try {
      const scores: Record<string, number> = {};
      activeActivity.rubric.forEach((crit) => {
        scores[crit.id] = rubricScores[crit.id];
      });
      await saveEvaluation({
        evalId:
          existingTeacherEval?.id ||
          `teacher_${selectedActivityId}_${activeStudent.uid}`,
        agentType: 'teacher',
        activityId: selectedActivityId,
        targetStudentId: activeStudent.uid,
        targetStudentName: activeStudent.displayName,
        scores,
        comment: teacherFeedback.trim() || 'Evaluación docente registrada.',
        existsAlready: Boolean(existingTeacherEval),
      });
    } finally {
      setSavingEval(false);
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    const target = members.find((m) => m.uid === noteStudentId);
    await saveTeacherNote({
      noteType,
      activityId: noteActivity,
      studentId: target?.uid || '',
      studentName: target?.displayName || 'Grupo clase',
      sessionNumber: noteSession,
      content: noteContent.trim(),
    });
    setNoteContent('');
  };

  const handleSaveClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    updateClassroomInfo({
      name: className,
      schoolName,
      courseLabel,
      teacherName,
    });
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherPin(pinDraft);
    setPinDraft('');
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    addStudentMember(newStudentName);
    setNewStudentName('');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importBackupJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Consolidated LOMLOE criteria & 3-agent triangulation per student
  const criteriaSummaryRows = useMemo(() => {
    return members.map((member) => {
      const studentTeacherEvals = evaluations.filter(
        (ev) => ev.agentType === 'teacher' && ev.targetStudentId === member.uid
      );
      const studentSelfEvals = evaluations.filter(
        (ev) => ev.agentType === 'self' && ev.targetStudentId === member.uid
      );
      const studentPeerEvals = evaluations.filter(
        (ev) => ev.agentType === 'peer' && ev.targetStudentId === member.uid
      );

      const criteriaAverages: Record<string, number | null> = {};
      CURRICULAR_CRITERIA.forEach((cr) => {
        const vals: number[] = [];
        cr.activities.forEach((actId) => {
          const ev = studentTeacherEvals.find((e) => e.activityId === actId);
          if (ev) {
            const avg = averageScore(ev.scores);
            if (avg !== null) vals.push(avg);
          }
        });
        criteriaAverages[cr.code] =
          vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      });

      const selfNums = studentSelfEvals
        .map((e) => averageScore(e.scores))
        .filter((n): n is number => n !== null);
      const peerNums = studentPeerEvals
        .map((e) => Number(e.scores?.valoracionEmpatica))
        .filter((n) => !Number.isNaN(n) && n > 0);
      const teacherNums = studentTeacherEvals
        .map((e) => averageScore(e.scores))
        .filter((n): n is number => n !== null);

      return {
        member,
        criteriaAverages,
        selfAvg: selfNums.length ? selfNums.reduce((a, b) => a + b, 0) / selfNums.length : null,
        selfCount: studentSelfEvals.length,
        peerAvg: peerNums.length ? peerNums.reduce((a, b) => a + b, 0) / peerNums.length : null,
        peerCount: studentPeerEvals.length,
        teacherAvg: teacherNums.length
          ? teacherNums.reduce((a, b) => a + b, 0) / teacherNums.length
          : null,
        teacherCount: studentTeacherEvals.length,
      };
    });
  }, [members, evaluations]);

  const handleExportCriteriaCsv = () => {
    const header = [
      'Estudiante',
      ...CURRICULAR_CRITERIA.map((cr) => `Criterio ${cr.code} (${cr.competency})`),
      'Autoevaluacion (media)',
      'Coevaluacion (media)',
      'Heteroevaluacion (media)',
    ];
    const fmt = (val: number | null) => (val !== null ? val.toFixed(2).replace('.', ',') : '');
    const lines = [
      header.map(csvCell).join(';'),
      ...criteriaSummaryRows.map((row) =>
        [
          row.member.displayName,
          ...CURRICULAR_CRITERIA.map((cr) => fmt(row.criteriaAverages[cr.code])),
          fmt(row.selfAvg),
          fmt(row.peerAvg),
          fmt(row.teacherAvg),
        ]
          .map(csvCell)
          .join(';')
      ),
    ];
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pensando-canarias-criterios-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Informe de criterios LOMLOE exportado en CSV.');
  };

  const storageKb = Math.round(storageBytes / 1024);
  const storageLimitBytes = 5_000_000;
  const storagePct = Math.min(100, Math.round((storageBytes / storageLimitBytes) * 100));

  return (
    <div className="space-y-8">
      {/* Encabezado docente + copia de seguridad local */}
      <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-mono text-[#9A4426]">
            Cuaderno docente · Evaluación continua, LOMLOE y seguimiento DUA
          </p>
          <h2 className="text-2xl font-serif font-medium text-[#1C1917] mt-0.5">
            {classroom.name}
          </h2>
          <p className="text-xs text-[#57534E] mt-1">
            {classroom.courseLabel} · {classroom.schoolName || 'Centro escolar'} ·{' '}
            <span className="tabular-nums">{members.length} estudiantes</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {hasTeacherPin && (
            <button
              type="button"
              onClick={lockTeacherMode}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#9A4426] bg-[#FFF5F2] border border-[#9A4426]/30 rounded-lg hover:bg-[#FCEBE6] cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              Bloquear panel
            </button>
          )}
          <button
            type="button"
            onClick={exportBackupJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar copia JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#E2D9C8] rounded-lg hover:border-[#144E6B] cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Importar copia
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {/* Pestañas internas del Panel Docente */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2ECE2] rounded-lg w-fit no-print">
        {(
          [
            { id: 'progreso', label: 'Matriz de progreso', icon: Users },
            { id: 'rubricas', label: 'Rúbricas', icon: ClipboardCheck },
            { id: 'criterios', label: 'Criterios y 3 agentes', icon: BarChart3 },
            { id: 'diario', label: 'Anecdótico y diario', icon: FileText },
            { id: 'curriculo', label: 'Guía curricular y DUA', icon: BookOpen },
            { id: 'aula', label: 'Aula y PIN', icon: Shield },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: MATRIZ DE PROGRESO */}
      {tab === 'progreso' && (
        <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-xl font-serif font-medium text-[#1C1917]">
                Seguimiento de las seis actividades por estudiante
              </h3>
              <p className="text-xs text-[#57534E] mt-0.5">
                Pulsa cualquier celda para abrir la producción del estudiante y evaluar con su rúbrica.
              </p>
            </div>
            <span className="text-xs font-mono text-[#57534E] tabular-nums">
              {submissions.length} entregas · {evaluations.length} evaluaciones
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2D9C8] text-xs font-mono text-[#57534E]">
                  <th className="py-3 pr-4 font-medium">Estudiante</th>
                  {ACTIVITIES.map((a) => (
                    <th key={a.id} className="py-3 px-2 text-center font-medium whitespace-nowrap">
                      Act. {a.index}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2D9C8]/70">
                {members.map((member) => (
                  <tr key={member.uid}>
                    <td className="py-3 pr-4 font-medium text-[#1C1917]">{member.displayName}</td>
                    {ACTIVITIES.map((act) => {
                      const sub = submissions.find(
                        (s) => s.studentId === member.uid && s.activityId === act.id
                      );
                      const tEval = evaluations.find(
                        (e) =>
                          e.agentType === 'teacher' &&
                          e.targetStudentId === member.uid &&
                          e.activityId === act.id
                      );
                      return (
                        <td key={act.id} className="py-3 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleLoadStudentForRubric(member.uid, act.id)}
                            className={`w-full px-2 py-1.5 rounded-md text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                              tEval
                                ? 'bg-[#F2ECE2] border-[#3D5A45]/40 text-[#3D5A45] font-medium'
                                : sub?.status === 'completed'
                                ? 'bg-[#FAF7F2] border-[#144E6B]/40 text-[#144E6B] font-medium'
                                : sub
                                ? 'bg-white border-[#E2D9C8] text-[#9C6B21]'
                                : 'bg-white border-[#E2D9C8]/60 text-[#57534E]/70 hover:border-[#144E6B]'
                            }`}
                          >
                            {tEval
                              ? 'Evaluada'
                              : sub?.status === 'completed'
                              ? 'Entregada'
                              : sub
                              ? 'Borrador'
                              : 'Pendiente'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: RÚBRICAS Y HETEROEVALUACIÓN */}
      {tab === 'rubricas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5">
            <div className="space-y-3">
              <div>
                <label
                  htmlFor={`${baseId}-rub-act`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Actividad a evaluar
                </label>
                <select
                  id={`${baseId}-rub-act`}
                  value={selectedActivityId}
                  onChange={(e) => setSelectedActivityId(e.target.value as ActivityId)}
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917]"
                >
                  {ACTIVITIES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.index}. {a.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-rub-stu`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Estudiante
                </label>
                <select
                  id={`${baseId}-rub-stu`}
                  value={activeStudent?.uid || ''}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917]"
                >
                  {members.map((m) => (
                    <option key={m.uid} value={m.uid}>
                      {m.displayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2D9C8] space-y-2">
              <p className="text-xs font-mono text-[#57534E]">
                Criterios vinculados: {activeActivity.criteria.join(' · ')} ·{' '}
                {activeActivity.competencies.join(', ')}
              </p>
              <h4 className="text-base font-serif font-medium text-[#1C1917]">
                Producción registrada del estudiante
              </h4>
              {activeSubmission ? (
                <SubmissionReadableView submission={activeSubmission} />
              ) : (
                <p className="text-xs text-[#57534E] bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-4">
                  Este estudiante todavía no ha guardado producciones en la Actividad{' '}
                  {activeActivity.index}. Puedes evaluar igualmente la observación directa en aula.
                </p>
              )}
            </div>
          </div>

          <form
            onSubmit={handleSaveTeacherEvaluation}
            className="lg:col-span-7 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-6"
          >
            <div>
              <p className="text-xs font-mono text-[#9A4426]">
                Heteroevaluación · {activeActivity.evaluationTools.join(' · ')}
              </p>
              <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                Rúbrica de la Actividad {activeActivity.index}
              </h3>
              {!existingTeacherEval && (
                <p className="text-xs text-[#57534E] mt-1">
                  Selecciona un nivel del 1 al 4 en cada indicador para registrar la evaluación.
                </p>
              )}
            </div>

            <div className="space-y-5">
              {activeActivity.rubric.map((crit) => {
                const chosen = rubricScores[crit.id];
                return (
                  <div key={crit.id} className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-[#1C1917]">{crit.label}</p>
                      <span className="text-xs font-mono text-[#57534E]">{crit.toolName}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {crit.levels.map((desc, idx) => {
                        const lvl = idx + 1;
                        return (
                          <button
                            key={lvl}
                            type="button"
                            aria-pressed={chosen === lvl}
                            onClick={() =>
                              setRubricScores((prev) => ({ ...prev, [crit.id]: lvl }))
                            }
                            className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                              chosen === lvl
                                ? 'bg-[#144E6B] text-white border-[#144E6B]'
                                : 'bg-[#FAF7F2] text-[#1C1917] border-[#E2D9C8] hover:border-[#144E6B]'
                            }`}
                          >
                            <span className="block text-[11px] font-mono font-semibold mb-1 tabular-nums">
                              Nivel {lvl}
                            </span>
                            <span className="block text-[11px] leading-snug opacity-90">
                              {desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <label
                htmlFor={`${baseId}-feedback`}
                className="block text-xs font-medium text-[#57534E] mb-1.5"
              >
                Retroalimentación formativa para el estudiante
              </label>
              <textarea
                id={`${baseId}-feedback`}
                rows={3}
                maxLength={1000}
                value={teacherFeedback}
                onChange={(e) => setTeacherFeedback(e.target.value)}
                placeholder="Destaca fortalezas, actitudes de escucha y orientaciones para la siguiente sesión..."
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {!allCriteriaSelected ? (
                <span className="text-xs text-[#9A4426]">
                  Marca un nivel en todos los indicadores antes de guardar.
                </span>
              ) : (
                <span className="text-xs text-[#3D5A45]">Todos los indicadores valorados.</span>
              )}
              <button
                type="submit"
                disabled={savingEval || !activeStudent || !allCriteriaSelected}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                {savingEval ? 'Guardando...' : 'Registrar heteroevaluación'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: CONSOLIDADO DE CRITERIOS LOMLOE Y TRIANGULACIÓN DE 3 AGENTES */}
      {tab === 'criterios' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4 print-card">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#9A4426]">
                  Evaluación criterial LOMLOE · Escala 1 a 4 · {classroom.name}
                </p>
                <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                  Consolidado por criterios de evaluación y triangulación de agentes
                </h3>
                <p className="text-xs text-[#57534E] mt-1">
                  Integra automáticamente las rúbricas docentes por criterio (2.2, 3.1, 3.2 y 4.2) y
                  contrasta la media de autoevaluación, coevaluación entre iguales y heteroevaluación.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={handleExportCriteriaCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-[#144E6B]" />
                  Exportar CSV (LOMLOE)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1C1917] rounded-lg hover:bg-[#322E2B] cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimir informe (A4)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2D9C8] text-xs font-mono text-[#57534E]">
                    <th className="py-3 pr-4 font-medium">Estudiante</th>
                    {CURRICULAR_CRITERIA.map((cr) => (
                      <th key={cr.code} className="py-3 px-2 text-center font-medium whitespace-nowrap">
                        Crit. {cr.code}
                      </th>
                    ))}
                    <th className="py-3 px-2 text-center font-medium whitespace-nowrap border-l border-[#E2D9C8]">
                      Auto
                    </th>
                    <th className="py-3 px-2 text-center font-medium whitespace-nowrap">Co</th>
                    <th className="py-3 px-2 text-center font-medium whitespace-nowrap">Hetero</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D9C8]/70">
                  {criteriaSummaryRows.map((row) => (
                    <tr key={row.member.uid}>
                      <td className="py-3 pr-4 font-medium text-[#1C1917]">
                        {row.member.displayName}
                      </td>
                      {CURRICULAR_CRITERIA.map((cr) => {
                        const val = row.criteriaAverages[cr.code];
                        return (
                          <td
                            key={cr.code}
                            className="py-3 px-2 text-center font-mono text-xs tabular-nums"
                          >
                            {val !== null ? (
                              <span className="font-semibold text-[#144E6B]">
                                {val.toFixed(1)}
                              </span>
                            ) : (
                              <span className="text-[#57534E]/60">—</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="py-3 px-2 text-center font-mono text-xs tabular-nums border-l border-[#E2D9C8]">
                        {row.selfAvg !== null ? (
                          <span title={`${row.selfCount} autoevaluaciones`}>
                            {row.selfAvg.toFixed(1)}{' '}
                            <span className="text-[10px] text-[#57534E]">({row.selfCount})</span>
                          </span>
                        ) : (
                          <span className="text-[#57534E]/60">—</span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-center font-mono text-xs tabular-nums">
                        {row.peerAvg !== null ? (
                          <span title={`${row.peerCount} coevaluaciones`}>
                            {row.peerAvg.toFixed(1)}{' '}
                            <span className="text-[10px] text-[#57534E]">({row.peerCount})</span>
                          </span>
                        ) : (
                          <span className="text-[#57534E]/60">—</span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-center font-mono text-xs tabular-nums font-semibold text-[#3D5A45]">
                        {row.teacherAvg !== null ? (
                          <span title={`${row.teacherCount} heteroevaluaciones`}>
                            {row.teacherAvg.toFixed(1)}{' '}
                            <span className="text-[10px] font-normal text-[#57534E]">
                              ({row.teacherCount})
                            </span>
                          </span>
                        ) : (
                          <span className="text-[#57534E]/60 font-normal">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: REGISTRO ANECDÓTICO Y DIARIO DEL PROFESORADO */}
      {tab === 'diario' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateNote}
            className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4"
          >
            <div>
              <p className="text-xs font-mono text-[#9A4426]">Seguimiento cualitativo docente</p>
              <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                Nueva anotación de aula
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'anecdotico', label: 'Registro anecdótico' },
                  { id: 'diario', label: 'Diario del profesorado' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setNoteType(opt.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                    noteType === opt.id
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-[#FAF7F2] text-[#57534E] border-[#E2D9C8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor={`${baseId}-note-act`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Actividad
                </label>
                <select
                  id={`${baseId}-note-act`}
                  value={noteActivity}
                  onChange={(e) => setNoteActivity(e.target.value as ActivityId | 'general')}
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2] px-2.5 py-2 text-xs"
                >
                  <option value="general">General SA</option>
                  {ACTIVITIES.map((a) => (
                    <option key={a.id} value={a.id}>
                      Act. {a.index} · {a.shortTitle}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor={`${baseId}-note-ses`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Sesión (1–15)
                </label>
                <input
                  id={`${baseId}-note-ses`}
                  type="number"
                  min={1}
                  max={15}
                  value={noteSession}
                  onChange={(e) => setNoteSession(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2] px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-note-stu`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Estudiante o grupo
              </label>
              <select
                id={`${baseId}-note-stu`}
                value={noteStudentId}
                onChange={(e) => setNoteStudentId(e.target.value)}
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2] px-2.5 py-2 text-xs"
              >
                <option value="">Grupo clase completo</option>
                {members.map((m) => (
                  <option key={m.uid} value={m.uid}>
                    {m.displayName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-note-txt`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Observación, clima de aula o ajuste DUA
              </label>
              <textarea
                id={`${baseId}-note-txt`}
                rows={4}
                required
                maxLength={1800}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Registra evidencias de cohesión grupal, sensibilidad intercultural o apoyos educativos necesarios..."
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>

            <button
              type="submit"
              disabled={!noteContent.trim()}
              className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] disabled:opacity-40 cursor-pointer"
            >
              Guardar anotación
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {teacherNotes.length === 0 ? (
              <div className="bg-white border border-[#E2D9C8] rounded-xl p-8 text-center text-sm text-[#57534E]">
                Aún no hay anotaciones en tu registro anecdótico o diario de aula.
              </div>
            ) : (
              teacherNotes.map((note) => (
                <article
                  key={note.id}
                  className="bg-white border border-[#E2D9C8] rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-mono text-[#57534E]">
                      {note.noteType === 'anecdotico'
                        ? 'Registro anecdótico'
                        : 'Diario del profesorado'}{' '}
                      · Sesión {note.sessionNumber} · {note.studentName}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeTeacherNote(note.id)}
                      aria-label="Eliminar anotación"
                      className="text-[#57534E] hover:text-[#9A4426] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-[#1C1917] leading-relaxed whitespace-pre-line">
                    {note.content}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: GUÍA CURRICULAR Y DUA */}
      {tab === 'curriculo' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-mono text-[#9A4426]">
                  {SA_METADATA.code} · {SA_METADATA.stage} · {SA_METADATA.area}
                </p>
                <h3 className="text-2xl font-serif font-medium text-[#1C1917] mt-0.5">
                  Fundamentación curricular oficial
                </h3>
              </div>
              <span className="text-xs font-mono text-[#57534E]">
                Autoría: {SA_METADATA.author} · {SA_METADATA.totalSessions} sesiones ({SA_METADATA.period})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {CURRICULAR_COMPETENCIES.map((ce) => (
                <div
                  key={ce.code}
                  className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-4 space-y-1.5"
                >
                  <p className="text-xs font-mono font-semibold text-[#144E6B]">{ce.code}</p>
                  <h4 className="text-sm font-semibold text-[#1C1917]">{ce.title}</h4>
                  <p className="text-xs text-[#57534E] leading-relaxed">{ce.summary}</p>
                  <p className="text-[11px] font-mono text-[#57534E] pt-1">{ce.descriptors}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
              <h4 className="text-lg font-serif font-medium text-[#1C1917]">
                Criterios de evaluación
              </h4>
              <div className="divide-y divide-[#E2D9C8]">
                {CURRICULAR_CRITERIA.map((cr) => (
                  <div key={cr.code} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <p className="text-xs font-mono font-semibold text-[#9A4426]">
                      Criterio {cr.code} ({cr.competency}) · Actividades:{' '}
                      {cr.activities.map((a) => a.replace('act', '')).join(', ')}
                    </p>
                    <p className="text-sm text-[#57534E] leading-relaxed">{cr.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
              <h4 className="text-lg font-serif font-medium text-[#1C1917]">
                Principios DUA y atención a sensibilidades
              </h4>
              <div className="space-y-3">
                {SA_METADATA.duaPrinciples.map((dua) => (
                  <div
                    key={dua.title}
                    className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-3.5"
                  >
                    <p className="text-xs font-semibold text-[#1C1917]">{dua.title}</p>
                    <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{dua.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Precisiones científicas, etnobotánicas y curriculares para el docente */}
          <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#9A4426]">Orientaciones científicas para el aula</p>
                <h4 className="text-lg font-serif font-medium text-[#1C1917]">
                  Precisiones historiográficas, etnobotánicas y curriculares
                </h4>
              </div>
              {onOpenBibliography && (
                <button
                  type="button"
                  onClick={onOpenBibliography}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Abrir Bibliografía (APA 7.ª ed.)
                </button>
              )}
            </div>
            <ul className="space-y-2 text-xs text-[#57534E] leading-relaxed">
              {SA_METADATA.scientificCurricularNotes.map((note, idx) => (
                <li key={idx}>· {note}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
            <h4 className="text-lg font-serif font-medium text-[#1C1917]">
              Saberes básicos (Bloques I a V)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {BASIC_KNOWLEDGE_BLOCKS.map((blk) => (
                <div
                  key={blk.code}
                  className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-4 space-y-2"
                >
                  <p className="text-xs font-mono text-[#144E6B]">{blk.code}</p>
                  <h5 className="text-sm font-semibold text-[#1C1917]">{blk.title}</h5>
                  <ul className="space-y-1 text-xs text-[#57534E]">
                    {blk.points.map((pt, i) => (
                      <li key={i}>· {pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: ALUMNADO, AULA Y PIN DE PRIVACIDAD LOCAL */}
      {tab === 'aula' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-6">
            <form
              onSubmit={handleSaveClassroom}
              className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4"
            >
              <div>
                <p className="text-xs font-mono text-[#9A4426]">Personalización local</p>
                <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                  Datos del aula
                </h3>
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-cls-name`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Nombre del aula
                </label>
                <input
                  id={`${baseId}-cls-name`}
                  type="text"
                  required
                  maxLength={120}
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${baseId}-cls-school`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Centro educativo
                  </label>
                  <input
                    id={`${baseId}-cls-school`}
                    type="text"
                    maxLength={140}
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${baseId}-cls-course`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Curso y ciclo
                  </label>
                  <input
                    id={`${baseId}-cls-course`}
                    type="text"
                    required
                    maxLength={80}
                    value={courseLabel}
                    onChange={(e) => setCourseLabel(e.target.value)}
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-cls-teacher`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Nombre del docente
                </label>
                <input
                  id={`${baseId}-cls-teacher`}
                  type="text"
                  required
                  maxLength={120}
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] cursor-pointer"
                >
                  Guardar cambios
                </button>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#9A4426] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restablecer datos locales
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        resetLocalData();
                        setConfirmReset(false);
                      }}
                      className="px-3 py-1 bg-[#9A4426] text-white rounded-md cursor-pointer"
                    >
                      Confirmar reinicio
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="text-[#57534E] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            </form>

            {/* PIN local de privacidad docente para tabletas compartidas */}
            <form
              onSubmit={handleSavePin}
              className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4"
            >
              <div>
                <p className="text-xs font-mono text-[#144E6B]">Privacidad en aula compartida</p>
                <h3 className="text-lg font-serif font-medium text-[#1C1917] mt-0.5">
                  PIN local de acceso al Panel Docente
                </h3>
                <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                  Si el alumnado comparte este dispositivo, activa un PIN numérico (4 a 8 dígitos)
                  para evitar accesos accidentales al cuaderno docente y a producciones privadas. El
                  PIN se guarda localmente mediante hash y nunca se incluye en las copias JSON
                  exportadas.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor={`${baseId}-pin`} className="sr-only">
                  Nuevo PIN docente (4 a 8 dígitos)
                </label>
                <input
                  id={`${baseId}-pin`}
                  type="password"
                  inputMode="numeric"
                  pattern="\d{4,8}"
                  maxLength={8}
                  value={pinDraft}
                  onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                  placeholder={hasTeacherPin ? 'Nuevo PIN (4–8 dígitos)...' : 'Crear PIN (ej. 2026)...'}
                  className="flex-1 min-w-[160px] rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm tabular-nums"
                />
                <button
                  type="submit"
                  disabled={pinDraft.length < 4}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  {hasTeacherPin ? 'Cambiar PIN' : 'Activar PIN'}
                </button>
                {hasTeacherPin && (
                  <button
                    type="button"
                    onClick={() => setTeacherPin('')}
                    className="px-3 py-2 text-xs font-medium text-[#9A4426] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Quitar PIN
                  </button>
                )}
              </div>
            </form>

            {/* Medidor de almacenamiento local del navegador */}
            <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-[#144E6B]" />
                  <h3 className="text-base font-serif font-medium text-[#1C1917]">
                    Espacio local del navegador
                  </h3>
                </div>
                <span className="text-xs font-mono text-[#57534E] tabular-nums">
                  {storageKb.toLocaleString('es-ES')} KB / 5.000 KB ({storagePct}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#F2ECE2] overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    storagePct >= 75 ? 'bg-[#9A4426]' : 'bg-[#144E6B]'
                  }`}
                  style={{ width: `${Math.max(2, storagePct)}%` }}
                />
              </div>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Todos los audios, dibujos, entregas y láminas subidas se guardan únicamente en este
                navegador (sin servidores externos). Si superas el 75 %, descarga una copia JSON de
                respaldo.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
            <h3 className="text-xl font-serif font-medium text-[#1C1917]">
              Listado del alumnado ({members.length})
            </h3>

            <form onSubmit={handleAddStudent} className="flex gap-2">
              <label htmlFor={`${baseId}-new-stu`} className="sr-only">
                Añadir estudiante por nombre
              </label>
              <input
                id={`${baseId}-new-stu`}
                type="text"
                maxLength={80}
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Añadir estudiante por nombre..."
                className="flex-1 rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
              <button
                type="submit"
                disabled={!newStudentName.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1C1917] rounded-lg hover:bg-[#322E2B] disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Añadir
              </button>
            </form>

            <div className="divide-y divide-[#E2D9C8]/70">
              {members.map((m) => (
                <div key={m.uid} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#1C1917]">{m.displayName}</span>
                  {members.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeStudentMember(m.uid)}
                      aria-label={`Quitar a ${m.displayName}`}
                      className="p-1 text-[#57534E] hover:text-[#9A4426] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
