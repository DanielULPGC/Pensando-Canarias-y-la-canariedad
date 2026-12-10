import type { ActivityId, ShowcaseItem } from '../types';

export const ASSETS = {
  heroCanarias: '/src/assets/images/hero_canarias_editorial_1796902132707.jpg',
  vestigioCestoGanigo: '/src/assets/images/vestigio_cesto_ganigo_1796902134350.jpg',
  dragoBotanico: '/src/assets/images/drago_botanico_mural_1796902132278.jpg',
  casaMuseoPatio: '/src/assets/images/casa_museo_patio_1796902134131.jpg',
};

export const PEER_EVAL_LEVELS: Array<{
  value: number;
  label: string;
  description: string;
}> = [
  {
    value: 1,
    label: 'Buen comienzo',
    description: 'Tiene una buena idea inicial que puede ampliarse un poco más.',
  },
  {
    value: 2,
    label: 'Clara y respetuosa',
    description: 'Se entiende bien y comparte con respeto lo trabajado.',
  },
  {
    value: 3,
    label: 'Muy cuidada',
    description: 'Aporta detalles personales o culturales que enriquecen al grupo.',
  },
  {
    value: 4,
    label: 'Inspiradora',
    description: 'Emociona, conecta con Canarias y nos hace aprender a toda la clase.',
  },
];

export const SA_METADATA = {
  code: 'SA 1',
  title: 'Pensando Canarias',
  subtitle: 'Educar en identidad cultural desde una pedagogía de la canariedad',
  author: 'Alberto Rivero Alemán',
  stage: 'Tercer ciclo · 6º de Primaria',
  area: 'Educación Emocional y para la Creatividad',
  term: 'Tercer trimestre',
  period: 'Semanas 1 a 8',
  totalSessions: 15,
  description:
    'Experiencias de indagación, introspección y creación para reconocer la identidad personal y cultural en Canarias, fortalecer la cohesión intercultural del aula y dar voz crítica al alumnado ante la realidad de su territorio.',
  duaPrinciples: [
    {
      title: 'Múltiples formas de implicación',
      detail:
        'Retos reales vinculados al entorno, cooperación en grupos heterogéneos y elección libre de compartir o reservar vivencias personales.',
    },
    {
      title: 'Múltiples formas de representación',
      detail:
        'Combina fotografía documental de museos insulares, mapas trazados, relatos orales, técnica gestual táctil con la mano y diagramas visuales.',
    },
    {
      title: 'Múltiples formas de expresión',
      detail:
        'El alumnado puede expresarse mediante escritura, dibujo, grabación de voz, infografías, teatralización, artesanía en caña y creación poética.',
    },
  ],
  scientificCurricularNotes: [
    'Precisión historiográfica (Actividades 1 y 3): El término «guanche» designa específicamente a la población indígena de Tenerife (como Benamer, documentado en 1495), mientras que en Gran Canaria la denominación histórica precisa es «antiguos canarios» (caso de Arminda). La app mantiene la trazabilidad de la SA 1 original incorporando esta distinción científica.',
    'Precisión etnobotánica y artesanal (Actividades 1 y 4): En la prehistoria canaria la cestería empleaba principalmente junco (Juncus acutus) y palma (Phoenix canariensis); la caña común (Arundo donax) se consolidó tras la conquista y conforma hoy un oficio patrimonial vivo de transmisión familiar catalogado en la Carta Etnográfica de la FEDAC.',
    'Alineamiento curricular LOMLOE (Decreto 211/2022, Canarias · EMOCREA): Los criterios 2.2 (CE 2), 3.1 y 3.2 (CE 3) y 4.2 (CE 4) se vinculan de forma trazable a sus competencias específicas correspondientes y se triangulan entre autoevaluación, coevaluación y heteroevaluación docente. Asimismo, se rectifica la errata tipográfica del documento base en la tabla de saberes básicos («III. 5» → «III. 6», toma de perspectiva empática) y se conecta explícitamente el Bloque V (Emprendeduría social: V. 1, 3, 5, 6) en las actividades comunitarias 1, 5 y 6.',
    'Rigor fotográfico y documental (Fototeca Insular y Bibliografía): Se distingue explícitamente entre la fuente fotográfica real (Wikimedia Commons / Dominio Público), la institución museística o repositorio canario asociado (colección directa vs. repositorio de referencia), las láminas subidas localmente por el docente y las ilustraciones editoriales didácticas.',
  ],
};

export interface RubricCriterion {
  id: string;
  label: string;
  toolName: string;
  levels: [string, string, string, string];
}

export interface ActivityDefinition {
  id: ActivityId;
  index: string;
  title: string;
  subtitle: string;
  shortTitle: string;
  merrillPhase: 'Activación' | 'Demostración' | 'Aplicación' | 'Integración';
  studentPhaseLabel: string;
  sessions: number;
  sessionRange: string;
  competencies: string[];
  criteria: string[];
  basicKnowledge: string[];
  descriptors: string[];
  groupings: string;
  spaces: string;
  products: string;
  duaNote: string;
  duaNotes: string;
  studentTip: string;
  realWorldBridge: string;
  summary: string;
  studentSummary: string;
  evaluationTools: string[];
  rubric: RubricCriterion[];
}

export const ACTIVITIES: ActivityDefinition[] = [
  {
    id: 'act1',
    index: '1',
    title: 'Los arqueólogos nos necesitan',
    subtitle: 'Excavación simulada, defensa patrimonial y Portal de Noticias',
    shortTitle: 'Excavación y patrimonio',
    merrillPhase: 'Activación',
    studentPhaseLabel: 'Misión 1 · Descubrimos',
    sessions: 4,
    sessionRange: 'Sesiones 1–4',
    competencies: ['CE 2', 'CE 3', 'CE 4'],
    criteria: ['2.2', '3.1', '4.2'],
    basicKnowledge: ['I. 5, 8', 'II. 2, 3', 'III. 1, 4, 6', 'IV. 1, 2', 'V. 1, 3, 5, 6'],
    descriptors: [
      'STEM3',
      'STEM5',
      'CD2',
      'CD3',
      'CD5',
      'CPSAA3',
      'CPSAA5',
      'CE2',
      'CE3',
      'CCEC3',
      'CCEC4',
      'CCL1',
      'CCL5',
      'CPSAA1',
      'CPSAA2',
      'CP3',
      'CC1',
      'CC3',
    ],
    groupings: 'Gran grupo (GGRU), pequeños grupos (PGRU) y grupos heterogéneos (GHET)',
    spaces: 'Aula, patio, yacimiento simulado, Ayuntamiento y Cueva Pintada',
    products:
      'Excavación simulada, propuesta colectiva de protección patrimonial, difusión digital en Blog TIC y legado arqueológico (cesto de caña y gánigo de barro).',
    duaNote:
      'Adaptar la excavación a distintas destrezas y cuidar sensibilidades interculturales entendiendo Canarias como crisol de culturas.',
    duaNotes:
      'Adaptar la excavación a distintas destrezas y cuidar sensibilidades interculturales entendiendo Canarias como crisol de culturas.',
    studentTip:
      'Trabaja en equipo, observa bien cada hallazgo antes de sacar conclusiones y escucha las ideas de todas las personas.',
    realWorldBridge:
      'Excavación preparada en el patio del centro, reunión con la constructora, visita al Ayuntamiento y placa conmemorativa en la Cueva Pintada de Gáldar.',
    summary:
      'Ante la amenaza de una obra sobre un hallazgo arqueológico, el grupo excava, argumenta una propuesta de protección ante la constructora y el Ayuntamiento, y difunde su logro en el Portal de Noticias del centro.',
    studentSummary:
      'Un equipo de arqueología nos pide ayuda: han aparecido restos antiguos donde quieren construir una obra. Vamos a excavar, reunir pruebas y defender el patrimonio para contarlo luego en el blog del colegio.',
    evaluationTools: [
      'Lista de cotejo de participación y cooperación',
      'Registro anecdótico',
      'Rúbrica de argumentación y compromiso',
    ],
    rubric: [
      {
        id: 'act1_coop',
        label: 'Participación y cooperación en la excavación',
        toolName: 'Lista de cotejo',
        levels: [
          'Se inhibe y evita colaborar con el equipo.',
          'Participa solo cuando se le indica de forma directa.',
          'Colabora activamente y respeta turnos y acuerdos.',
          'Impulsa la cohesión del grupo e integra ideas diversas.',
        ],
      },
      {
        id: 'act1_arg',
        label: 'Argumentación patrimonial ante constructora y Ayuntamiento',
        toolName: 'Rúbrica de argumentación',
        levels: [
          'No identifica el valor del hallazgo ni propone razones.',
          'Expresa opiniones generales sin apoyarse en evidencias.',
          'Argumenta con claridad el valor cultural e histórico del yacimiento.',
          'Formula propuestas sólidas, empáticas y viables para proteger el bien.',
        ],
      },
      {
        id: 'act1_comm',
        label: 'Difusión responsable y compromiso territorial',
        toolName: 'Rúbrica de compromiso',
        levels: [
          'No participa en la difusión de la experiencia.',
          'Redacta datos sueltos sin conectar con la comunidad.',
          'Comunica con orden el proceso en el Portal de Noticias.',
          'Comunica con voz propia, sensibilidad emocional y conciencia ciudadana.',
        ],
      },
    ],
  },
  {
    id: 'act2',
    index: '2',
    title: '¿Veo lo antiguo, pero y yo? ¡Yo voy a ponerme voz!',
    subtitle: 'Entrevista familiar, Círculos de identidad y Hexágono personal',
    shortTitle: 'Infografías identitarias',
    merrillPhase: 'Demostración',
    studentPhaseLabel: 'Misión 2 · Me conozco',
    sessions: 3,
    sessionRange: 'Sesiones 5–7',
    competencies: ['CE 2', 'CE 3'],
    criteria: ['2.2', '3.1'],
    basicKnowledge: ['I. 2, 5, 8', 'III. 1, 3, 6', 'IV. 1, 2'],
    descriptors: [
      'CCL1',
      'CCL5',
      'CPSAA1',
      'CPSAA2',
      'CPSAA5',
      'CCEC3',
      'CP3',
      'CD2',
      'CD3',
      'CPSAA3',
      'CC1',
      'CC3',
    ],
    groupings: 'Trabajo individual (TIND), parejas (TPAR) y gran grupo (GGRU)',
    spaces: 'Aula y hogar (entrevistas familiares)',
    products:
      'Registro de memoria intergeneracional (escrito o en audio) y dos infografías individuales: Círculos concéntricos y Hexágono personal desplegable.',
    duaNote:
      'Respetar todos los modelos familiares y orígenes. Expresión libre mediante texto, dibujo o audio; nunca se obliga a exponer vivencias íntimas.',
    duaNotes:
      'Respetar todos los modelos familiares y orígenes. Expresión libre mediante texto, dibujo o audio; nunca se obliga a exponer vivencias íntimas.',
    studentTip:
      'Puedes escribir, dibujar tu autorretrato o grabar un audio corto con tu familia. Tú decides si lo guardas en privado o lo compartes en el mural.',
    realWorldBridge:
      'Conversaciones en casa con familiares y creación manual de las infografías en cartulina que luego colgarán del mural del Drago.',
    summary:
      'A partir de entrevistas con la familia, cada estudiante explora su autoconcepto en cuatro círculos desde lo íntimo hasta Canarias y refleja sus emociones, miedos y capacidades en un hexágono desplegable.',
    studentSummary:
      'Habla con alguien de tu familia sobre sus recuerdos y costumbres. Después crea tus cuatro círculos de identidad y tu hexágono desplegable para contar quién eres y de qué te sientes capaz.',
    evaluationTools: [
      'Rúbrica de expresión personal',
      'Escala de valoración de reflexión socioemocional',
      'Registro anecdótico',
    ],
    rubric: [
      {
        id: 'act2_mem',
        label: 'Diálogo y recogida de memoria intergeneracional',
        toolName: 'Análisis de entrevistas',
        levels: [
          'No recoge recuerdos ni referencias de su entorno familiar.',
          'Recoge datos breves sin relacionarlos consigo mismo.',
          'Integra testimonios familiares sobre costumbres y orígenes.',
          'Conecta con sensibilidad el legado familiar con su identidad actual.',
        ],
      },
      {
        id: 'act2_circ',
        label: 'Infografía de círculos concéntricos (micro a macro)',
        toolName: 'Rúbrica de expresión personal',
        levels: [
          'Deja incompletos varios niveles identitarios.',
          'Completa los círculos de forma descriptiva y superficial.',
          'Representa con claridad sus niveles personal, vincular, cultural y canario.',
          'Integra elementos cotidianos propios y canarios con autenticidad y detalle.',
        ],
      },
      {
        id: 'act2_hex',
        label: 'Hexágono personal y conciencia socioemocional',
        toolName: 'Escala socioemocional',
        levels: [
          'Evita nombrar emociones, dificultades o logros.',
          'Identifica alguna emoción básica sin profundizar.',
          'Expresa con honestidad valores, miedos y capacidades vividas.',
          'Muestra autoestima equilibrada y lenguaje emocional rico y reflexivo.',
        ],
      },
    ],
  },
  {
    id: 'act3',
    index: '3',
    title: 'Expresando nuestro lugar en esta tierra, Canarias',
    subtitle: 'Macro mapa-mundi histórico y mural «La genealogía de nuestro Drago»',
    shortTitle: 'Mapa histórico y Drago',
    merrillPhase: 'Aplicación',
    studentPhaseLabel: 'Misión 3 · Nuestros caminos',
    sessions: 2,
    sessionRange: 'Sesiones 8–9',
    competencies: ['CE 2', 'CE 3'],
    criteria: ['3.1', '3.2'],
    basicKnowledge: ['I. 5, 8', 'III. 1, 3, 4, 6', 'IV. 1'],
    descriptors: [
      'CCL1',
      'CCL5',
      'CPSAA1',
      'CPSAA2',
      'CPSAA5',
      'CCEC3',
      'CP3',
      'CD2',
      'CD3',
      'CPSAA3',
      'CC1',
      'CC2',
      'CC3',
      'CE3',
    ],
    groupings: 'Gran grupo (GGRU), trabajo individual (TIND) y grupos heterogéneos (GHET)',
    spaces: 'Patio del centro (macro mapa-mundi a tiza) y aula',
    products:
      'Mapa histórico viviente de movimientos poblacionales, ruta biográfica propia y mural colectivo «La genealogía de nuestro Drago».',
    duaNote:
      'Tratar las trayectorias migratorias y familiares con máximo cuidado emocional, evitando estereotipos, jerarquías o exposiciones no deseadas.',
    duaNotes:
      'Tratar las trayectorias migratorias y familiares con máximo cuidado emocional, evitando estereotipos, jerarquías o exposiciones no deseadas.',
    studentTip:
      'Todas las historias de viaje, de pueblo o de otros países valen igual y forman parte de nuestra clase. Escucha con cariño cada camino.',
    realWorldBridge:
      'Macro mapa-mundi dibujado con tizas de colores en el suelo del patio para teatralizar las rutas y montaje físico del mural del Drago en clase.',
    summary:
      'Sobre un gran mapa-mundi trazado en tiza, el alumnado da vida a los movimientos históricos que conformaron Canarias, traza su propia ruta biográfica y cuelga sus infografías en el mural del Drago.',
    studentSummary:
      'Recorremos en un gran mapa los viajes que han hecho de Canarias un cruce de caminos. Te pondrás en la piel de un personaje histórico, trazarás tu propia ruta y la sumarás al mural del Drago.',
    evaluationTools: [
      'Rúbrica de representación histórica',
      'Lista de cotejo',
      'Registro anecdótico y diario del profesorado',
    ],
    rubric: [
      {
        id: 'act3_hist',
        label: 'Comprensión y representación del rol histórico',
        toolName: 'Rúbrica de representación',
        levels: [
          'Desconoce el recorrido histórico de su personaje.',
          'Sitúa el personaje con ayuda pero sin trazar su ruta.',
          'Representa su rol y comprende el momento poblacional en Canarias.',
          'Encarna su rol con empatía histórica y conecta pasado y presente.',
        ],
      },
      {
        id: 'act3_bio',
        label: 'Trazado de la trayectoria biográfica propia',
        toolName: 'Lista de cotejo',
        levels: [
          'No identifica hitos de su historia o entorno.',
          'Traza un punto aislado sin relacionarlo con el archipiélago.',
          'Expresa con respeto su trayectoria personal o familiar en Canarias.',
          'Se reconoce como eslabón vivo de una sociedad diversa sin rechazar su bagaje.',
        ],
      },
      {
        id: 'act3_emp',
        label: 'Escucha activa y empatía ante las historias del grupo',
        toolName: 'Observación sistemática',
        levels: [
          'Interrumpe o muestra indiferencia ante las aportaciones.',
          'Escucha de forma pasiva sin validar a sus compañeros.',
          'Escucha con atención y respeto cada trayectoria compartida.',
          'Valida emocionalmente las vivencias ajenas y fomenta el respeto mutuo.',
        ],
      },
    ],
  },
  {
    id: 'act4',
    index: '4',
    title: 'Le doy vida a lo que hacen mis manos',
    subtitle: 'Encuentro con artesano de cestería de caña e ideas de «Sustitución»',
    shortTitle: 'Cestería y revitalización',
    merrillPhase: 'Integración',
    studentPhaseLabel: 'Misión 4 · Creamos con las manos',
    sessions: 2,
    sessionRange: 'Sesiones 10–11',
    competencies: ['CE 3'],
    criteria: ['3.1', '3.2'],
    basicKnowledge: ['I. 5, 8', 'III. 1, 3, 6', 'IV. 1, 2'],
    descriptors: ['CCL1', 'CCL5', 'CP3', 'CD2', 'CD3', 'CPSAA3', 'CC1', 'CC2', 'CC3', 'CE3'],
    groupings: 'Trabajo individual (TIND), gran grupo (GGRU) y pequeños grupos (PGRU)',
    spaces: 'Aula-taller o espacio habilitado con artesano de cestería de caña',
    products:
      'Cesto individual de caña, diálogo con el artesano y propuestas de revitalización y «Sustitución» en casa y aula.',
    duaNote:
      'Garantizar la seguridad con herramientas tradicionales y adaptar los pasos de trenzado a las destrezas motrices de cada estudiante.',
    duaNotes:
      'Garantizar la seguridad con herramientas tradicionales y adaptar los pasos de trenzado a las destrezas motrices de cada estudiante.',
    studentTip:
      'Pregunta al artesano cómo aprendió su oficio y piensa ideas originales para usar tu propio cesto en casa o en clase en lugar de objetos de plástico.',
    realWorldBridge:
      'Jornada presencial con un artesano de cestería tradicional para que cada estudiante trence su propia cesta de caña y se la lleve a casa.',
    summary:
      'Recuperando el cesto de caña legado del yacimiento de la Actividad 1, el alumnado dialoga con un artesano tradicional, compara usos pasados y actuales y propone cómo dar nueva vida al patrimonio en su día a día.',
    studentSummary:
      'Un artesano de cestería viene a clase para contarnos su historia y enseñarnos a tejer un cesto de caña. Pensaremos para qué servía antes y qué objetos modernos puede sustituir hoy en casa o en el colegio.',
    evaluationTools: [
      'Rúbrica de elaboración artesanal',
      'Lista de cotejo del proceso',
      'Registro anecdótico',
    ],
    rubric: [
      {
        id: 'act4_dial',
        label: 'Escucha y diálogo reflexivo con el artesano',
        toolName: 'Observación sistemática',
        levels: [
          'No atiende al relato del oficio ni formula preguntas.',
          'Escucha el proceso técnico sin reparar en su historia familiar.',
          'Valora la transmisión intergeneracional detrás del cesto.',
          'Formula preguntas curiosas y vincula el oficio con el yacimiento protegido.',
        ],
      },
      {
        id: 'act4_sust',
        label: 'Propuestas creativas de «Sustitución» y uso actual',
        toolName: 'Análisis de producciones',
        levels: [
          'No propone usos actuales para el objeto patrimonial.',
          'Menciona un uso tradicional sin adaptarlo a su vida cotidiana.',
          'Propone sustituciones prácticas en el hogar o en el aula.',
          'Demuestra que el patrimonio es vivo con ideas originales y sostenibles.',
        ],
      },
      {
        id: 'act4_proc',
        label: 'Autonomía, cuidado y constancia en la elaboración',
        toolName: 'Rúbrica artesanal',
        levels: [
          'Abandona el proceso ante la primera dificultad.',
          'Requiere guía constante en cada fase del trenzado.',
          'Trabaja con cuidado, seguridad y constancia hasta completar su pieza.',
          'Muestra disfrute, autonomía, cuidado estético y ayuda a compañeros.',
        ],
      },
    ],
  },
  {
    id: 'act5',
    index: '5',
    title: 'Cantares heredados en mi mano',
    subtitle: 'Archivo sonoro familiar y técnica gestual de los cuatro dedos',
    shortTitle: 'Oralidad y cantares',
    merrillPhase: 'Integración',
    studentPhaseLabel: 'Misión 5 · Cantamos con la mano',
    sessions: 2,
    sessionRange: 'Sesiones 12–13',
    competencies: ['CE 4'],
    criteria: ['4.2'],
    basicKnowledge: ['I. 5, 8', 'III. 1, 3, 6', 'IV. 1, 2', 'V. 3, 5'],
    descriptors: [
      'STEM3',
      'STEM5',
      'CD2',
      'CD3',
      'CD5',
      'CPSAA3',
      'CPSAA5',
      'CE3',
      'CCEC4',
      'CE2',
      'CCEC3',
    ],
    groupings: 'Trabajo individual (TIND), parejas (TPAR) y gran grupo (GGRU)',
    spaces: 'Aula y hogar (recopilación oral con familiares)',
    products:
      'Archivo sonoro/escrito de cantares familiares y composición e interpretación de cantares propios octosílabos con técnica gestual.',
    duaNote:
      'Respetar todas las variantes lingüísticas del alumnado y las formas de oralidad. Priorizar creatividad y musicalidad intuitiva sobre el conteo mecánico.',
    duaNotes:
      'Respetar todas las variantes lingüísticas del alumnado y las formas de oralidad. Priorizar creatividad y musicalidad intuitiva sobre el conteo mecánico.',
    studentTip:
      'Recita en voz alta pasando el pulgar por tus cuatro dedos: primero siente el ritmo con el oído y luego, si quieres, activa la ayuda métrica.',
    realWorldBridge:
      'Audición grupal de grabaciones familiares en clase, explicación del acervo cultural insular y recitado conjunto con la técnica gestual tradicional.',
    summary:
      'El alumnado recopila cantares en casa, descifra sus significados culturales junto al docente y aprende la técnica gestual tradicional de los cuatro dedos para crear e interiorizar cuartetas octosílabas propias.',
    studentSummary:
      'Recoge un cantar o copla que se recuerde en tu familia y grábalo o escríbelo. Luego usa el truco tradicional de pasar el pulgar por los cuatro dedos para inventar y recitar tu propio cantar canario.',
    evaluationTools: [
      'Rúbrica de creación literaria y expresión oral',
      'Lista de cotejo métrica',
      'Registro anecdótico',
    ],
    rubric: [
      {
        id: 'act5_rec',
        label: 'Recopilación e interpretación del cantar familiar',
        toolName: 'Análisis de producciones',
        levels: [
          'No aporta cantar ni reflexiona sobre ejemplos del aula.',
          'Transcribe un cantar sin explicar su origen ni sentido.',
          'Comparte el cantar familiar e interpreta su mensaje principal.',
          'Enriquece el archivo grupal conectando el cantar con emociones y cultura insular.',
        ],
      },
      {
        id: 'act5_met',
        label: 'Uso de la técnica gestual y cadencia octosílaba',
        toolName: 'Lista de cotejo métrica',
        levels: [
          'No aplica la cadencia ni el esquema de cuatro versos.',
          'Escribe cuatro versos con ritmo irregular sin rima clara.',
          'Aplica la técnica de los cuatro dedos logrando ritmo octosílabo y rima.',
          'Interioriza con soltura la musicalidad oral y la rima A-B-C-B o A-B-A-B.',
        ],
      },
      {
        id: 'act5_crea',
        label: 'Originalidad y expresión oral del cantar propio',
        toolName: 'Rúbrica literaria y oral',
        levels: [
          'Reproduce mecánicamente un ejemplo sin aportación propia.',
          'Crea una estrofa sencilla con escasa implicación expresiva.',
          'Compone un cantar original sobre su paisaje, familia o vivencias.',
          'Recita con naturalidad, ingenio y sensibilidad revitalizando la tradición oral.',
        ],
      },
    ],
  },
  {
    id: 'act6',
    index: '6',
    title: 'Imaginario de mi Canariedad',
    subtitle: 'Exposición «Antes / Ahora» en la Casa-Museo y Manifiesto Colectivo',
    shortTitle: 'Antes / Ahora y Manifiesto',
    merrillPhase: 'Integración',
    studentPhaseLabel: 'Misión 6 · Nuestro manifiesto',
    sessions: 2,
    sessionRange: 'Sesiones 14–15',
    competencies: ['CE 2', 'CE 4'],
    criteria: ['2.2', '4.2'],
    basicKnowledge: ['I. 2, 8', 'II. 3', 'IV. 1, 2', 'V. 1, 3, 5, 6'],
    descriptors: [
      'STEM3',
      'STEM5',
      'CD2',
      'CD3',
      'CD5',
      'CPSAA3',
      'CPSAA5',
      'CE2',
      'CE3',
      'CCEC3',
      'CCEC4',
      'CCL1',
      'CCL5',
      'CPSAA1',
      'CPSAA2',
    ],
    groupings: 'Trabajo individual (TIND) y gran grupo (GGRU)',
    spaces: 'Aula y patio de la Casa-Museo Antonio Padrón',
    products:
      'Exposición artística «Mi Canariedad Antes / Mi Canariedad Ahora» sobre cartulina negra y Manifiesto colectivo de compromisos y deseos para Canarias.',
    duaNote:
      'Favorecer la libertad expresiva (palabras, dibujos o fotografías) y respetar todas las maneras de vivir, sentir y proyectar la canariedad.',
    duaNotes:
      'Favorecer la libertad expresiva (palabras, dibujos o fotografías) y respetar todas las maneras de vivir, sentir y proyectar la canariedad.',
    studentTip:
      'Compara lo que pensabas sobre Canarias al principio y lo que sabes y sientes hoy. Puedes combinar palabras y dibujos en tu silueta.',
    realWorldBridge:
      'Montaje de las siluetas sobre cartulina negra en colaboración con el patio de la Casa-Museo Antonio Padrón (Gáldar) y lectura pública del Manifiesto.',
    summary:
      'Como cierre expositivo en colaboración con la Casa-Museo Antonio Padrón, cada estudiante contrasta en una silueta dividida cómo percibía Canarias antes y ahora, y redacta junto al grupo el Manifiesto Colectivo.',
    studentSummary:
      'Divide tu silueta en dos mitades: lo que antes pensabas de Canarias y todo lo que has descubierto ahora. Para cerrar el viaje, escribe tu compromiso y tu deseo en el Manifiesto Colectivo de la clase.',
    evaluationTools: [
      'Rúbrica de expresión artística y reflexión identitaria',
      'Escala de valoración',
      'Registro anecdótico',
    ],
    rubric: [
      {
        id: 'act6_evo',
        label: 'Contraste reflexivo «Antes / Ahora» en la silueta',
        toolName: 'Rúbrica identitaria',
        levels: [
          'No diferencia su percepción inicial de la actual.',
          'Enumera pocos elementos sin reflejar evolución personal.',
          'Contrasta con claridad referentes previos e integrados durante la SA.',
          'Muestra una mirada amplia, crítica, consciente y enriquecida de su entorno.',
        ],
      },
      {
        id: 'act6_art',
        label: 'Creatividad y cuidado expositivo en la obra',
        toolName: 'Rúbrica artística',
        levels: [
          'Presenta la silueta incompleta o descuidada.',
          'Incluye palabras básicas con poca variedad expresiva.',
          'Combina símbolos, expresiones, patrimonio y deseos con armonía.',
          'Elabora una pieza personal expresiva digna de exposición colectiva.',
        ],
      },
      {
        id: 'act6_man',
        label: 'Compromiso cívico en el Manifiesto Colectivo',
        toolName: 'Escala de valoración',
        levels: [
          'No aporta propuestas ni compromisos al manifiesto.',
          'Aporta un deseo general sin concreción.',
          'Formula compromisos y propuestas constructivas para Canarias.',
          'Integra voz emocional, cuidado ambiental y respeto intercultural en sus propuestas.',
        ],
      },
    ],
  },
];

export const CURRICULAR_COMPETENCIES = [
  {
    code: 'CE 2',
    title: 'Gestión y regulación emocional',
    summary:
      'Asumir la responsabilidad de gestionar las propias experiencias emocionales, regulando emociones desadaptativas para construir una identidad afectiva sana y mejorar la convivencia.',
    descriptors: 'CCL1, CCL5, CPSAA1, CPSAA2, CPSAA5, CCEC3',
  },
  {
    code: 'CE 3',
    title: 'Empatía y comunicación asertiva',
    summary:
      'Desarrollar la empatía comunicando con asertividad las vivencias emocionales propias y reconociendo las de los demás para forjar vínculos afectivos auténticos.',
    descriptors: 'CCL1, CCL5, CP3, CD2, CD3, CPSAA3, CC1, CC2, CC3, CE3',
  },
  {
    code: 'CE 4',
    title: 'Compromiso creativo con la comunidad',
    summary:
      'Expresar el compromiso emocional con las personas y la sociedad mediante proyectos colectivos emprendedores que utilicen múltiples lenguajes en beneficio comunitario.',
    descriptors: 'STEM3, STEM5, CD2, CD3, CD5, CPSAA3, CPSAA5, CE2, CE3, CCEC3, CCEC4',
  },
];

export const CURRICULAR_CRITERIA = [
  {
    code: '2.2',
    competency: 'CE 2',
    summary:
      'Transformar de forma consciente experiencias emocionales desajustadas en respuestas adaptativas, fortaleciendo la modificación afectiva.',
    activities: ['act1', 'act2', 'act6'] as ActivityId[],
  },
  {
    code: '3.1',
    competency: 'CE 3',
    summary:
      'Comunicar asertivamente experiencias emocionales propias con lenguaje verbal y no verbal, abriéndose a conocer y dejarse conocer.',
    activities: ['act1', 'act2', 'act3', 'act4'] as ActivityId[],
  },
  {
    code: '3.2',
    competency: 'CE 3',
    summary:
      'Reconocer emociones ajenas mediante escucha activa y modelos empáticos, cultivando la solidaridad y el altruismo en el grupo.',
    activities: ['act3', 'act4'] as ActivityId[],
  },
  {
    code: '4.2',
    competency: 'CE 4',
    summary:
      'Comprometerse emocionalmente mediante proyectos colectivos creativos e innovadores que aporten valor tangible a la comunidad.',
    activities: ['act1', 'act5', 'act6'] as ActivityId[],
  },
];

export const BASIC_KNOWLEDGE_BLOCKS = [
  {
    code: 'Bloque I',
    title: 'Conciencia emocional',
    points: [
      'Comunicación asertiva para favorecer el diálogo sin actitudes agresivas ni pasivas.',
      'Aceptación de los propios estados emocionales y diálogo interno.',
      'Identificación de emociones en sucesos cotidianos con lenguajes multimodales.',
      'Estrategias de diálogo reflexivo: escucha activa y mensajes-yo.',
    ],
  },
  {
    code: 'Bloque II',
    title: 'Autorregulación y resiliencia',
    points: [
      'Actuación responsable y comprometida respetando las normas de convivencia.',
      'Rutina de pensamiento «comparto, agradezco y me comprometo» para decisiones autónomas.',
      'Valoración de realidades positivas del entorno para afrontar la adversidad.',
    ],
  },
  {
    code: 'Bloque III',
    title: 'Empatía e interacción socioemocional',
    points: [
      'Comprensión empática de las señales emocionales en el contacto con personas, medio y objetos.',
      'Escucha activa basada en aceptación y validación emocional.',
      'Toma de perspectiva para situarse en el lugar de la otra persona en contextos diversos.',
    ],
  },
  {
    code: 'Bloque IV',
    title: 'Autoconfianza creativa',
    points: [
      'Técnicas creativas individuales y grupales para generar propuestas originales.',
      'Combinación de múltiples soportes y estimulación multisensorial.',
      'Soluciones innovadoras conscientes de su impacto en el entorno.',
    ],
  },
  {
    code: 'Bloque V',
    title: 'Emprendeduría social',
    points: [
      'Compromiso con un objetivo común mediante conductas prosociales y ayuda mutua.',
      'Fases de creación: motivación, preparación, incubación, iluminación, evaluación y elaboración.',
      'Fomento de la «mirada curiosa», consensos cooperativos y fortalezas personales al servicio común.',
    ],
  },
];

// Datos interactivos de la Actividad 1: cuadrícula del yacimiento simulado
export interface ExcavationCell {
  id: string;
  coord: string;
  title: string;
  era: string;
  category: 'legado' | 'vestigio' | 'estrato';
  description: string;
  culturalInsight: string;
}

export const EXCAVATION_GRID: ExcavationCell[] = [
  {
    id: 'A1',
    coord: 'A1',
    title: 'Estrato de ceniza volcánica',
    era: 'Sustrato geológico',
    category: 'estrato',
    description: 'Capa oscura de lapilli (picón) que conservó protegidos los restos inferiores.',
    culturalInsight:
      'El terreno volcánico moldea el paisaje, los cultivos de secano y la arquitectura tradicional.',
  },
  {
    id: 'A2',
    coord: 'A2',
    title: 'Gánigo de barro bruñido',
    era: 'Época prehispánica',
    category: 'legado',
    description: 'Vasija modelada a mano sin torno, con marcas de bruñido con piedra de callao.',
    culturalInsight:
      'Vestigio donado al aula como legado junto al cesto de caña. Refleja la cerámica aborigen canaria.',
  },
  {
    id: 'A3',
    coord: 'A3',
    title: 'Conchas de lapas y burgados',
    era: 'Conchero costero',
    category: 'vestigio',
    description: 'Restos de recolección marina hallados cerca de un hogar antiguo.',
    culturalInsight:
      'Muestran la estrecha relación alimentaria y cotidiana con la costa atlántica.',
  },
  {
    id: 'B1',
    coord: 'B1',
    title: 'Pintadera geométrica de barro',
    era: 'Época prehispánica (Gran Canaria)',
    category: 'vestigio',
    description:
      'Sello de arcilla cocida con motivos geométricos incisos, característico de los antiguos canarios.',
    culturalInsight:
      'Los símbolos compartidos nos ayudan a entender el sentido de pertenencia en una comunidad.',
  },
  {
    id: 'B2',
    coord: 'B2',
    title: 'Cesto de caña trenzada',
    era: 'Tradición artesanal insular (postconquista–actualidad)',
    category: 'legado',
    description:
      'Cestería tradicional en caña (Arundo donax), heredera de las técnicas de trenzado vegetal (junco y palma) del archipiélago.',
    culturalInsight:
      'Legado central que conecta esta excavación con el encuentro con el artesano en la Actividad 4.',
  },
  {
    id: 'B3',
    coord: 'B3',
    title: 'Molino de mano en basalto',
    era: 'Época prehispánica y posterior',
    category: 'vestigio',
    description: 'Dos piedras volcánicas porosas usadas para moler grano tostado (gofio).',
    culturalInsight:
      'Un utensilio que atravesó siglos y sigue vivo en la memoria gastronómica canaria.',
  },
  {
    id: 'C1',
    coord: 'C1',
    title: 'Moneda de intercambio atlántico',
    era: 'Siglos XVI–XVII',
    category: 'vestigio',
    description: 'Pieza acuñada en tiempos de los puertos comerciales entre Europa, África y América.',
    culturalInsight: 'Canarias ha sido históricamente puente y crisol entre tres continentes.',
  },
  {
    id: 'C2',
    coord: 'C2',
    title: 'Muro de piedra seca (bancal)',
    era: 'Patrimonio agrario',
    category: 'estrato',
    description:
      'Alineación de piedras encajadas sin mortero para sostener tierra fértil y aprovechar la lluvia.',
    culturalInsight: 'Ejemplo de cuidado del paisaje y trabajo cooperativo en las medianías.',
  },
  {
    id: 'C3',
    coord: 'C3',
    title: 'Fragmento de cerámica vidriada',
    era: 'Época moderna',
    category: 'vestigio',
    description: 'Resto de plato decorado procedente de intercambios portuarios.',
    culturalInsight: 'Confirma cómo distintas capas culturales conviven en un mismo lugar.',
  },
];

// Datos interactivos de la Actividad 3: Etapas históricas y roles del Macro Mapa-Mundi
export interface HistoricalStage {
  id: string;
  step: number;
  title: string;
  period: string;
  color: string;
  colorLabel: string;
  narration: string;
  routePath: string; // SVG path on 800x420 world map
  originLabel: string;
  originCoords: [number, number];
  secondaryOriginCoords?: [number, number];
}

export const HISTORICAL_STAGES: HistoricalStage[] = [
  {
    id: 'aborigen',
    step: 1,
    title: 'Llegada de las poblaciones aborígenes',
    period: 'Desde ca. s. I–III d. C. hasta s. XV',
    color: '#D97706',
    colorLabel: 'Tiza ocre',
    narration:
      'Poblaciones de origen amazigh del norte de África navegan hasta el archipiélago, adaptándose a cada isla con sus propios saberes, lenguas, cerámica y organización social (guanches en Tenerife, antiguos canarios en Gran Canaria, benahoaritas en La Palma, etc.).',
    routePath: 'M 435 205 Q 395 190 365 205',
    originLabel: 'Norte de África (ámbito amazigh)',
    originCoords: [435, 205],
  },
  {
    id: 'conquista',
    step: 2,
    title: 'Conquista y repoblación europea',
    period: 'Siglo XV (1402–1496)',
    color: '#DC2626',
    colorLabel: 'Tiza teja',
    narration:
      'Expediciones normandas y castellanas transforman profundamente las islas. Conviven tensiones, desarraigos y mestizajes entre pobladores castellanos, portugueses, italianos y la población indígena.',
    routePath: 'M 405 135 Q 380 165 365 205',
    originLabel: 'Península Ibérica y Europa',
    originCoords: [405, 135],
  },
  {
    id: 'azucar',
    step: 3,
    title: 'Industria azucarera y desplazamientos forzosos',
    period: 'Siglos XV–XVII',
    color: '#EAB308',
    colorLabel: 'Tiza arena',
    narration:
      'El cultivo de la caña de azúcar atrae mercaderes flamencos, genoveses y portugueses e introduce mano de obra esclavizada del continente africano, mientras niñas, niños y adultos indígenas —como el niño guanche Benamer— son desplazados hacia mercados mediterráneos como Valencia.',
    routePath: 'M 435 280 Q 385 250 365 205 M 365 205 Q 405 160 432 142',
    originLabel: 'África Occidental ↔ Canarias → Valencia',
    originCoords: [435, 280],
    secondaryOriginCoords: [432, 142],
  },
  {
    id: 'america',
    step: 4,
    title: 'Migración de ida y vuelta con América',
    period: 'Siglos XVIII–XX',
    color: '#38BDF8',
    colorLabel: 'Tiza atlántico',
    narration:
      'Miles de familias canarias cruzan el océano hacia Cuba, Venezuela, Uruguay o Puerto Rico en busca de sustento, y muchas regresan generaciones después trayendo acentos, músicas, palabras y afectos compartidos.',
    routePath: 'M 365 205 Q 270 190 195 245 M 195 245 Q 275 235 365 205',
    originLabel: 'Venezuela · Cuba · América',
    originCoords: [195, 245],
  },
  {
    id: 'actualidad',
    step: 5,
    title: 'Canarias hoy: territorio de encuentro',
    period: 'Siglo XXI',
    color: '#4ADE80',
    colorLabel: 'Tiza drago',
    narration:
      'Hoy conviven trayectorias de medianías y costa, retornos de América y familias llegadas de África, Europa y Latinoamérica. Cada biografía del aula suma una nueva línea viva a la historia común.',
    routePath:
      'M 205 265 Q 290 245 365 205 M 445 115 Q 405 155 365 205 M 420 225 Q 390 218 365 205',
    originLabel: 'Rutas contemporáneas',
    originCoords: [365, 205],
  },
];

export interface HistoricalRoleCard {
  id: string;
  name: string;
  stageId: string;
  era: string;
  chalkColor: string;
  summary: string;
  promptQuestion: string;
}

export const HISTORICAL_ROLES: HistoricalRoleCard[] = [
  {
    id: 'hernan_peraza',
    name: 'Hernán Peraza',
    stageId: 'conquista',
    era: 'Siglo XV · Conquista señorial',
    chalkColor: '#DC2626',
    summary:
      'Señor territorial castellano vinculado a los señoríos insulares durante la etapa de conquista.',
    promptQuestion:
      '¿Qué conflictos y cambios trajo su llegada para quienes ya habitaban las islas?',
  },
  {
    id: 'arminda',
    name: 'Arminda',
    stageId: 'conquista',
    era: 'Finales del s. XV · Gran Canaria',
    chalkColor: '#D97706',
    summary:
      'Niña aborigen de Gran Canaria (antigua canaria) castellanizada que permanece viviendo en su isla entre dos mundos culturales.',
    promptQuestion:
      '¿Cómo se sentiría al conservar sus raíces mientras cambia la lengua y la sociedad a su alrededor?',
  },
  {
    id: 'benamer',
    name: 'Benamer',
    stageId: 'azucar',
    era: '1495 · Tenerife → Valencia',
    chalkColor: '#EAB308',
    summary:
      'Niño guanche huérfano de 9 años capturado en Tenerife y vendido como esclavo en el mercado de Valencia en 1495.',
    promptQuestion:
      '¿Qué emociones imaginamos ante el desarraigo forzoso y por qué es importante recordar su historia?',
  },
  {
    id: 'abuela_emigrante',
    name: 'Abuela migrante (Venezuela / Cuba)',
    stageId: 'america',
    era: 'Siglo XX · Ida y vuelta',
    chalkColor: '#38BDF8',
    summary:
      'Familiar canaria que emigró a Venezuela o Cuba buscando futuro y años después regresó a su isla.',
    promptQuestion:
      '¿Qué palabras, comidas o recuerdos viajan en la maleta cuando se va y se vuelve?',
  },
  {
    id: 'medianias_hoy',
    name: 'Estudiante de medianías',
    stageId: 'actualidad',
    era: 'Actualidad · Movilidad interna',
    chalkColor: '#4ADE80',
    summary:
      'Niño o niña canaria que baja cada mañana desde las medianías hasta el casco urbano para estudiar.',
    promptQuestion:
      '¿Cómo influye el paisaje diario entre el barranco, la cumbre y el pueblo en su identidad?',
  },
  {
    id: 'nuevo_ingreso',
    name: 'Compañero/a recién llegado',
    stageId: 'actualidad',
    era: 'Actualidad · Acogida intercultural',
    chalkColor: '#A78BFA',
    summary:
      'Estudiante cuya familia migró desde Venezuela, Marruecos u otro país buscando seguridad y oportunidades.',
    promptQuestion:
      '¿Cómo podemos hacer del aula un lugar de acogida donde nadie tenga que renunciar a su origen?',
  },
];

// Datos de la Actividad 5: Cantares tradicionales de referencia y guía de la mano
export const SAMPLE_CANTARES = [
  {
    title: 'Memoria de mi abuela',
    rhyme: 'ABAB',
    lines: [
      'Mi abuela suele contar',
      'palabras de su niñez',
      'que no quisiera olvidar',
      'pues son parte de mi ser',
    ] as [string, string, string, string],
    meaning:
      'Ejemplo guía de la técnica gestual de los cuatro dedos: muestra cómo la memoria oral familiar construye nuestra propia identidad.',
  },
  {
    title: 'Alisio y barranco',
    rhyme: 'ABCB',
    lines: [
      'Baja el viento del barranco',
      'con olor a tierra y mar',
      'y en las manos de mi gente',
      'vuelve el tiempo a conversar',
    ] as [string, string, string, string],
    meaning:
      'Conecta el paisaje natural de las islas con la palabra compartida entre generaciones.',
  },
];

export const DEMO_SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'demo_news_1',
    authorId: 'demo_1',
    authorName: 'Grupo 6º A · Redacción TIC',
    category: 'news',
    title: 'Logramos proteger el yacimiento tras presentar nuestra propuesta al Ayuntamiento',
    body: 'Después de excavar y catalogar un gánigo de barro y un cesto de caña, nos reunimos con la encargada de la constructora y llevamos nuestros argumentos al Ayuntamiento. La obra se ha paralizado y pronto habrá una placa en la Cueva Pintada.',
    metadata: { activity: 'act1', location: 'Portal de Noticias del Centro' },
    teacherCulturalNote: 'Ejemplo de difusión comunitaria conectada con el patrimonio local.',
  },
  {
    id: 'demo_drago_1',
    authorId: 'demo_2',
    authorName: 'Aday (Ejemplo de aula)',
    category: 'drago',
    title: 'Mis cuatro círculos y mi hexágono',
    body: 'En mi casa decimos «fisco» y «chiquillo», jugamos a la bola canaria con mi abuelo y me sentí capaz de hablar delante del Ayuntamiento sin ponerme nervioso.',
    metadata: {
      c1: 'Me gusta dibujar mapas y nadar en el charco.',
      c2: 'Mis abuelos, mi hermana y mis amigos del patio.',
      c3: 'Gofio amasado, cartas y palabras de mi familia.',
      c4: 'El mar, los dragos y el cuidado de nuestros barrancos.',
      capable: 'Hablar en público para defender el yacimiento.',
    },
    teacherCulturalNote: '',
  },
  {
    id: 'demo_cantar_1',
    authorId: 'demo_3',
    authorName: 'Naira (Ejemplo de aula)',
    category: 'cantar',
    title: 'Mi abuela suele contar',
    body: 'Mi abuela suele contar / palabras de su niñez / que no quisiera olvidar / pues son parte de mi ser',
    metadata: {
      lines: [
        'Mi abuela suele contar',
        'palabras de su niñez',
        'que no quisiera olvidar',
        'pues son parte de mi ser',
      ],
      source: 'Taller de técnica gestual',
      scheme: 'ABAB',
    },
    teacherCulturalNote:
      'Cantar de referencia trabajado con la técnica táctil de los cuatro dedos (índice, medio, anular y meñique).',
  },
  {
    id: 'demo_museo_1',
    authorId: 'demo_4',
    authorName: 'Samira (Ejemplo de aula)',
    category: 'museo',
    title: 'Mi Canariedad Antes y Ahora',
    body: 'Antes pensaba que Canarias era solo playa y Carnaval; ahora sé que también es historia de muchas migraciones, artesanía viva y un lugar donde mi historia familiar también suma.',
    metadata: {
      beforeItems: ['Playas', 'Plátanos', 'Carnaval', 'Teide'],
      afterItems: [
        'Crisol de culturas',
        'Cestería de caña viva',
        'Cantares de mi mano',
        'Cuidar el territorio',
      ],
    },
    teacherCulturalNote: '',
  },
  {
    id: 'demo_manifiesto_1',
    authorId: 'demo_5',
    authorName: 'Grupo 6º de Primaria',
    category: 'manifiesto',
    title: 'Cuidar el paisaje y escuchar todas las historias',
    body: 'Nos comprometemos a proteger los yacimientos y objetos que guardan la memoria de nuestras islas, y deseamos una Canarias donde cada niño y niña sienta que su voz y su origen tienen un lugar digno.',
    metadata: { wish: 'Más espacios verdes y respeto entre todas las culturas del aula.' },
    teacherCulturalNote: '',
  },
];
