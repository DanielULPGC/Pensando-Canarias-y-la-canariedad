import React, { useEffect, useId, useState } from 'react';
import { Check, Eye, EyeOff, Save, Share2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Act2Payload } from '../../types';
import { AudioRecorderControl } from '../AudioRecorderControl';
import { DrawingImageControl } from '../DrawingImageControl';
import { SelfEvaluationBar } from '../SelfEvaluationBar';

const DEFAULT_ACT2: Act2Payload = {
  familyInterview: {
    personName: '',
    relationship: '',
    yesterdayVsToday: '',
    familyTradition: '',
    originsNote: '',
    audioDataUrl: '',
  },
  circles: {
    c1Intrapersonal: '',
    c2Interpersonal: '',
    c3MiCultura: '',
    c4Canarias: '',
    selfSymbol: 'Sol atlántico',
  },
  hexagon: {
    centerName: '',
    centerDrawingNote: '',
    portraitDataUrl: '',
    tab1Value: '',
    tab2Value: '',
    tab3Fear: '',
    tab4Fear: '',
    tab5Capable: '',
    tab6Capable: '',
  },
};

type SubTab = 'entrevista' | 'circulos' | 'hexagono';

const CIRCLE_META = [
  {
    key: 'c4Canarias' as const,
    number: '4º Círculo · Más grande',
    label: 'Mi lugar: Canarias',
    hint: 'Cosas que consideras canarias y que vives en tu día a día (paisaje, palabras, fiestas, respeto).',
    radius: 176,
    fill: '#E5EFEF',
    stroke: '#144E6B',
  },
  {
    key: 'c3MiCultura' as const,
    number: '3º Círculo',
    label: 'Mi cultura cada día',
    hint: 'Palabras, comidas, músicas, juegos o costumbres que vives en tu casa.',
    radius: 132,
    fill: '#F4EBDD',
    stroke: '#9C6B21',
  },
  {
    key: 'c2Interpersonal' as const,
    number: '2º Círculo',
    label: 'Mis personas cercanas',
    hint: 'Familia, amistades, lo que os aportáis y recuerdos bonitos compartidos.',
    radius: 90,
    fill: '#F7E7DF',
    stroke: '#9A4426',
  },
  {
    key: 'c1Intrapersonal' as const,
    number: '1º Círculo · El centro',
    label: 'Mi mundo interior',
    hint: 'Cómo eres por dentro: tus gustos, tus alegrías, tus miedos y lo que te hace único/a.',
    radius: 48,
    fill: '#FFFFFF',
    stroke: '#1C1917',
  },
];

const HEX_TABS = [
  {
    key: 'tab1Value' as const,
    num: '1',
    group: 'Lo que valoro',
    prompt: 'Algo que valoro mucho y me importa sobre el lugar donde vivo (1)',
    angleDeg: -90,
    color: '#144E6B',
  },
  {
    key: 'tab2Value' as const,
    num: '2',
    group: 'Lo que valoro',
    prompt: 'Algo que valoro mucho y me importa sobre el lugar donde vivo (2)',
    angleDeg: -30,
    color: '#144E6B',
  },
  {
    key: 'tab3Fear' as const,
    num: '3',
    group: 'Miedos o pereza',
    prompt: 'Algo que me dio miedo o pereza expresar o hacer en el reto (1)',
    angleDeg: 30,
    color: '#9A4426',
  },
  {
    key: 'tab4Fear' as const,
    num: '4',
    group: 'Miedos o pereza',
    prompt: 'Algo que me dio miedo o pereza expresar o hacer en el reto (2)',
    angleDeg: 90,
    color: '#9A4426',
  },
  {
    key: 'tab5Capable' as const,
    num: '5',
    group: 'De qué fui capaz',
    prompt: 'De qué sentí que fui capaz durante la actividad (1)',
    angleDeg: 150,
    color: '#3D5A45',
  },
  {
    key: 'tab6Capable' as const,
    num: '6',
    group: 'De qué fui capaz',
    prompt: 'De qué sentí que fui capaz durante la actividad (2)',
    angleDeg: 210,
    color: '#3D5A45',
  },
];

export function Activity2Identity() {
  const { user, profile, mySubmissionsMap, saveSubmission, publishShowcase } = useApp();
  const baseId = useId();
  const saved = mySubmissionsMap.act2;

  const [tab, setTab] = useState<SubTab>('circulos');
  const [data, setData] = useState<Act2Payload>(DEFAULT_ACT2);
  const [visibility, setVisibility] = useState<'private' | 'classroom'>('private');
  const [activeCircle, setActiveCircle] = useState<keyof Act2Payload['circles']>('c1Intrapersonal');
  const [openPetal, setOpenPetal] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  // Reset cleanly whenever switching student profile
  useEffect(() => {
    if (saved?.payload) {
      setVisibility(saved.visibility || 'private');
      const p = saved.payload as Partial<Act2Payload>;
      setData({
        familyInterview: { ...DEFAULT_ACT2.familyInterview, ...(p.familyInterview || {}) },
        circles: { ...DEFAULT_ACT2.circles, ...(p.circles || {}) },
        hexagon: {
          ...DEFAULT_ACT2.hexagon,
          centerName: profile.displayName || '',
          ...(p.hexagon || {}),
        },
      });
    } else {
      setVisibility('private');
      setData({
        ...DEFAULT_ACT2,
        hexagon: {
          ...DEFAULT_ACT2.hexagon,
          centerName: profile.displayName || '',
        },
      });
    }
  }, [saved, user.uid, profile.displayName]);

  const handleSave = async (markComplete: boolean) => {
    setSaving(true);
    try {
      const filledCircles = [
        data.circles.c1Intrapersonal,
        data.circles.c2Interpersonal,
        data.circles.c3MiCultura,
        data.circles.c4Canarias,
      ].filter((s) => s.trim().length > 0).length;

      await saveSubmission({
        activityId: 'act2',
        status: markComplete ? 'completed' : 'draft',
        visibility,
        summary: `Círculos completados: ${filledCircles}/4 · Hexágono: ${
          data.hexagon.tab5Capable ? 'Con reflexión personal' : 'En proceso'
        }`,
        payload: data as unknown as Record<string, unknown>,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleHangOnDrago = async () => {
    setSaving(true);
    try {
      setVisibility('classroom');
      await saveSubmission({
        activityId: 'act2',
        status: 'completed',
        visibility: 'classroom',
        summary: 'Infografías de Círculos y Hexágono compartidas en el Mural del Drago',
        payload: data as unknown as Record<string, unknown>,
      });

      const bodyParts = [
        data.circles.c3MiCultura ? `Mi cultura: ${data.circles.c3MiCultura}` : '',
        data.circles.c4Canarias ? `Canarias para mí: ${data.circles.c4Canarias}` : '',
        data.hexagon.tab5Capable ? `Me sentí capaz de: ${data.hexagon.tab5Capable}` : '',
      ].filter(Boolean);

      await publishShowcase({
        itemId: `drago_${profile.uid}`,
        category: 'drago',
        title: `Infografía personal de ${data.hexagon.centerName || profile.displayName}`,
        body:
          bodyParts.join(' · ') ||
          'Infografía personal compartida voluntariamente en La genealogía de nuestro Drago.',
        metadata: {
          c1: data.circles.c1Intrapersonal.slice(0, 200),
          c2: data.circles.c2Interpersonal.slice(0, 200),
          c3: data.circles.c3MiCultura.slice(0, 200),
          c4: data.circles.c4Canarias.slice(0, 200),
          value: data.hexagon.tab1Value.slice(0, 200),
          capable: data.hexagon.tab5Capable.slice(0, 200),
          portraitDataUrl: data.hexagon.portraitDataUrl || '',
        },
      });
    } finally {
      setSaving(false);
    }
  };

  const selectedCircleInfo =
    CIRCLE_META.find((c) => c.key === activeCircle) || CIRCLE_META[3];
  const activeHexTab = HEX_TABS[openPetal] || HEX_TABS[0];

  return (
    <div className="space-y-6">
      {/* Barra de subtalleres y control DUA de privacidad */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-[#E2D9C8] rounded-xl px-5 py-4">
        <div className="flex items-center gap-1 p-1 bg-[#F2ECE2] rounded-lg">
          {(
            [
              { id: 'entrevista', label: '1. Charla con mi familia' },
              { id: 'circulos', label: '2. Mis 4 círculos' },
              { id: 'hexagono', label: '3. Mi hexágono' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setVisibility((v) => (v === 'private' ? 'classroom' : 'private'))}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E2D9C8] bg-[#FAF7F2] text-[#1C1917] hover:border-[#144E6B] transition-colors cursor-pointer whitespace-nowrap"
        >
          {visibility === 'private' ? (
            <>
              <EyeOff className="w-3.5 h-3.5 text-[#9A4426]" />
              Privado (solo tú y tu docente)
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-[#144E6B]" />
              Visible para compartir en el Drago
            </>
          )}
        </button>
      </div>

      {/* SUBTAB 1: ENTREVISTA FAMILIAR */}
      {tab === 'entrevista' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-[#F2ECE2]/70 border border-[#E2D9C8] rounded-xl p-6 space-y-4">
            <p className="text-xs font-mono text-[#9A4426]">Recuerdos de casa · Guía opcional</p>
            <h3 className="text-xl font-serif font-medium text-[#1C1917]">
              Conversar en casa sobre nuestras raíces
            </h3>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Antes de hacer tus infografías, charla con alguien de tu familia o entorno cercano.
              Puedes escribir sus recuerdos o grabar un breve audio si le apetece. Nunca tienes que
              compartir en público nada demasiado personal.
            </p>
            <ul className="space-y-2 text-sm text-[#1C1917]/85 pt-2">
              <li>· ¿Cómo era un día normal en tu infancia?</li>
              <li>· ¿Qué seguimos haciendo hoy que ya hacíamos ayer?</li>
              <li>· ¿Qué palabras, comidas o costumbres son muy nuestras?</li>
              <li>· ¿De qué lugares vienen nuestras historias familiares?</li>
            </ul>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
            <AudioRecorderControl
              label="Grabación familiar opcional (voz en casa)"
              helperText="Graba hasta 30 segundos de un recuerdo contado por tu familia o sube un audio corto."
              value={data.familyInterview.audioDataUrl}
              onChange={(audioDataUrl) =>
                setData((prev) => ({
                  ...prev,
                  familyInterview: { ...prev.familyInterview, audioDataUrl },
                }))
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`${baseId}-person`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  ¿Con quién has conversado?
                </label>
                <input
                  id={`${baseId}-person`}
                  type="text"
                  maxLength={100}
                  value={data.familyInterview.personName}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      familyInterview: { ...prev.familyInterview, personName: e.target.value },
                    }))
                  }
                  placeholder="Nombre o apodo cariñoso"
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${baseId}-rel`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Vínculo familiar o cercano
                </label>
                <input
                  id={`${baseId}-rel`}
                  type="text"
                  maxLength={80}
                  value={data.familyInterview.relationship}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      familyInterview: { ...prev.familyInterview, relationship: e.target.value },
                    }))
                  }
                  placeholder="Ej. Abuela, padre, tío, vecina..."
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-yest`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                ¿Qué hacían antes que todavía hacemos hoy?
              </label>
              <textarea
                id={`${baseId}-yest`}
                rows={2}
                maxLength={500}
                value={data.familyInterview.yesterdayVsToday}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    familyInterview: { ...prev.familyInterview, yesterdayVsToday: e.target.value },
                  }))
                }
                placeholder="Fragmento o resumen de lo que te contó..."
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>

            <div>
              <label
                htmlFor={`${baseId}-trad`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Costumbres, palabras o recetas propias de nuestra familia
              </label>
              <textarea
                id={`${baseId}-trad`}
                rows={2}
                maxLength={500}
                value={data.familyInterview.familyTradition}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    familyInterview: { ...prev.familyInterview, familyTradition: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>

            <div>
              <label
                htmlFor={`${baseId}-orig`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Nuestros orígenes y lugares importantes
              </label>
              <textarea
                id={`${baseId}-orig`}
                rows={2}
                maxLength={500}
                value={data.familyInterview.originsNote}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    familyInterview: { ...prev.familyInterview, originsNote: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: INFOGRAFÍA 1 — CÍRCULOS CONCÉNTRICOS */}
      {tab === 'circulos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white border border-[#E2D9C8] rounded-xl p-6 flex flex-col items-center justify-center">
            <div className="w-full flex items-baseline justify-between mb-2">
              <p className="text-xs font-mono text-[#57534E]">
                Infografía 1 · De mi mundo interior hasta Canarias
              </p>
              <span className="text-xs text-[#144E6B]">Pulsa un círculo para editarlo</span>
            </div>

            <svg
              viewBox="0 0 400 400"
              className="w-full max-w-[390px] h-auto select-none"
              role="img"
              aria-label="Diagrama interactivo de cuatro círculos concéntricos identitarios"
            >
              <defs>
                <clipPath id="centerPortraitClip">
                  <circle cx="200" cy="200" r="42" />
                </clipPath>
              </defs>
              {CIRCLE_META.map((c) => {
                const isSelected = activeCircle === c.key;
                const val = data.circles[c.key];
                return (
                  <g
                    key={c.key}
                    role="button"
                    tabIndex={0}
                    aria-label={`${c.number}: ${c.label}`}
                    onClick={() => setActiveCircle(c.key)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveCircle(c.key);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle
                      cx={200}
                      cy={200}
                      r={c.radius}
                      fill={c.fill}
                      stroke={c.stroke}
                      strokeWidth={isSelected ? 3 : 1.5}
                    />
                    <text
                      x={200}
                      y={200 - c.radius + 20}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight={isSelected ? '700' : '600'}
                      fill={c.stroke}
                    >
                      {c.label}
                    </text>
                    {val && c.key !== 'c1Intrapersonal' && (
                      <text
                        x={200}
                        y={200 - c.radius + 35}
                        textAnchor="middle"
                        fontSize="9.5"
                        fill="#57534E"
                      >
                        {val.length > 34 ? `${val.slice(0, 34)}…` : val}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Foto/dibujo o texto en el centro */}
              {data.hexagon.portraitDataUrl ? (
                <image
                  href={data.hexagon.portraitDataUrl}
                  x="158"
                  y="158"
                  width="84"
                  height="84"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#centerPortraitClip)"
                  className="pointer-events-none"
                />
              ) : (
                <>
                  <text
                    x={200}
                    y={197}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#1C1917"
                    className="pointer-events-none"
                  >
                    {data.hexagon.centerName || profile.displayName || 'Yo'}
                  </text>
                  <text
                    x={200}
                    y={213}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#57534E"
                    className="pointer-events-none"
                  >
                    {data.circles.selfSymbol}
                  </text>
                </>
              )}
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-xl p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-mono text-[#9A4426]">{selectedCircleInfo.number}</p>
                <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                  {selectedCircleInfo.label}
                </h3>
                <p className="text-sm text-[#57534E] mt-1 leading-relaxed">
                  {selectedCircleInfo.hint}
                </p>
              </div>

              <label htmlFor={`${baseId}-circle-text`} className="sr-only">
                {selectedCircleInfo.label}
              </label>
              <textarea
                id={`${baseId}-circle-text`}
                rows={4}
                maxLength={500}
                value={data.circles[selectedCircleInfo.key]}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    circles: { ...prev.circles, [selectedCircleInfo.key]: e.target.value },
                  }))
                }
                placeholder="Escribe palabras, recuerdos, gustos o elementos que te representan aquí..."
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
              />

              {selectedCircleInfo.key === 'c1Intrapersonal' && (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor={`${baseId}-symbol`}
                      className="block text-xs font-medium text-[#57534E] mb-1"
                    >
                      Símbolo personal para tu centro
                    </label>
                    <input
                      id={`${baseId}-symbol`}
                      type="text"
                      maxLength={40}
                      value={data.circles.selfSymbol}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          circles: { ...prev.circles, selfSymbol: e.target.value },
                        }))
                      }
                      placeholder="Ej. Ola atlántica, estrella, montaña..."
                      className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
                    />
                  </div>

                  <DrawingImageControl
                    label="Tu dibujo o foto en el centro (opcional)"
                    helperText="Aparecerá dentro de tu primer círculo y en el centro de tu hexágono."
                    value={data.hexagon.portraitDataUrl}
                    onChange={(portraitDataUrl) =>
                      setData((prev) => ({
                        ...prev,
                        hexagon: { ...prev.hexagon, portraitDataUrl },
                      }))
                    }
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#E2D9C8]">
              {CIRCLE_META.slice()
                .reverse()
                .map((c, idx) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setActiveCircle(c.key)}
                    className={`px-3 py-2 text-xs text-left rounded-lg border transition-colors cursor-pointer truncate ${
                      activeCircle === c.key
                        ? 'bg-[#144E6B] text-white border-[#144E6B]'
                        : 'bg-[#FAF7F2] text-[#1C1917] border-[#E2D9C8] hover:border-[#144E6B]/50'
                    }`}
                  >
                    {idx + 1}º {c.label}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: INFOGRAFÍA 2 — HEXÁGONO DESPLEGABLE */}
      {tab === 'hexagono' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white border border-[#E2D9C8] rounded-xl p-6 flex flex-col items-center justify-center">
            <div className="w-full flex items-baseline justify-between mb-3">
              <p className="text-xs font-mono text-[#57534E]">
                Infografía 2 · Hexágono central con 6 pestañas desplegables
              </p>
              <span className="text-xs text-[#144E6B]">Pulsa cada pestaña para abrirla</span>
            </div>

            <svg
              viewBox="0 0 440 400"
              className="w-full max-w-[420px] h-auto select-none"
              role="img"
              aria-label="Hexágono personal interactivo con seis pestañas plegables"
            >
              <defs>
                <clipPath id="hexCenterClip">
                  <polygon
                    points={Array.from({ length: 6 })
                      .map((_, i) => {
                        const a = ((60 * i - 30) * Math.PI) / 180;
                        return `${220 + 56 * Math.cos(a)},${200 + 56 * Math.sin(a)}`;
                      })
                      .join(' ')}
                  />
                </clipPath>
              </defs>

              {/* 6 pestañas exteriores */}
              {HEX_TABS.map((petal, idx) => {
                const rad = (petal.angleDeg * Math.PI) / 180;
                const cx = 220 + Math.cos(rad) * 124;
                const cy = 200 + Math.sin(rad) * 124;
                const isOpen = openPetal === idx;
                const hasText = data.hexagon[petal.key].trim().length > 0;
                const pts = Array.from({ length: 6 })
                  .map((_, i) => {
                    const a = ((60 * i - 30) * Math.PI) / 180;
                    const r = isOpen ? 56 : 50;
                    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
                  })
                  .join(' ');
                return (
                  <g
                    key={petal.key}
                    role="button"
                    tabIndex={0}
                    aria-label={`Pestaña ${petal.num}: ${petal.group}`}
                    onClick={() => setOpenPetal(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setOpenPetal(idx);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <polygon
                      points={pts}
                      fill={isOpen ? petal.color : hasText ? '#F2ECE2' : '#FAF7F2'}
                      stroke={petal.color}
                      strokeWidth={isOpen ? 2.5 : 1.5}
                    />
                    <text
                      x={cx}
                      y={cy - 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={isOpen ? '#FFFFFF' : petal.color}
                    >
                      Pestaña {petal.num}
                    </text>
                    <text
                      x={cx}
                      y={cy + 12}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill={isOpen ? '#FAF7F2' : '#57534E'}
                    >
                      {petal.group}
                    </text>
                  </g>
                );
              })}

              {/* Hexágono central */}
              <polygon
                points={Array.from({ length: 6 })
                  .map((_, i) => {
                    const a = ((60 * i - 30) * Math.PI) / 180;
                    return `${220 + 62 * Math.cos(a)},${200 + 62 * Math.sin(a)}`;
                  })
                  .join(' ')}
                fill="#FFFFFF"
                stroke="#1C1917"
                strokeWidth={2}
              />
              {data.hexagon.portraitDataUrl ? (
                <image
                  href={data.hexagon.portraitDataUrl}
                  x="164"
                  y="144"
                  width="112"
                  height="112"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#hexCenterClip)"
                />
              ) : (
                <>
                  <text
                    x={220}
                    y={194}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="#1C1917"
                  >
                    {(data.hexagon.centerName || profile.displayName || 'Mi nombre').slice(0, 18)}
                  </text>
                  <text x={220} y={211} textAnchor="middle" fontSize="9.5" fill="#57534E">
                    Autorretrato
                  </text>
                </>
              )}
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4">
            <div className="grid grid-cols-1 gap-3 pb-4 border-b border-[#E2D9C8]">
              <div>
                <label
                  htmlFor={`${baseId}-hex-name`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Hexágono central · Nombre y apellidos
                </label>
                <input
                  id={`${baseId}-hex-name`}
                  type="text"
                  maxLength={80}
                  value={data.hexagon.centerName}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      hexagon: { ...prev.hexagon, centerName: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${baseId}-hex-draw`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  ¿Cómo me represento a mí mismo/a?
                </label>
                <input
                  id={`${baseId}-hex-draw`}
                  type="text"
                  maxLength={140}
                  value={data.hexagon.centerDrawingNote}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      hexagon: { ...prev.hexagon, centerDrawingNote: e.target.value },
                    }))
                  }
                  placeholder="Describe tu dibujo o símbolo personal..."
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
                />
              </div>

              <DrawingImageControl
                label="Autorretrato dibujado o foto (opcional)"
                value={data.hexagon.portraitDataUrl}
                onChange={(portraitDataUrl) =>
                  setData((prev) => ({
                    ...prev,
                    hexagon: { ...prev.hexagon, portraitDataUrl },
                  }))
                }
              />
            </div>

            <div>
              <p className="text-xs font-mono" style={{ color: activeHexTab.color }}>
                Pestaña {activeHexTab.num} · {activeHexTab.group}
              </p>
              <label
                htmlFor={`${baseId}-petal-text`}
                className="block text-sm font-medium text-[#1C1917] mt-1 mb-2"
              >
                {activeHexTab.prompt}
              </label>
              <textarea
                id={`${baseId}-petal-text`}
                rows={3}
                maxLength={400}
                value={data.hexagon[activeHexTab.key]}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    hexagon: { ...prev.hexagon, [activeHexTab.key]: e.target.value },
                  }))
                }
                placeholder="Expresa con libertad lo que sentiste y piensas..."
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#144E6B]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {HEX_TABS.map((t, idx) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setOpenPetal(idx)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                    openPetal === idx
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-[#FAF7F2] text-[#57534E] border-[#E2D9C8] hover:text-[#1C1917]'
                  }`}
                >
                  P{t.num}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Barra de acciones de guardado y publicación en el Drago */}
      <div className="bg-white border border-[#E2D9C8] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#57534E] max-w-xl leading-relaxed">
          Tus infografías se guardan en tu cuaderno personal. Si te apetece, puedes colgarlas
          también en el mural colectivo <strong>«La genealogía de nuestro Drago»</strong>.
        </p>
        <div className="flex flex-wrap items-center gap-3">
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
            Completar actividad
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleHangOnDrago}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#3D5A45] rounded-lg hover:bg-[#2F4736] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            Colgar en el Drago
          </button>
        </div>
      </div>

      <SelfEvaluationBar activityId="act2" />
    </div>
  );
}
