import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Printer, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS, PEER_EVAL_LEVELS } from '../data/curriculum';
import type { ActivityId, ShowcaseCategory, ShowcaseItem } from '../types';

const CATEGORY_META: Array<{
  id: ShowcaseCategory;
  label: string;
  heading: string;
  subtitle: string;
  activityId: ActivityId;
}> = [
  {
    id: 'drago',
    label: 'Mural del Drago',
    heading: 'La genealogía de nuestro Drago',
    subtitle:
      'Infografías personales (Actividad 2) y rutas biográficas (Actividad 3) compartidas libremente para fortalecer el respeto y la escucha en el aula.',
    activityId: 'act3',
  },
  {
    id: 'news',
    label: 'Portal de Noticias',
    heading: 'Portal de Noticias · Blog TIC del centro',
    subtitle:
      'Crónicas redactadas por el alumnado para contar a sus familias y al colegio cómo protegieron el yacimiento arqueológico.',
    activityId: 'act1',
  },
  {
    id: 'cesto',
    label: 'Cesto de Caña',
    heading: 'Revitalización y «Sustitución» artesanal',
    subtitle:
      'Propuestas de nuevos usos cotidianos para el cesto de caña elaborado junto al artesano en el hogar y en el aula.',
    activityId: 'act4',
  },
  {
    id: 'cantar',
    label: 'Archivo de Cantares',
    heading: 'Cantares familiares y creaciones propias',
    subtitle:
      'Memoria oral recopilada en casa y cuartetas compuestas con la técnica gestual de los cuatro dedos.',
    activityId: 'act5',
  },
  {
    id: 'museo',
    label: 'Casa-Museo',
    heading: 'Exposición «Mi Canariedad Antes / Ahora»',
    subtitle:
      'Inspirada en la muestra final en el patio de la Casa-Museo Antonio Padrón: contraste visual y reflexivo del imaginario del alumnado.',
    activityId: 'act6',
  },
  {
    id: 'manifiesto',
    label: 'Manifiesto Colectivo',
    heading: 'Manifiesto Colectivo por Canarias',
    subtitle:
      'Sentimientos, compromisos reales y deseos formulados por 6º de Primaria como cierre de la Situación de Aprendizaje.',
    activityId: 'act6',
  },
];

export function ShowcaseGallery({
  initialCategory = 'drago',
}: {
  initialCategory?: ShowcaseCategory;
}) {
  const {
    user,
    isTeacherAccount,
    showcaseItems,
    evaluations,
    deleteShowcase,
    addCulturalNote,
    saveEvaluation,
  } = useApp();

  const [category, setCategory] = useState<ShowcaseCategory>(initialCategory);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);
  const [peerTargetId, setPeerTargetId] = useState<string | null>(null);
  const [peerComment, setPeerComment] = useState('');
  const [peerRating, setPeerRating] = useState(4);
  const [noteTargetId, setNoteTargetId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  const currentMeta = CATEGORY_META.find((c) => c.id === category) || CATEGORY_META[0];

  const items = useMemo(
    () => showcaseItems.filter((item) => item.category === category),
    [showcaseItems, category]
  );

  const handleSubmitPeer = async (e: React.FormEvent, item: ShowcaseItem) => {
    e.preventDefault();
    if (!peerComment.trim()) return;
    await saveEvaluation({
      agentType: 'peer',
      activityId: currentMeta.activityId,
      targetStudentId: item.authorId,
      targetStudentName: item.authorName,
      targetShowcaseId: item.id,
      scores: { valoracionEmpatica: peerRating },
      comment: peerComment.trim(),
    });
    setPeerTargetId(null);
    setPeerComment('');
    setPeerRating(4);
  };

  const handleSaveCulturalNote = async (e: React.FormEvent, itemId: string) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    await addCulturalNote(itemId, noteText.trim());
    setNoteTargetId(null);
    setNoteText('');
  };

  return (
    <div className="space-y-8">
      {/* Navegación por las 6 categorías de murales y exposiciones */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F2ECE2] rounded-lg w-fit no-print">
        {CATEGORY_META.map((tab) => {
          const count = showcaseItems.filter((i) => i.category === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                category === tab.id
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {tab.label} <span className="font-mono opacity-65 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Cabecera editorial contextual según el mural */}
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E2D9C8] rounded-xl overflow-hidden items-stretch">
        {(category === 'drago' || category === 'museo') && (
          <div className="lg:col-span-4 bg-[#F2ECE2] min-h-[190px] no-print flex flex-col">
            <img
              src={category === 'drago' ? ASSETS.dragoBotanico : ASSETS.casaMuseoPatio}
              alt={`Ilustración editorial: ${currentMeta.heading}`}
              referrerPolicy="no-referrer"
              className="w-full flex-1 object-cover"
            />
            <p className="px-3 py-1 text-[10px] font-mono text-[#78716C] bg-[#FAF7F2] border-t border-[#E2D9C8]">
              Ilustración editorial didáctica
            </p>
          </div>
        )}
        <div
          className={`${
            category === 'drago' || category === 'museo' ? 'lg:col-span-8' : 'lg:col-span-12'
          } p-6 flex flex-col justify-between gap-4`}
        >
          <div>
            <p className="text-xs font-mono text-[#9A4426]">
              Espacio colectivo del aula · Coevaluación respetuosa
            </p>
            <h2 className="text-2xl md:text-3xl font-serif font-medium text-[#1C1917] mt-1">
              {currentMeta.heading}
            </h2>
            <p className="text-sm text-[#57534E] mt-2 max-w-3xl leading-relaxed">
              {currentMeta.subtitle}
            </p>
          </div>

          {category === 'manifiesto' && items.length > 0 && (
            <div className="no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir manifiesto del aula
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Listado de producciones */}
      {items.length === 0 ? (
        <div className="bg-white border border-[#E2D9C8] rounded-xl p-10 text-center space-y-2">
          <p className="text-base font-serif text-[#1C1917]">
            Todavía no hay publicaciones en este mural.
          </p>
          <p className="text-sm text-[#57534E]">
            Cuando el alumnado comparta sus trabajos desde las actividades, aparecerán aquí para
            leerlos y valorarlos en grupo.
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 ${
            category === 'manifiesto' ? 'md:grid-cols-1' : 'md:grid-cols-2'
          } gap-5`}
        >
          {items.map((item) => {
            const peerReviews = evaluations.filter(
              (ev) => ev.agentType === 'peer' && ev.targetShowcaseId === item.id
            );
            const canDelete = isTeacherAccount || user.uid === item.authorId;
            const beforeItems = Array.isArray(item.metadata?.beforeItems)
              ? (item.metadata.beforeItems as string[])
              : [];
            const afterItems = Array.isArray(item.metadata?.afterItems)
              ? (item.metadata.afterItems as string[])
              : [];
            const audioDataUrl =
              typeof item.metadata?.audioDataUrl === 'string' ? item.metadata.audioDataUrl : '';
            const portraitDataUrl =
              typeof item.metadata?.portraitDataUrl === 'string'
                ? item.metadata.portraitDataUrl
                : '';
            const beforeImageDataUrl =
              typeof item.metadata?.beforeImageDataUrl === 'string'
                ? item.metadata.beforeImageDataUrl
                : '';
            const afterImageDataUrl =
              typeof item.metadata?.afterImageDataUrl === 'string'
                ? item.metadata.afterImageDataUrl
                : '';
            const linkedCantarLines = Array.isArray(item.metadata?.linkedCantarLines)
              ? (item.metadata.linkedCantarLines as string[]).filter((l) => typeof l === 'string' && l.trim())
              : [];
            const linkedCantarTitle =
              typeof item.metadata?.linkedCantarTitle === 'string'
                ? item.metadata.linkedCantarTitle
                : '';
            const linkedCantarAudioUrl =
              typeof item.metadata?.linkedCantarAudioUrl === 'string'
                ? item.metadata.linkedCantarAudioUrl
                : '';
            const diffusionTeamRole =
              typeof item.metadata?.diffusionTeamRole === 'string'
                ? item.metadata.diffusionTeamRole
                : '';
            const legacyHandoverNote =
              typeof item.metadata?.legacyHandoverNote === 'string'
                ? item.metadata.legacyHandoverNote
                : '';

            return (
              <article
                key={item.id}
                className="bg-white border border-[#E2D9C8] rounded-xl p-6 flex flex-col justify-between space-y-4 print-card"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {portraitDataUrl && (
                        <img
                          src={portraitDataUrl}
                          alt={`Autorretrato de ${item.authorName}`}
                          className="w-11 h-11 rounded-full object-cover border border-[#E2D9C8] shrink-0"
                        />
                      )}
                      <div>
                        <p className="text-xs font-mono text-[#57534E]">{item.authorName}</p>
                        <h3 className="text-lg font-serif font-medium text-[#1C1917] mt-0.5 leading-snug">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteShowcase(item.id)}
                        aria-label="Retirar publicación"
                        className="p-1.5 text-[#57534E] hover:text-[#9A4426] cursor-pointer no-print"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Vista especial para Casa-Museo (Antes / Ahora) */}
                  {item.category === 'museo' && (beforeItems.length > 0 || afterItems.length > 0) && (
                    <div className="grid grid-cols-2 gap-3 bg-[#181715] text-[#FAF7F2] rounded-lg p-3.5 text-xs">
                      <div className="space-y-1.5">
                        <p className="font-mono text-[#FDE68A]">Antes</p>
                        {beforeImageDataUrl && (
                          <img
                            src={beforeImageDataUrl}
                            alt="Dibujo Antes"
                            className="w-full h-20 object-cover rounded border border-white/15"
                          />
                        )}
                        <p className="text-[#E5DFD5] leading-relaxed">
                          {beforeItems.join(' · ') || '—'}
                        </p>
                      </div>
                      <div className="border-l border-white/15 pl-3 space-y-1.5">
                        <p className="font-mono text-[#BAE6FD]">Ahora</p>
                        {afterImageDataUrl && (
                          <img
                            src={afterImageDataUrl}
                            alt="Dibujo Ahora"
                            className="w-full h-20 object-cover rounded border border-white/15"
                          />
                        )}
                        <p className="text-[#FAF7F2] leading-relaxed">
                          {afterItems.join(' · ') || '—'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Cantar del Taller 5 integrado en la obra de la Casa-Museo */}
                  {item.category === 'museo' && linkedCantarLines.length > 0 && (
                    <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg px-3.5 py-2.5 space-y-1.5">
                      <p className="text-[11px] font-mono text-[#144E6B]">
                        Cantar integrado · {linkedCantarTitle || 'Cantar del Taller 5'}
                      </p>
                      <p className="text-xs italic text-[#1C1917] leading-relaxed whitespace-pre-line">
                        {linkedCantarLines.join('\n')}
                      </p>
                      {linkedCantarAudioUrl && (
                        <audio controls src={linkedCantarAudioUrl} className="w-full h-8 no-print" />
                      )}
                    </div>
                  )}

                  {/* Audio grabado en Archivo de Cantares */}
                  {audioDataUrl && (
                    <div className="pt-1 no-print">
                      <audio controls src={audioDataUrl} className="w-full h-9" />
                    </div>
                  )}

                  <p className="text-sm text-[#1C1917]/90 leading-relaxed whitespace-pre-line">
                    {item.body}
                  </p>

                  {(diffusionTeamRole || legacyHandoverNote) && (
                    <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg px-3.5 py-2.5 space-y-1 text-xs text-[#57534E]">
                      {diffusionTeamRole && (
                        <p>
                          <span className="font-mono text-[#144E6B]">Equipo de difusión:</span>{' '}
                          {diffusionTeamRole}
                        </p>
                      )}
                      {legacyHandoverNote && (
                        <p>
                          <span className="font-mono text-[#9A4426]">Legado para 6.º:</span>{' '}
                          {legacyHandoverNote}
                        </p>
                      )}
                    </div>
                  )}

                  {typeof item.metadata?.wish === 'string' && item.metadata.wish && (
                    <p className="text-xs italic text-[#144E6B] bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg px-3 py-2">
                      Deseo para Canarias: «{item.metadata.wish}»
                    </p>
                  )}

                  {typeof item.metadata?.route === 'string' && item.metadata.route && (
                    <p className="text-xs font-mono text-[#3D5A45]">
                      Ruta: {item.metadata.route}
                    </p>
                  )}

                  {item.teacherCulturalNote && (
                    <div className="bg-[#F2ECE2]/80 border border-[#E2D9C8] rounded-lg px-3.5 py-2.5 text-xs text-[#1C1917]">
                      <span className="font-mono text-[#9A4426] block mb-0.5">
                        Aporte cultural docente
                      </span>
                      {item.teacherCulturalNote}
                    </div>
                  )}

                  {/* Coevaluaciones recibidas */}
                  {peerReviews.length > 0 && (
                    <div className="pt-2 border-t border-[#E2D9C8]/70 space-y-1.5 no-print">
                      <p className="text-[11px] font-mono text-[#57534E]">
                        Coevaluaciones del grupo ({peerReviews.length})
                      </p>
                      {peerReviews.map((rev) => {
                        const lvlNum = Number(rev.scores?.valoracionEmpatica || 4);
                        const lvlMeta =
                          PEER_EVAL_LEVELS.find((l) => l.value === lvlNum) || PEER_EVAL_LEVELS[3];
                        return (
                          <div
                            key={rev.id}
                            className="text-xs text-[#57534E] bg-[#FAF7F2] rounded-md px-3 py-2"
                          >
                            <span className="font-medium text-[#1C1917]">{rev.evaluatorName}</span>{' '}
                            <span className="font-mono text-[#144E6B]">({lvlMeta.label})</span>:{' '}
                            {rev.comment}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Acciones de coevaluación y nota cultural docente */}
                <div className="pt-3 border-t border-[#E2D9C8]/80 space-y-3 no-print">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {user.uid !== item.authorId && (
                      <button
                        type="button"
                        onClick={() =>
                          setPeerTargetId(peerTargetId === item.id ? null : item.id)
                        }
                        className="inline-flex items-center gap-1.5 font-medium text-[#144E6B] hover:text-[#0E3A50] cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Valorar con respeto (Coevaluación)
                      </button>
                    )}

                    {isTeacherAccount && (
                      <button
                        type="button"
                        onClick={() => {
                          setNoteTargetId(noteTargetId === item.id ? null : item.id);
                          setNoteText(item.teacherCulturalNote || '');
                        }}
                        className="inline-flex items-center gap-1.5 font-medium text-[#9A4426] hover:text-[#7E351C] cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Añadir aporte cultural docente
                      </button>
                    )}
                  </div>

                  {peerTargetId === item.id && (
                    <form
                      onSubmit={(e) => handleSubmitPeer(e, item)}
                      className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-3.5 space-y-2.5"
                    >
                      <p className="text-xs font-medium text-[#1C1917]">
                        Elige cómo te ha parecido y escribe un mensaje respetuoso:
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {PEER_EVAL_LEVELS.map((lvl) => (
                          <button
                            key={lvl.value}
                            type="button"
                            onClick={() => setPeerRating(lvl.value)}
                            className={`px-2 py-1.5 text-left rounded-md border cursor-pointer transition-colors ${
                              peerRating === lvl.value
                                ? 'bg-[#144E6B] text-white border-[#144E6B]'
                                : 'bg-white text-[#1C1917] border-[#E2D9C8] hover:border-[#144E6B]'
                            }`}
                          >
                            <span className="block text-[11px] font-semibold">
                              {lvl.value}. {lvl.label}
                            </span>
                            <span className="block text-[10px] leading-tight opacity-85 mt-0.5">
                              {lvl.description}
                            </span>
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        maxLength={350}
                        required
                        value={peerComment}
                        onChange={(e) => setPeerComment(e.target.value)}
                        placeholder="Ej. Me gustó mucho cómo conectaste tu recuerdo con nuestra isla..."
                        className="w-full rounded-md border border-[#E2D9C8] bg-white px-3 py-1.5 text-xs focus:outline-none focus:border-[#144E6B]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPeerTargetId(null)}
                          className="px-3 py-1 text-xs text-[#57534E] cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1 text-xs font-medium text-white bg-[#144E6B] rounded-md cursor-pointer"
                        >
                          Enviar valoración
                        </button>
                      </div>
                    </form>
                  )}

                  {noteTargetId === item.id && isTeacherAccount && (
                    <form
                      onSubmit={(e) => handleSaveCulturalNote(e, item.id)}
                      className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-lg p-3.5 space-y-2.5"
                    >
                      <textarea
                        rows={2}
                        maxLength={600}
                        required
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Contextualiza el cantar, modismo o patrimonio cultural para todo el aula..."
                        className="w-full rounded-md border border-[#E2D9C8] bg-white px-3 py-1.5 text-xs focus:outline-none focus:border-[#9A4426]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setNoteTargetId(null)}
                          className="px-3 py-1 text-xs text-[#57534E] cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1 text-xs font-medium text-white bg-[#9A4426] rounded-md cursor-pointer"
                        >
                          Guardar nota docente
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
