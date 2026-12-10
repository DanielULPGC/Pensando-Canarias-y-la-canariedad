import React, { useEffect, useId, useState } from 'react';
import { Check, Lightbulb, Music, Plus, Save, Share2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/curriculum';
import type { Act5Payload, Act6Payload } from '../../types';
import { DrawingImageControl } from '../DrawingImageControl';
import { SelfEvaluationBar } from '../SelfEvaluationBar';

const INSPIRATION_BEFORE = ['Playas', 'Carnaval', 'Plátanos'];
const INSPIRATION_AFTER = [
  'Crisol de culturas',
  'Cestería viva',
  'Cantares en mi mano',
  'Cuidar el territorio',
];

const DEFAULT_ACT6: Act6Payload = {
  beforeItems: [],
  afterItems: [],
  beforeImageDataUrl: '',
  afterImageDataUrl: '',
  linkedCantarTitle: '',
  linkedCantarLines: [],
  linkedCantarAudioUrl: '',
  reflectionChange: '',
  manifestoCommitment: '',
  manifestoWish: '',
};

export function Activity6Imaginary({ onOpenMuseum }: { onOpenMuseum: () => void }) {
  const { user, profile, mySubmissionsMap, saveSubmission, publishShowcase } = useApp();
  const baseId = useId();
  const saved = mySubmissionsMap.act6;
  const savedAct5 = mySubmissionsMap.act5?.payload as Partial<Act5Payload> | undefined;
  const ownCantarFromAct5 = savedAct5?.ownCantar;
  const hasOwnCantar = Boolean(
    ownCantarFromAct5 &&
      Array.isArray(ownCantarFromAct5.lines) &&
      ownCantarFromAct5.lines.some((line) => typeof line === 'string' && line.trim().length > 0)
  );

  const [data, setData] = useState<Act6Payload>(DEFAULT_ACT6);
  const [beforeInput, setBeforeInput] = useState('');
  const [afterInput, setAfterInput] = useState('');
  const [saving, setSaving] = useState(false);

  // Reset cleanly whenever switching student profile
  useEffect(() => {
    if (saved?.payload) {
      const p = saved.payload as Partial<Act6Payload>;
      setData({
        beforeItems: Array.isArray(p.beforeItems) ? p.beforeItems : [],
        afterItems: Array.isArray(p.afterItems) ? p.afterItems : [],
        beforeImageDataUrl: typeof p.beforeImageDataUrl === 'string' ? p.beforeImageDataUrl : '',
        afterImageDataUrl: typeof p.afterImageDataUrl === 'string' ? p.afterImageDataUrl : '',
        linkedCantarTitle: typeof p.linkedCantarTitle === 'string' ? p.linkedCantarTitle : '',
        linkedCantarLines: Array.isArray(p.linkedCantarLines)
          ? p.linkedCantarLines.filter((l): l is string => typeof l === 'string')
          : [],
        linkedCantarAudioUrl:
          typeof p.linkedCantarAudioUrl === 'string' ? p.linkedCantarAudioUrl : '',
        reflectionChange: p.reflectionChange || '',
        manifestoCommitment: p.manifestoCommitment || '',
        manifestoWish: p.manifestoWish || '',
      });
    } else {
      setData(DEFAULT_ACT6);
    }
  }, [saved, user.uid]);

  const linkAct5Cantar = () => {
    if (!ownCantarFromAct5 || !hasOwnCantar) return;
    const cleanLines = ownCantarFromAct5.lines.map((l) => l.trim()).filter(Boolean);
    setData((prev) => ({
      ...prev,
      linkedCantarTitle: ownCantarFromAct5.title?.trim() || 'Mi cantar de la Actividad 5',
      linkedCantarLines: cleanLines,
      linkedCantarAudioUrl: ownCantarFromAct5.audioDataUrl || '',
    }));
  };

  const unlinkAct5Cantar = () => {
    setData((prev) => ({
      ...prev,
      linkedCantarTitle: '',
      linkedCantarLines: [],
      linkedCantarAudioUrl: '',
    }));
  };

  const addItem = (side: 'before' | 'after') => {
    if (side === 'before') {
      const clean = beforeInput.trim();
      if (!clean || data.beforeItems.length >= 10) return;
      setData((prev) => ({ ...prev, beforeItems: [...prev.beforeItems, clean] }));
      setBeforeInput('');
    } else {
      const clean = afterInput.trim();
      if (!clean || data.afterItems.length >= 10) return;
      setData((prev) => ({ ...prev, afterItems: [...prev.afterItems, clean] }));
      setAfterInput('');
    }
  };

  const removeItem = (side: 'before' | 'after', index: number) => {
    if (side === 'before') {
      setData((prev) => ({
        ...prev,
        beforeItems: prev.beforeItems.filter((_, i) => i !== index),
      }));
    } else {
      setData((prev) => ({
        ...prev,
        afterItems: prev.afterItems.filter((_, i) => i !== index),
      }));
    }
  };

  const loadInspiration = () => {
    setData((prev) => ({
      ...prev,
      beforeItems: prev.beforeItems.length > 0 ? prev.beforeItems : INSPIRATION_BEFORE,
      afterItems: prev.afterItems.length > 0 ? prev.afterItems : INSPIRATION_AFTER,
    }));
  };

  const handleSave = async (markComplete: boolean) => {
    setSaving(true);
    try {
      await saveSubmission({
        activityId: 'act6',
        status: markComplete ? 'completed' : 'draft',
        visibility: 'classroom',
        summary: `Antes (${data.beforeItems.length}) → Ahora (${data.afterItems.length}) · ${
          data.manifestoCommitment ? 'Con aporte al Manifiesto' : 'En elaboración'
        }`,
        payload: data as unknown as Record<string, unknown>,
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePublishMuseum = async () => {
    if (
      data.beforeItems.length === 0 &&
      data.afterItems.length === 0 &&
      !data.reflectionChange.trim() &&
      !data.beforeImageDataUrl &&
      !data.afterImageDataUrl
    ) {
      return;
    }
    setSaving(true);
    try {
      await handleSave(true);
      await publishShowcase({
        itemId: `museo_${profile.uid}`,
        category: 'museo',
        title: `Imaginario de ${profile.displayName}`,
        body:
          data.reflectionChange.trim() ||
          `Antes: ${data.beforeItems.join(', ') || '—'} · Ahora: ${data.afterItems.join(', ') || '—'}`,
        metadata: {
          beforeItems: data.beforeItems.slice(0, 10),
          afterItems: data.afterItems.slice(0, 10),
          beforeImageDataUrl: data.beforeImageDataUrl || '',
          afterImageDataUrl: data.afterImageDataUrl || '',
          linkedCantarTitle: data.linkedCantarTitle || '',
          linkedCantarLines: data.linkedCantarLines || [],
          linkedCantarAudioUrl: data.linkedCantarAudioUrl || '',
        },
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePublishManifesto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.manifestoCommitment.trim()) return;
    setSaving(true);
    try {
      await handleSave(true);
      await publishShowcase({
        category: 'manifiesto',
        title: `Compromiso de ${profile.displayName} por Canarias`,
        body: data.manifestoCommitment.trim(),
        metadata: {
          wish: data.manifestoWish.trim(),
        },
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner editorial Casa-Museo Antonio Padrón */}
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E2D9C8] rounded-xl overflow-hidden items-stretch">
        <div className="lg:col-span-5 bg-[#F2ECE2] min-h-[200px] flex flex-col">
          <img
            src={ASSETS.casaMuseoPatio}
            alt="Ilustración editorial de un patio histórico canario inspirado en la Casa-Museo Antonio Padrón"
            referrerPolicy="no-referrer"
            className="w-full flex-1 object-cover"
          />
          <p className="px-3 py-1.5 text-[10px] font-mono text-[#78716C] bg-[#FAF7F2] border-t border-[#E2D9C8]">
            Ilustración editorial didáctica · Fotografía real de la Casa-Museo en la galería inferior
          </p>
        </div>
        <div className="lg:col-span-7 p-6 flex flex-col justify-between space-y-3">
          <div>
            <p className="text-xs font-mono text-[#9A4426]">
              Exposición colectiva · Patio de la Casa-Museo Antonio Padrón
            </p>
            <h3 className="text-2xl font-serif font-medium text-[#1C1917] mt-1">
              Mi Canariedad Antes / Mi Canariedad Ahora
            </h3>
            <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
              Sobre una cartulina negra dividida en dos mitades, compara con palabras, dibujos o
              fotos lo que conocías de Canarias al empezar el trimestre y todo lo que ahora forma
              parte de tu mirada.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenMuseum}
              className="text-sm font-medium text-[#144E6B] underline underline-offset-4 hover:text-[#0E3A50] cursor-pointer"
            >
              Visitar la sala de exposición colectiva →
            </button>
            <button
              type="button"
              onClick={loadInspiration}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#144E6B] bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg hover:border-[#144E6B] cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Ver palabras de inspiración
            </button>
          </div>
        </div>
      </div>

      {/* Lienzo principal: Cartulina negra con silueta dividida en dos mitades */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#181715] text-[#FAF7F2] border border-[#2F2B27] rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[#D6CEBE]">
            <span>Mitad izquierda · Mi Canariedad Antes</span>
            <span>Mitad derecha · Mi Canariedad Ahora</span>
          </div>

          <div className="relative py-2">
            <svg
              viewBox="0 0 540 360"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Silueta de cabeza sobre cartulina negra dividida en Antes y Ahora"
            >
              <defs>
                <clipPath id="silLeftClip">
                  <path d="M 270 34 C 190 34, 134 92, 134 166 C 134 218, 162 256, 188 278 L 194 328 L 270 328 Z" />
                </clipPath>
                <clipPath id="silRightClip">
                  <path d="M 270 34 C 350 34, 406 92, 406 166 C 406 218, 378 256, 352 278 L 346 328 L 270 328 Z" />
                </clipPath>
              </defs>

              <line
                x1="270"
                y1="16"
                x2="270"
                y2="344"
                stroke="rgba(250,247,242,0.35)"
                strokeDasharray="5 5"
                strokeWidth="1.5"
              />

              {/* Mitad izquierda de la silueta */}
              <path
                d="M 270 34 C 190 34, 134 92, 134 166 C 134 218, 162 256, 188 278 L 194 328 L 270 328 Z"
                fill="rgba(217, 119, 6, 0.14)"
                stroke="#D6CEBE"
                strokeWidth="1.8"
              />
              {data.beforeImageDataUrl && (
                <image
                  href={data.beforeImageDataUrl}
                  x="130"
                  y="34"
                  width="140"
                  height="294"
                  preserveAspectRatio="xMidYMid slice"
                  opacity="0.45"
                  clipPath="url(#silLeftClip)"
                />
              )}

              {/* Mitad derecha de la silueta */}
              <path
                d="M 270 34 C 350 34, 406 92, 406 166 C 406 218, 378 256, 352 278 L 346 328 L 270 328 Z"
                fill="rgba(56, 189, 248, 0.16)"
                stroke="#FAF7F2"
                strokeWidth="1.8"
              />
              {data.afterImageDataUrl && (
                <image
                  href={data.afterImageDataUrl}
                  x="270"
                  y="34"
                  width="140"
                  height="294"
                  preserveAspectRatio="xMidYMid slice"
                  opacity="0.45"
                  clipPath="url(#silRightClip)"
                />
              )}

              {/* Palabras dentro de la mitad izquierda (Antes) */}
              {data.beforeItems.length === 0 ? (
                <text x={204} y={180} textAnchor="middle" fontSize="11" fill="rgba(253,230,138,0.55)">
                  Añade tus ideas previas
                </text>
              ) : (
                data.beforeItems.slice(0, 7).map((word, idx) => (
                  <text
                    key={`b-${idx}`}
                    x={204}
                    y={96 + idx * 30}
                    textAnchor="middle"
                    fontSize="12"
                    fill="#FDE68A"
                  >
                    {word.length > 18 ? `${word.slice(0, 18)}…` : word}
                  </text>
                ))
              )}

              {/* Palabras dentro de la mitad derecha (Ahora) */}
              {data.afterItems.length === 0 ? (
                <text x={338} y={180} textAnchor="middle" fontSize="11" fill="rgba(186,230,253,0.55)">
                  Añade tu mirada actual
                </text>
              ) : (
                data.afterItems.slice(0, 7).map((word, idx) => (
                  <text
                    key={`a-${idx}`}
                    x={338}
                    y={96 + idx * 30}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="600"
                    fill="#BAE6FD"
                  >
                    {word.length > 18 ? `${word.slice(0, 18)}…` : word}
                  </text>
                ))
              )}
            </svg>
          </div>

          {data.linkedCantarLines && data.linkedCantarLines.length > 0 && (
            <div className="rounded-lg border border-white/15 bg-white/5 px-4 py-3 space-y-2">
              <p className="text-[11px] font-mono text-[#BAE6FD]">
                Cantar del Taller 5 integrado en la obra · {data.linkedCantarTitle || 'Cantar propio'}
              </p>
              <p className="text-xs italic text-[#FAF7F2]/90 leading-relaxed whitespace-pre-line">
                {data.linkedCantarLines.join('\n')}
              </p>
              {data.linkedCantarAudioUrl && (
                <audio controls src={data.linkedCantarAudioUrl} className="w-full h-8" />
              )}
            </div>
          )}

          <p className="text-xs text-[#D6CEBE] text-center">
            Cartulina negra expositiva · {profile.displayName}
          </p>
        </div>

        {/* Controles de edición de Antes y Ahora */}
        <div className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5">
          {/* Bloque Antes */}
          <div className="space-y-2.5">
            <label
              htmlFor={`${baseId}-before`}
              className="block text-xs font-mono text-[#9C6B21]"
            >
              1. Mi Canariedad Antes (ideas iniciales)
            </label>
            <div className="flex gap-2">
              <input
                id={`${baseId}-before`}
                type="text"
                maxLength={40}
                value={beforeInput}
                onChange={(e) => setBeforeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addItem('before');
                  }
                }}
                placeholder="Añade una palabra o idea previa..."
                className="flex-1 rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-1.5 text-sm focus:outline-none focus:border-[#144E6B]"
              />
              <button
                type="button"
                aria-label="Añadir idea de Antes"
                onClick={() => addItem('before')}
                className="px-3 py-1.5 text-xs font-medium bg-[#F2ECE2] text-[#1C1917] rounded-lg hover:bg-[#E7DEC9] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[#57534E]">
              {data.beforeItems.map((item, idx) => (
                <span key={`bi-${idx}`} className="inline-flex items-center gap-1">
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => removeItem('before', idx)}
                    className="hover:text-[#9A4426] cursor-pointer"
                    aria-label={`Quitar ${item}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <DrawingImageControl
              label="Dibujo o imagen para «Antes» (opcional)"
              darkBackground
              value={data.beforeImageDataUrl}
              onChange={(beforeImageDataUrl) =>
                setData((prev) => ({ ...prev, beforeImageDataUrl }))
              }
            />
          </div>

          {/* Bloque Ahora */}
          <div className="space-y-2.5 pt-4 border-t border-[#E2D9C8]">
            <label
              htmlFor={`${baseId}-after`}
              className="block text-xs font-mono text-[#144E6B]"
            >
              2. Mi Canariedad Ahora (nuevos saberes, palabras y cuidado)
            </label>
            <div className="flex gap-2">
              <input
                id={`${baseId}-after`}
                type="text"
                maxLength={40}
                value={afterInput}
                onChange={(e) => setAfterInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addItem('after');
                  }
                }}
                placeholder="Ej. Cueva Pintada, memoria familiar, cuidar el mar..."
                className="flex-1 rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-1.5 text-sm focus:outline-none focus:border-[#144E6B]"
              />
              <button
                type="button"
                aria-label="Añadir idea de Ahora"
                onClick={() => addItem('after')}
                className="px-3 py-1.5 text-xs font-medium bg-[#144E6B] text-white rounded-lg hover:bg-[#0E3A50] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[#1C1917] font-medium">
              {data.afterItems.map((item, idx) => (
                <span key={`ai-${idx}`} className="inline-flex items-center gap-1">
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => removeItem('after', idx)}
                    className="text-[#57534E] hover:text-[#9A4426] cursor-pointer"
                    aria-label={`Quitar ${item}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <DrawingImageControl
              label="Dibujo o imagen para «Ahora» (opcional)"
              darkBackground
              value={data.afterImageDataUrl}
              onChange={(afterImageDataUrl) =>
                setData((prev) => ({ ...prev, afterImageDataUrl }))
              }
            />

            {/* Integración del cantar del Taller 5 (propuesta original Casa-Museo) */}
            <div className="rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/80 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#1C1917]">
                  <Music className="w-3.5 h-3.5 text-[#144E6B]" />
                  <span>Integrar mi cantar del Taller 5</span>
                </div>
                {data.linkedCantarLines && data.linkedCantarLines.length > 0 ? (
                  <button
                    type="button"
                    onClick={unlinkAct5Cantar}
                    className="text-xs text-[#9A4426] hover:underline cursor-pointer"
                  >
                    Quitar cantar
                  </button>
                ) : hasOwnCantar ? (
                  <button
                    type="button"
                    onClick={linkAct5Cantar}
                    className="px-2.5 py-1 text-xs font-medium text-white bg-[#144E6B] rounded-md hover:bg-[#0E3A50] cursor-pointer"
                  >
                    Vincular mi cantar
                  </button>
                ) : null}
              </div>
              {data.linkedCantarLines && data.linkedCantarLines.length > 0 ? (
                <p className="text-xs text-[#57534E]">
                  Vinculado: <strong className="text-[#1C1917]">{data.linkedCantarTitle}</strong>
                  {data.linkedCantarAudioUrl ? ' (con grabación de voz incluida)' : ''}
                </p>
              ) : hasOwnCantar ? (
                <p className="text-xs text-[#57534E]">
                  Tienes guardado el cantar «{ownCantarFromAct5?.title || 'Sin título'}». Puedes
                  sumarlo a tu silueta expositiva tal como en la muestra de la Casa-Museo.
                </p>
              ) : (
                <p className="text-xs text-[#57534E]">
                  Si compones y guardas tu cantar en el Taller 5, podrás vincular aquí tus versos y
                  tu grabación de voz.
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2D9C8]">
            <label
              htmlFor={`${baseId}-change`}
              className="block text-xs font-medium text-[#57534E] mb-1"
            >
              ¿Qué ha cambiado en mi manera de ver Canarias y mi lugar en ella?
            </label>
            <textarea
              id={`${baseId}-change`}
              rows={3}
              maxLength={500}
              value={data.reflectionChange}
              onChange={(e) =>
                setData((prev) => ({ ...prev, reflectionChange: e.target.value }))
              }
              placeholder="Explica brevemente qué cambió entre la mitad izquierda y la derecha..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              Guardar borrador
            </button>
            <button
              type="button"
              disabled={
                saving ||
                (data.beforeItems.length === 0 &&
                  data.afterItems.length === 0 &&
                  !data.reflectionChange.trim() &&
                  !data.beforeImageDataUrl &&
                  !data.afterImageDataUrl)
              }
              onClick={handlePublishMuseum}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              Exponer en Casa-Museo
            </button>
          </div>
        </div>
      </div>

      {/* Manifiesto Colectivo de cierre */}
      <form
        onSubmit={handlePublishManifesto}
        className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-4"
      >
        <div>
          <p className="text-xs font-mono text-[#9A4426]">Cierre colectivo de nuestra clase</p>
          <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
            Aportar al Manifiesto Colectivo por Canarias
          </h3>
          <p className="text-sm text-[#57534E] mt-1">
            Comparte tus sentimientos hacia las islas, un compromiso real y un deseo para el futuro
            de Canarias.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={`${baseId}-commit`}
              className="block text-xs font-medium text-[#57534E] mb-1"
            >
              Mi compromiso o propuesta para nuestra sociedad
            </label>
            <textarea
              id={`${baseId}-commit`}
              rows={3}
              maxLength={600}
              value={data.manifestoCommitment}
              onChange={(e) =>
                setData((prev) => ({ ...prev, manifestoCommitment: e.target.value }))
              }
              placeholder="Ej. Me comprometo a cuidar los espacios naturales, valorar las tradiciones y acoger a quienes llegan nuevos..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>
          <div>
            <label
              htmlFor={`${baseId}-wish`}
              className="block text-xs font-medium text-[#57534E] mb-1"
            >
              Mi deseo para el futuro de Canarias
            </label>
            <textarea
              id={`${baseId}-wish`}
              rows={3}
              maxLength={400}
              value={data.manifestoWish}
              onChange={(e) => setData((prev) => ({ ...prev, manifestoWish: e.target.value }))}
              placeholder="Ej. Deseo unas islas más sostenibles donde nunca se pierdan las historias de nuestros mayores..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            Completar actividad
          </button>
          <button
            type="submit"
            disabled={saving || !data.manifestoCommitment.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#9A4426] rounded-lg hover:bg-[#7E351C] disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            Sumar al Manifiesto Colectivo
          </button>
        </div>
      </form>

      <SelfEvaluationBar activityId="act6" />
    </div>
  );
}
