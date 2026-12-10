export type BibliographyCategory =
  | 'normativa'
  | 'psicopedagogia'
  | 'arqueologia_historia'
  | 'etnografia_botanica'
  | 'museos_repositorios';

export interface BibliographyCategoryMeta {
  id: BibliographyCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export interface BibliographyEntry {
  id: string;
  category: BibliographyCategory;
  authors: string;
  year: string;
  title: string;
  apaCitation: string;
  url?: string;
  urlLabel?: string;
  usedInWorkshops: string[];
  didacticNote: string;
  studentFriendlyTitle?: string;
  studentFriendlySummary?: string;
}

export const BIBLIOGRAPHY_CATEGORIES: BibliographyCategoryMeta[] = [
  {
    id: 'normativa',
    label: 'Normativa y currículo oficial (LOMLOE · Canarias)',
    shortLabel: 'Normativa',
    description:
      'Marco legal estatal y autonómico que regula la Educación Primaria y el área de Educación Emocional y para la Creatividad (EMOCREA) en Canarias.',
  },
  {
    id: 'psicopedagogia',
    label: 'Psicopedagogía, DUA y didáctica del patrimonio',
    shortLabel: 'Pedagogía y DUA',
    description:
      'Fundamentación metodológica de la Situación de Aprendizaje 1, el modelo de Merrill, el Diseño Universal para el Aprendizaje y la educación emocional.',
  },
  {
    id: 'arqueologia_historia',
    label: 'Arqueología, etnohistoria y migraciones de Canarias',
    shortLabel: 'Arqueología e Historia',
    description:
      'Estudios de referencia sobre el poblamiento aborigen, la arqueología insular y la historia social y migratoria del archipiélago.',
  },
  {
    id: 'etnografia_botanica',
    label: 'Etnografía, artesanía, flora y tradición oral',
    shortLabel: 'Etnografía y Oralidad',
    description:
      'Fuentes especializadas en cestería, alfarería, flora macaronésica, patrimonio rural y literatura oral canaria (cantares, décimas y romances).',
  },
  {
    id: 'museos_repositorios',
    label: 'Museos, archivos y repositorios insulares',
    shortLabel: 'Museos y Repositorios',
    description:
      'Instituciones científicas, museísticas y bibliotecas digitales de Canarias consultadas como fuentes primarias y de divulgación escolar.',
  },
];

export const BIBLIOGRAPHY_ENTRIES: BibliographyEntry[] = [
  // 1. NORMATIVA Y CURRÍCULO OFICIAL
  {
    id: 'bib-lomloe-2020',
    category: 'normativa',
    authors: 'Jefatura del Estado',
    year: '2020',
    title:
      'Ley Orgánica 3/2020, de 29 de diciembre, por la que se modifica la Ley Orgánica 2/2006, de 3 de mayo, de Educación (LOMLOE)',
    apaCitation:
      'Jefatura del Estado. (2020). Ley Orgánica 3/2020, de 29 de diciembre, por la que se modifica la Ley Orgánica 2/2006, de 3 de mayo, de Educación (LOMLOE). Boletín Oficial del Estado, núm. 340, de 30 de diciembre de 2020, pp. 122868–122953.',
    url: 'https://www.boe.es/eli/es/lo/2020/12/29/3',
    urlLabel: 'Consultar en el BOE',
    usedInWorkshops: ['Todas las actividades', 'Evaluación competencial'],
    didacticNote:
      'Establece el enfoque competencial, las situaciones de aprendizaje y la inclusión educativa mediante principios DUA.',
  },
  {
    id: 'bib-rd-157-2022',
    category: 'normativa',
    authors: 'Ministerio de Educación y Formación Profesional',
    year: '2022',
    title:
      'Real Decreto 157/2022, de 1 de marzo, por el que se establecen la ordenación y las enseñanzas mínimas de la Educación Primaria',
    apaCitation:
      'Ministerio de Educación y Formación Profesional. (2022). Real Decreto 157/2022, de 1 de marzo, por el que se establecen la ordenación y las enseñanzas mínimas de la Educación Primaria. Boletín Oficial del Estado, núm. 52, de 2 de marzo de 2022.',
    url: 'https://www.boe.es/eli/es/rd/2022/03/01/157',
    urlLabel: 'Consultar en el BOE',
    usedInWorkshops: ['Perfil de salida', 'Competencias clave'],
    didacticNote:
      'Define los descriptores operativos del Perfil de salida al término de 6.º de Educación Primaria (CCL, CP, STEM, CD, CPSAA, CC, CE, CCEC).',
  },
  {
    id: 'bib-decreto-211-2022',
    category: 'normativa',
    authors: 'Gobierno de Canarias',
    year: '2022',
    title:
      'Decreto 211/2022, de 10 de noviembre, por el que se establece la ordenación y el currículo de la Educación Primaria en la Comunidad Autónoma de Canarias',
    apaCitation:
      'Gobierno de Canarias. (2022). Decreto 211/2022, de 10 de noviembre, por el que se establece la ordenación y el currículo de la Educación Primaria en la Comunidad Autónoma de Canarias. Boletín Oficial de Canarias, núm. 228, de 18 de noviembre de 2022.',
    url: 'https://www.gobiernodecanarias.org/boc/2022/228/',
    urlLabel: 'Consultar en el BOC',
    usedInWorkshops: ['EMOCREA 6.º Primaria', 'Competencias específicas y Saberes básicos'],
    didacticNote:
      'Regula el área autonómica de Educación Emocional y para la Creatividad (EMOCREA), sus competencias específicas, criterios de evaluación y bloques de saberes I–V.',
  },

  // 2. PSICOPEDAGOGÍA, DUA Y DIDÁCTICA
  {
    id: 'bib-rivero-aleman-sa1',
    category: 'psicopedagogia',
    authors: 'Rivero Alemán, A.',
    year: '2023',
    title:
      'Pensando Canarias: Situación de Aprendizaje 1 para Educación Emocional y para la Creatividad (6.º de Educación Primaria)',
    apaCitation:
      'Rivero Alemán, A. (2023). Pensando Canarias: Situación de Aprendizaje 1 para el área de Educación Emocional y para la Creatividad en 6.º de Educación Primaria [Trabajo de Fin de Grado]. Universidad de La Laguna / Universidad de Las Palmas de Gran Canaria.',
    usedInWorkshops: ['Talleres 1–6', 'Arquitectura didáctica'],
    didacticNote:
      'Diseño didáctico base de la aplicación: secuencia de 6 talleres de identidad y patrimonio canario con evaluación tripartita y producto final en clave museográfica.',
  },
  {
    id: 'bib-merrill-2002',
    category: 'psicopedagogia',
    authors: 'Merrill, M. D.',
    year: '2002',
    title: 'First Principles of Instruction',
    apaCitation:
      'Merrill, M. D. (2002). First Principles of Instruction. Educational Technology Research and Development, 50(3), 43–59.',
    usedInWorkshops: ['Secuencia didáctica (Problema real + 4 fases)'],
    didacticNote:
      'Sustenta la progresión de los talleres en torno a un problema real (activación, demostración, aplicación e integración).',
  },
  {
    id: 'bib-cast-udl',
    category: 'psicopedagogia',
    authors: 'CAST',
    year: '2024',
    title: 'Universal Design for Learning Guidelines version 3.0',
    apaCitation:
      'CAST. (2024). Universal Design for Learning Guidelines version 3.0. CAST.',
    url: 'https://udlguidelines.cast.org/',
    urlLabel: 'Pautas DUA (CAST)',
    usedInWorkshops: ['Múltiples formas de expresión (texto, audio, dibujo)', 'Talleres 1–6'],
    didacticNote:
      'Aval pedagógico de los apoyos multimodales de la app: entrada textual, grabación oral de voz, boceto digital y apoyos de lectura comprensiva.',
  },
  {
    id: 'bib-bisquerra-2009',
    category: 'psicopedagogia',
    authors: 'Bisquerra Alzina, R.',
    year: '2009',
    title: 'Psicopedagogía de las emociones',
    apaCitation:
      'Bisquerra Alzina, R. (2009). Psicopedagogía de las emociones. Editorial Síntesis.',
    usedInWorkshops: ['Taller 2', 'Taller 5', 'Taller 6', 'Autoevaluación emocional'],
    didacticNote:
      'Marco de referencia para la conciencia emocional, regulación, empatía intercultural y bienestar vinculados al área de EMOCREA.',
  },
  {
    id: 'bib-pages-santisteban-2010',
    category: 'psicopedagogia',
    authors: 'Pagès, J., & Santisteban, A.',
    year: '2010',
    title:
      'La enseñanza y el aprendizaje del tiempo histórico en la educación primaria',
    apaCitation:
      'Pagès, J., & Santisteban, A. (2010). La enseñanza y el aprendizaje del tiempo histórico en la educación primaria. Cadernos CEDES, 30(82), 281–309.',
    usedInWorkshops: ['Taller 1', 'Taller 3', 'Taller 4'],
    didacticNote:
      'Fundamenta el trabajo escolar con fuentes primarias, empatía histórica y memoria familiar en el tercer ciclo de Primaria.',
  },

  // 3. ARQUEOLOGÍA, ETNOHISTORIA Y MIGRACIONES
  {
    id: 'bib-torriani-1978',
    category: 'arqueologia_historia',
    authors: 'Torriani, L.',
    year: '1978',
    title:
      'Descripción e historia del reino de las Islas Canarias, antes Afortunadas, con el parecer de sus fortificaciones (ed. A. Cioranescu; ms. orig. ca. 1590)',
    apaCitation:
      'Torriani, L. (1978). Descripción e historia del reino de las Islas Canarias, antes Afortunadas, con el parecer de sus fortificaciones (A. Cioranescu, Ed. y Trad.; obra original escrita ca. 1590). Goya Ediciones.',
    url: 'https://mdc.ulpgc.es/',
    urlLabel: 'Memoria Digital de Canarias (ULPGC)',
    usedInWorkshops: ['Taller 3', 'Fototeca (FIG. 10)'],
    didacticNote:
      'Fuente etnohistórica clásica sobre paisajes, arquitectura y sociedad de las islas en el tránsito al siglo XVI.',
    studentFriendlyTitle: 'El libro ilustrado de Leonardo Torriani (1590)',
    studentFriendlySummary:
      'Un ingeniero italiano recorrió las islas hace más de 400 años y dibujó mapas, puertos y costumbres que hoy consultamos en la Memoria Digital de Canarias.',
  },
  {
    id: 'bib-onrubia-2003',
    category: 'arqueologia_historia',
    authors: 'Onrubia Pintado, J.',
    year: '2003',
    title:
      'La isla de los Guanartemes: Territorio, sociedad y poder en la Gran Canaria indígena (siglos XIV–XV)',
    apaCitation:
      'Onrubia Pintado, J. (2003). La isla de los Guanartemes: Territorio, sociedad y poder en la Gran Canaria indígena (siglos XIV–XV). Cabildo de Gran Canaria.',
    usedInWorkshops: ['Taller 1', 'Taller 4', 'Fototeca (FIG. 01, 03, 04, 05, 17)'],
    didacticNote:
      'Referencia arqueológica clave para distinguir con rigor los términos aborígenes por isla y explicar poblados como la Cueva Pintada de Gáldar y el Cenobio de Valerón.',
    studentFriendlyTitle: 'Cómo vivían los antiguos canarios en poblados como Gáldar',
    studentFriendlySummary:
      'Investigaciones arqueológicas que explican cómo construían sus casas, guardaban grano en graneros colectivos y pintaban motivos geométricos en la Cueva Pintada.',
  },
  {
    id: 'bib-velasco-alberto-2005',
    category: 'arqueologia_historia',
    authors: 'Velasco Vázquez, J., & Alberto Barroso, V.',
    year: '2005',
    title:
      'Donde habitan los muertos: Bioarqueología y prácticas funerarias de los antiguos canarios',
    apaCitation:
      'Velasco Vázquez, J., & Alberto Barroso, V. (2005). Donde habitan los muertos: Bioarqueología y prácticas funerarias de los antiguos canarios. En J. Velasco Vázquez (Coord.), Arqueología de Gran Canaria. Cabildo de Gran Canaria / El Museo Canario.',
    usedInWorkshops: ['Taller 1', 'Taller 4', 'Fototeca (FIG. 02, 15, 16, 18)'],
    didacticNote:
      'Aporta contexto bioarqueológico y antropológico sobre las colecciones aborígenes custodiadas en El Museo Canario y el MUNA.',
  },
  {
    id: 'bib-lobo-cabrera-2012',
    category: 'arqueologia_historia',
    authors: 'Lobo Cabrera, M.',
    year: '2012',
    title:
      'La conquista de Gran Canaria (1478–1483) y el archipiélago en la encrucijada atlántica',
    apaCitation:
      'Lobo Cabrera, M. (2012). La conquista de Gran Canaria (1478–1483). Ediciones del Cabildo de Gran Canaria.',
    usedInWorkshops: ['Taller 3', 'Fototeca (FIG. 10, 19, 21)'],
    didacticNote:
      'Contextualiza el papel histórico de Canarias como puerto tricontinental entre Europa, África y América.',
  },
  {
    id: 'bib-hernandez-gonzalez-2007',
    category: 'arqueologia_historia',
    authors: 'Hernández González, M.',
    year: '2007',
    title: 'La emigración canaria a América',
    apaCitation:
      'Hernández González, M. (2007). La emigración canaria a América. Centro de la Cultura Popular Canaria.',
    usedInWorkshops: ['Taller 2', 'Taller 3', 'Fototeca (FIG. 19, 20, 21)'],
    didacticNote:
      'Sustenta el enfoque de «islas de ida y vuelta» trabajado en el mapa de trayectorias familiares del Taller 3.',
    studentFriendlyTitle: 'Viajes de ida y vuelta entre Canarias, América, África y Europa',
    studentFriendlySummary:
      'Explica por qué tantas familias canarias viajaron a Cuba, Venezuela o Uruguay y por qué hoy conviven en las islas personas de muchos países.',
  },

  // 4. ETNOGRAFÍA, ARTESANÍA, BOTÁNICA Y TRADICIÓN ORAL
  {
    id: 'bib-trapero-1996',
    category: 'etnografia_botanica',
    authors: 'Trapero, M.',
    year: '1996',
    title:
      'El libro de la décima: La poesía improvisada en el mundo hispánico y en Canarias',
    apaCitation:
      'Trapero, M. (1996). El libro de la décima: La poesía improvisada en el mundo hispánico. Universidad de Las Palmas de Gran Canaria / Cabildo Insular de Gran Canaria.',
    url: 'https://mdc.ulpgc.es/',
    urlLabel: 'Consultar fondo en mdC (ULPGC)',
    usedInWorkshops: ['Taller 5', 'Taller 6', 'Fototeca (FIG. 11, 22, 26)'],
    didacticNote:
      'Referencia filológica sobre la décima, la copla popular, el punto cubano y la poesía oral improvisada en Canarias.',
    studentFriendlyTitle: 'Cómo nacen los cantares, las coplas y las décimas canarias',
    studentFriendlySummary:
      'Recoge versos que la gente del campo y de la costa cantaba de memoria con timple o guitarra para contar alegrías, penas y paisajes.',
  },
  {
    id: 'bib-fedac-carta',
    category: 'etnografia_botanica',
    authors: 'FEDAC — Cabildo de Gran Canaria',
    year: 's. f.',
    title:
      'Carta Etnográfica de Gran Canaria: Oficios artesanales, sistemas hidráulicos y arquitectura popular',
    apaCitation:
      'Fundación para la Etnografía y el Desarrollo de la Artesanía Canaria (FEDAC). (s. f.). Carta Etnográfica de Gran Canaria. Cabildo de Gran Canaria.',
    url: 'https://cartaetnograficagc.org/',
    urlLabel: 'Carta Etnográfica FEDAC',
    usedInWorkshops: ['Taller 1', 'Taller 3', 'Taller 4', 'Fototeca (FIG. 07, 23, 24, 25)'],
    didacticNote:
      'Inventario etnográfico oficial sobre alfarería a urdido, cestería de caña y palma, molinos de agua y viento, acequias y cultura del gofio en Gran Canaria.',
    studentFriendlyTitle: 'Carta Etnográfica de Gran Canaria (FEDAC)',
    studentFriendlySummary:
      'Mapa e inventario de oficios tradicionales, molinos de agua y viento, alfarería, cestería y construcciones antiguas de nuestra isla.',
  },
  {
    id: 'bib-fedac-fotos',
    category: 'museos_repositorios',
    authors: 'FEDAC — Archivo de Fotografía Histórica de Canarias',
    year: 's. f.',
    title:
      'Archivo de Fotografía Histórica de Canarias (fondos fotográficos siglos XIX–XX)',
    apaCitation:
      'Fundación para la Etnografía y el Desarrollo de la Artesanía Canaria (FEDAC). (s. f.). Archivo de Fotografía Histórica de Canarias. Cabildo de Gran Canaria.',
    url: 'https://www.fotosantiguascanarias.info/',
    urlLabel: 'Archivo Fotográfico FEDAC',
    usedInWorkshops: ['Taller 2', 'Taller 3', 'Taller 5', 'Fototeca (FIG. 08, 09, 20, 21, 22, 26)'],
    didacticNote:
      'Principal repositorio público de memoria visual histórica de Canarias (fotógrafos como Luis Ojeda Pérez, Raimundo Pou o José Antonio Pérez Cruz), ideal para trabajar el contraste «ayer y hoy».',
    studentFriendlyTitle: 'Archivo de Fotos Antiguas de Canarias (FEDAC)',
    studentFriendlySummary:
      'Guarda miles de fotografías antiguas de pueblos, puertos, campos y fiestas de hace más de cien años para descubrir cómo vivían nuestros antepasados.',
  },
  {
    id: 'bib-bramwell-2001',
    category: 'etnografia_botanica',
    authors: 'Bramwell, D., & Bramwell, Z.',
    year: '2001',
    title: 'Flores silvestres de las Islas Canarias',
    apaCitation:
      'Bramwell, D., & Bramwell, Z. (2001). Flores silvestres de las Islas Canarias (4.ª ed.). Editorial Rueda.',
    usedInWorkshops: ['Taller 3', 'Taller 6', 'Fototeca (FIG. 12)'],
    didacticNote:
      'Obra de referencia en botánica macaronésica para identificar especies endémicas y singulares (drago, cardón, tabaiba, palmera canaria, pino canario).',
    studentFriendlyTitle: 'Guía de las plantas y árboles propios de Canarias',
    studentFriendlySummary:
      'Ayuda a reconocer especies únicas de nuestras islas como el drago, el cardón, la tabaiba o la palmera canaria.',
  },

  // 5. MUSEOS Y REPOSITORIOS INSULARES
  {
    id: 'bib-museo-canario',
    category: 'museos_repositorios',
    authors: 'El Museo Canario',
    year: 's. f.',
    title:
      'Colección Permanente «Miradas a los antiguos canarios», Hemeroteca y Centro de Documentación',
    apaCitation:
      'El Museo Canario. (s. f.). Colecciones permanentes de arqueología, archivo documental y biblioteca especializada en historia de Canarias. Sociedad Científica El Museo Canario.',
    url: 'https://www.elmuseocanario.com/',
    urlLabel: 'Web oficial de El Museo Canario',
    usedInWorkshops: [
      'Taller 1',
      'Taller 2',
      'Taller 3',
      'Taller 4',
      'Taller 6',
      'Fototeca (FIG. 01, 02, 15, 16, 17, 18, 19)',
    ],
    didacticNote:
      'Institución científica fundada en 1879 en Vegueta; custodia pintaderas, ídolos antropomorfos (como el Ídolo de Tara y el Inv. 2880), cerámica aborigen y documentación histórica de Gran Canaria.',
    studentFriendlyTitle: 'El Museo Canario (Las Palmas de Gran Canaria)',
    studentFriendlySummary:
      'Un museo con más de 140 años en Vegueta donde se conservan vasijas, pintaderas, figuras de barro como el Ídolo de Tara y mapas antiguos sobre la historia de Gran Canaria.',
  },
  {
    id: 'bib-cueva-pintada',
    category: 'museos_repositorios',
    authors: 'Museo y Parque Arqueológico Cueva Pintada',
    year: 's. f.',
    title:
      'Museo y Parque Arqueológico Cueva Pintada de Gáldar: Yacimiento, colecciones y recursos didácticos',
    apaCitation:
      'Cabildo de Gran Canaria. (s. f.). Museo y Parque Arqueológico Cueva Pintada de Gáldar. Consejería de Cultura del Cabildo de Gran Canaria.',
    url: 'https://cuevapintada.grancanaria.com/',
    urlLabel: 'Portal de Cueva Pintada',
    usedInWorkshops: ['Taller 1', 'Taller 3', 'Taller 4', 'Fototeca (FIG. 03, 04, 05)'],
    didacticNote:
      'Yacimiento arqueológico emblemático para comprender el hábitat doméstico aborigen y las manifestaciones rupestres geométricas.',
    studentFriendlyTitle: 'Cueva Pintada de Gáldar',
    studentFriendlySummary:
      'Un antiguo poblado excavado y protegido donde se pueden ver casas indígenas y una cámara decorada con triángulos y cuadrados pintados.',
  },
  {
    id: 'bib-muna',
    category: 'museos_repositorios',
    authors: 'MUNA — Museos de Tenerife',
    year: 's. f.',
    title:
      'Museo de Naturaleza y Arqueología (MUNA): Arqueología guanche y ciencias naturales de Canarias',
    apaCitation:
      'Organismo Autónomo de Museos y Centros del Cabildo de Tenerife. (s. f.). Museo de Naturaleza y Arqueología (MUNA). Museos de Tenerife.',
    url: 'https://www.museosdetenerife.org/',
    urlLabel: 'Portal Museos de Tenerife',
    usedInWorkshops: ['Taller 1', 'Taller 3', 'Fototeca (FIG. 06)'],
    didacticNote:
      'Museo de referencia en arqueología guanche (Tenerife), vulcanología y biodiversidad del archipiélago.',
    studentFriendlyTitle: 'MUNA · Museo de Naturaleza y Arqueología (Tenerife)',
    studentFriendlySummary:
      'Reúne piezas de la cultura guanche y explica cómo se formaron los volcanes, la flora y la fauna de las Islas Canarias.',
  },
  {
    id: 'bib-antonio-padron',
    category: 'museos_repositorios',
    authors: 'Casa-Museo Antonio Padrón',
    year: 's. f.',
    title:
      'Casa-Museo Antonio Padrón · Centro de Arte Indigenista (Gáldar)',
    apaCitation:
      'Cabildo de Gran Canaria. (s. f.). Casa-Museo Antonio Padrón · Centro de Arte Indigenista. Red de Museos Insulares de Gran Canaria.',
    url: 'https://antoniopadron.grancanaria.com/',
    urlLabel: 'Portal Casa-Museo Antonio Padrón',
    usedInWorkshops: ['Taller 6', 'Exposición final', 'Fototeca (FIG. 14)'],
    didacticNote:
      'Espacio artístico de referencia para el Taller 6 y la exposición escolar de siluetas de identidad canaria.',
    studentFriendlyTitle: 'Casa-Museo Antonio Padrón (Gáldar)',
    studentFriendlySummary:
      'La casa y taller del pintor Antonio Padrón, que inspiró nuestros murales de identidad canaria llenos de colores de la tierra y del mar.',
  },
  {
    id: 'bib-mdc-ulpgc',
    category: 'museos_repositorios',
    authors: 'Biblioteca Universitaria · ULPGC',
    year: 's. f.',
    title: 'Memoria Digital de Canarias (mdC)',
    apaCitation:
      'Universidad de Las Palmas de Gran Canaria (ULPGC). (s. f.). Memoria Digital de Canarias (mdC): Portal de patrimonio documental canario. Biblioteca Universitaria de la ULPGC.',
    url: 'https://mdc.ulpgc.es/',
    urlLabel: 'Acceder a mdC · ULPGC',
    usedInWorkshops: ['Taller 3', 'Taller 5', 'Fototeca (FIG. 10, 11)'],
    didacticNote:
      'Repositorio digital abierto de libros, mapas, grabados, prensa histórica y grabaciones sonoras sobre Canarias.',
    studentFriendlyTitle: 'Memoria Digital de Canarias (Universidad de Las Palmas)',
    studentFriendlySummary:
      'Una biblioteca gratuita en internet donde puedes ver mapas antiguos, libros históricos y audios de nuestra cultura.',
  },
  {
    id: 'bib-riull-ull',
    category: 'museos_repositorios',
    authors: 'Servicio de Biblioteca · ULL',
    year: 's. f.',
    title: 'Repositorio Institucional de la Universidad de La Laguna (RIULL)',
    apaCitation:
      'Universidad de La Laguna (ULL). (s. f.). Repositorio Institucional de la Universidad de La Laguna (RIULL). Servicio de Biblioteca de la ULL.',
    url: 'https://riull.ull.es/xmlui/',
    urlLabel: 'Acceder a RIULL · ULL',
    usedInWorkshops: ['Taller 3', 'Taller 5', 'Taller 6', 'Fototeca (FIG. 12, 13)'],
    didacticNote:
      'Repositorio académico de acceso abierto con tesis, estudios geográficos, botánicos, educativos y de patrimonio canario.',
    studentFriendlyTitle: 'Repositorio Científico de la Universidad de La Laguna (RIULL)',
    studentFriendlySummary:
      'Guarda investigaciones reales escritas por profesores y estudiantes universitarios sobre geografía, historia, naturaleza y educación en Canarias.',
  },
];
