import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACTIVITIES, PEER_EVAL_LEVELS } from '../data/curriculum';
import type { ActivityId } from '../types';

export function StudentEvaluationHub({
  onOpenActivity,
}: {
  onOpenActivity: (id: ActivityId) => void;
}) {
  const { user, isTeacherAccount, mySubmissionsMap, evaluations } = useApp();

  const mySelfEvals = evaluations.filter(
    (e) => e.agentType === 'self' && e.targetStudentId === user.uid
  );
  const myPeerEvals = evaluations.filter(
    (e) => e.agentType === 'peer' && e.targetStudentId === user.uid
  );
  const myTeacherEvals = evaluations.filter(
    (e) => e.agentType === 'teacher' && e.targetStudentId === user.uid
  );

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E2D9C8] pb-5">
        <p className="text-xs font-mono text-[#57534E]">
          {isTeacherAccount
            ? 'Evaluación continua e interna · Autoevaluación, coevaluación y heteroevaluación'
            : 'Mi progreso · Lo que he aprendido y lo que me han dicho'}
        </p>
        <h2 className="text-3xl font-serif font-medium text-[#1C1917] mt-1">
          Mi cuaderno de progreso y devoluciones
        </h2>
      </div>

      {/* Resumen por las 6 actividades */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ACTIVITIES.map((act) => {
          const sub = mySubmissionsMap[act.id];
          const selfEv = mySelfEvals.find((e) => e.activityId === act.id);
          const teacherEv = myTeacherEvals.find((e) => e.activityId === act.id);

          return (
            <article
              key={act.id}
              className="bg-white border border-[#E2D9C8] rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-mono text-[#57534E]">
                  Taller {act.index} ·{' '}
                  {isTeacherAccount ? act.merrillPhase : act.studentPhaseLabel} · {act.sessionRange}
                </p>
                <h3 className="text-lg font-serif font-medium text-[#1C1917] leading-snug">
                  {act.title}
                </h3>
                <div className="text-xs text-[#57534E] space-y-1 pt-1">
                  <p>
                    Mi trabajo:{' '}
                    <strong className="text-[#1C1917]">
                      {sub?.status === 'completed'
                        ? 'Completado'
                        : sub
                        ? 'En borrador'
                        : 'Sin empezar'}
                    </strong>
                  </p>
                  <p>
                    Autoevaluación:{' '}
                    <strong className="text-[#1C1917]">
                      {selfEv ? 'Guardada' : 'Pendiente'}
                    </strong>
                  </p>
                  <p>
                    Devolución docente:{' '}
                    <strong className="text-[#144E6B]">
                      {teacherEv ? 'Disponible' : 'En proceso'}
                    </strong>
                  </p>
                </div>

                {teacherEv?.comment && (
                  <div className="mt-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-3 text-xs text-[#1C1917] leading-relaxed">
                    <span className="font-mono text-[#9A4426] block mb-0.5">
                      Comentario de tu docente
                    </span>
                    {teacherEv.comment}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenActivity(act.id)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#144E6B] hover:text-[#0E3A50] cursor-pointer"
              >
                Abrir taller y autoevaluación
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          );
        })}
      </div>

      {/* Coevaluaciones recibidas de compañeros */}
      <section className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
        <div>
          <p className="text-xs font-mono text-[#3D5A45]">Mensajes de mis compañeros y compañeras</p>
          <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
            Valoraciones recibidas en los murales ({myPeerEvals.length})
          </h3>
        </div>

        {myPeerEvals.length === 0 ? (
          <p className="text-sm text-[#57534E]">
            Cuando compartas una noticia, un cantar, tu infografía en el Drago o tu silueta, aquí
            verás las valoraciones respetuosas de tus compañeros y compañeras.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myPeerEvals.map((ev) => {
              const lvlNum = Number(ev.scores?.valoracionEmpatica || 4);
              const lvlMeta =
                PEER_EVAL_LEVELS.find((l) => l.value === lvlNum) || PEER_EVAL_LEVELS[3];
              return (
                <div
                  key={ev.id}
                  className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-4 space-y-1.5"
                >
                  <p className="text-xs font-mono text-[#57534E]">
                    De {ev.evaluatorName} · {lvlMeta.label}
                  </p>
                  <p className="text-sm text-[#1C1917] leading-relaxed">{ev.comment}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
