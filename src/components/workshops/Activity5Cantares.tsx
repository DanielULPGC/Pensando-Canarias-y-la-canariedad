import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Eye, EyeOff, Play, RotateCcw, Save, Share2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SAMPLE_CANTARES } from '../../data/curriculum';
import type { Act5Payload } from '../../types';
import { evaluateCantar } from '../../utils/metrics';
import { AudioRecorderControl } from '../AudioRecorderControl';
import { SelfEvaluationBar } from '../SelfEvaluationBar';

const FINGER_META = [
  { idx: 0, name: 'Dedo índice', label: 'Verso 1', rhymeABAB: 'Rima A', rhymeABCB: 'Libre (A)' },
  { idx: 1, name: 'Dedo medio', label: 'Verso 2', rhymeABAB: 'Rima B', rhymeABCB: 'Rima B' },
  { idx: 2, name: 'Dedo anular', label: 'Verso 3', rhymeABAB: 'Rima A', rhymeABCB: 'Libre (C)' },
  { idx: 3, name: 'Dedo meñique', label: 'Verso 4', rhymeABAB: 'Rima B', rhymeABCB: 'Rima B' },
];

const DEFAULT_ACT5: Act5Payload = {
  familyCantar: {
    sourceRelative: '',
    lines: ['', '', '', ''],
    interpretation: '',
    audioDataUrl: '',
  },
  ownCantar: {
    title: '',
    rhymeScheme: 'ABAB',
    lines: ['', '', '', ''],
    handPracticed: false,
    audioDataUrl: '',
  },
};

export function Activity5Cantares() {
  const { user, profile, mySubmissionsMap, saveSubmission, publishShowcase } = useApp();
  const baseId = useId();
  const saved = mySubmissionsMap.act5;

  const [data, setData] = useState<Act5Payload>(DEFAULT_ACT5);
  const [activeFinger, setActiveFinger] = useState<number>(0);
  const [isReciting, setIsReciting] = useState(false);
  // Honor the PDF's oral-intuitive principle: keep syllable counter hidden by default
  const [showMetricAid, setShowMetricAid] = useState(false);
  const [saving, setSaving] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Reset cleanly whenever switching student profile
  useEffect(() => {
    if (saved?.payload) {
      const p = saved.payload as Partial<Act5Payload>;
      setData({
        familyCantar: {
          sourceRelative: p.familyCantar?.sourceRelative || '',
          lines:
            Array.isArray(p.familyCantar?.lines) && p.familyCantar.lines.length === 4
              ? (p.familyCantar.lines as [string, string, string, string])
              : ['', '', '', ''],
          interpretation: p.familyCantar?.interpretation || '',
          audioDataUrl: p.familyCantar?.audioDataUrl || '',
        },
        ownCantar: {
          title: p.ownCantar?.title || '',
          rhymeScheme: p.ownCantar?.rhymeScheme === 'ABCB' ? 'ABCB' : 'ABAB',
          lines:
            Array.isArray(p.ownCantar?.lines) && p.ownCantar.lines.length === 4
              ? (p.ownCantar.lines as [string, string, string, string])
              : ['', '', '', ''],
          handPracticed: Boolean(p.ownCantar?.handPracticed),
          audioDataUrl: p.ownCantar?.audioDataUrl || '',
        },
      });
    } else {
      setData(DEFAULT_ACT5);
    }
  }, [saved, user.uid]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const analysis = useMemo(
    () => evaluateCantar(data.ownCantar.lines, data.ownCantar.rhymeScheme),
    [data.ownCantar.lines, data.ownCantar.rhymeScheme]
  );

  const hasOwnText = data.ownCantar.lines.some((l) => l.trim().length > 0);
  const hasFamilyTextOrAudio =
    data.familyCantar.lines.some((l) => l.trim().length > 0) ||
    Boolean(data.familyCantar.audioDataUrl);

  const startHandCadence = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsReciting(true);
    setActiveFinger(0);
    setData((prev) => ({
      ...prev,
      ownCantar: { ...prev.ownCantar, handPracticed: true },
    }));

    let step = 0;
    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= 4) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setIsReciting(false);
        return;
      }
      setActiveFinger(step);
    }, 1800);
  };

  const stopHandCadence = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsReciting(false);
    setActiveFinger(0);
  };

  const updateOwnLine = (index: number, value: string) => {
    setData((prev) => {
      const next = [...prev.ownCantar.lines] as [string, string, string, string];
      next[index] = value;
      return { ...prev, ownCantar: { ...prev.ownCantar, lines: next } };
    });
  };

  const updateFamilyLine = (index: number, value: string) => {
    setData((prev) => {
      const next = [...prev.familyCantar.lines] as [string, string, string, string];
      next[index] = value;
      return { ...prev, familyCantar: { ...prev.familyCantar, lines: next } };
    });
  };

  const loadSample = (sampleIdx: number) => {
    const s = SAMPLE_CANTARES[sampleIdx];
    if (!s) return;
    setData((prev) => ({
      ...prev,
      ownCantar: {
        ...prev.ownCantar,
        title: s.title,
        rhymeScheme: s.rhyme as 'ABAB' | 'ABCB',
        lines: [...s.lines] as [string, string, string, string],
      },
    }));
  };

  const handleSave = async (markComplete: boolean) => {
    setSaving(true);
    try {
      await saveSubmission({
        activityId: 'act5',
        status: markComplete ? 'completed' : 'draft',
        visibility: 'classroom',
        summary: `Cantar propio: «${
          data.ownCantar.title || data.ownCantar.lines[0].slice(0, 32) || 'En creación'
        }» · Esquema ${data.ownCantar.rhymeScheme}`,
        payload: data as unknown as Record<string, unknown>,
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePublishCantar = async (kind: 'own' | 'family') => {
    setSaving(true);
    try {
      const lines = kind === 'own' ? data.ownCantar.lines : data.familyCantar.lines;
      const audioDataUrl =
        kind === 'own' ? data.ownCantar.audioDataUrl : data.familyCantar.audioDataUrl;
      const joined = lines.filter((l) => l.trim()).join(' / ');
      if (!joined && !audioDataUrl) return;

      const title =
        kind === 'own'
          ? data.ownCantar.title.trim() || `Cantar de ${profile.displayName}`
          : `Cantar familiar recopilado (${data.familyCantar.sourceRelative || 'Familia'})`;

      const body =
        kind === 'own'
          ? joined || 'Recitación oral grabada con la técnica de los cuatro dedos.'
          : `${joined || 'Grabación oral familiar.'}${
              data.familyCantar.interpretation
                ? `\n\nInterpretación: ${data.familyCantar.interpretation}`
                : ''
            }`;

      await publishShowcase({
        category: 'cantar',
        title,
        body,
        metadata: {
          kind,
          lines,
          audioDataUrl: audioDataUrl || '',
          scheme: kind === 'own' ? data.ownCantar.rhymeScheme : 'Oral familiar',
          source:
            kind === 'own'
              ? 'Creación propia con técnica gestual'
              : data.familyCantar.sourceRelative || 'Memoria familiar',
        },
      });
      await handleSave(true);
    } finally {
      setSaving(false);
    }
  };

  const rhymeStatusLabel =
    analysis.rhymeType === 'consonante'
      ? 'Consonante lograda'
      : analysis.rhymeType === 'mixta'
      ? 'Mixta (consonante y asonante)'
      : analysis.rhymeType === 'asonante'
      ? 'Asonante lograda'
      : 'En ajuste (pruébalo en voz alta)';

  return (
    <div className="space-y-8">
      {/* Taller principal: Técnica gestual de la mano de 4 dedos + Compositor de cantares */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Escenario visual izquierdo: Mano interactiva tradicional */}
        <div className="lg:col-span-6 bg-white border border-[#E2D9C8] rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#9A4426]">
                Truco tradicional canario con la mano
              </p>
              <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                Recorrer el cantar con el pulgar
              </h3>
            </div>
            <button
              type="button"
              onClick={isReciting ? stopHandCadence : startHandCadence}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isReciting ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  Detener ritmo
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Guiar cadencia
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-[#57534E] leading-relaxed">
            Pasa despacito el pulgar por tus cuatro dedos (índice, medio, anular y meñique) mientras
            recitas en voz alta. Así sentirás el ritmo natural del cantar sin necesidad de dividir
            sílabas.
          </p>

          <svg
            viewBox="0 0 380 340"
            className="w-full max-w-[360px] mx-auto h-auto select-none"
            role="img"
            aria-label="Mano abierta interactiva indicando el verso y la rima en los dedos índice, medio, anular y meñique"
          >
            {/* Palma */}
            <path
              d="M 105 185 C 95 245, 118 308, 185 312 C 252 315, 288 265, 288 205 L 288 178 C 265 170, 128 168, 105 185 Z"
              fill="#F2ECE2"
              stroke="#C9B99F"
              strokeWidth="2"
            />
            {/* Pulgar guía */}
            <path
              d="M 110 245 C 72 232, 48 202, 56 178 C 64 158, 92 172, 112 204"
              fill="#EBDAC2"
              stroke="#9A4426"
              strokeWidth="2"
            />
            <text x="56" y="256" fontSize="10" fill="#9A4426" fontWeight="600">
              Pulgar guía
            </text>

            {/* 4 dedos interactivos accesibles por teclado */}
            {[
              { idx: 0, x: 96, y: 62, w: 34, h: 128, rx: 17, tx: 113, ty: 128, color: '#144E6B', label: 'V1' },
              { idx: 1, x: 152, y: 34, w: 36, h: 152, rx: 18, tx: 170, ty: 112, color: '#9A4426', label: 'V2' },
              { idx: 2, x: 208, y: 54, w: 34, h: 136, rx: 17, tx: 225, ty: 122, color: '#144E6B', label: 'V3' },
              { idx: 3, x: 258, y: 98, w: 30, h: 104, rx: 15, tx: 273, ty: 152, color: '#9A4426', label: 'V4' },
            ].map((f) => {
              const active = activeFinger === f.idx;
              return (
                <g
                  key={f.label}
                  role="button"
                  tabIndex={0}
                  aria-label={`${FINGER_META[f.idx].name}: ${FINGER_META[f.idx].label}`}
                  onClick={() => setActiveFinger(f.idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveFinger(f.idx);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x={f.x}
                    y={f.y}
                    width={f.w}
                    height={f.h}
                    rx={f.rx}
                    fill={active ? f.color : '#FAF7F2'}
                    stroke={active ? f.color : '#8C7B65'}
                    strokeWidth="2"
                  />
                  <text
                    x={f.tx}
                    y={f.ty}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={active ? '#FFFFFF' : '#1C1917'}
                  >
                    {f.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Verso activo destacado */}
          <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-4 text-center space-y-1">
            <p className="text-xs font-mono text-[#57534E]">
              {FINGER_META[activeFinger].name} ·{' '}
              {data.ownCantar.rhymeScheme === 'ABAB'
                ? FINGER_META[activeFinger].rhymeABAB
                : FINGER_META[activeFinger].rhymeABCB}
            </p>
            <p className="text-lg font-serif italic text-[#1C1917]">
              «{data.ownCantar.lines[activeFinger] || 'Escribe este verso en el panel derecho'}»
            </p>
            {showMetricAid && data.ownCantar.lines[activeFinger].trim() && (
              <p className="text-xs font-mono text-[#144E6B] tabular-nums">
                Apoyo orientativo: {analysis.checks[activeFinger].syllableCount} sílabas métricas
              </p>
            )}
          </div>
        </div>

        {/* Panel derecho: Compositor de cantar propio */}
        <div className="lg:col-span-6 bg-white border border-[#E2D9C8] rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-mono text-[#57534E]">
                  Cuatro versos octosílabos · Creación propia
                </p>
                <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                  Compón tu cantar
                </h3>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F2ECE2] rounded-lg">
                {(['ABAB', 'ABCB'] as const).map((scheme) => (
                  <button
                    key={scheme}
                    type="button"
                    onClick={() =>
                      setData((prev) => ({
                        ...prev,
                        ownCantar: { ...prev.ownCantar, rhymeScheme: scheme },
                      }))
                    }
                    className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer transition-colors ${
                      data.ownCantar.rhymeScheme === scheme
                        ? 'bg-white text-[#1C1917] font-semibold'
                        : 'text-[#57534E]'
                    }`}
                  >
                    {scheme === 'ABAB' ? 'A-B-A-B' : 'A-B-C-B'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span>Cargar ejemplo para practicar:</span>
                {SAMPLE_CANTARES.map((s, idx) => (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() => loadSample(idx)}
                    className="underline decoration-[#D4C7B2] hover:text-[#144E6B] cursor-pointer"
                  >
                    {s.title}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowMetricAid((v) => !v)}
                className="inline-flex items-center gap-1 text-[#144E6B] hover:underline cursor-pointer whitespace-nowrap"
              >
                {showMetricAid ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Ocultar sílabas
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    Ver apoyo de sílabas
                  </>
                )}
              </button>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-title`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Título de tu cantar
              </label>
              <input
                id={`${baseId}-title`}
                type="text"
                maxLength={100}
                value={data.ownCantar.title}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    ownCantar: { ...prev.ownCantar, title: e.target.value },
                  }))
                }
                placeholder="Ej. Mi isla en la memoria"
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>

            <div className="space-y-3">
              {FINGER_META.map((finger, idx) => {
                const check = analysis.checks[idx];
                const rhymeLabel =
                  data.ownCantar.rhymeScheme === 'ABAB' ? finger.rhymeABAB : finger.rhymeABCB;
                return (
                  <div key={finger.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor={`${baseId}-line-${idx}`}
                        className="font-medium text-[#1C1917]"
                      >
                        {finger.name} · <span className="text-[#57534E]">{rhymeLabel}</span>
                      </label>
                      {showMetricAid && data.ownCantar.lines[idx].trim() && (
                        <span
                          className={`font-mono tabular-nums ${
                            check.isEight
                              ? 'text-[#3D5A45] font-semibold'
                              : 'text-[#57534E]'
                          }`}
                        >
                          {check.syllableCount} síl. {check.isEight ? '· Octosílabo' : ''}
                        </span>
                      )}
                    </div>
                    <input
                      id={`${baseId}-line-${idx}`}
                      type="text"
                      maxLength={80}
                      value={data.ownCantar.lines[idx]}
                      onFocus={() => setActiveFinger(idx)}
                      onChange={(e) => updateOwnLine(idx, e.target.value)}
                      placeholder={`Escribe el verso ${idx + 1}...`}
                      className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
                        activeFinger === idx
                          ? 'border-[#144E6B] bg-white'
                          : 'border-[#E2D9C8] bg-[#FAF7F2]/60'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {showMetricAid && hasOwnText && (
              <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#57534E]">
                  Rima orientativa: <strong className="text-[#1C1917]">{rhymeStatusLabel}</strong>
                </span>
                <span className="text-[#57534E]">
                  Lo importante es cómo suena al recitarlo con tu voz.
                </span>
              </div>
            )}

            <AudioRecorderControl
              label="Graba tu recitado (opcional)"
              helperText="Pasa el pulgar por los cuatro dedos mientras grabas tu cantar."
              value={data.ownCantar.audioDataUrl}
              onChange={(audioDataUrl) =>
                setData((prev) => ({
                  ...prev,
                  ownCantar: { ...prev.ownCantar, audioDataUrl },
                }))
              }
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              Guardar borrador
            </button>
            <button
              type="button"
              disabled={saving || (!hasOwnText && !data.ownCantar.audioDataUrl)}
              onClick={() => handlePublishCantar('own')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              Publicar en Archivo de Cantares
            </button>
          </div>
        </div>
      </div>

      {/* Recopilación de cantares familiares */}
      <div className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-[#57534E]">
              Memoria oral en casa · Archivo sonoro y escrito
            </p>
            <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
              Cantar recopilado de mi familia
            </h3>
            <p className="text-sm text-[#57534E] mt-1">
              Graba o escribe un cantar, copla o dicho rítmico que conozca alguien de tu familia y
              cuenta qué crees que significa. Tu docente podrá añadir apuntes culturales.
            </p>
          </div>
          <BookOpen className="w-5 h-5 text-[#9A4426] shrink-0" />
        </div>

        <AudioRecorderControl
          label="Audio del cantar familiar (grabación o archivo)"
          helperText="Ideal para escuchar en clase las voces y entonaciones de las familias."
          value={data.familyCantar.audioDataUrl}
          onChange={(audioDataUrl) =>
            setData((prev) => ({
              ...prev,
              familyCantar: { ...prev.familyCantar, audioDataUrl },
            }))
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-3">
            <div>
              <label
                htmlFor={`${baseId}-fam-source`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                ¿Quién te recitó o cantó este cantar?
              </label>
              <input
                id={`${baseId}-fam-source`}
                type="text"
                maxLength={100}
                value={data.familyCantar.sourceRelative}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    familyCantar: { ...prev.familyCantar, sourceRelative: e.target.value },
                  }))
                }
                placeholder="Ej. Mi abuelo en una sobremesa, mi tía..."
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <label htmlFor={`${baseId}-fam-line-${i}`} className="sr-only">
                    Verso familiar {i + 1}
                  </label>
                  <input
                    id={`${baseId}-fam-line-${i}`}
                    type="text"
                    maxLength={90}
                    value={data.familyCantar.lines[i]}
                    onChange={(e) => updateFamilyLine(i, e.target.value)}
                    placeholder={`Verso familiar ${i + 1}`}
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between space-y-3">
            <div>
              <label
                htmlFor={`${baseId}-fam-interp`}
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                ¿Qué interpreto yo de este cantar?
              </label>
              <textarea
                id={`${baseId}-fam-interp`}
                rows={4}
                maxLength={500}
                value={data.familyCantar.interpretation}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    familyCantar: { ...prev.familyCantar, interpretation: e.target.value },
                  }))
                }
                placeholder="¿De qué habla? ¿Qué sentimientos o costumbres de las islas transmite?"
                className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                Marcar completada
              </button>
              <button
                type="button"
                disabled={saving || !hasFamilyTextOrAudio}
                onClick={() => handlePublishCantar('family')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#9A4426] rounded-lg hover:bg-[#7E351C] disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-4 h-4" />
                Añadir cantar familiar al archivo
              </button>
            </div>
          </div>
        </div>
      </div>

      <SelfEvaluationBar activityId="act5" />
    </div>
  );
}
