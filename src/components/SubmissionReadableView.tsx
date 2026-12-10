import React from 'react';
import { HISTORICAL_ROLES } from '../data/curriculum';
import type {
  Act1Payload,
  Act2Payload,
  Act3Payload,
  Act4Payload,
  Act5Payload,
  Act6Payload,
  StudentSubmission,
} from '../types';

function Field({ label, value }: { label: string; value?: string }) {
  if (!value || !value.trim()) return null;
  return (
    <div className="space-y-0.5">
      <p className="text-[11px] font-mono text-[#9A4426]">{label}</p>
      <p className="text-xs text-[#1C1917] leading-relaxed whitespace-pre-line">{value}</p>
    </div>
  );
}

export function SubmissionReadableView({ submission }: { submission: StudentSubmission }) {
  const p = submission.payload || {};

  return (
    <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E2D9C8]">
        <span className="font-medium text-[#1C1917]">
          Estado: {submission.status === 'completed' ? 'Completada' : 'Borrador'}
        </span>
        <span className="font-mono text-[#57534E]">
          Visibilidad: {submission.visibility === 'private' ? 'Privada' : 'Aula'}
        </span>
      </div>

      {submission.activityId === 'act1' && (() => {
        const d = p as Partial<Act1Payload>;
        const notes = Object.entries(d.artifactNotes || {}).filter(([, v]) => Boolean(v?.trim()));
        return (
          <div className="space-y-3">
            <Field
              label="Sectores excavados"
              value={
                Array.isArray(d.excavatedCells)
                  ? `${d.excavatedCells.length}/9 (${d.excavatedCells.join(', ')})`
                  : 'Ninguno'
              }
            />
            {notes.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#9A4426]">Apuntes de campo</p>
                {notes.map(([cell, txt]) => (
                  <p key={cell} className="text-xs text-[#1C1917]">
                    <strong>{cell}:</strong> {txt}
                  </p>
                ))}
              </div>
            )}
            <Field label="Argumentos ante la constructora" value={d.proposalArguments} />
            <Field label="Propuesta al Ayuntamiento" value={d.mayorMessage} />
            <Field label="Titular Blog TIC" value={d.blogHeadline} />
            <Field label="Crónica publicada" value={d.blogSummary} />
            <Field label="Grupo de difusión escolar" value={d.diffusionTeamRole} />
            <Field label="Nota de legado para el próximo 6.º" value={d.legacyHandoverNote} />
          </div>
        );
      })()}

      {submission.activityId === 'act2' && (() => {
        const d = p as Partial<Act2Payload>;
        return (
          <div className="space-y-3">
            {d.familyInterview?.audioDataUrl && (
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#9A4426]">Audio entrevista familiar</p>
                <audio controls src={d.familyInterview.audioDataUrl} className="w-full h-8" />
              </div>
            )}
            <Field
              label="Entrevista familiar"
              value={[
                d.familyInterview?.personName
                  ? `${d.familyInterview.personName} (${d.familyInterview.relationship || 'Familia'})`
                  : '',
                d.familyInterview?.yesterdayVsToday,
                d.familyInterview?.familyTradition,
                d.familyInterview?.originsNote,
              ]
                .filter(Boolean)
                .join('\n')}
            />
            {d.hexagon?.portraitDataUrl && (
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#9A4426]">Autorretrato / foto</p>
                <img
                  src={d.hexagon.portraitDataUrl}
                  alt="Autorretrato del estudiante"
                  className="w-20 h-20 rounded-lg object-cover border border-[#E2D9C8]"
                />
              </div>
            )}
            <Field label="1º Círculo (Mundo interior)" value={d.circles?.c1Intrapersonal} />
            <Field label="2º Círculo (Personas cercanas)" value={d.circles?.c2Interpersonal} />
            <Field label="3º Círculo (Mi cultura)" value={d.circles?.c3MiCultura} />
            <Field label="4º Círculo (Canarias)" value={d.circles?.c4Canarias} />
            <Field
              label="Hexágono · Lo que valoro"
              value={[d.hexagon?.tab1Value, d.hexagon?.tab2Value].filter(Boolean).join(' · ')}
            />
            <Field
              label="Hexágono · Miedos o pereza"
              value={[d.hexagon?.tab3Fear, d.hexagon?.tab4Fear].filter(Boolean).join(' · ')}
            />
            <Field
              label="Hexágono · De qué fui capaz"
              value={[d.hexagon?.tab5Capable, d.hexagon?.tab6Capable].filter(Boolean).join(' · ')}
            />
          </div>
        );
      })()}

      {submission.activityId === 'act3' && (() => {
        const d = p as Partial<Act3Payload>;
        const role = HISTORICAL_ROLES.find((r) => r.id === d.assignedRoleId);
        const routeLine = [
          d.bioRoute?.originPlace || 'Inicio',
          ...(d.bioRoute?.stops || []),
          d.bioRoute?.currentPlace || 'Canarias',
        ].join(' → ');
        return (
          <div className="space-y-3">
            <Field label="Personaje histórico elegido" value={role?.name || d.assignedRoleId} />
            <Field label="Reflexión sobre el personaje" value={d.comprehensionAnswer} />
            <Field label="Ruta biográfica" value={routeLine} />
            <Field label="Relato de trayectoria" value={d.bioRoute?.story} />
          </div>
        );
      })()}

      {submission.activityId === 'act4' && (() => {
        const d = p as Partial<Act4Payload>;
        const subs = Array.isArray(d.substitutions) ? d.substitutions : [];
        return (
          <div className="space-y-3">
            <Field label="Preguntas para el artesano" value={d.artisanQuestions} />
            <Field label="Reflexión tras el encuentro" value={d.artisanReflection} />
            {subs.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#9A4426]">
                  Propuestas de sustitución ({subs.length})
                </p>
                <ul className="space-y-1 text-xs text-[#1C1917]">
                  {subs.map((s) => (
                    <li key={s.id}>
                      · [{s.space === 'hogar' ? 'Casa' : 'Aula'}] {s.traditionalUse} →{' '}
                      <strong>{s.modernReplacement}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Field label="Uso previsto en casa" value={d.basketJournal?.plannedUse} />
            <Field label="Dificultad y solución" value={d.basketJournal?.difficulty} />
            <Field label="Momento de orgullo" value={d.basketJournal?.proudMoment} />
          </div>
        );
      })()}

      {submission.activityId === 'act5' && (() => {
        const d = p as Partial<Act5Payload>;
        const ownLines = (d.ownCantar?.lines || []).filter(Boolean).join('\n');
        const famLines = (d.familyCantar?.lines || []).filter(Boolean).join('\n');
        return (
          <div className="space-y-3">
            <Field
              label={`Cantar propio (${d.ownCantar?.rhymeScheme || 'ABAB'})`}
              value={[d.ownCantar?.title, ownLines].filter(Boolean).join('\n')}
            />
            {d.ownCantar?.audioDataUrl && (
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#9A4426]">Audio del cantar propio</p>
                <audio controls src={d.ownCantar.audioDataUrl} className="w-full h-8" />
              </div>
            )}
            <Field
              label={`Cantar familiar (${d.familyCantar?.sourceRelative || 'Familia'})`}
              value={famLines}
            />
            {d.familyCantar?.audioDataUrl && (
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#9A4426]">Audio cantar familiar</p>
                <audio controls src={d.familyCantar.audioDataUrl} className="w-full h-8" />
              </div>
            )}
            <Field label="Interpretación del estudiante" value={d.familyCantar?.interpretation} />
          </div>
        );
      })()}

      {submission.activityId === 'act6' && (() => {
        const d = p as Partial<Act6Payload>;
        return (
          <div className="space-y-3">
            <Field
              label="Mi Canariedad Antes"
              value={(d.beforeItems || []).join(', ')}
            />
            <Field
              label="Mi Canariedad Ahora"
              value={(d.afterItems || []).join(', ')}
            />
            {(d.beforeImageDataUrl || d.afterImageDataUrl) && (
              <div className="flex flex-wrap gap-3">
                {d.beforeImageDataUrl && (
                  <div>
                    <p className="text-[11px] font-mono text-[#9A4426] mb-1">Imagen Antes</p>
                    <img
                      src={d.beforeImageDataUrl}
                      alt="Imagen Antes"
                      className="w-24 h-16 object-cover rounded-md border border-[#E2D9C8]"
                    />
                  </div>
                )}
                {d.afterImageDataUrl && (
                  <div>
                    <p className="text-[11px] font-mono text-[#144E6B] mb-1">Imagen Ahora</p>
                    <img
                      src={d.afterImageDataUrl}
                      alt="Imagen Ahora"
                      className="w-24 h-16 object-cover rounded-md border border-[#E2D9C8]"
                    />
                  </div>
                )}
              </div>
            )}
            {Array.isArray(d.linkedCantarLines) && d.linkedCantarLines.length > 0 && (
              <div className="space-y-1.5 bg-white border border-[#E2D9C8] rounded-md p-2.5">
                <p className="text-[11px] font-mono text-[#144E6B]">
                  Cantar integrado del Taller 5 · {d.linkedCantarTitle || 'Cantar propio'}
                </p>
                <p className="text-xs italic text-[#1C1917] whitespace-pre-line">
                  {d.linkedCantarLines.join('\n')}
                </p>
                {d.linkedCantarAudioUrl && (
                  <audio controls src={d.linkedCantarAudioUrl} className="w-full h-8" />
                )}
              </div>
            )}
            <Field label="Reflexión sobre el cambio" value={d.reflectionChange} />
            <Field label="Compromiso para el Manifiesto" value={d.manifestoCommitment} />
            <Field label="Deseo para el futuro" value={d.manifestoWish} />
          </div>
        );
      })()}
    </div>
  );
}
