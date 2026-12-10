import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Printer,
  Search,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  BIBLIOGRAPHY_CATEGORIES,
  BIBLIOGRAPHY_ENTRIES,
  BibliographyCategory,
  BibliographyEntry,
} from '../data/bibliography';
import { useApp } from '../context/AppContext';

export const BibliographySection: React.FC = () => {
  const { isTeacherAccount } = useApp();
  const isTeacher = isTeacherAccount;

  const [selectedCategory, setSelectedCategory] = useState<'all' | BibliographyCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [showFullApaForStudents, setShowFullApaForStudents] = useState(false);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BIBLIOGRAPHY_ENTRIES.filter((entry) => {
      if (selectedCategory !== 'all' && entry.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        entry.authors.toLowerCase().includes(q) ||
        entry.title.toLowerCase().includes(q) ||
        entry.apaCitation.toLowerCase().includes(q) ||
        entry.didacticNote.toLowerCase().includes(q) ||
        entry.usedInWorkshops.some((w) => w.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const studentFriendlyEntries = useMemo(
    () => BIBLIOGRAPHY_ENTRIES.filter((e) => e.studentFriendlyTitle && e.studentFriendlySummary),
    []
  );

  const handleCopySingle = async (entry: BibliographyEntry) => {
    try {
      await navigator.clipboard.writeText(entry.apaCitation);
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === entry.id ? null : prev)), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleCopyAll = async () => {
    const text = filteredEntries.map((e) => e.apaCitation).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getCategoryShort = (cat: BibliographyCategory) =>
    BIBLIOGRAPHY_CATEGORIES.find((c) => c.id === cat)?.shortLabel ?? cat;

  return (
    <div className="space-y-8">
      {/* BLOQUE ALUMNADO: ¿De dónde sacamos información fiable? (CD2 / CD3) */}
      {!isTeacher && (
        <section className="rounded-sm border border-[#E2D9C8] bg-[#FAF7F2] p-6 sm:p-8 space-y-6">
          <div className="space-y-2 max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#144E6B]">
              Alfabetización informacional · CD2 y CD3 · 6.º de Primaria
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              ¿De dónde sacamos información fiable sobre Canarias?
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              Cuando investigamos historia, paisajes o costumbres de nuestras islas, no vale cualquier
              página de internet. En <strong>Pensando Canarias</strong> consultamos tres tipos de
              fuentes seguras y comprobadas:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-sm border border-[#E2D9C8] bg-[#F2ECE2]/60 p-4 space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A4426]">
                01 · Museos insulares
              </p>
              <h3 className="font-serif text-base font-semibold text-[#1C1917]">
                Piezas reales conservadas
              </h3>
              <p className="text-xs text-[#57534E] leading-relaxed">
                El Museo Canario, la Cueva Pintada de Gáldar, el MUNA y la Casa-Museo Antonio Padrón
                estudian y cuidan objetos originales con ficha científica.
              </p>
            </div>
            <div className="rounded-sm border border-[#E2D9C8] bg-[#F2ECE2]/60 p-4 space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#144E6B]">
                02 · Archivos y bibliotecas digitales
              </p>
              <h3 className="font-serif text-base font-semibold text-[#1C1917]">
                Fotos antiguas y libros públicos
              </h3>
              <p className="text-xs text-[#57534E] leading-relaxed">
                La FEDAC y las universidades canarias (ULPGC y ULL) permiten consultar gratis mapas,
                fotografías históricas y cantares tradicionales.
              </p>
            </div>
            <div className="rounded-sm border border-[#E2D9C8] bg-[#F2ECE2]/60 p-4 space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#3D5A45]">
                03 · Memoria familiar y local
              </p>
              <h3 className="font-serif text-base font-semibold text-[#1C1917]">
                Testimonios de primera mano
              </h3>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Preguntar a abuelas, abuelos y vecindario nos aporta historias vivas que siempre
                contrastamos con respeto y citando quién nos las contó.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
              Guía de fuentes recomendadas para tus talleres
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {studentFriendlyEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-sm border border-[#E2D9C8] bg-white p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                      {getCategoryShort(entry.category)} · {entry.usedInWorkshops.slice(0, 2).join(' · ')}
                    </p>
                    <h4 className="font-serif text-base font-semibold text-[#1C1917]">
                      {entry.studentFriendlyTitle}
                    </h4>
                    <p className="text-xs text-[#57534E] leading-relaxed">
                      {entry.studentFriendlySummary}
                    </p>
                  </div>
                  {entry.url && (
                    <div>
                      <a
                        href={entry.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#144E6B] hover:underline"
                      >
                        {entry.urlLabel || 'Visitar recurso oficial'}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#E2D9C8] flex items-center justify-between flex-wrap gap-3">
            <p className="text-xs text-[#57534E]">
              ¿Quieres ver cómo se citan estas fuentes en formato académico (APA 7.ª edición)?
            </p>
            <button
              type="button"
              onClick={() => setShowFullApaForStudents((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm border border-[#E2D9C8] bg-white text-[#1C1917] hover:bg-[#F2ECE2] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#144E6B]" />
              {showFullApaForStudents
                ? 'Ocultar lista académica completa'
                : `Ver bibliografía completa (${BIBLIOGRAPHY_ENTRIES.length} referencias)`}
              {showFullApaForStudents ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </section>
      )}

      {/* REPERTORIO BIBLIOGRÁFICO COMPLETO (APA 7.ª ED.) */}
      {(isTeacher || showFullApaForStudents) && (
        <section className="space-y-6">
          {/* Encabezado académico y acciones */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2D9C8] pb-5">
            <div className="space-y-1.5 max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9A4426]">
                Aparato crítico · Normas APA (7.ª edición)
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                Bibliografía científica, normativa y museográfica
              </h2>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Referencias verificadas que fundamentan la Situación de Aprendizaje 1 («Pensando
                Canarias»), el currículo LOMLOE de EMOCREA en Canarias y la Fototeca Insular.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm border border-[#E2D9C8] bg-white text-[#1C1917] hover:bg-[#F2ECE2] transition-colors"
              >
                {copiedAll ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#3D5A45]" />
                    Bibliografía copiada ({filteredEntries.length})
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#144E6B]" />
                    Copiar selección APA ({filteredEntries.length})
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm bg-[#1C1917] text-[#FAF7F2] hover:bg-[#332E2A] transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir bibliografía (A4)
              </button>
            </div>
          </div>

          {/* Controles de filtrado y búsqueda */}
          <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center no-print">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Bloques bibliográficos">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]'
                    : 'bg-white text-[#57534E] border-[#E2D9C8] hover:text-[#1C1917]'
                }`}
              >
                Todas ({BIBLIOGRAPHY_ENTRIES.length})
              </button>
              {BIBLIOGRAPHY_CATEGORIES.map((cat) => {
                const count = BIBLIOGRAPHY_ENTRIES.filter((e) => e.category === cat.id).length;
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors ${
                      active
                        ? 'bg-[#144E6B] text-[#FAF7F2] border-[#144E6B]'
                        : 'bg-white text-[#57534E] border-[#E2D9C8] hover:text-[#1C1917]'
                    }`}
                  >
                    {cat.shortLabel} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[230px]">
              <Search className="w-3.5 h-3.5 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar autor, ley, museo..."
                aria-label="Buscar en la bibliografía"
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2D9C8] rounded-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#144E6B]"
              />
            </div>
          </div>

          {/* Nota de rigor bibliográfico */}
          <div className="rounded-sm border border-[#E2D9C8] bg-[#F2ECE2]/60 px-4 py-3 flex items-start gap-2.5 text-xs text-[#57534E]">
            <ShieldCheck className="w-4 h-4 text-[#3D5A45] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-[#1C1917]">Nota de rigor documental:</strong> Las referencias
              incluyen exclusivamente legislación oficial, obras de referencia contrastadas y
              portales institucionales verificados. Las fotografías documentales de la Fototeca
              indican por separado su fuente fotográfica (Wikimedia Commons / Dominio Público) y la
              institución museística o repositorio canario asociado.
            </p>
          </div>

          {/* Listado agrupado por categoría */}
          {filteredEntries.length === 0 ? (
            <div className="rounded-sm border border-[#E2D9C8] bg-white p-8 text-center text-sm text-[#57534E]">
              No hay referencias que coincidan con «{searchQuery}».
            </div>
          ) : (
            <div className="space-y-8">
              {BIBLIOGRAPHY_CATEGORIES.filter((cat) =>
                selectedCategory === 'all' ? true : cat.id === selectedCategory
              ).map((cat) => {
                const items = filteredEntries.filter((e) => e.category === cat.id);
                if (items.length === 0) return null;

                return (
                  <div key={cat.id} className="space-y-3">
                    <div className="border-b border-[#E2D9C8] pb-2">
                      <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                        {cat.label}
                      </h3>
                      <p className="text-xs text-[#57534E] mt-0.5">{cat.description}</p>
                    </div>

                    <div className="divide-y divide-[#E2D9C8] border border-[#E2D9C8] rounded-sm bg-white">
                      {items.map((entry) => (
                        <article
                          key={entry.id}
                          className="p-4 sm:p-5 print-card flex flex-col gap-2.5"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <p className="text-sm text-[#1C1917] leading-relaxed pl-6 -indent-6">
                              {entry.apaCitation}
                            </p>

                            <button
                              type="button"
                              onClick={() => handleCopySingle(entry)}
                              className="no-print shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-sm border border-[#E2D9C8] text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF7F2] transition-colors self-start"
                              title="Copiar referencia en formato APA 7.ª ed."
                            >
                              {copiedId === entry.id ? (
                                <>
                                  <Check className="w-3 h-3 text-[#3D5A45]" />
                                  Copiada
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  Copiar APA
                                </>
                              )}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#57534E]">
                            <span className="font-mono text-[11px] text-[#144E6B]">
                              Uso en la SA: {entry.usedInWorkshops.join(' · ')}
                            </span>
                            {entry.url && (
                              <>
                                <span aria-hidden="true">·</span>
                                <a
                                  href={entry.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#9A4426] hover:underline font-medium"
                                >
                                  {entry.urlLabel || entry.url}
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </>
                            )}
                          </div>

                          <p className="text-xs text-[#57534E] leading-relaxed">
                            {entry.didacticNote}
                          </p>
                        </article>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
