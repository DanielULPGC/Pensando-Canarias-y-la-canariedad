import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  ExternalLink,
  Landmark,
  Maximize2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACTIVITIES } from '../data/curriculum';
import {
  CANARIAN_INSTITUTIONS,
  SCIENTIFIC_ARCHIVE_ITEMS,
  SCIENTIFIC_THEMATIC_AREAS,
  getThematicAreaLabel,
} from '../data/scientificArchive';
import type { ActivityId, InstitutionId, ScientificThematicArea } from '../types';
import { BibliographySection } from './BibliographySection';
import { ScientificImageFrame, ScientificLightbox } from './ScientificLightbox';

type InstitutionFilter = 'all' | 'custom' | InstitutionId;
export type ArchiveSubTab = 'fototeca' | 'bibliografia';

function compressInstitutionalImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no compatible.'));
      img.onload = () => {
        const maxSide = 900;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas no disponible.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function ScientificArchiveGallery({
  onOpenActivity,
  initialTab = 'fototeca',
  onTabChange,
}: {
  onOpenActivity?: (id: ActivityId) => void;
  initialTab?: ArchiveSubTab;
  onTabChange?: (tab: ArchiveSubTab) => void;
}) {
  const {
    isTeacherAccount,
    customArchiveItems,
    addCustomArchiveItem,
    removeCustomArchiveItem,
    notify,
  } = useApp();

  const baseId = useId();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<ArchiveSubTab>(initialTab);
  const [institutionFilter, setInstitutionFilter] = useState<InstitutionFilter>('all');
  const [thematicFilter, setThematicFilter] = useState<ScientificThematicArea | 'all'>('all');
  const [activityFilter, setActivityFilter] = useState<ActivityId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const switchSubTab = (next: ArchiveSubTab) => {
    setActiveTab(next);
    onTabChange?.(next);
  };

  // Estado del formulario de subida local docente
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewDataUrl, setPreviewDataUrl] = useState('');
  const [title, setTitle] = useState('');
  const [institutionId, setInstitutionId] = useState<InstitutionId>('fedac');
  const [customInstitutionName, setCustomInstitutionName] = useState('');
  const [thematicArea, setThematicArea] = useState<ScientificThematicArea>('fotografia_historica');
  const [materialTechnique, setMaterialTechnique] = useState('');
  const [collectionName, setCollectionName] = useState('');
  const [accessionRef, setAccessionRef] = useState('');
  const [island, setIsland] = useState('Gran Canaria');
  const [locality, setLocality] = useState('');
  const [dating, setDating] = useState('');
  const [authorCredit, setAuthorCredit] = useState('');
  const [license, setLicense] = useState('Uso educativo en aula con cita de fuente');
  const [catalogUrl, setCatalogUrl] = useState('');
  const [selectedActivities, setSelectedActivities] = useState<ActivityId[]>(['act1']);
  const [studentCaption, setStudentCaption] = useState('');
  const [studentConnection, setStudentConnection] = useState('');
  const [scientificContext, setScientificContext] = useState('');

  const allItems = useMemo(
    () => [...customArchiveItems, ...SCIENTIFIC_ARCHIVE_ITEMS],
    [customArchiveItems]
  );

  const institutionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of allItems) {
      counts[item.institutionId] = (counts[item.institutionId] || 0) + 1;
    }
    return counts;
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (institutionFilter === 'custom' && !item.isCustom) return false;
      if (
        institutionFilter !== 'all' &&
        institutionFilter !== 'custom' &&
        item.institutionId !== institutionFilter
      ) {
        return false;
      }
      if (thematicFilter !== 'all' && item.thematicArea !== thematicFilter) {
        return false;
      }
      if (activityFilter !== 'all' && !item.activityIds.includes(activityFilter)) {
        return false;
      }
      if (q) {
        const haystack = [
          item.figureCode,
          item.title,
          item.institutionName,
          item.collectionName,
          item.archivalFund || '',
          item.materialTechnique || '',
          item.accessionRef,
          item.authorCredit,
          item.island,
          item.locality,
          item.dating,
          item.studentCaption,
          item.scientificContext,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allItems, institutionFilter, thematicFilter, activityFilter, searchQuery]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Selecciona un archivo de imagen válido (JPG, PNG o WebP).', 'error');
      return;
    }
    try {
      const compressed = await compressInstitutionalImage(file);
      setPreviewDataUrl(compressed);
    } catch {
      notify('No se pudo procesar la imagen seleccionada.', 'error');
    }
    e.target.value = '';
  };

  const toggleActivity = (id: ActivityId) => {
    setSelectedActivities((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleCreatePlate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewDataUrl) {
      notify('Sube primero la imagen desde tu dispositivo.', 'error');
      return;
    }
    if (!title.trim()) {
      notify('Escribe un título descriptivo para la lámina.', 'error');
      return;
    }

    const instInfo = CANARIAN_INSTITUTIONS.find((i) => i.id === institutionId);
    const resolvedInstName =
      institutionId === 'otra'
        ? customInstitutionName.trim() || 'Institución museística insular'
        : instInfo?.shortName || 'Institución insular';

    addCustomArchiveItem({
      title: title.trim(),
      institutionId,
      institutionName: resolvedInstName,
      thematicArea,
      archivalFund: collectionName.trim() || instInfo?.fullName || '',
      materialTechnique: materialTechnique.trim(),
      collectionName: collectionName.trim() || instInfo?.fullName || '',
      accessionRef: accessionRef.trim(),
      island: island.trim() || 'Canarias',
      locality: locality.trim(),
      dating: dating.trim(),
      authorCredit: authorCredit.trim() || resolvedInstName,
      license: license.trim() || 'Uso educativo en aula',
      imageUrl: previewDataUrl,
      catalogUrl: catalogUrl.trim() || instInfo?.portalUrl || '',
      activityIds: selectedActivities,
      studentCaption:
        studentCaption.trim() ||
        `Fotografía documental procedente de ${resolvedInstName} para investigar en clase.`,
      studentConnection: studentConnection.trim(),
      scientificContext: scientificContext.trim(),
    });

    // Limpiar formulario
    setPreviewDataUrl('');
    setTitle('');
    setMaterialTechnique('');
    setCollectionName('');
    setAccessionRef('');
    setLocality('');
    setDating('');
    setAuthorCredit('');
    setCatalogUrl('');
    setStudentCaption('');
    setStudentConnection('');
    setScientificContext('');
    setSelectedActivities(['act1']);
    setUploadOpen(false);
  };

  const resetFilters = () => {
    setInstitutionFilter('all');
    setThematicFilter('all');
    setActivityFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="space-y-8">
      {/* Selector de subsección: Fototeca Insular | Bibliografía y Fuentes */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#F2ECE2] rounded-lg border border-[#E2D9C8]"
          role="tablist"
          aria-label="Archivo científico y bibliografía"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'fototeca'}
            onClick={() => switchSubTab('fototeca')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'fototeca'
                ? 'bg-white text-[#1C1917] shadow-xs'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-[#144E6B]" />
            Fototeca Insular ({allItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'bibliografia'}
            onClick={() => switchSubTab('bibliografia')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'bibliografia'
                ? 'bg-white text-[#1C1917] shadow-xs'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#9A4426]" />
            Bibliografía y Fuentes (APA 7.ª ed.)
          </button>
        </div>
      </div>

      {activeTab === 'bibliografia' ? (
        <BibliographySection />
      ) : (
        <>
      {/* Cabecera curatorial */}
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2D9C8] pb-6">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-mono text-[#9A4426]">
            {isTeacherAccount
              ? 'Archivo científico, etnográfico y museográfico · 7 instituciones insulares'
              : 'Fototeca de Canarias · Museos, archivos y universidades'}
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#1C1917] leading-tight">
            Fototeca Insular
          </h2>
          <p className="text-sm text-[#57534E] leading-relaxed">
            {isTeacherAccount
              ? 'Repertorio de fotografías documentales verificadas en acceso abierto (Wikimedia Commons), acceso directo a los repositorios oficiales de Canarias (FEDAC, El Museo Canario, ULPGC-mdC, ULL-RIULL, Cueva Pintada, MUNA y Casa-Museo Antonio Padrón) y gestión local de láminas institucionales para el aula.'
              : 'Aquí puedes ver fotografías reales de piezas arqueológicas, paisajes antiguos, artesanía y museos de Canarias. Haz clic en cualquier imagen para verla en grande y descubrir qué cuenta.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-[#57534E] tabular-nums mr-1">
            {filteredItems.length} de {allItems.length} láminas
          </span>
          {isTeacherAccount && (
            <button
              type="button"
              onClick={() => setUploadOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] transition-colors cursor-pointer whitespace-nowrap"
            >
              {uploadOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              {uploadOpen ? 'Cerrar formulario' : 'Añadir lámina institucional'}
            </button>
          )}
        </div>
      </section>

      {/* Formulario local de subida docente */}
      {isTeacherAccount && uploadOpen && (
        <form
          onSubmit={handleCreatePlate}
          className="bg-white border border-[#E2D9C8] rounded-xl p-6 space-y-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2D9C8] pb-3">
            <div>
              <p className="text-xs font-mono text-[#9A4426]">
                Aportación local del profesorado (guardada en este dispositivo y en copias JSON)
              </p>
              <h3 className="text-xl font-serif font-medium text-[#1C1917] mt-0.5">
                Incorporar fotografía de FEDAC, Museo Canario, ULPGC, ULL o museo insular
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Subida y previsualización */}
            <div className="lg:col-span-4 space-y-3">
              <div className="aspect-[4/3] w-full rounded-lg border border-dashed border-[#CBBBA0] bg-[#FAF7F2] overflow-hidden flex flex-col items-center justify-center p-4 text-center">
                {previewDataUrl ? (
                  <img
                    src={previewDataUrl}
                    alt="Previsualización de la lámina institucional"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="space-y-2 text-[#57534E]">
                    <Upload className="w-6 h-6 mx-auto text-[#144E6B]" />
                    <p className="text-xs">
                      Sube una fotografía descargada del catálogo oficial (se comprime automáticamente para ahorrar espacio local).
                    </p>
                  </div>
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                {previewDataUrl ? 'Cambiar imagen' : 'Seleccionar imagen del equipo'}
              </button>

              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-medium text-[#57534E]">Talleres donde aparecerá</p>
                <div className="flex flex-wrap gap-1.5">
                  {ACTIVITIES.map((act) => {
                    const active = selectedActivities.includes(act.id);
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => toggleActivity(act.id)}
                        className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#144E6B] text-white border-[#144E6B]'
                            : 'bg-[#FAF7F2] text-[#57534E] border-[#E2D9C8] hover:border-[#144E6B]'
                        }`}
                      >
                        0{act.index}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Metadatos museográficos y escolares */}
            <div className="lg:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor={`${baseId}-title`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Título científico o descriptivo de la lámina *
                  </label>
                  <input
                    id={`${baseId}-title`}
                    type="text"
                    required
                    maxLength={140}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej.: Cestero de caña en Teror (Archivo Fotográfico FEDAC)"
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-inst`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Institución de procedencia
                  </label>
                  <select
                    id={`${baseId}-inst`}
                    value={institutionId}
                    onChange={(e) => setInstitutionId(e.target.value as InstitutionId)}
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  >
                    {CANARIAN_INSTITUTIONS.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.shortName}
                      </option>
                    ))}
                    <option value="otra">Otra institución museística insular</option>
                  </select>
                </div>

                {institutionId === 'otra' ? (
                  <div>
                    <label
                      htmlFor={`${baseId}-custom-inst`}
                      className="block text-xs font-medium text-[#57534E] mb-1"
                    >
                      Nombre de la institución
                    </label>
                    <input
                      id={`${baseId}-custom-inst`}
                      type="text"
                      maxLength={120}
                      value={customInstitutionName}
                      onChange={(e) => setCustomInstitutionName(e.target.value)}
                      placeholder="Ej.: Museo Arqueológico Benahoarita (MAB)"
                      className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor={`${baseId}-ref`}
                      className="block text-xs font-medium text-[#57534E] mb-1"
                    >
                      Signatura / Código de inventario
                    </label>
                    <input
                      id={`${baseId}-ref`}
                      type="text"
                      maxLength={80}
                      value={accessionRef}
                      onChange={(e) => setAccessionRef(e.target.value)}
                      placeholder="Ej.: FEDAC · Reg. 04218"
                      className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor={`${baseId}-island`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Isla
                  </label>
                  <input
                    id={`${baseId}-island`}
                    type="text"
                    maxLength={60}
                    value={island}
                    onChange={(e) => setIsland(e.target.value)}
                    placeholder="Gran Canaria, Tenerife, Lanzarote..."
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-locality`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Municipio / Localidad
                  </label>
                  <input
                    id={`${baseId}-locality`}
                    type="text"
                    maxLength={80}
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Ej.: Gáldar, La Laguna, Betancuria..."
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-dating`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Datación / Cronología
                  </label>
                  <input
                    id={`${baseId}-dating`}
                    type="text"
                    maxLength={80}
                    value={dating}
                    onChange={(e) => setDating(e.target.value)}
                    placeholder="Ej.: c. 1930 · Siglo XV"
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-author`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Autoría / Fotógrafo / Fondo
                  </label>
                  <input
                    id={`${baseId}-author`}
                    type="text"
                    maxLength={140}
                    value={authorCredit}
                    onChange={(e) => setAuthorCredit(e.target.value)}
                    placeholder="Ej.: Teodoro Maisch · Fondo FEDAC"
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-license`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Derechos / Licencia de cita
                  </label>
                  <input
                    id={`${baseId}-license`}
                    type="text"
                    maxLength={120}
                    value={license}
                    onChange={(e) => setLicense(e.target.value)}
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-thematic`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Área temática
                  </label>
                  <select
                    id={`${baseId}-thematic`}
                    value={thematicArea}
                    onChange={(e) => setThematicArea(e.target.value as ScientificThematicArea)}
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  >
                    {SCIENTIFIC_THEMATIC_AREAS.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-material`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Material / Técnica o Soporte
                  </label>
                  <input
                    id={`${baseId}-material`}
                    type="text"
                    maxLength={160}
                    value={materialTechnique}
                    onChange={(e) => setMaterialTechnique(e.target.value)}
                    placeholder="Ej.: Terracota bruñida · Placa fotográfica c. 1920"
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-url`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Enlace al registro oficial (https://)
                  </label>
                  <input
                    id={`${baseId}-url`}
                    type="url"
                    value={catalogUrl}
                    onChange={(e) => setCatalogUrl(e.target.value)}
                    placeholder="https://mdc.ulpgc.es/..."
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${baseId}-stu-cap`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Pie breve para alumnado (6º Primaria)
                  </label>
                  <textarea
                    id={`${baseId}-stu-cap`}
                    rows={2}
                    maxLength={320}
                    value={studentCaption}
                    onChange={(e) => setStudentCaption(e.target.value)}
                    placeholder="Explicación clara y cercana de lo que se observa en la imagen."
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-stu-conn`}
                    className="block text-xs font-medium text-[#57534E] mb-1"
                  >
                    Conexión con el taller (Alumnado)
                  </label>
                  <textarea
                    id={`${baseId}-stu-conn`}
                    rows={2}
                    maxLength={260}
                    value={studentConnection}
                    onChange={(e) => setStudentConnection(e.target.value)}
                    placeholder="Cómo les ayuda esta foto en su actividad."
                    className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-sci`}
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Contexto científico y didáctico (visible en Vista Docente)
                </label>
                <textarea
                  id={`${baseId}-sci`}
                  rows={2}
                  maxLength={900}
                  value={scientificContext}
                  onChange={(e) => setScientificContext(e.target.value)}
                  placeholder="Nota historiográfica, etnográfica o metodológica para el profesorado."
                  className="w-full rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/60 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="px-4 py-2 text-xs text-[#57534E] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] cursor-pointer"
                >
                  Guardar lámina en Fototeca
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Directorio verificado de instituciones museísticas y universitarias de Canarias */}
      <section className="bg-[#F2ECE2]/65 border border-[#E2D9C8] rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-[#9A4426]">Directorio institucional verificado</p>
            <h3 className="text-base font-serif font-medium text-[#1C1917]">
              Museos, archivos y repositorios universitarios de Canarias
            </h3>
          </div>
          <span className="text-[11px] text-[#57534E]">
            Acceso directo a los catálogos oficiales externos
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CANARIAN_INSTITUTIONS.map((inst) => {
            const count = institutionCounts[inst.id] || 0;
            const isSelected = institutionFilter === inst.id;
            return (
              <div
                key={inst.id}
                className={`bg-white border rounded-lg p-3.5 flex flex-col justify-between space-y-2 transition-colors ${
                  isSelected ? 'border-[#144E6B]' : 'border-[#E2D9C8]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1C1917] flex items-center gap-1.5 min-w-0">
                      <Landmark className="w-3.5 h-3.5 text-[#9A4426] shrink-0" />
                      <span className="truncate">{inst.shortName}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setInstitutionFilter((prev) => (prev === inst.id ? 'all' : inst.id))
                      }
                      className={`text-[11px] font-mono shrink-0 cursor-pointer hover:underline ${
                        isSelected ? 'text-[#144E6B] font-semibold' : 'text-[#57534E]'
                      }`}
                    >
                      {count} {count === 1 ? 'ficha' : 'fichas'}
                    </button>
                  </div>
                  <p className="text-[11px] text-[#57534E] leading-snug">{inst.focus}</p>
                </div>
                <div className="pt-1.5 border-t border-[#E2D9C8]/70 flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                  <a
                    href={inst.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#144E6B] hover:underline"
                  >
                    {inst.portalLabel}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {inst.secondaryPortalUrl && inst.secondaryPortalLabel && (
                    <a
                      href={inst.secondaryPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#144E6B] hover:underline"
                    >
                      {inst.secondaryPortalLabel}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Barra de filtros por institución, área temática, taller y búsqueda */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2ECE2] rounded-lg">
            <button
              type="button"
              onClick={() => setInstitutionFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                institutionFilter === 'all'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Todas ({allItems.length})
            </button>
            {CANARIAN_INSTITUTIONS.map((inst) => (
              <button
                key={inst.id}
                type="button"
                onClick={() => setInstitutionFilter(inst.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  institutionFilter === inst.id
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {inst.shortName} ({institutionCounts[inst.id] || 0})
              </button>
            ))}
            {customArchiveItems.length > 0 && (
              <button
                type="button"
                onClick={() => setInstitutionFilter('custom')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  institutionFilter === 'custom'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Aportadas ({customArchiveItems.length})
              </button>
            )}
          </div>
        </div>

        {/* Filtro por área temática */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-[#57534E] mr-1">Temática:</span>
          <button
            type="button"
            onClick={() => setThematicFilter('all')}
            className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
              thematicFilter === 'all'
                ? 'bg-[#9A4426] text-white border-[#9A4426]'
                : 'bg-white text-[#57534E] border-[#E2D9C8] hover:border-[#9A4426]'
            }`}
          >
            Todas las áreas
          </button>
          {SCIENTIFIC_THEMATIC_AREAS.map((area) => (
            <button
              key={area.id}
              type="button"
              onClick={() => setThematicFilter(area.id)}
              className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                thematicFilter === area.id
                  ? 'bg-[#9A4426] text-white border-[#9A4426]'
                  : 'bg-white text-[#57534E] border-[#E2D9C8] hover:border-[#9A4426]'
              }`}
            >
              {area.shortLabel}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-[#57534E] mr-1">Taller:</span>
            <button
              type="button"
              onClick={() => setActivityFilter('all')}
              className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                activityFilter === 'all'
                  ? 'bg-[#144E6B] text-white border-[#144E6B]'
                  : 'bg-white text-[#57534E] border-[#E2D9C8] hover:border-[#144E6B]'
              }`}
            >
              Todos
            </button>
            {ACTIVITIES.map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => setActivityFilter(act.id)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  activityFilter === act.id
                    ? 'bg-[#144E6B] text-white border-[#144E6B]'
                    : 'bg-white text-[#57534E] border-[#E2D9C8] hover:border-[#144E6B]'
                }`}
              >
                Taller 0{act.index}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
            <label htmlFor={`${baseId}-search`} className="sr-only">
              Buscar en la Fototeca Insular
            </label>
            <input
              id={`${baseId}-search`}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar pieza, fondo, autor, isla o técnica..."
              className="w-full rounded-lg border border-[#E2D9C8] bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#144E6B]"
            />
          </div>
        </div>
      </section>

      {/* Cuadrícula museográfica */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-[#E2D9C8] rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-serif text-[#1C1917]">
            No hay láminas que coincidan con los filtros actuales.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] cursor-pointer"
          >
            Ver todas las imágenes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item, idx) => (
            <article
              key={item.id}
              className="bg-white border border-[#E2D9C8] hover:border-[#144E6B] rounded-xl overflow-hidden flex flex-col justify-between transition-colors group"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#144E6B] cursor-pointer flex-1 flex flex-col"
              >
                <div className="relative w-full">
                  <ScientificImageFrame item={item} aspectClass="aspect-[4/3]" />
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono bg-[#1C1917]/75 text-white rounded-md opacity-90 group-hover:opacity-100">
                    <Maximize2 className="w-3 h-3" />
                    Ver ficha
                  </span>
                </div>

                <div className="p-5 space-y-2 flex-1">
                  <p className="text-[11px] font-mono text-[#9A4426]">
                    {item.figureCode} · {item.institutionName} · {item.island}
                  </p>
                  <h3 className="text-lg font-serif font-medium text-[#1C1917] group-hover:text-[#144E6B] transition-colors leading-snug">
                    {item.title}
                  </h3>

                  {!isTeacherAccount ? (
                    <p className="text-xs text-[#57534E] leading-relaxed">
                      {item.studentCaption}
                    </p>
                  ) : (
                    <div className="space-y-1.5 pt-0.5">
                      <p className="text-[11px] font-mono text-[#57534E]">
                        {item.dating || 'Sin datación'} ·{' '}
                        {item.sourceRelation === 'coleccion_directa'
                          ? 'Colección directa'
                          : item.sourceRelation === 'repositorio_referencia'
                          ? 'Repositorio de referencia'
                          : 'Lámina docente'}
                      </p>
                      <p className="text-[11px] text-[#3D5A45] font-medium">
                        {getThematicAreaLabel(item.thematicArea)}
                      </p>
                      <p className="text-xs text-[#57534E] leading-relaxed line-clamp-3">
                        {item.scientificContext || item.studentCaption}
                      </p>
                    </div>
                  )}
                </div>
              </button>

              <div className="px-5 py-3 border-t border-[#E2D9C8]/80 bg-[#FAF7F2]/60 flex items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[#57534E]">
                  {item.activityIds.map((actId) => {
                    const num = actId.replace('act', '');
                    return onOpenActivity ? (
                      <button
                        key={actId}
                        type="button"
                        onClick={() => onOpenActivity(actId)}
                        className="text-[#144E6B] hover:underline cursor-pointer"
                      >
                        Taller 0{num}
                      </button>
                    ) : (
                      <span key={actId}>Taller 0{num}</span>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.catalogUrl && (
                    <a
                      href={item.catalogUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#144E6B] hover:underline font-medium"
                    >
                      Portal
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {isTeacherAccount && item.isCustom && (
                    <button
                      type="button"
                      onClick={() => removeCustomArchiveItem(item.id)}
                      aria-label={`Eliminar lámina ${item.title}`}
                      className="text-[#9A4426] hover:text-[#7E351C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {lightboxIdx !== null && (
        <ScientificLightbox
          items={filteredItems}
          activeIndex={lightboxIdx}
          isTeacherView={isTeacherAccount}
          onClose={() => setLightboxIdx(null)}
          onChangeIndex={(next) => setLightboxIdx(next)}
          onDeleteCustom={isTeacherAccount ? removeCustomArchiveItem : undefined}
        />
      )}
        </>
      )}
    </div>
  );
}
