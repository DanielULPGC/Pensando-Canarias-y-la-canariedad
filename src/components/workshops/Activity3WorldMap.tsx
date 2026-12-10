import React, { useEffect, useId, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, MapPin, Save, Share2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HISTORICAL_ROLES, HISTORICAL_STAGES } from '../../data/curriculum';
import type { Act3Payload } from '../../types';
import { SelfEvaluationBar } from '../SelfEvaluationBar';

const CHALK_COLORS = [
  { label: 'Tiza atlántico', hex: '#38BDF8' },
  { label: 'Tiza ocre', hex: '#F59E0B' },
  { label: 'Tiza drago', hex: '#4ADE80' },
  { label: 'Tiza barro', hex: '#F87171' },
  { label: 'Tiza alisio', hex: '#C084FC' },
];

const DEFAULT_ACT3: Act3Payload = {
  assignedRoleId: 'arminda',
  comprehensionAnswer: '',
  bioRoute: {
    originPlace: '',
    stops: [],
    currentPlace: 'Canarias',
    chalkColor: '#38BDF8',
    story: '',
  },
  dragoShared: false,
};

export function Activity3WorldMap({ onOpenDrago }: { onOpenDrago: () => void }) {
  const { user, profile, mySubmissionsMap, saveSubmission, publishShowcase } = useApp();
  const baseId = useId();
  const saved = mySubmissionsMap.act3;

  const [stageIdx, setStageIdx] = useState(0);
  const [data, setData] = useState<Act3Payload>(DEFAULT_ACT3);
  const [stopInput, setStopInput] = useState('');
  const [visibility, setVisibility] = useState<'private' | 'classroom'>('private');
  const [saving, setSaving] = useState(false);

  // Reset cleanly whenever switching student profile
  useEffect(() => {
    if (saved?.payload) {
      setVisibility(saved.visibility || 'private');
      const p = saved.payload as Partial<Act3Payload>;
      setData({
        assignedRoleId: p.assignedRoleId || DEFAULT_ACT3.assignedRoleId,
        comprehensionAnswer: p.comprehensionAnswer || '',
        bioRoute: {
          ...DEFAULT_ACT3.bioRoute,
          ...(p.bioRoute || {}),
          stops: Array.isArray(p.bioRoute?.stops) ? p.bioRoute.stops : [],
        },
        dragoShared: Boolean(p.dragoShared),
      });
    } else {
      setVisibility('private');
      setData(DEFAULT_ACT3);
    }
  }, [saved, user.uid]);

  const currentStage = HISTORICAL_STAGES[stageIdx] || HISTORICAL_STAGES[0];
  const activeRole =
    HISTORICAL_ROLES.find((r) => r.id === data.assignedRoleId) || HISTORICAL_ROLES[0];

  const addStop = () => {
    const clean = stopInput.trim();
    if (!clean || data.bioRoute.stops.length >= 5) return;
    setData((prev) => ({
      ...prev,
      bioRoute: { ...prev.bioRoute, stops: [...prev.bioRoute.stops, clean] },
    }));
    setStopInput('');
  };

  const removeStop = (idx: number) => {
    setData((prev) => ({
      ...prev,
      bioRoute: {
        ...prev.bioRoute,
        stops: prev.bioRoute.stops.filter((_, i) => i !== idx),
      },
    }));
  };

  const handleSave = async (markComplete: boolean, shareToDrago = false) => {
    setSaving(true);
    try {
      const nextVis = shareToDrago ? 'classroom' : visibility;
      if (shareToDrago) setVisibility('classroom');

      await saveSubmission({
        activityId: 'act3',
        status: markComplete || shareToDrago ? 'completed' : 'draft',
        visibility: nextVis,
        summary: `Rol: ${activeRole.name} · Ruta: ${data.bioRoute.originPlace || 'Canarias'} → ${
          data.bioRoute.currentPlace || 'Canarias'
        }`,
        payload: { ...data, dragoShared: shareToDrago || data.dragoShared },
      });

      if (shareToDrago) {
        const stopsLine = [
          data.bioRoute.originPlace || 'Raíz familiar',
          ...data.bioRoute.stops,
          data.bioRoute.currentPlace || 'Canarias',
        ].join(' → ');

        await publishShowcase({
          itemId: `drago_route_${profile.uid}`,
          category: 'drago',
          title: `Ruta biográfica de ${profile.displayName}`,
          body: data.bioRoute.story || `Trayectoria vital compartida: ${stopsLine}`,
          metadata: {
            type: 'route',
            route: stopsLine,
            roleName: activeRole.name,
            chalkColor: data.bioRoute.chalkColor,
          },
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Macro Mapa-Mundi a Tiza en el suelo del patio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-[#181715] text-[#FAF7F2] border border-[#2F2B27] rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#D6CEBE]">
                Macro mapa-mundi a tiza · Etapa {currentStage.step} de {HISTORICAL_STAGES.length}
              </p>
              <h3 className="text-xl font-serif font-medium text-[#FAF7F2] mt-0.5">
                {currentStage.title}
              </h3>
            </div>
            <span className="text-xs font-mono text-[#D6CEBE]">
              {currentStage.period} · {currentStage.colorLabel}
            </span>
          </div>

          {/* Lienzo SVG estilizado de patio escolar y trazos de tiza */}
          <div className="relative rounded-lg overflow-hidden border border-[#332E2A] bg-[#1F1D1B]">
            <svg
              viewBox="0 0 800 420"
              className="w-full h-auto"
              role="img"
              aria-label="Macro mapa-mundi a tiza mostrando movimientos poblacionales hacia y desde Canarias"
            >
              <defs>
                <pattern id="chalkGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(255,255,255,0.04)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="800" height="420" fill="url(#chalkGrid)" />

              {/* América */}
              <path
                d="M 95 75 Q 155 60 205 110 L 185 170 L 215 215 L 255 245 L 235 345 L 185 370 L 160 285 L 125 220 L 90 145 Z"
                fill="rgba(250,247,242,0.05)"
                stroke="rgba(250,247,242,0.28)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x="145" y="160" fill="rgba(250,247,242,0.55)" fontSize="11" fontFamily="monospace">
                AMÉRICA
              </text>
              <text x="175" y="258" fill="rgba(250,247,242,0.6)" fontSize="10">
                Cuba · Venezuela
              </text>

              {/* Europa */}
              <path
                d="M 380 55 L 495 45 L 545 100 L 490 148 L 415 152 L 385 128 Z"
                fill="rgba(250,247,242,0.05)"
                stroke="rgba(250,247,242,0.28)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x="442" y="102" fill="rgba(250,247,242,0.55)" fontSize="11" fontFamily="monospace">
                EUROPA
              </text>

              {/* África */}
              <path
                d="M 395 175 L 515 168 L 565 225 L 535 355 L 465 375 L 415 280 L 392 225 Z"
                fill="rgba(250,247,242,0.05)"
                stroke="rgba(250,247,242,0.28)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x="458" y="255" fill="rgba(250,247,242,0.55)" fontSize="11" fontFamily="monospace">
                ÁFRICA
              </text>

              {/* Rutas históricas acumuladas hasta la etapa actual */}
              {HISTORICAL_STAGES.slice(0, stageIdx + 1).map((st, idx) => {
                const isLatest = idx === stageIdx;
                return (
                  <g key={st.id} opacity={isLatest ? 1 : 0.42}>
                    <path
                      d={st.routePath}
                      fill="none"
                      stroke={st.color}
                      strokeWidth={isLatest ? 3.5 : 2}
                      strokeLinecap="round"
                      strokeDasharray={isLatest ? '8 5' : '4 5'}
                    />
                    <circle
                      cx={st.originCoords[0]}
                      cy={st.originCoords[1]}
                      r={isLatest ? 5 : 3.5}
                      fill={st.color}
                    />
                    {st.secondaryOriginCoords && (
                      <circle
                        cx={st.secondaryOriginCoords[0]}
                        cy={st.secondaryOriginCoords[1]}
                        r={isLatest ? 5 : 3.5}
                        fill={st.color}
                      />
                    )}
                  </g>
                );
              })}

              {/* Archipiélago Canario en el centro atlántico */}
              <g>
                <circle
                  cx="365"
                  cy="205"
                  r="14"
                  fill="rgba(20,78,107,0.35)"
                  stroke="#FAF7F2"
                  strokeWidth="1.5"
                />
                <circle cx="358" cy="204" r="2.2" fill="#FAF7F2" />
                <circle cx="364" cy="206" r="2.6" fill="#FAF7F2" />
                <circle cx="370" cy="203" r="2.2" fill="#FAF7F2" />
                <text
                  x="365"
                  y="233"
                  textAnchor="middle"
                  fill="#FAF7F2"
                  fontSize="11"
                  fontWeight="700"
                >
                  CANARIAS
                </text>
              </g>
            </svg>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-mono text-[#D6CEBE]">{currentStage.originLabel}</p>
            <p className="text-sm text-[#E5DFD5] leading-relaxed">{currentStage.narration}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#2F2B27]">
            <div className="flex items-center gap-1.5">
              {HISTORICAL_STAGES.map((st, i) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStageIdx(i)}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                    stageIdx === i
                      ? 'bg-[#FAF7F2] text-[#181715] font-semibold'
                      : 'bg-[#292524] text-[#D6CEBE] hover:bg-[#3A3431]'
                  }`}
                >
                  0{st.step}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stageIdx === 0}
                onClick={() => setStageIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#3E3934] text-[#FAF7F2] disabled:opacity-40 hover:bg-[#292524] cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Anterior
              </button>
              <button
                type="button"
                disabled={stageIdx === HISTORICAL_STAGES.length - 1}
                onClick={() => setStageIdx((i) => Math.min(HISTORICAL_STAGES.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#FAF7F2] text-[#181715] disabled:opacity-40 hover:bg-[#E5DFD5] cursor-pointer whitespace-nowrap"
              >
                Siguiente etapa
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Columna derecha: Tarjetas de roles históricos */}
        <div className="lg:col-span-4 bg-white border border-[#E2D9C8] rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-mono text-[#57534E]">
                Teatralización histórica · Tarjetas de rol
              </p>
              <h3 className="text-lg font-serif font-medium text-[#1C1917] mt-0.5">
                Elige tu personaje «ancestro»
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {HISTORICAL_ROLES.map((role) => {
                const selected = role.id === data.assignedRoleId;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      setData((prev) => ({ ...prev, assignedRoleId: role.id }));
                      const idx = HISTORICAL_STAGES.findIndex((s) => s.id === role.stageId);
                      if (idx >= 0) setStageIdx(idx);
                    }}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#FAF7F2] border-[#144E6B] ring-1 ring-[#144E6B]'
                        : 'bg-white border-[#E2D9C8] hover:border-[#144E6B]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#1C1917]">{role.name}</span>
                      <span className="text-[11px] font-mono text-[#57534E]">{role.era}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-4 space-y-2">
              <p className="text-xs font-medium text-[#1C1917]">{activeRole.summary}</p>
              <p className="text-xs text-[#9A4426] leading-relaxed">{activeRole.promptQuestion}</p>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-role-ans`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Tu reflexión sobre este personaje
              </label>
              <textarea
                id={`${baseId}-role-ans`}
                rows={3}
                maxLength={500}
                value={data.comprehensionAnswer}
                onChange={(e) =>
                  setData((prev) => ({ ...prev, comprehensionAnswer: e.target.value }))
                }
                placeholder="¿Qué sintió tu personaje y qué aprendemos hoy de su recorrido?"
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mi ruta biográfica actual y conexión con el Mural del Drago */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#57534E]">
                Mi historia · También formo parte de este mapa
              </p>
              <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                Traza tu propia ruta hacia y dentro de Canarias
              </h3>
            </div>
            <span className="text-xs text-[#57534E]">Respetando siempre tu privacidad</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor={`${baseId}-origin`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Lugar de origen o punto de partida (tuyo o de tu familia)
              </label>
              <input
                id={`${baseId}-origin`}
                type="text"
                maxLength={80}
                value={data.bioRoute.originPlace}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    bioRoute: { ...prev.bioRoute, originPlace: e.target.value },
                  }))
                }
                placeholder="Ej. Medianías de Gáldar, Venezuela, Marruecos, Tenerife..."
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>
            <div>
              <label
                htmlFor={`${baseId}-current`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Lugar actual en Canarias
              </label>
              <input
                id={`${baseId}-current`}
                type="text"
                maxLength={80}
                value={data.bioRoute.currentPlace}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    bioRoute: { ...prev.bioRoute, currentPlace: e.target.value },
                  }))
                }
                placeholder="Ej. Casco urbano, costa, barrio actual..."
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={`${baseId}-stop`}
              className="block text-xs font-medium text-[#57534E] mb-1"
            >
              Lugares intermedios o etapas importantes (opcional, máx. 5)
            </label>
            <div className="flex gap-2">
              <input
                id={`${baseId}-stop`}
                type="text"
                maxLength={60}
                value={stopInput}
                onChange={(e) => setStopInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addStop();
                  }
                }}
                placeholder="Añade un lugar intermedio..."
                className="flex-1 rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
              <button
                type="button"
                onClick={addStop}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#F2ECE2] text-[#1C1917] hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
              >
                Añadir etapa
              </button>
            </div>

            {data.bioRoute.stops.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs text-[#1C1917]">
                <span className="font-medium">{data.bioRoute.originPlace || 'Inicio'}</span>
                {data.bioRoute.stops.map((st, idx) => (
                  <React.Fragment key={`${st}-${idx}`}>
                    <span className="text-[#57534E]">→</span>
                    <button
                      type="button"
                      onClick={() => removeStop(idx)}
                      title="Quitar parada"
                      className="underline decoration-[#E2D9C8] hover:text-[#9A4426] cursor-pointer"
                    >
                      {st}
                    </button>
                  </React.Fragment>
                ))}
                <span className="text-[#57534E]">→</span>
                <span className="font-medium text-[#144E6B]">
                  {data.bioRoute.currentPlace || 'Canarias'}
                </span>
              </div>
            )}
          </div>

          <div>
            <p className="block text-xs font-medium text-[#57534E] mb-1.5">
              Color de tiza para tu ruta
            </p>
            <div className="flex flex-wrap gap-2">
              {CHALK_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      bioRoute: { ...prev.bioRoute, chalkColor: c.hex },
                    }))
                  }
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg border cursor-pointer transition-colors ${
                    data.bioRoute.chalkColor === c.hex
                      ? 'border-[#1C1917] bg-[#F2ECE2] font-semibold'
                      : 'border-[#E2D9C8] bg-white text-[#57534E]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor={`${baseId}-story`}
              className="block text-xs font-medium text-[#57534E] mb-1"
            >
              Relato breve de tu trayectoria (comparte solo lo que te haga sentir cómodo/a)
            </label>
            <textarea
              id={`${baseId}-story`}
              rows={3}
              maxLength={600}
              value={data.bioRoute.story}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  bioRoute: { ...prev.bioRoute, story: e.target.value },
                }))
              }
              placeholder="Ej. Mis abuelos bajaron de las medianías y cada semana volvemos a visitar el barranco..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false, false)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              Guardar en privado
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
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#3D5A45] rounded-lg hover:bg-[#2F4736] cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              Sumar ruta al Drago
            </button>
          </div>
        </div>

        {/* Enlace al Mural colectivo La genealogía de nuestro Drago */}
        <div className="lg:col-span-4 bg-[#F2ECE2]/80 border border-[#E2D9C8] rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#3D5A45]">
              <MapPin className="w-4 h-4" />
              <span>Mural simbólico colectivo</span>
            </div>
            <h4 className="text-xl font-serif font-medium text-[#1C1917]">
              La genealogía de nuestro Drago
            </h4>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Las infografías de la Actividad 2 y las rutas biográficas compartidas cuelgan juntas
              de las ramas de nuestro Drago para compartir nuestras historias con respeto.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenDrago}
            className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#1C1917] rounded-lg hover:bg-[#2E2A27] transition-colors cursor-pointer whitespace-nowrap"
          >
            Abrir el Mural del Drago
          </button>
        </div>
      </div>

      <SelfEvaluationBar activityId="act3" />
    </div>
  );
}
