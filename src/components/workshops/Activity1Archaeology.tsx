import React, { useEffect, useId, useState } from 'react';
import { Check, Compass, Newspaper, Save, Send, Shovel } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS, EXCAVATION_GRID } from '../../data/curriculum';
import type { Act1Milestones, Act1Payload } from '../../types';
import { SelfEvaluationBar } from '../SelfEvaluationBar';

const MILESTONE_LABELS: Array<{ key: keyof Act1Milestones; label: string; detail: string }> = [
  { key: 'reunionInicial', label: '1. Reunión con arqueólogos', detail: 'Reto ante la amenaza de obra' },
  { key: 'excavacion', label: '2. Excavación y hallazgos', detail: 'Registro del yacimiento simulado' },
  { key: 'negociacionConstructora', label: '3. Reunión con la constructora', detail: 'Diálogo y defensa patrimonial' },
  { key: 'visitaAyuntamiento', label: '4. Propuesta al Ayuntamiento', detail: 'Paralización de la obra' },
  { key: 'placaCuevaPintada', label: '5. Placa en la Cueva Pintada', detail: 'Reconocimiento y legado de aula' },
];

const DIFFUSION_ROLES = [
  'Portavoz ante otros cursos del colegio',
  'Redacción y fotografía del Blog TIC',
  'Diseño de carteles y exposición en el pasillo',
  'Custodia y entrega del legado (cesto y gánigo)',
];

const DEFAULT_ACT1: Act1Payload = {
  excavatedCells: ['A2', 'B2'],
  artifactNotes: {},
  proposalArguments: '',
  mayorMessage: '',
  blogHeadline: '',
  blogSummary: '',
  diffusionTeamRole: '',
  legacyHandoverNote: '',
};

export function Activity1Archaeology() {
  const {
    user,
    classroom,
    mySubmissionsMap,
    isTeacherAccount,
    saveSubmission,
    publishShowcase,
    updateAct1Milestones,
  } = useApp();

  const baseId = useId();
  const saved = mySubmissionsMap.act1;
  const [data, setData] = useState<Act1Payload>(DEFAULT_ACT1);
  const [selectedCellId, setSelectedCellId] = useState<string>('B2');
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Reset cleanly whenever switching student profile
  useEffect(() => {
    if (saved?.payload) {
      const p = saved.payload as Partial<Act1Payload>;
      setData({
        excavatedCells: Array.isArray(p.excavatedCells)
          ? p.excavatedCells
          : DEFAULT_ACT1.excavatedCells,
        artifactNotes:
          p.artifactNotes && typeof p.artifactNotes === 'object' ? p.artifactNotes : {},
        proposalArguments: typeof p.proposalArguments === 'string' ? p.proposalArguments : '',
        mayorMessage: typeof p.mayorMessage === 'string' ? p.mayorMessage : '',
        blogHeadline: typeof p.blogHeadline === 'string' ? p.blogHeadline : '',
        blogSummary: typeof p.blogSummary === 'string' ? p.blogSummary : '',
        diffusionTeamRole: typeof p.diffusionTeamRole === 'string' ? p.diffusionTeamRole : '',
        legacyHandoverNote: typeof p.legacyHandoverNote === 'string' ? p.legacyHandoverNote : '',
      });
    } else {
      setData(DEFAULT_ACT1);
    }
  }, [saved, user.uid]);

  const milestones: Act1Milestones = classroom.act1Milestones;

  const selectedCell =
    EXCAVATION_GRID.find((c) => c.id === selectedCellId) || EXCAVATION_GRID[0];
  const isCellExcavated = data.excavatedCells.includes(selectedCell.id);

  const toggleExcavate = (cellId: string) => {
    setSelectedCellId(cellId);
    if (!data.excavatedCells.includes(cellId)) {
      setData((prev) => ({
        ...prev,
        excavatedCells: [...prev.excavatedCells, cellId],
      }));
    }
  };

  const handleSave = async (markComplete: boolean) => {
    setSaving(true);
    try {
      await saveSubmission({
        activityId: 'act1',
        status: markComplete ? 'completed' : 'draft',
        visibility: 'classroom',
        summary: `Excavadas ${data.excavatedCells.length}/9 cuadrículas · ${
          data.proposalArguments ? 'Propuesta redactada' : 'En elaboración'
        }`,
        payload: data as unknown as Record<string, unknown>,
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePublishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.blogHeadline.trim() || !data.blogSummary.trim()) return;
    setPublishing(true);
    try {
      await publishShowcase({
        category: 'news',
        title: data.blogHeadline.trim(),
        body: data.blogSummary.trim(),
        metadata: {
          excavatedCount: data.excavatedCells.length,
          location: 'Portal de Noticias · Blog TIC',
          diffusionTeamRole: data.diffusionTeamRole?.trim() || '',
          legacyHandoverNote: data.legacyHandoverNote?.trim() || '',
        },
      });
      await handleSave(true);
    } finally {
      setPublishing(false);
    }
  };

  const handleToggleMilestone = async (key: keyof Act1Milestones) => {
    if (!isTeacherAccount) return;
    await updateAct1Milestones({
      ...milestones,
      [key]: !milestones[key],
    });
  };

  return (
    <div className="space-y-8">
      {/* Hitos colectivos de la misión patrimonial */}
      <div className="bg-white border border-[#E2D9C8] rounded-xl p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <p className="text-xs font-mono text-[#57534E]">
              {isTeacherAccount
                ? 'Hoja de ruta colectiva · Problema Socialmente Relevante (PSR)'
                : 'Misión de nuestra clase · Paso a paso'}
            </p>
            <h3 className="text-lg font-serif font-medium text-[#1C1917] mt-0.5">
              Fases para proteger el yacimiento
            </h3>
          </div>
          {isTeacherAccount && (
            <span className="text-xs text-[#144E6B] font-medium">
              Haz clic en cada fase para actualizar el avance del grupo
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {MILESTONE_LABELS.map((item) => {
            const done = milestones[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleToggleMilestone(item.key)}
                disabled={!isTeacherAccount}
                className={`text-left p-3.5 rounded-lg border transition-colors ${
                  done
                    ? 'bg-[#F2ECE2] border-[#144E6B]/40 text-[#1C1917]'
                    : 'bg-[#FAF7F2] border-[#E2D9C8] text-[#57534E]'
                } ${isTeacherAccount ? 'cursor-pointer hover:border-[#144E6B]' : 'cursor-default'}`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-[#1C1917]">{item.label}</span>
                  {done && <Check className="w-4 h-4 text-[#144E6B] shrink-0" />}
                </div>
                <p className="text-xs text-[#57534E] leading-snug">{item.detail}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Zona principal de 2 columnas: Cuadrícula de excavación + Ficha del vestigio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#57534E]">
                Cuadrícula del yacimiento · Progreso{' '}
                <span className="tabular-nums font-semibold text-[#1C1917]">
                  {data.excavatedCells.length}/9
                </span>
              </p>
              <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                Explora y anota los hallazgos
              </h3>
            </div>
            <span className="text-xs text-[#57534E]">Pulsa cada sector para excavar</span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {EXCAVATION_GRID.map((cell) => {
              const revealed = data.excavatedCells.includes(cell.id);
              const active = selectedCellId === cell.id;
              return (
                <button
                  key={cell.id}
                  type="button"
                  onClick={() => toggleExcavate(cell.id)}
                  className={`min-h-[108px] p-3.5 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    active
                      ? 'border-[#144E6B] ring-1 ring-[#144E6B] bg-[#FAF7F2]'
                      : revealed
                      ? 'border-[#D4C7B2] bg-[#FAF7F2]/80 hover:border-[#144E6B]/60'
                      : 'border-[#332E2A] bg-[#292524] text-[#FAF7F2] hover:bg-[#3A3431]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        revealed ? 'text-[#57534E]' : 'text-[#D6CEBE]'
                      }`}
                    >
                      Sector {cell.coord}
                    </span>
                    {!revealed ? (
                      <Shovel className="w-3.5 h-3.5 text-[#D6CEBE]" />
                    ) : cell.category === 'legado' ? (
                      <span className="text-[11px] font-medium text-[#9A4426]">Legado</span>
                    ) : null}
                  </div>

                  {revealed ? (
                    <div>
                      <p className="text-sm font-medium text-[#1C1917] leading-snug">
                        {cell.title}
                      </p>
                      <p className="text-xs text-[#57534E] mt-0.5">{cell.era}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-[#D6CEBE]">Sin excavar · Pulsar para sondear</p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Ilustración editorial del legado arqueológico */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2 border-t border-[#E2D9C8] items-center">
            <div className="sm:col-span-5 space-y-1">
              <div className="overflow-hidden rounded-lg border border-[#E2D9C8] bg-[#F2ECE2] aspect-[4/3]">
                <img
                  src={ASSETS.vestigioCestoGanigo}
                  alt="Ilustración editorial de un cesto de caña tradicional y un gánigo de barro"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[10px] font-mono text-[#78716C]">
                Ilustración editorial didáctica · Piezas reales en la Fototeca
              </p>
            </div>
            <div className="sm:col-span-7 space-y-1.5">
              <p className="text-xs font-mono text-[#9A4426]">
                Legado para el siguiente curso de 6º
              </p>
              <h4 className="text-base font-serif font-medium text-[#1C1917]">
                Cesto de caña y gánigo de barro
              </h4>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Los arqueólogos donan estos dos objetos al grupo clase por defender el yacimiento.
                El gánigo nos habla de la cerámica prehispánica y el cesto de caña nos conectará con
                el taller del artesano en la Actividad 4.
              </p>
            </div>
          </div>
        </div>

        {/* Columna derecha: Ficha de campo del sector seleccionado */}
        <div className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#57534E]">
            <Compass className="w-4 h-4 text-[#144E6B]" />
            <span>Ficha de campo · Sector {selectedCell.coord}</span>
            <span>·</span>
            <span>{selectedCell.era}</span>
          </div>

          {isCellExcavated ? (
            <div className="space-y-4">
              <div>
                <h4 className="text-xl font-serif font-medium text-[#1C1917]">
                  {selectedCell.title}
                </h4>
                <p className="text-sm text-[#1C1917]/85 mt-2 leading-relaxed">
                  {selectedCell.description}
                </p>
              </div>

              <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-4">
                <p className="text-xs font-mono text-[#9A4426] mb-1">
                  ¿Por qué es importante?
                </p>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  {selectedCell.culturalInsight}
                </p>
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-note`}
                  className="block text-xs font-medium text-[#57534E] mb-1.5"
                >
                  Tus apuntes de campo sobre este hallazgo
                </label>
                <textarea
                  id={`${baseId}-note`}
                  rows={3}
                  maxLength={400}
                  value={data.artifactNotes[selectedCell.id] || ''}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      artifactNotes: {
                        ...prev.artifactNotes,
                        [selectedCell.id]: e.target.value,
                      },
                    }))
                  }
                  placeholder="¿Qué nos cuenta esta pieza sobre quienes vivieron en estas islas?"
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#57534E]">
              Pulsa el sector en la cuadrícula para excavar y descubrir qué esconde.
            </p>
          )}
        </div>
      </div>

      {/* Propuesta de defensa patrimonial y Portal de Noticias Blog TIC */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
          <div>
            <p className="text-xs font-mono text-[#57534E]">
              Negociación real · Constructora y Ayuntamiento
            </p>
            <h3 className="text-lg font-serif font-medium text-[#1C1917] mt-0.5">
              Razones para proteger el yacimiento
            </h3>
          </div>

          <div>
            <label
              htmlFor={`${baseId}-proposal`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              ¿Qué razones llevaremos a la encargada de la empresa constructora?
            </label>
            <textarea
              id={`${baseId}-proposal`}
              rows={3}
              maxLength={800}
              value={data.proposalArguments}
              onChange={(e) =>
                setData((prev) => ({ ...prev, proposalArguments: e.target.value }))
              }
              placeholder="Ej. Este lugar guarda la historia de muchas generaciones y demuestra la mezcla de culturas en Canarias..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
            />
          </div>

          <div>
            <label
              htmlFor={`${baseId}-mayor`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              Propuesta para el alcalde en la visita al Ayuntamiento
            </label>
            <textarea
              id={`${baseId}-mayor`}
              rows={3}
              maxLength={800}
              value={data.mayorMessage}
              onChange={(e) => setData((prev) => ({ ...prev, mayorMessage: e.target.value }))}
              placeholder="Ej. Pedimos parar la obra, proteger el terreno y que otros colegios puedan visitarlo..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              Guardar borrador
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              Marcar actividad completada
            </button>
          </div>
        </div>

        {/* Portal de Noticias del Blog TIC */}
        <form
          onSubmit={handlePublishNews}
          className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-mono text-[#57534E]">
                Para el colegio y las familias · Blog TIC
              </p>
              <h3 className="text-lg font-serif font-medium text-[#1C1917] mt-0.5">
                Publicar crónica en el Portal de Noticias
              </h3>
            </div>
            <Newspaper className="w-5 h-5 text-[#144E6B] shrink-0" />
          </div>

          <div>
            <label
              htmlFor={`${baseId}-headline`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              Titular de la noticia
            </label>
            <input
              id={`${baseId}-headline`}
              type="text"
              maxLength={150}
              value={data.blogHeadline}
              onChange={(e) => setData((prev) => ({ ...prev, blogHeadline: e.target.value }))}
              placeholder="Ej. 6º de Primaria logra proteger un yacimiento histórico"
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
            />
          </div>

          <div>
            <label
              htmlFor={`${baseId}-summary`}
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              Crónica para el centro y las familias
            </label>
            <textarea
              id={`${baseId}-summary`}
              rows={4}
              maxLength={1600}
              value={data.blogSummary}
              onChange={(e) => setData((prev) => ({ ...prev, blogSummary: e.target.value }))}
              placeholder="Cuenta qué hallasteis, cómo fue la negociación y qué significa el legado para vuestra clase..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
            />
          </div>

          <div className="pt-3 border-t border-[#E2D9C8] space-y-3">
            <div>
              <label
                htmlFor={`${baseId}-diffrole`}
                className="block text-xs font-medium text-[#57534E] mb-1.5"
              >
                Grupo de difusión por el centro (Bloque V · Emprendeduría social)
              </label>
              <select
                id={`${baseId}-diffrole`}
                value={data.diffusionTeamRole || ''}
                onChange={(e) =>
                  setData((prev) => ({ ...prev, diffusionTeamRole: e.target.value }))
                }
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
              >
                <option value="">Selecciona tu papel en la difusión escolar...</option>
                {DIFFUSION_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-legacy`}
                className="block text-xs font-medium text-[#57534E] mb-1.5"
              >
                Nota de legado para el próximo curso de 6.º (cesto y gánigo)
              </label>
              <textarea
                id={`${baseId}-legacy`}
                rows={2}
                maxLength={500}
                value={data.legacyHandoverNote || ''}
                onChange={(e) =>
                  setData((prev) => ({ ...prev, legacyHandoverNote: e.target.value }))
                }
                placeholder="Ej. Dejamos este cesto de caña y este gánigo a 6.º del curso que viene para que sigan investigando y cuidando nuestra historia..."
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[#57534E]">
              Se mostrará en Murales → Portal de Noticias.
            </span>
            <button
              type="submit"
              disabled={publishing || !data.blogHeadline.trim() || !data.blogSummary.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#9A4426] rounded-lg hover:bg-[#7E351C] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              {publishing ? 'Publicando...' : 'Publicar noticia'}
            </button>
          </div>
        </form>
      </div>

      <SelfEvaluationBar activityId="act1" />
    </div>
  );
}
