import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  ImageOff,
  Landmark,
  Trash2,
  X,
} from 'lucide-react';
import { ACTIVITIES } from '../data/curriculum';
import { buildApaImageCitation, getThematicAreaLabel } from '../data/scientificArchive';
import type { ScientificImageRecord } from '../types';

interface ScientificLightboxProps {
  items: ScientificImageRecord[];
  activeIndex: number;
  isTeacherView: boolean;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  onDeleteCustom?: (id: string) => void;
}

export function ScientificImageFrame({
  item,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: {
  item: ScientificImageRecord;
  aspectClass?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [item.imageUrl]);

  if (failed || !item.imageUrl) {
    return (
      <div
        className={`${aspectClass} w-full bg-[#F2ECE2] border-b border-[#E2D9C8] flex flex-col items-center justify-center p-5 text-center space-y-2 ${className}`}
      >
        <div className="w-10 h-10 rounded-full bg-white border border-[#E2D9C8] flex items-center justify-center text-[#9A4426]">
          <ImageOff className="w-4 h-4" />
        </div>
        <p className="text-[11px] font-mono text-[#9A4426]">{item.figureCode}</p>
        <p className="text-xs font-serif font-medium text-[#1C1917] max-w-[24ch] leading-snug">
          {item.title}
        </p>
        <p className="text-[11px] text-[#57534E]">
          {item.institutionName} · {item.island}
        </p>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full bg-[#EFE9DD] overflow-hidden relative ${className}`}>
      <img
        src={item.imageUrl}
        alt={`${item.title} — ${item.institutionName} (${item.island})`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export function ScientificLightbox({
  items,
  activeIndex,
  isTeacherView,
  onClose,
  onChangeIndex,
  onDeleteCustom,
}: ScientificLightboxProps) {
  const item = items[activeIndex];
  const [imgError, setImgError] = useState(false);
  const [copiedApa, setCopiedApa] = useState(false);

  useEffect(() => {
    setImgError(false);
    setCopiedApa(false);
  }, [item?.id, item?.imageUrl]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && items.length > 1) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
      if (e.key === 'ArrowRight' && items.length > 1) {
        onChangeIndex((activeIndex + 1) % items.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length, onClose, onChangeIndex]);

  if (!item) return null;

  const activityLabels = item.activityIds
    .map((id) => {
      const found = ACTIVITIES.find((a) => a.id === id);
      return found ? `Taller 0${found.index}` : id;
    })
    .join(' · ');

  const handleCopyApa = async () => {
    const citation = buildApaImageCitation(item);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(citation);
        setCopiedApa(true);
        window.setTimeout(() => setCopiedApa(false), 2200);
      }
    } catch {
      setCopiedApa(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/75 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="scientific-lightbox-title"
        className="w-full max-w-5xl max-h-[92vh] bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl overflow-hidden shadow-2xl flex flex-col lg:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Zona 1: Visor fotográfico de galería (60%) */}
        <div className="lg:w-3/5 bg-[#1C1917] relative flex flex-col justify-between min-h-[260px] lg:min-h-[540px]">
          <div className="flex items-center justify-between px-4 py-3 text-xs font-mono text-[#E2D9C8] border-b border-white/10">
            <span>
              {item.figureCode} · {activeIndex + 1}/{items.length}
            </span>
            <span className="truncate max-w-[65%]">{item.institutionName}</span>
          </div>

          <div className="flex-1 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
            {imgError || !item.imageUrl ? (
              <div className="text-center text-[#E2D9C8] space-y-2 max-w-sm">
                <Landmark className="w-8 h-8 mx-auto text-[#C87D55]" />
                <p className="font-serif text-base text-white">{item.title}</p>
                <p className="text-xs text-[#E2D9C8]/80">
                  La vista previa de esta fotografía externa requiere conexión a internet o consulta directa en el portal institucional.
                </p>
              </div>
            ) : (
              <img
                src={item.imageUrl}
                alt={`${item.title} — ${item.institutionName}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="max-h-[56vh] lg:max-h-[72vh] w-auto max-w-full object-contain rounded"
              />
            )}
          </div>

          {items.length > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/10 text-xs text-[#E2D9C8]">
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>
              <span className="font-mono text-[11px] opacity-75">Usa ← y → para navegar</span>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                Siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Zona 2: Ficha museográfica / escolar (40%) */}
        <div className="lg:w-2/5 overflow-y-auto p-6 space-y-5 bg-[#FAF7F2]">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-mono text-[#9A4426]">
                {item.sourceType === 'lamina_docente' || item.sourceRelation === 'lamina_docente'
                  ? 'Lámina aportada por el docente'
                  : item.sourceRelation === 'repositorio_referencia'
                  ? 'Fotografía documental · Repositorio de referencia'
                  : 'Fotografía documental · Colección / sede institucional'}
              </p>
              <h3
                id="scientific-lightbox-title"
                className="text-2xl font-serif font-medium text-[#1C1917] leading-snug"
              >
                {item.title}
              </h3>
              <p className="text-xs text-[#57534E]">
                {item.institutionName} · {item.island}
                {item.locality ? ` (${item.locality})` : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar visor científico"
              className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2ECE2] cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!isTeacherView ? (
            /* VISTA ALUMNADO: lenguaje claro de 6º de Primaria */
            <div className="space-y-4">
              <div className="border-t border-[#E2D9C8] pt-4 space-y-1.5">
                <p className="text-xs font-mono text-[#144E6B]">¿Qué estamos viendo?</p>
                <p className="text-sm text-[#1C1917] leading-relaxed">
                  {item.studentCaption || item.scientificContext}
                </p>
              </div>

              {item.studentConnection && (
                <div className="bg-[#F2ECE2]/70 border border-[#E2D9C8] rounded-lg p-4 space-y-1">
                  <p className="text-xs font-mono text-[#3D5A45]">¿Cómo conecta con tu taller?</p>
                  <p className="text-sm text-[#1C1917] leading-relaxed">{item.studentConnection}</p>
                </div>
              )}

              <div className="border-t border-[#E2D9C8] pt-4 text-xs text-[#57534E] space-y-1">
                <p>
                  <strong className="text-[#1C1917]">Institución:</strong> {item.institutionName}
                </p>
                {item.dating && (
                  <p>
                    <strong className="text-[#1C1917]">Época:</strong> {item.dating}
                  </p>
                )}
                <p>
                  <strong className="text-[#1C1917]">Talleres relacionados:</strong> {activityLabels}
                </p>
              </div>

              {item.catalogUrl && (
                <a
                  href={item.catalogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#144E6B] hover:underline"
                >
                  Visitar la web oficial de {item.institutionName}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ) : (
            /* VISTA DOCENTE: Ficha museográfica completa (<dl> con divisores finos) */
            <div className="space-y-4">
              <dl className="divide-y divide-[#E2D9C8] border-y border-[#E2D9C8] text-xs">
                <div className="py-2.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[#57534E]">Institución asociada</dt>
                  <dd className="col-span-2 text-[#1C1917] font-medium">
                    {item.institutionName}
                    {item.sourceRelation === 'repositorio_referencia' && (
                      <span className="block text-[11px] font-normal text-[#57534E] mt-0.5">
                        Repositorio de referencia (la foto procede de archivo abierto externo)
                      </span>
                    )}
                    {item.sourceRelation === 'coleccion_directa' && (
                      <span className="block text-[11px] font-normal text-[#3D5A45] mt-0.5">
                        Pieza o sede directa de la institución museística
                      </span>
                    )}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[#57534E]">Fuente fotográfica</dt>
                  <dd className="col-span-2 text-[#1C1917]">
                    {item.photographicSource || item.authorCredit || 'Archivo documental abierto'}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[#57534E]">Área temática</dt>
                  <dd className="col-span-2 text-[#1C1917]">
                    {getThematicAreaLabel(item.thematicArea)}
                  </dd>
                </div>
                {(item.archivalFund || item.collectionName) && (
                  <div className="py-2.5 grid grid-cols-3 gap-2">
                    <dt className="font-mono text-[#57534E]">Fondo / Colección</dt>
                    <dd className="col-span-2 text-[#1C1917]">
                      {item.archivalFund || item.collectionName}
                    </dd>
                  </div>
                )}
                {item.materialTechnique && (
                  <div className="py-2.5 grid grid-cols-3 gap-2">
                    <dt className="font-mono text-[#57534E]">Material / Soporte</dt>
                    <dd className="col-span-2 text-[#1C1917]">{item.materialTechnique}</dd>
                  </div>
                )}
                {item.accessionRef && (
                  <div className="py-2.5 grid grid-cols-3 gap-2">
                    <dt className="font-mono text-[#57534E]">Referencia</dt>
                    <dd className="col-span-2 font-mono text-[#1C1917]">{item.accessionRef}</dd>
                  </div>
                )}
                <div className="py-2.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[#57534E]">Procedencia</dt>
                  <dd className="col-span-2 text-[#1C1917]">
                    {item.island}
                    {item.locality ? ` · ${item.locality}` : ''}
                  </dd>
                </div>
                {item.dating && (
                  <div className="py-2.5 grid grid-cols-3 gap-2">
                    <dt className="font-mono text-[#57534E]">Cronología</dt>
                    <dd className="col-span-2 text-[#1C1917]">{item.dating}</dd>
                  </div>
                )}
                <div className="py-2.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[#57534E]">Autoría / Crédito</dt>
                  <dd className="col-span-2 text-[#1C1917]">
                    {item.authorCredit || 'Sin autoría especificada'}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[#57534E]">Licencia / Uso</dt>
                  <dd className="col-span-2 text-[#1C1917]">{item.license}</dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[#57534E]">Vinculación SA 1</dt>
                  <dd className="col-span-2 font-mono text-[#144E6B]">{activityLabels}</dd>
                </div>
              </dl>

              {item.scientificContext && (
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#9A4426]">Contexto científico y didáctico</p>
                  <p className="text-xs text-[#1C1917] leading-relaxed">{item.scientificContext}</p>
                </div>
              )}

              {item.studentCaption && (
                <div className="bg-[#F2ECE2]/60 border border-[#E2D9C8] rounded-lg p-3 space-y-1">
                  <p className="text-[11px] font-mono text-[#57534E]">
                    Pie mostrado al alumnado (6º Primaria)
                  </p>
                  <p className="text-xs text-[#1C1917]">{item.studentCaption}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2">
                {item.catalogUrl && (
                  <a
                    href={item.catalogUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] transition-colors"
                  >
                    Abrir portal institucional
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleCopyApa}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] transition-colors cursor-pointer"
                >
                  {copiedApa ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#3D5A45]" />
                      Cita APA copiada
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#144E6B]" />
                      Copiar cita APA
                    </>
                  )}
                </button>
                {item.wikimediaPageUrl && (
                  <a
                    href={item.wikimediaPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#57534E] border border-[#E2D9C8] bg-white rounded-lg hover:border-[#144E6B] hover:text-[#1C1917] transition-colors"
                  >
                    Wikimedia Commons
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {item.isCustom && onDeleteCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCustom(item.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#9A4426] hover:bg-[#FFF5F2] rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar lámina
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
