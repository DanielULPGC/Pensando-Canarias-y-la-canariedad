import React, { useEffect, useId, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ActivityId } from '../types';

const LEVELS = [
  { value: 1, label: 'En inicio' },
  { value: 2, label: 'En proceso' },
  { value: 3, label: 'Logrado' },
  { value: 4, label: 'Destacado' },
];

export function SelfEvaluationBar({ activityId }: { activityId: ActivityId }) {
  const { user, profile, evaluations, saveEvaluation } = useApp();
  const baseId = useId();

  const existing = useMemo(
    () =>
      evaluations.find(
        (e) =>
          e.agentType === 'self' &&
          e.activityId === activityId &&
          e.evaluatorId === user.uid
      ),
    [evaluations, activityId, user.uid]
  );

  const [emotionLevel, setEmotionLevel] = useState<number>(3);
  const [effortLevel, setEffortLevel] = useState<number>(3);
  const [comparto, setComparto] = useState('');
  const [agradezco, setAgradezco] = useState('');
  const [comprometo, setComprometo] = useState('');
  const [saving, setSaving] = useState(false);

  // Always reset cleanly when switching student profile or activity!
  useEffect(() => {
    if (!existing) {
      setEmotionLevel(3);
      setEffortLevel(3);
      setComparto('');
      setAgradezco('');
      setComprometo('');
      return;
    }
    setEmotionLevel(Number(existing.scores?.bienestar || 3));
    setEffortLevel(Number(existing.scores?.implicacion || 3));
    setComparto(String(existing.scores?.comparto || ''));
    setAgradezco(String(existing.scores?.agradezco || ''));
    setComprometo(String(existing.scores?.comprometo || ''));
  }, [existing, user.uid, activityId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const combined = [
        comparto ? `Comparto: ${comparto}` : '',
        agradezco ? `Agradezco: ${agradezco}` : '',
        comprometo ? `Me comprometo: ${comprometo}` : '',
      ]
        .filter(Boolean)
        .join(' · ');

      await saveEvaluation({
        evalId: existing?.id || `self_${activityId}_${user.uid}`,
        agentType: 'self',
        activityId,
        targetStudentId: user.uid,
        targetStudentName: profile.displayName,
        scores: {
          bienestar: emotionLevel,
          implicacion: effortLevel,
          comparto: comparto.slice(0, 260),
          agradezco: agradezco.slice(0, 260),
          comprometo: comprometo.slice(0, 260),
        },
        comment: combined || 'Autoevaluación completada.',
        existsAlready: Boolean(existing),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-10 pt-8 border-t border-[#E2D9C8]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
        <div>
          <p className="text-xs font-mono text-[#57534E]">
            Mi autoevaluación · Cierre del taller
          </p>
          <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-1">
            Comparto, agradezco y me comprometo
          </h3>
        </div>
        {existing && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3D5A45]">
            <Check className="w-3.5 h-3.5" />
            Guardada en tu cuaderno
          </span>
        )}
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <fieldset>
            <legend className="block text-sm font-medium text-[#1C1917] mb-2">
              ¿Cómo me he sentido durante esta actividad?
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl.value}
                  type="button"
                  aria-pressed={emotionLevel === lvl.value}
                  onClick={() => setEmotionLevel(lvl.value)}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    emotionLevel === lvl.value
                      ? 'bg-[#144E6B] text-white border-[#144E6B]'
                      : 'bg-[#FAF7F2] text-[#1C1917] border-[#E2D9C8] hover:border-[#144E6B]/50'
                  }`}
                >
                  {lvl.value}. {lvl.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="block text-sm font-medium text-[#1C1917] mb-2">
              Mi escucha, respeto y esfuerzo en el grupo
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl.value}
                  type="button"
                  aria-pressed={effortLevel === lvl.value}
                  onClick={() => setEffortLevel(lvl.value)}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    effortLevel === lvl.value
                      ? 'bg-[#144E6B] text-white border-[#144E6B]'
                      : 'bg-[#FAF7F2] text-[#1C1917] border-[#E2D9C8] hover:border-[#144E6B]/50'
                  }`}
                >
                  {lvl.value}. {lvl.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor={`${baseId}-comparto`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              Comparto (qué descubrí o aprendí)
            </label>
            <textarea
              id={`${baseId}-comparto`}
              rows={2}
              maxLength={260}
              value={comparto}
              onChange={(e) => setComparto(e.target.value)}
              placeholder="Ej. Descubrí que el cesto de caña sigue siendo útil..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
            />
          </div>
          <div>
            <label
              htmlFor={`${baseId}-agradezco`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              Agradezco (a alguien de clase o de mi familia)
            </label>
            <textarea
              id={`${baseId}-agradezco`}
              rows={2}
              maxLength={260}
              value={agradezco}
              onChange={(e) => setAgradezco(e.target.value)}
              placeholder="Ej. Agradezco a mi equipo por escuchar mi propuesta..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
            />
          </div>
          <div>
            <label
              htmlFor={`${baseId}-comprometo`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              Me comprometo (un paso pequeño para mejorar)
            </label>
            <textarea
              id={`${baseId}-comprometo`}
              rows={2}
              maxLength={260}
              value={comprometo}
              onChange={(e) => setComprometo(e.target.value)}
              placeholder="Ej. Me comprometo a escuchar más en la próxima sesión..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#57534E]">
            Tu autoevaluación se guarda en tu cuaderno personal para compartirla con tu docente.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {saving ? 'Guardando...' : 'Guardar autoevaluación'}
          </button>
        </div>
      </form>
    </section>
  );
}
