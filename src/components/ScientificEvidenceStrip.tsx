import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Maximize2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CANARIAN_INSTITUTIONS, SCIENTIFIC_ARCHIVE_ITEMS } from '../data/scientificArchive';
import type { ActivityId, InstitutionId } from '../types';
import { ScientificImageFrame, ScientificLightbox } from './ScientificLightbox';

interface ScientificEvidenceStripProps {
  activityId: ActivityId;
  heading?: string;
  subtitle?: string;
  recommendedInstitutions?: InstitutionId[];
  onOpenArchive?: () => void;
}

export function ScientificEvidenceStrip({
  activityId,
  heading,
  subtitle,
  recommendedInstitutions = [],
  onOpenArchive,
}: ScientificEvidenceStripProps) {
  const { isTeacherAccount, customArchiveItems, removeCustomArchiveItem } = useApp();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const items = useMemo(() => {
    const customForAct = customArchiveItems.filter((i) => i.activityIds.includes(activityId));
    const baseForAct = SCIENTIFIC_ARCHIVE_ITEMS.filter((i) => i.activityIds.includes(activityId));
    return [...customForAct, ...baseForAct];
  }, [activityId, customArchiveItems]);

  const portalLinks = useMemo(() => {
    if (recommendedInstitutions.length === 0) return [];
    return CANARIAN_INSTITUTIONS.filter((inst) => recommendedInstitutions.includes(inst.id));
  }, [recommendedInstitutions]);

  if (items.length === 0) return null;

  return (
    <section
      aria-label="Evidencias científicas y documentales del taller"
      className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E2D9C8] pb-4">
        <div className="space-y-1">
          <p className="text-xs font-mono text-[#9A4426]">
            {isTeacherAccount
              ? `Archivo documental e institucional · ${items.length} fuentes visuales`
              : 'Fotografías reales de museos y archivos de Canarias'}
          </p>
          <h3 className="text-xl font-serif font-medium text-[#1C1917]">
            {heading || 'Evidencias científicas de instituciones canarias'}
          </h3>
          {subtitle && <p className="text-xs text-[#57534E] max-w-3xl">{subtitle}</p>}
        </div>

        {onOpenArchive && (
          <button
            type="button"
            onClick={onOpenArchive}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#144E6B] hover:text-[#0E3A50] cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Abrir Fototeca Insular completa
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item, idx) => (
          <article
            key={item.id}
            className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg overflow-hidden flex flex-col justify-between group"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#144E6B] cursor-pointer flex-1 flex flex-col"
            >
              <div className="relative w-full">
                <ScientificImageFrame item={item} aspectClass="aspect-[4/3]" />
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono bg-[#1C1917]/75 text-white rounded-md opacity-90 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3 h-3" />
                  Ampliar
                </span>
              </div>

              <div className="p-4 space-y-1.5 flex-1">
                <p className="text-[11px] font-mono text-[#57534E] truncate">
                  {item.figureCode} · {item.institutionName} · {item.island}
                </p>
                <h4 className="text-sm font-serif font-medium text-[#1C1917] group-hover:text-[#144E6B] transition-colors leading-snug">
                  {item.title}
                </h4>
                {!isTeacherAccount ? (
                  <p className="text-xs text-[#57534E] leading-relaxed line-clamp-3">
                    {item.studentCaption}
                  </p>
                ) : (
                  <div className="space-y-1 pt-0.5">
                    <p className="text-[11px] font-mono text-[#9A4426]">
                      {item.dating || 'Datación documentada'} · {item.license}
                    </p>
                    <p className="text-xs text-[#57534E] leading-relaxed line-clamp-3">
                      {item.scientificContext || item.studentCaption}
                    </p>
                  </div>
                )}
              </div>
            </button>
          </article>
        ))}
      </div>

      {portalLinks.length > 0 && (
        <div className="pt-3 border-t border-[#E2D9C8] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#57534E]">
          <span className="font-mono text-[#1C1917]">Portales oficiales de consulta:</span>
          {portalLinks.map((inst) => (
            <React.Fragment key={inst.id}>
              <a
                href={inst.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#144E6B] hover:underline whitespace-nowrap"
              >
                {inst.portalLabel}
                <ExternalLink className="w-3 h-3" />
              </a>
              {inst.secondaryPortalUrl && inst.secondaryPortalLabel && (
                <a
                  href={inst.secondaryPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#144E6B] hover:underline whitespace-nowrap"
                >
                  {inst.secondaryPortalLabel}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {lightboxIdx !== null && (
        <ScientificLightbox
          items={items}
          activeIndex={lightboxIdx}
          isTeacherView={isTeacherAccount}
          onClose={() => setLightboxIdx(null)}
          onChangeIndex={(next) => setLightboxIdx(next)}
          onDeleteCustom={isTeacherAccount ? removeCustomArchiveItem : undefined}
        />
      )}
    </section>
  );
}
