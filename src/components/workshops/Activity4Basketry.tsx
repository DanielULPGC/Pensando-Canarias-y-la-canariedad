import React, { useEffect, useId, useState } from 'react';
import { Check, Lightbulb, Plus, Save, Share2, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/curriculum';
import type { Act4Payload, SubstitutionIdea } from '../../types';
import { SelfEvaluationBar } from '../SelfEvaluationBar';

const INSPIRATION_SUBSTITUTIONS: SubstitutionIdea[] = [
  {
    id: 'insp_1',
    traditionalUse: 'Transportar fruta o cosecha en las faenas del campo',
    modernReplacement: 'Guardar las trabas de la ropa o las llaves en la entrada de casa',
    space: 'hogar',
  },
  {
    id: 'insp_2',
    traditionalUse: 'Almacenar granos o utensilios cotidianos',
    modernReplacement: 'Sustituir estuches plásticos por un lapicero de cesto de caña en el aula',
    space: 'aula',
  },
];

const DEFAULT_ACT4: Act4Payload = {
  artisanQuestions: '',
  artisanReflection: '',
  substitutions: [],
  basketJournal: {
    plannedUse: '',
    difficulty: '',
    proudMoment: '',
  },
};

export function Activity4Basketry() {
  const { user, profile, mySubmissionsMap, saveSubmission, publishShowcase } = useApp();
  const baseId = useId();
  const saved = mySubmissionsMap.act4;

  const [data, setData] = useState<Act4Payload>(DEFAULT_ACT4);
  const [newTraditional, setNewTraditional] = useState('');
  const [newModern, setNewModern] = useState('');
  const [newSpace, setNewSpace] = useState<'hogar' | 'aula'>('hogar');
  const [saving, setSaving] = useState(false);

  // Reset cleanly whenever switching student profile
  useEffect(() => {
    if (saved?.payload) {
      const p = saved.payload as Partial<Act4Payload>;
      setData({
        artisanQuestions: p.artisanQuestions || '',
        artisanReflection: p.artisanReflection || '',
        substitutions: Array.isArray(p.substitutions) ? p.substitutions : [],
        basketJournal: {
          ...DEFAULT_ACT4.basketJournal,
          ...(p.basketJournal || {}),
        },
      });
    } else {
      setData(DEFAULT_ACT4);
    }
  }, [saved, user.uid]);

  const addSubstitution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTraditional.trim() || !newModern.trim() || data.substitutions.length >= 8) return;
    const item: SubstitutionIdea = {
      id: `sub_${Date.now().toString(36)}`,
      traditionalUse: newTraditional.trim(),
      modernReplacement: newModern.trim(),
      space: newSpace,
    };
    setData((prev) => ({ ...prev, substitutions: [...prev.substitutions, item] }));
    setNewTraditional('');
    setNewModern('');
  };

  const loadInspiration = () => {
    setData((prev) => {
      const existingIds = new Set(prev.substitutions.map((s) => s.id));
      const toAdd = INSPIRATION_SUBSTITUTIONS.filter((s) => !existingIds.has(s.id));
      return { ...prev, substitutions: [...prev.substitutions, ...toAdd].slice(0, 8) };
    });
  };

  const removeSubstitution = (id: string) => {
    setData((prev) => ({
      ...prev,
      substitutions: prev.substitutions.filter((s) => s.id !== id),
    }));
  };

  const handleSave = async (markComplete: boolean, shareToWall = false) => {
    setSaving(true);
    try {
      await saveSubmission({
        activityId: 'act4',
        status: markComplete || shareToWall ? 'completed' : 'draft',
        visibility: shareToWall ? 'classroom' : 'private',
        summary: `${data.substitutions.length} ideas de sustitución · Uso previsto: ${
          data.basketJournal.plannedUse || 'Pendiente'
        }`,
        payload: data as unknown as Record<string, unknown>,
      });

      if (shareToWall) {
        const lines = data.substitutions
          .map((s) => `[${s.space === 'hogar' ? 'Hogar' : 'Aula'}] ${s.modernReplacement}`)
          .join(' · ');

        await publishShowcase({
          itemId: `cesto_${profile.uid}`,
          category: 'cesto',
          title: `Revitalización del cesto de caña por ${profile.displayName}`,
          body:
            data.basketJournal.plannedUse
              ? `Uso elegido en casa: ${data.basketJournal.plannedUse}${
                  lines ? `. Ideas de sustitución: ${lines}` : ''
                }`
              : lines
              ? `Propuestas de sustitución: ${lines}`
              : 'Participación en el taller de cestería tradicional de caña.',
          metadata: {
            substitutionsCount: data.substitutions.length,
            proudMoment: data.basketJournal.proudMoment.slice(0, 220),
          },
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Encabezado narrativo: Conexión con el legado de la Actividad 1 + Diálogo con el artesano */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-[4/3] bg-[#F2ECE2] overflow-hidden">
            <img
              src={ASSETS.vestigioCestoGanigo}
              alt="Ilustración editorial de un cesto de caña tradicional vinculado al yacimiento de la Actividad 1"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="px-6 pt-2 text-[10px] font-mono text-[#78716C]">
            Ilustración editorial didáctica · Fotografías documentales en la galería inferior
          </p>
          <div className="p-6 pt-3 space-y-2 flex-1">
            <p className="text-xs font-mono text-[#9A4426]">
              Conexión con la Actividad 1 · Patrimonio vivo
            </p>
            <h3 className="text-xl font-serif font-medium text-[#1C1917]">
              El hilo entre el yacimiento y nuestras manos
            </h3>
            <p className="text-sm text-[#57534E] leading-relaxed">
              El artesano de cestería de caña agradece a la clase haber protegido el yacimiento: su
              oficio viene de la misma cadena familiar y cultural que tejió el cesto que cuidamos.
              Ahora ese saber vuelve a cobrar vida en tus manos.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs font-mono text-[#57534E]">
              Paso 1 · Charla con el artesano de cestería de caña
            </p>
            <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
              Escuchar la historia detrás del objeto
            </h3>
            <p className="text-sm text-[#57534E] mt-1">
              Prepara preguntas que vayan más allá de cómo se teje: quién le enseñó, qué recuerdos
              guarda y para qué servía el cesto en la vida diaria.
            </p>
          </div>

          <div>
            <label
              htmlFor={`${baseId}-q`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              Mis preguntas para el encuentro con el artesano
            </label>
            <textarea
              id={`${baseId}-q`}
              rows={3}
              maxLength={600}
              value={data.artisanQuestions}
              onChange={(e) =>
                setData((prev) => ({ ...prev, artisanQuestions: e.target.value }))
              }
              placeholder="Ej. ¿A qué edad tejiste tu primer cesto? ¿Cómo se prepara la caña para que no se rompa?"
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>

          <div>
            <label
              htmlFor={`${baseId}-ref`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              Lo que más me llamó la atención de su historia familiar
            </label>
            <textarea
              id={`${baseId}-ref`}
              rows={3}
              maxLength={600}
              value={data.artisanReflection}
              onChange={(e) =>
                setData((prev) => ({ ...prev, artisanReflection: e.target.value }))
              }
              placeholder="Anota un recuerdo, consejo o frase del artesano que quieras conservar..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>
        </div>
      </div>

      {/* Paso 2: Comparación usos pasados vs actuales e ideas de Sustitución */}
      <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-[#57534E]">
              Paso 2 · Darle nueva vida · Ideas de «Sustitución»
            </p>
            <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
              Del uso antiguo a nuevos usos en casa y en el aula
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#57534E] tabular-nums">
              {data.substitutions.length} propuestas propias
            </span>
            <button
              type="button"
              onClick={loadInspiration}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#144E6B] bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg hover:border-[#144E6B] cursor-pointer whitespace-nowrap"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Cargar ejemplos de inspiración
            </button>
          </div>
        </div>

        {data.substitutions.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#D4C7B2] bg-[#FAF7F2]/60 p-6 text-center text-sm text-[#57534E]">
            Aún no has añadido propuestas. Piensa qué objetos de plástico o metal de tu casa o de
            clase podrías sustituir por tu cesto de caña y escríbelo abajo.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2D9C8] text-xs font-mono text-[#57534E]">
                  <th className="py-2.5 pr-4 font-medium">Espacio</th>
                  <th className="py-2.5 pr-4 font-medium">Uso tradicional del cesto</th>
                  <th className="py-2.5 pr-4 font-medium">Propuesta actual de «Sustitución»</th>
                  <th className="py-2.5 w-10 text-right font-medium">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2D9C8]/70">
                {data.substitutions.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 pr-4 whitespace-nowrap text-xs font-medium text-[#144E6B]">
                      {row.space === 'hogar' ? 'En casa' : 'En el aula'}
                    </td>
                    <td className="py-3 pr-4 text-[#57534E]">{row.traditionalUse}</td>
                    <td className="py-3 pr-4 text-[#1C1917] font-medium">
                      {row.modernReplacement}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeSubstitution(row.id)}
                        aria-label="Eliminar propuesta"
                        className="p-1.5 text-[#57534E] hover:text-[#9A4426] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <form
          onSubmit={addSubstitution}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4 border-t border-[#E2D9C8]"
        >
          <div className="md:col-span-2">
            <label htmlFor={`${baseId}-space`} className="sr-only">
              Espacio
            </label>
            <select
              id={`${baseId}-space`}
              value={newSpace}
              onChange={(e) => setNewSpace(e.target.value as 'hogar' | 'aula')}
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
            >
              <option value="hogar">En casa</option>
              <option value="aula">En el aula</option>
            </select>
          </div>
          <div className="md:col-span-4">
            <label htmlFor={`${baseId}-trad`} className="sr-only">
              Uso antiguo
            </label>
            <input
              id={`${baseId}-trad`}
              type="text"
              maxLength={140}
              value={newTraditional}
              onChange={(e) => setNewTraditional(e.target.value)}
              placeholder="Uso antiguo (ej. recoger papas o almendras)"
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor={`${baseId}-mod`} className="sr-only">
              Qué objeto sustituirá hoy
            </label>
            <input
              id={`${baseId}-mod`}
              type="text"
              maxLength={140}
              value={newModern}
              onChange={(e) => setNewModern(e.target.value)}
              placeholder="Qué objeto sustituirá hoy (ej. joyero, frutero, llaves)"
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={!newTraditional.trim() || !newModern.trim()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-[#1C1917] rounded-lg hover:bg-[#322E2B] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Añadir
            </button>
          </div>
        </form>
      </div>

      {/* Diario de elaboración de mi propio cesto de caña */}
      <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5">
        <div>
          <p className="text-xs font-mono text-[#57534E]">
            Mi pieza artesanal · Diario de taller
          </p>
          <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
            Ficha de mi cesto de caña
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor={`${baseId}-use`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              ¿Qué uso real le voy a dar en casa cuando me lo lleve?
            </label>
            <textarea
              id={`${baseId}-use`}
              rows={3}
              maxLength={350}
              value={data.basketJournal.plannedUse}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  basketJournal: { ...prev.basketJournal, plannedUse: e.target.value },
                }))
              }
              placeholder="Ej. Lo usaré en mi escritorio para guardar lápices y pinceles..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>
          <div>
            <label
              htmlFor={`${baseId}-diff`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              ¿Qué paso del trenzado me costó más y cómo lo resolví?
            </label>
            <textarea
              id={`${baseId}-diff`}
              rows={3}
              maxLength={350}
              value={data.basketJournal.difficulty}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  basketJournal: { ...prev.basketJournal, difficulty: e.target.value },
                }))
              }
              placeholder="Ej. Al empezar la base me costó sujetar las cañas, pero pedí ayuda..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>
          <div>
            <label
              htmlFor={`${baseId}-proud`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              ¿De qué momento del taller me siento más orgulloso/a?
            </label>
            <textarea
              id={`${baseId}-proud`}
              rows={3}
              maxLength={350}
              value={data.basketJournal.proudMoment}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  basketJournal: { ...prev.basketJournal, proudMoment: e.target.value },
                }))
              }
              placeholder="Ej. Cuando cerré el borde superior sin que se soltara ninguna fibra..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false, false)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            Guardar borrador
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true, false)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] cursor-pointer whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            Completar actividad
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true, true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#9A4426] rounded-lg hover:bg-[#7E351C] cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            Compartir ideas en el mural
          </button>
        </div>
      </div>

      <SelfEvaluationBar activityId="act4" />
    </div>
  );
}
