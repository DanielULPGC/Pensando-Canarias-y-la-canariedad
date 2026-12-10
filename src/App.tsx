import React, { useEffect, useId, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Lock,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  ArchiveSubTab,
  ScientificArchiveGallery,
} from './components/ScientificArchiveGallery';
import { ScientificEvidenceStrip } from './components/ScientificEvidenceStrip';
import { ShowcaseGallery } from './components/ShowcaseGallery';
import { StudentEvaluationHub } from './components/StudentEvaluationHub';
import { TeacherDashboard } from './components/TeacherDashboard';
import { Activity1Archaeology } from './components/workshops/Activity1Archaeology';
import { Activity2Identity } from './components/workshops/Activity2Identity';
import { Activity3WorldMap } from './components/workshops/Activity3WorldMap';
import { Activity4Basketry } from './components/workshops/Activity4Basketry';
import { Activity5Cantares } from './components/workshops/Activity5Cantares';
import { Activity6Imaginary } from './components/workshops/Activity6Imaginary';
import { ACTIVITIES, ASSETS, SA_METADATA } from './data/curriculum';
import type { ActivityId, InstitutionId, ShowcaseCategory } from './types';

type TopSection = 'recorrido' | 'fototeca' | 'murales' | 'evaluacion' | 'docente';

const WORKSHOP_EVIDENCE_META: Record<
  ActivityId,
  { heading: string; subtitle: string; institutions: InstitutionId[] }
> = {
  act1: {
    heading: 'Evidencias arqueológicas reales de museos canarios',
    subtitle:
      'Contrasta la excavación simulada con piezas auténticas de El Museo Canario, el poblado de Cueva Pintada y el MUNA.',
    institutions: ['museo_canario', 'cueva_pintada', 'muna'],
  },
  act2: {
    heading: 'Fotografía histórica y memoria familiar en Canarias',
    subtitle:
      'Imágenes de archivo y fondos documentales para dialogar con las familias sobre el ayer y el hoy en las islas.',
    institutions: ['fedac', 'museo_canario', 'ulpgc_mdc'],
  },
  act3: {
    heading: 'Fuentes históricas, territorio y flora macaronésica',
    subtitle:
      'Documentación histórica, arqueológica y botánica para enriquecer el Mapa Histórico y el Mural del Drago.',
    institutions: ['ulpgc_mdc', 'ull_riull', 'cueva_pintada', 'muna'],
  },
  act4: {
    heading: 'Oficios artesanales y etnografía tradicional canaria',
    subtitle:
      'Referentes etnográficos de artesanía viva vinculados a la Carta Etnográfica de la FEDAC y colecciones insulares.',
    institutions: ['fedac', 'cueva_pintada'],
  },
  act5: {
    heading: 'Tradición oral, música popular e investigación insular',
    subtitle:
      'Patrimonio musical y fondos universitarios que preservan los cantares, parrandas y la oralidad de Canarias.',
    institutions: ['ulpgc_mdc', 'ull_riull', 'fedac'],
  },
  act6: {
    heading: 'Arte indigenista, patrimonio y paisajes de Canarias',
    subtitle:
      'Referentes de la Casa-Museo Antonio Padrón y de los museos insulares para ampliar el imaginario «Antes / Ahora».',
    institutions: ['antonio_padron', 'museo_canario', 'ull_riull'],
  },
};

function MainShell() {
  const {
    profile,
    isTeacherAccount,
    viewMode,
    hasTeacherPin,
    teacherUnlocked,
    storageWarning,
    setViewMode,
    unlockTeacherMode,
    classroom,
    members,
    mySubmissionsMap,
    toast,
    selectStudentProfile,
    addStudentMember,
  } = useApp();

  const baseId = useId();
  const [section, setSection] = useState<TopSection>('recorrido');
  const [archiveTab, setArchiveTab] = useState<ArchiveSubTab>('fototeca');
  const [openActivityId, setOpenActivityId] = useState<ActivityId | null>(null);
  const [galleryCategory, setGalleryCategory] = useState<ShowcaseCategory>('drago');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pendingSectionAfterPin, setPendingSectionAfterPin] = useState<TopSection | null>(null);
  const [quickStudentName, setQuickStudentName] = useState('');

  // Close open dialogs on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pinModalOpen) {
          setPinModalOpen(false);
          setPinInput('');
        }
        if (profileModalOpen) {
          setProfileModalOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pinModalOpen, profileModalOpen]);

  const completedCount = ACTIVITIES.filter(
    (a) => mySubmissionsMap[a.id]?.status === 'completed'
  ).length;

  const activeActivity = openActivityId
    ? ACTIVITIES.find((a) => a.id === openActivityId) || null
    : null;

  const requestTeacherMode = (targetSection?: TopSection) => {
    if (hasTeacherPin && !teacherUnlocked) {
      setPendingSectionAfterPin(targetSection || null);
      setPinInput('');
      setPinModalOpen(true);
      return;
    }
    setViewMode('teacher');
    if (targetSection) {
      setSection(targetSection);
      setOpenActivityId(null);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = unlockTeacherMode(pinInput);
    if (ok) {
      setPinModalOpen(false);
      setPinInput('');
      if (pendingSectionAfterPin) {
        setSection(pendingSectionAfterPin);
        setOpenActivityId(null);
        setPendingSectionAfterPin(null);
      }
    }
  };

  const handleOpenGallery = (cat: ShowcaseCategory) => {
    setGalleryCategory(cat);
    setOpenActivityId(null);
    setSection('murales');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenArchive = (tab: ArchiveSubTab = 'fototeca') => {
    setArchiveTab(tab);
    setOpenActivityId(null);
    setSection('fototeca');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenActivity = (id: ActivityId) => {
    setOpenActivityId(id);
    setSection('recorrido');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickStudentName.trim()) return;
    addStudentMember(quickStudentName);
    setQuickStudentName('');
    setProfileModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col">
      {/* Cabecera fija editorial */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-xs border-b border-[#E2D9C8] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setSection('recorrido');
              setOpenActivityId(null);
            }}
            className="flex items-center gap-3 text-left cursor-pointer group shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#144E6B] text-white flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <span className="block font-serif font-semibold text-base tracking-tight text-[#1C1917] leading-none">
                Pensando Canarias
              </span>
              <span className="hidden sm:block text-[11px] font-mono text-[#57534E] mt-0.5">
                6º Primaria · Educación Emocional y Creatividad
              </span>
            </div>
          </button>

          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-1">
            {(
              [
                { id: 'recorrido', label: 'Recorrido' },
                { id: 'fototeca', label: 'Fototeca' },
                { id: 'murales', label: 'Murales' },
                { id: 'evaluacion', label: 'Evaluación' },
                { id: 'docente', label: 'Panel Docente' },
              ] as const
            ).map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'docente') {
                      requestTeacherMode('docente');
                    } else {
                      setSection(item.id);
                      setOpenActivityId(null);
                    }
                  }}
                  className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#F2ECE2] text-[#1C1917]'
                      : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2ECE2]/60'
                  }`}
                >
                  {item.id === 'docente' && hasTeacherPin && !teacherUnlocked && (
                    <Lock className="w-3.5 h-3.5 text-[#9A4426]" />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Selector directo de perfil local (Alumnado / Docente) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#1C1917] bg-white border border-[#E2D9C8] rounded-lg hover:border-[#144E6B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-[#144E6B]" />
              <span className="max-w-[110px] truncate">{profile.displayName}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (viewMode === 'teacher') {
                  setViewMode('student');
                  if (section === 'docente') setSection('recorrido');
                } else {
                  requestTeacherMode('docente');
                }
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                viewMode === 'teacher'
                  ? 'bg-[#9A4426] text-white hover:bg-[#7E351C]'
                  : 'bg-[#144E6B] text-white hover:bg-[#0E3A50]'
              }`}
            >
              {viewMode === 'student' && hasTeacherPin && !teacherUnlocked && (
                <Lock className="w-3 h-3" />
              )}
              {viewMode === 'teacher' ? 'Vista Docente' : 'Vista Alumnado'}
            </button>
          </div>
        </div>

        {/* Navegación móvil compacta */}
        <div className="md:hidden border-t border-[#E2D9C8] px-4 py-2 flex items-center gap-1 overflow-x-auto">
          {(
            [
              { id: 'recorrido', label: 'Recorrido' },
              { id: 'fototeca', label: 'Fototeca' },
              { id: 'murales', label: 'Murales' },
              { id: 'evaluacion', label: 'Evaluación' },
              { id: 'docente', label: 'Panel Docente' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'docente') {
                  requestTeacherMode('docente');
                } else {
                  setSection(item.id);
                  setOpenActivityId(null);
                }
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                section === item.id
                  ? 'bg-[#F2ECE2] text-[#1C1917]'
                  : 'text-[#57534E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Aviso de cuota de almacenamiento local */}
      {storageWarning && (
        <div
          role="alert"
          className="bg-[#FFF5F2] border-b border-[#9A4426]/30 text-[#9A4426] no-print"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{storageWarning}</span>
          </div>
        </div>
      )}

      {/* Barra contextual del aula local */}
      <div className="bg-[#F2ECE2]/70 border-b border-[#E2D9C8] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
          <span>
            Aula: <strong className="text-[#1C1917]">{classroom.name}</strong> ·{' '}
            {classroom.courseLabel} · Perfil activo:{' '}
            <strong className="text-[#144E6B]">{profile.displayName}</strong>
          </span>
          <span className="font-mono tabular-nums">
            Progreso personal: {completedCount}/6 actividades · Guardado local
          </span>
        </div>
      </div>

      {/* Contenido principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {/* SECCIÓN 1: RECORRIDO DE LAS 6 ACTIVIDADES */}
        {section === 'recorrido' && !activeActivity && (
          <div className="space-y-12">
            {/* Hero editorial canario */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <p className="text-xs font-mono text-[#9A4426]">
                  {isTeacherAccount
                    ? `${SA_METADATA.code} · ${SA_METADATA.totalSessions} sesiones (${SA_METADATA.period}) · ${SA_METADATA.area}`
                    : 'Cuaderno de viaje · 6 talleres para descubrir Canarias'}
                </p>
                <h1 className="text-4xl sm:text-5xl font-serif font-medium tracking-tight text-[#1C1917] leading-[1.1]">
                  Pensando Canarias
                </h1>
                <p className="text-base text-[#57534E] leading-relaxed max-w-xl">
                  {isTeacherAccount
                    ? 'Seis talleres experienciales para explorar el pasado arqueológico, nuestras raíces familiares, los caminos migratorios atlánticos, la cestería de caña, los cantares populares y el futuro de las islas.'
                    : 'Un viaje por seis talleres para investigar nuestra historia, contar tus recuerdos en familia, trazar caminos en el mapa, tejer un cesto de caña, recitar cantares con la mano y soñar la Canarias del futuro.'}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleOpenActivity('act1')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Comenzar el viaje
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenActivityId(null);
                      setSection('fototeca');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1C1917] bg-[#F2ECE2] rounded-lg hover:bg-[#E7DEC9] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Fototeca Insular
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenGallery('drago')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Ver Mural del Drago
                  </button>
                </div>

                <p className="text-xs font-mono text-[#57534E] pt-2">
                  {isTeacherAccount
                    ? 'Competencias específicas: CE 2, CE 3 y CE 4 · Criterios 2.2, 3.1, 3.2 y 4.2 · Enfoque DUA'
                    : 'Sin registros ni cuentas: todo lo que creas se guarda en este dispositivo.'}
                </p>
              </div>

              <div className="lg:col-span-6 space-y-1.5">
                <div className="overflow-hidden rounded-xl border border-[#E2D9C8] bg-[#F2ECE2] aspect-[16/10]">
                  <img
                    src={ASSETS.heroCanarias}
                    alt="Ilustración editorial de un paisaje volcánico y atlántico de Canarias con barrancos, piedra basáltica y un Drago canario"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[11px] font-mono text-[#78716C] text-right">
                  Ilustración editorial didáctica · Fotografías documentales verificadas en la Fototeca Insular
                </p>
              </div>
            </section>

            {/* Mapa de las 6 actividades */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2D9C8] pb-4">
                <div>
                  <p className="text-xs font-mono text-[#57534E]">
                    {isTeacherAccount
                      ? 'Secuenciación didáctica · Modelo de Merrill (problema real + 4 fases)'
                      : 'Nuestros 6 talleres del trimestre'}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-serif font-medium text-[#1C1917] mt-0.5">
                    Itinerario de seis talleres
                  </h2>
                </div>
                <span className="text-xs text-[#57534E] tabular-nums">
                  {completedCount} de 6 actividades completadas por {profile.displayName}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {ACTIVITIES.map((act) => {
                  const sub = mySubmissionsMap[act.id];
                  const isDone = sub?.status === 'completed';
                  const isDraft = Boolean(sub) && !isDone;
                  return (
                    <article
                      key={act.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenActivity(act.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpenActivity(act.id);
                        }
                      }}
                      className="group bg-white border border-[#E2D9C8] hover:border-[#144E6B] focus:outline-none focus:ring-2 focus:ring-[#144E6B] rounded-xl p-6 flex flex-col justify-between space-y-5 transition-colors cursor-pointer"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs font-mono">
                          <span className="text-[#9A4426] font-semibold">
                            0{act.index} · {isTeacherAccount ? act.merrillPhase : act.studentPhaseLabel}
                          </span>
                          <span className="text-[#57534E] tabular-nums">{act.sessionRange}</span>
                        </div>

                        <div>
                          <h3 className="text-xl font-serif font-medium text-[#1C1917] group-hover:text-[#144E6B] transition-colors leading-snug">
                            {act.title}
                          </h3>
                          <p className="text-xs text-[#57534E] mt-1">{act.subtitle}</p>
                        </div>

                        <p className="text-sm text-[#57534E] leading-relaxed">
                          {isTeacherAccount ? act.summary : act.studentSummary}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#E2D9C8]/80 flex items-center justify-between gap-2 text-xs">
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#3D5A45]">
                            <Check className="w-3.5 h-3.5" />
                            Completada
                          </span>
                        ) : isDraft ? (
                          <span className="font-medium text-[#9C6B21]">En borrador</span>
                        ) : (
                          <span className="text-[#57534E]">
                            {isTeacherAccount ? `Criterios ${act.criteria.join(' · ')}` : 'Lista para empezar'}
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 font-medium text-[#144E6B] group-hover:translate-x-0.5 transition-transform">
                          Abrir taller
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TALLER ACTIVO */}
        {section === 'recorrido' && activeActivity && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setOpenActivityId(null)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver al recorrido
              </button>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {ACTIVITIES.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => handleOpenActivity(a.id)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer transition-colors ${
                      a.id === activeActivity.id
                        ? 'bg-[#144E6B] text-white'
                        : 'bg-[#F2ECE2] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    0{a.index}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-b border-[#E2D9C8] pb-5 space-y-2">
              <p className="text-xs font-mono text-[#9A4426]">
                Taller 0{activeActivity.index} ·{' '}
                {isTeacherAccount ? activeActivity.merrillPhase : activeActivity.studentPhaseLabel} ·{' '}
                {activeActivity.sessionRange}
                {isTeacherAccount ? ` · Criterios ${activeActivity.criteria.join(', ')}` : ''}
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#1C1917]">
                {activeActivity.title}
              </h2>
              <p className="text-sm text-[#57534E] max-w-3xl leading-relaxed">
                {isTeacherAccount ? activeActivity.summary : activeActivity.studentSummary}
              </p>
              <p className="text-xs text-[#3D5A45] bg-[#F2ECE2]/70 border border-[#E2D9C8] rounded-lg px-3.5 py-2 inline-block">
                <strong>{isTeacherAccount ? 'Orientación DUA:' : 'Recuerda:'}</strong>{' '}
                {isTeacherAccount ? activeActivity.duaNote : activeActivity.studentTip}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <p className="text-xs text-[#57534E] italic">
                  En el aula real: {activeActivity.realWorldBridge}
                </p>
                <a
                  href="#evidencias-taller"
                  className="text-xs font-medium text-[#144E6B] hover:underline whitespace-nowrap"
                >
                  Ver fotografías científicas del taller ↓
                </a>
              </div>
            </div>

            {activeActivity.id === 'act1' && <Activity1Archaeology />}
            {activeActivity.id === 'act2' && <Activity2Identity />}
            {activeActivity.id === 'act3' && (
              <Activity3WorldMap onOpenDrago={() => handleOpenGallery('drago')} />
            )}
            {activeActivity.id === 'act4' && <Activity4Basketry />}
            {activeActivity.id === 'act5' && <Activity5Cantares />}
            {activeActivity.id === 'act6' && (
              <Activity6Imaginary onOpenMuseum={() => handleOpenGallery('museo')} />
            )}

            <div id="evidencias-taller" className="pt-2">
              <ScientificEvidenceStrip
                activityId={activeActivity.id}
                heading={WORKSHOP_EVIDENCE_META[activeActivity.id].heading}
                subtitle={WORKSHOP_EVIDENCE_META[activeActivity.id].subtitle}
                recommendedInstitutions={WORKSHOP_EVIDENCE_META[activeActivity.id].institutions}
                onOpenArchive={() => handleOpenArchive('fototeca')}
              />
            </div>
          </div>
        )}

        {/* SECCIÓN 2: FOTOTECA INSULAR Y BIBLIOGRAFÍA */}
        {section === 'fototeca' && (
          <ScientificArchiveGallery
            onOpenActivity={handleOpenActivity}
            initialTab={archiveTab}
            onTabChange={setArchiveTab}
          />
        )}

        {/* SECCIÓN 3: MURALES Y EXPOSICIONES */}
        {section === 'murales' && <ShowcaseGallery initialCategory={galleryCategory} />}

        {/* SECCIÓN 4: EVALUACIÓN */}
        {section === 'evaluacion' && (
          <StudentEvaluationHub onOpenActivity={handleOpenActivity} />
        )}

        {/* SECCIÓN 5: PANEL DOCENTE */}
        {section === 'docente' && (
          <TeacherDashboard onOpenBibliography={() => handleOpenArchive('bibliografia')} />
        )}
      </main>

      {/* Pie discreto */}
      <footer className="border-t border-[#E2D9C8] bg-[#F2ECE2]/50 mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
          <span>
            Pensando Canarias · Situación de Aprendizaje 1 · Educación Emocional y para la Creatividad (6º Primaria)
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleOpenArchive('bibliografia')}
              className="font-medium text-[#144E6B] hover:underline cursor-pointer"
            >
              Bibliografía y Fuentes (APA 7.ª ed.)
            </button>
            <span className="font-mono">
              Basado en el diseño didáctico de {SA_METADATA.author}
            </span>
          </div>
        </div>
      </footer>

      {/* Modal selector de perfil local (alumnado / docente) */}
      {profileModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
          onClick={() => setProfileModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${baseId}-profile-title`}
            className="w-full max-w-md bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl p-6 space-y-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#9A4426]">Perfiles locales del aula</p>
                <h3
                  id={`${baseId}-profile-title`}
                  className="text-xl font-serif font-medium text-[#1C1917] mt-0.5"
                >
                  ¿Quién está trabajando ahora?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                aria-label="Cerrar selector de perfil"
                className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#57534E]">Estudiantes del grupo</p>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {members.map((m) => {
                  const selected = viewMode === 'student' && profile.uid === m.uid;
                  return (
                    <button
                      key={m.uid}
                      type="button"
                      onClick={() => {
                        selectStudentProfile(m.uid);
                        if (section === 'docente') setSection('recorrido');
                        setProfileModalOpen(false);
                      }}
                      className={`px-3 py-2 text-left text-sm rounded-lg border transition-colors cursor-pointer truncate ${
                        selected
                          ? 'bg-[#144E6B] text-white border-[#144E6B] font-medium'
                          : 'bg-white text-[#1C1917] border-[#E2D9C8] hover:border-[#144E6B]'
                      }`}
                    >
                      {m.displayName}
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleQuickAddStudent}
              className="flex gap-2 pt-2 border-t border-[#E2D9C8]"
            >
              <label htmlFor={`${baseId}-quick-stu`} className="sr-only">
                Nuevo nombre de estudiante
              </label>
              <input
                id={`${baseId}-quick-stu`}
                type="text"
                maxLength={80}
                value={quickStudentName}
                onChange={(e) => setQuickStudentName(e.target.value)}
                placeholder="Nuevo nombre de estudiante..."
                className="flex-1 rounded-lg border border-[#E2D9C8] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#144E6B]"
              />
              <button
                type="submit"
                disabled={!quickStudentName.trim()}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium text-white bg-[#1C1917] rounded-lg hover:bg-[#322E2B] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Añadir
              </button>
            </form>

            <div className="pt-2 border-t border-[#E2D9C8] flex items-center justify-between gap-2">
              <span className="text-xs text-[#57534E]">Acceso de profesorado</span>
              <button
                type="button"
                onClick={() => {
                  setProfileModalOpen(false);
                  requestTeacherMode('docente');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#9A4426] rounded-lg hover:bg-[#7E351C] cursor-pointer"
              >
                {hasTeacherPin && !teacherUnlocked && <Lock className="w-3.5 h-3.5" />}
                Entrar como {classroom.teacherName}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de desbloqueo de PIN docente */}
      {pinModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
          onClick={() => setPinModalOpen(false)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${baseId}-pin-title`}
            onSubmit={handlePinSubmit}
            className="w-full max-w-sm bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#9A4426]">Privacidad del cuaderno docente</p>
                <h3
                  id={`${baseId}-pin-title`}
                  className="text-xl font-serif font-medium text-[#1C1917] mt-0.5"
                >
                  Introduce el PIN docente
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                aria-label="Cerrar diálogo de PIN"
                className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor={`${baseId}-pin-input`} className="sr-only">
                PIN numérico docente
              </label>
              <input
                id={`${baseId}-pin-input`}
                type="password"
                inputMode="numeric"
                autoFocus
                maxLength={8}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="PIN de 4 a 8 dígitos"
                className="w-full rounded-lg border border-[#E2D9C8] bg-white px-3.5 py-2.5 text-center text-lg tracking-widest font-mono focus:outline-none focus:border-[#144E6B]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="px-3.5 py-2 text-xs text-[#57534E] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={pinInput.length < 4}
                className="px-4 py-2 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] disabled:opacity-40 cursor-pointer"
              >
                Desbloquear panel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notificación flotante accesible */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl border shadow-lg text-sm no-print ${
            toast.tone === 'error'
              ? 'bg-[#9A4426] text-white border-[#7E351C]'
              : toast.tone === 'info'
              ? 'bg-[#1C1917] text-[#FAF7F2] border-[#332E2A]'
              : 'bg-[#144E6B] text-white border-[#0E3A50]'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
