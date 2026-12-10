import type {
  CanarianInstitutionInfo,
  ScientificImageRecord,
  ScientificThematicArea,
} from '../types';

export interface ThematicAreaInfo {
  id: ScientificThematicArea;
  label: string;
  shortLabel: string;
  description: string;
}

export const SCIENTIFIC_THEMATIC_AREAS: ThematicAreaInfo[] = [
  {
    id: 'arqueologia',
    label: 'Arqueología y cultura prehispánica',
    shortLabel: 'Arqueología',
    description: 'Pintaderas, ídolos, cerámica sin torno, graneros colectivos y yacimientos.',
  },
  {
    id: 'fotografia_historica',
    label: 'Fotografía y cartografía histórica (ss. XVI–XX)',
    shortLabel: 'Fotografía histórica',
    description: 'Retratos, paisajes urbanos, puertos y mapas antiguos para el contraste ayer/hoy.',
  },
  {
    id: 'oficios_etnografia',
    label: 'Oficios, artesanía y alimentación',
    shortLabel: 'Oficios y etnografía',
    description: 'Alfarería tradicional, cestería, gofio y vida cotidiana en medianías y costa.',
  },
  {
    id: 'agua_territorio',
    label: 'Agua, molinos y territorio',
    shortLabel: 'Agua y territorio',
    description: 'Patrimonio hidráulico, molinos de agua y viento, bancales y flora insular.',
  },
  {
    id: 'oralidad_arte',
    label: 'Oralidad, fiestas e imaginario',
    shortLabel: 'Oralidad y arte',
    description: 'Parrandas, timple, romerías, carnavales históricos y arte indigenista canario.',
  },
];

export function getThematicAreaLabel(area?: ScientificThematicArea): string {
  if (!area) return 'Patrimonio documental insular';
  return (
    SCIENTIFIC_THEMATIC_AREAS.find((t) => t.id === area)?.label ||
    'Patrimonio documental insular'
  );
}

export function buildApaImageCitation(item: ScientificImageRecord): string {
  const author = item.authorCredit?.trim() || item.institutionName;
  const yearMatch = item.dating?.match(/\b(1[4-9]\d{2}|20\d{2})\b/);
  const year = yearMatch ? yearMatch[1] : 's. f.';
  const sourceNote =
    item.sourceRelation === 'coleccion_directa'
      ? `${item.institutionName}${item.accessionRef ? ` (${item.accessionRef})` : ''}`
      : `${item.photographicSource || 'Archivo abierto'}; en diálogo con ${item.institutionName}`;
  const url = item.wikimediaPageUrl || item.catalogUrl || '';
  return `${author}. (${year}). ${item.title} [Fotografía documental]. ${sourceNote}.${url ? ` ${url}` : ''}`;
}

export const CANARIAN_INSTITUTIONS: CanarianInstitutionInfo[] = [
  {
    id: 'museo_canario',
    shortName: 'El Museo Canario',
    fullName: 'El Museo Canario (Sociedad Científica, Vegueta)',
    islandScope: 'Gran Canaria · Las Palmas de Gran Canaria',
    focus:
      'Arqueología prehispánica, cerámica, pintaderas, ídolos, hemeroteca y archivo documental de Canarias',
    portalLabel: 'Catálogo de El Museo Canario',
    portalUrl: 'https://www.elmuseocanario.com/',
    secondaryPortalLabel: 'Archivo y Biblioteca EMC',
    secondaryPortalUrl: 'https://www.elmuseocanario.com/centro-de-documentacion/',
  },
  {
    id: 'fedac',
    shortName: 'FEDAC',
    fullName: 'Fundación para la Etnografía y el Desarrollo de la Artesanía Canaria',
    islandScope: 'Gran Canaria · Cabildo de Gran Canaria',
    focus:
      'Archivo de Fotografía Histórica de Canarias, Carta Etnográfica (molinos, agua, arquitectura) y oficios artesanales vivos',
    portalLabel: 'Archivo Fotográfico FEDAC',
    portalUrl: 'https://www.fotosantiguascanarias.info/',
    secondaryPortalLabel: 'Carta Etnográfica FEDAC',
    secondaryPortalUrl: 'https://cartaetnograficagc.org/',
  },
  {
    id: 'cueva_pintada',
    shortName: 'Cueva Pintada',
    fullName: 'Museo y Parque Arqueológico Cueva Pintada (Cabildo de Gran Canaria)',
    islandScope: 'Gran Canaria · Gáldar',
    focus: 'Yacimiento prehispánico, arte rupestre geométrico y poblado antiguo de Agáldar',
    portalLabel: 'Portal de Cueva Pintada',
    portalUrl: 'https://cuevapintada.grancanaria.com/',
  },
  {
    id: 'muna',
    shortName: 'MUNA',
    fullName: 'Museo de Naturaleza y Arqueología (Museos de Tenerife)',
    islandScope: 'Tenerife · Santa Cruz de Tenerife',
    focus:
      'Cultura material guanche, ciencias naturales de la Macaronesia y patrimonio arqueológico',
    portalLabel: 'Museos de Tenerife · MUNA',
    portalUrl: 'https://www.museosdetenerife.org/',
  },
  {
    id: 'ulpgc_mdc',
    shortName: 'ULPGC · mdC',
    fullName: 'Universidad de Las Palmas de Gran Canaria · Memoria Digital de Canarias',
    islandScope: 'Archipiélago · Biblioteca ULPGC',
    focus:
      'Cartografía histórica, fotografía, fondos sonoros, prensa (Jable) y patrimonio documental canario',
    portalLabel: 'Memoria Digital de Canarias (mdC)',
    portalUrl: 'https://mdc.ulpgc.es/',
  },
  {
    id: 'ull_riull',
    shortName: 'ULL · RIULL',
    fullName: 'Universidad de La Laguna · Repositorio Institucional en Acceso Abierto',
    islandScope: 'Archipiélago · Biblioteca ULL',
    focus:
      'Investigación arqueológica, botánica macaronésica, lingüística, folclore y patrimonio canario',
    portalLabel: 'Repositorio RIULL (ULL)',
    portalUrl: 'https://riull.ull.es/xmlui/',
  },
  {
    id: 'antonio_padron',
    shortName: 'Casa-Museo Antonio Padrón',
    fullName: 'Casa-Museo Antonio Padrón · Centro de Arte Indigenista',
    islandScope: 'Gran Canaria · Gáldar',
    focus: 'Arte indigenista canario, imaginario plástico insular y mediación cultural educativa',
    portalLabel: 'Casa-Museo Antonio Padrón',
    portalUrl: 'https://antoniopadron.grancanaria.com/',
  },
];

function commonsThumb(filename: string): string {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=960`;
}

function commonsPage(filename: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(filename)}`;
}

export const SCIENTIFIC_ARCHIVE_ITEMS: ScientificImageRecord[] = [
  {
    id: 'arch_mc_pintadera',
    figureCode: 'FIG. 01',
    title: 'Pintadera aborigen de barro cocido y su huella',
    institutionId: 'museo_canario',
    institutionName: 'El Museo Canario',
    photographicSource: 'Wikimedia Commons · Carlos Teixidor Cadenas (CC BY-SA 4.0)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'arqueologia',
    archivalFund: 'Fondo de Arqueología · Colección Permanente «Miradas a los antiguos canarios»',
    materialTechnique: 'Arcilla cocida modelada a mano y tallada con motivos geométricos en relieve',
    collectionName: 'Fondo de Arqueología · Colección prehispánica de Gran Canaria',
    accessionRef: 'EMC · Sala de sellos y pintaderas',
    island: 'Gran Canaria',
    locality: 'Las Palmas de Gran Canaria (Vegueta)',
    dating: 'Época prehispánica (ss. IV–XV)',
    sourceType: 'fotografia_documental',
    authorCredit: 'Carlos Teixidor Cadenas · Wikimedia Commons (pieza en El Museo Canario)',
    license: 'CC BY-SA 4.0 (Wikimedia Commons)',
    imageUrl: commonsThumb(
      'Pintadera_aborigen,_Museo_Canario,_Las_Palmas_de_Gran_Canaria,_España.jpg'
    ),
    wikimediaPageUrl: commonsPage(
      'Pintadera_aborigen,_Museo_Canario,_Las_Palmas_de_Gran_Canaria,_España.jpg'
    ),
    catalogUrl: 'https://www.elmuseocanario.com/',
    activityIds: ['act1', 'act2'],
    studentCaption:
      'Sello antiguo de barro cocido con dibujo geométrico y la marca que deja al estamparlo en arcilla.',
    studentConnection:
      'Ayuda a comprobar cómo eran las piezas reales como la pintadera de la cuadrícula B1 y cómo los símbolos identifican a un grupo.',
    scientificContext:
      'Las pintaderas son sellos de terracota exclusivos del ámbito prehispánico de Gran Canaria, interpretados por la investigación arqueológica como marcas de propiedad colectiva en graneros (como el Cenobio de Valerón) o instrumentos de estampación corporal y textil.',
  },
  {
    id: 'arch_mc_idolo',
    figureCode: 'FIG. 02',
    title: 'Ídolo antropomorfo de los antiguos canarios (El Museo Canario)',
    institutionId: 'museo_canario',
    institutionName: 'El Museo Canario',
    photographicSource: 'Wikimedia Commons · Fotografía de sala en El Museo Canario (CC BY-SA)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'arqueologia',
    archivalFund: 'Fondo de Arqueología · Manifestaciones simbólicas y plástica prehispánica',
    materialTechnique: 'Terracota modelada a mano y bruñida con engobe rojizo',
    collectionName: 'Fondo de Arqueología · Manifestaciones simbólicas de los antiguos canarios',
    accessionRef: 'EMC · Colección de ídolos de terracota (Gran Canaria)',
    island: 'Gran Canaria',
    locality: 'Las Palmas de Gran Canaria',
    dating: 'Época prehispánica',
    sourceType: 'fotografia_documental',
    authorCredit: 'Wikimedia Commons · Registro museográfico en El Museo Canario',
    license: 'Licencia libre Wikimedia Commons (CC BY-SA)',
    imageUrl: commonsThumb('Idolo_guanche_Museo_Canario.jpg'),
    wikimediaPageUrl: commonsPage('Idolo_guanche_Museo_Canario.jpg'),
    catalogUrl: 'https://www.elmuseocanario.com/',
    activityIds: ['act1', 'act6'],
    studentCaption:
      'Figura de barro moldeada a mano por los antiguos canarios de Gran Canaria, conservada en El Museo Canario.',
    studentConnection:
      'Muestra el valor irrepetible del patrimonio arqueológico que defendemos ante la constructora y amplía nuestra visión de Canarias.',
    scientificContext:
      'Estatuilla antropomorfa de terracota bruñida propia de los antiguos canarios de Gran Canaria (el archivo de Wikimedia Commons conserva la denominación popular «guanche» en su nombre de fichero, pero en arqueología el término «guanche» corresponde específicamente a Tenerife). Estudiada en El Museo Canario y en investigaciones de la ULPGC y la ULL, evidencia la complejidad simbólica y el dominio técnico de la alfarería sin torno.',
  },
  {
    id: 'arch_cp_camara',
    figureCode: 'FIG. 03',
    title: 'Cámara geométrica policromada de la Cueva Pintada',
    institutionId: 'cueva_pintada',
    institutionName: 'Museo y Parque Arqueológico Cueva Pintada',
    photographicSource: 'Wikimedia Commons · Fotografía documental in situ en Gáldar (CC BY-SA)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'arqueologia',
    archivalFund: 'Yacimiento arqueológico de Agáldar · Cabildo de Gran Canaria',
    materialTechnique: 'Pintura mural mineral (almagre, cal y carbón) sobre mortero en toba volcánica',
    collectionName: 'Yacimiento de Agáldar · Cabildo de Gran Canaria',
    accessionRef: 'MPACP · Cámara pintada (Gáldar)',
    island: 'Gran Canaria',
    locality: 'Gáldar',
    dating: 'Siglos VI–XV (fase prehispánica)',
    sourceType: 'fotografia_documental',
    authorCredit: 'Wikimedia Commons · Fotografía documental de la Cueva Pintada de Gáldar',
    license: 'Licencia libre Wikimedia Commons (CC BY-SA)',
    imageUrl: commonsThumb('Cueva_pintada_grancanaria.jpg'),
    wikimediaPageUrl: commonsPage('Cueva_pintada_grancanaria.jpg'),
    catalogUrl: 'https://cuevapintada.grancanaria.com/',
    activityIds: ['act1', 'act6'],
    studentCaption:
      'Paredes excavadas en roca volcánica y decoradas con triángulos y cuadrados rojos, blancos y negros en Gáldar.',
    studentConnection:
      'Es el museo real donde, en la Actividad 1, se coloca la placa conmemorativa tras lograr proteger el yacimiento.',
    scientificContext:
      'Ejemplo paradigmático de conservación preventiva y musealización in situ en Canarias. La pintura mural sobre mortero de arcilla utiliza pigmentos minerales (almagre, cal y carbón) en un friso geométrico vinculado posiblemente a cómputos calendáricos o simbólicos.',
  },
  {
    id: 'arch_cp_excavacion',
    figureCode: 'FIG. 04',
    title: 'Excavación arqueológica del poblado prehispánico de Cueva Pintada',
    institutionId: 'cueva_pintada',
    institutionName: 'Museo y Parque Arqueológico Cueva Pintada',
    photographicSource: 'Wikimedia Commons · Wolfgang Sauber (CC BY-SA)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'arqueologia',
    archivalFund: 'Parque Arqueológico Cueva Pintada · Sector de hábitat',
    materialTechnique: 'Arquitectura doméstica en mampostería de piedra seca y enlucido de tierra',
    collectionName: 'Parque Arqueológico · Estructuras habitacionales de piedra seca',
    accessionRef: 'MPACP · Sector excavado del poblado',
    island: 'Gran Canaria',
    locality: 'Gáldar',
    dating: 'Época prehispánica y transición s. XVI',
    sourceType: 'fotografia_documental',
    authorCredit: 'Wolfgang Sauber · Wikimedia Commons',
    license: 'CC BY-SA 3.0 / 4.0 (Wikimedia Commons)',
    imageUrl: commonsThumb('Gáldar_Cueva_Pintada_-_Ausgrabung_1c.jpg'),
    wikimediaPageUrl: commonsPage('Gáldar_Cueva_Pintada_-_Ausgrabung_1c.jpg'),
    catalogUrl: 'https://cuevapintada.grancanaria.com/',
    activityIds: ['act1', 'act3'],
    studentCaption:
      'Casas de piedra seca descubiertas bajo el suelo tras años de excavación científica en el centro de Gáldar.',
    studentConnection:
      'Permite ver cómo trabajan los equipos de arqueología reales y cómo convivieron distintas etapas históricas en un mismo lugar.',
    scientificContext:
      'La estratigrafía de Cueva Pintada documenta tanto viviendas indígenas de planta cruciforme como la superposición de niveles del siglo XVI tras la conquista, ilustrando el concepto de Canarias como crisol cultural trabajado en las Actividades 1 y 3.',
  },
  {
    id: 'arch_cp_vitrinas',
    figureCode: 'FIG. 05',
    title: 'Cultura material y cerámica excavada en Cueva Pintada',
    institutionId: 'cueva_pintada',
    institutionName: 'Museo y Parque Arqueológico Cueva Pintada',
    photographicSource: 'Wikimedia Commons · Wolfgang Sauber (CC BY-SA)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'oficios_etnografia',
    archivalFund: 'Exposición Permanente · Ajuar doméstico de Agáldar',
    materialTechnique: 'Cerámica modelada a urdido sin torno e industria lítica en basalto',
    collectionName: 'Exposición permanente · Ajuar doméstico y cerámica aborigen',
    accessionRef: 'MPACP · Sala de cultura material',
    island: 'Gran Canaria',
    locality: 'Gáldar',
    dating: 'Época prehispánica',
    sourceType: 'fotografia_documental',
    authorCredit: 'Wolfgang Sauber · Wikimedia Commons',
    license: 'CC BY-SA 3.0 / 4.0 (Wikimedia Commons)',
    imageUrl: commonsThumb('Gáldar_Cueva_Pintada_-_Ausstellung_1.jpg'),
    wikimediaPageUrl: commonsPage('Gáldar_Cueva_Pintada_-_Ausstellung_1.jpg'),
    catalogUrl: 'https://cuevapintada.grancanaria.com/',
    activityIds: ['act1', 'act4'],
    studentCaption:
      'Vasijas de barro y objetos de la vida diaria recuperados en la excavación y expuestos en el museo.',
    studentConnection:
      'Nos muestra cómo los recipientes cotidianos (como el gánigo de barro del legado del aula) cuentan la historia de quienes los hicieron.',
    scientificContext:
      'El análisis funcional de las cerámicas domésticas y útiles de piedra hallados en contexto estratigráfico permite reconstruir la alimentación, el almacenamiento y los oficios manuales en las sociedades insulares.',
  },
  {
    id: 'arch_muna_sede',
    figureCode: 'FIG. 06',
    title: 'MUNA · Museo de Naturaleza y Arqueología (Antiguo Hospital Civil)',
    institutionId: 'muna',
    institutionName: 'MUNA · Museos de Tenerife',
    photographicSource: 'Wikimedia Commons · Diego Delso (CC BY-SA 3.0)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'arqueologia',
    archivalFund: 'Museos de Tenerife · Arqueología Guanche y Ciencias Naturales',
    materialTechnique: 'Arquitectura neoclásica canaria (cantería volcánica y carpintería de tea)',
    collectionName: 'Sede museográfica · Colecciones de Arqueología Guanche y Ciencias Naturales',
    accessionRef: 'MUNA · Cabildo de Tenerife',
    island: 'Tenerife',
    locality: 'Santa Cruz de Tenerife',
    dating: 'Edificio s. XVIII · Colecciones prehispánicas e historia natural',
    sourceType: 'fotografia_documental',
    authorCredit: 'Diego Delso · Wikimedia Commons',
    license: 'CC BY-SA 3.0 (Wikimedia Commons)',
    imageUrl: commonsThumb(
      'Museo_de_la_Naturaleza_y_el_Hombre,_Santa_Cruz_de_Tenerife,_España,_2012-12-15,_DD_01.jpg'
    ),
    wikimediaPageUrl: commonsPage(
      'Museo_de_la_Naturaleza_y_el_Hombre,_Santa_Cruz_de_Tenerife,_España,_2012-12-15,_DD_01.jpg'
    ),
    catalogUrl: 'https://www.museosdetenerife.org/',
    activityIds: ['act1', 'act3'],
    studentCaption:
      'Museo de Tenerife que conserva piezas guanches (cerámica, molinos de basalto y restos de la vida costera) y naturaleza de las islas.',
    studentConnection:
      'Conecta el trabajo de arqueología con Tenerife, la isla de origen del niño guanche Benamer en el Mapa Histórico.',
    scientificContext:
      'El MUNA (Organismo Autónomo de Museos y Centros del Cabildo de Tenerife) alberga la mayor colección mundial de cultura material guanche y fondos de biología y geología macaronésica, siendo referente interinsular junto a El Museo Canario.',
  },
  {
    id: 'arch_fedac_alfareria',
    figureCode: 'FIG. 07',
    title: 'Alfarería tradicional sin torno del Centro Locero de La Atalaya',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Carta Etnográfica y Artesanía',
    photographicSource: 'Wikimedia Commons · Documentación etnográfica en acceso abierto (CC BY-SA)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'oficios_etnografia',
    archivalFund: 'Carta Etnográfica de Gran Canaria · Oficios Artesanales (FEDAC)',
    materialTechnique: 'Barro local urdido a mano sin torno, raspado y bruñido con callao',
    collectionName: 'Oficios artesanales tradicionales de Gran Canaria (referencia Carta Etnográfica)',
    accessionRef: 'FEDAC · Etnografía artesanal · Santa Brígida',
    island: 'Gran Canaria',
    locality: 'La Atalaya de Santa Brígida',
    dating: 'Tradición artesanal viva (documentación contemporánea)',
    sourceType: 'fotografia_documental',
    authorCredit: 'Wikimedia Commons · Documentación etnográfica en La Atalaya',
    license: 'Licencia libre Wikimedia Commons (CC BY-SA)',
    imageUrl: commonsThumb('Centro_Locero2_La_Atalaya_Canarias.jpg'),
    wikimediaPageUrl: commonsPage('Centro_Locero2_La_Atalaya_Canarias.jpg'),
    catalogUrl: 'https://cartaetnograficagc.org/',
    activityIds: ['act1', 'act4'],
    studentCaption:
      'Piezas de barro hechas a mano sin torno siguiendo técnicas heredadas de generación en generación en Gran Canaria.',
    studentConnection:
      'Al igual que la cestería de caña del Taller 4, demuestra que los oficios antiguos siguen vivos cuando los aprendemos y usamos hoy.',
    scientificContext:
      'La locería tradicional de La Atalaya conserva técnicas de urdido a mano, raspado y bruñido con callao en continuidad con la tradición aborigen. La Carta Etnográfica de la FEDAC documenta tanto la alfarería como la cestería de caña, palma y junco en Gran Canaria.',
  },
  {
    id: 'arch_fedac_bancales_1900',
    figureCode: 'FIG. 08',
    title: 'Bancales y paisaje agrario de medianías en Las Lagunetas (c. 1900)',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Archivo de Fotografía Histórica',
    photographicSource: 'Wikimedia Commons · Fotografía histórica en dominio público (PD-old)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'agua_territorio',
    archivalFund: 'Archivo de Fotografía Histórica de Canarias (FEDAC) · Paisaje agrario',
    materialTechnique: 'Positivo fotográfico histórico digitalizado (copia de época, c. 1900)',
    collectionName: 'Fotografía histórica de Gran Canaria (en diálogo con fondos FEDAC)',
    accessionRef: 'Archivo histórico · Vega de San Mateo, c. 1900',
    island: 'Gran Canaria',
    locality: 'Las Lagunetas (Vega de San Mateo)',
    dating: 'c. 1900',
    sourceType: 'fotografia_documental',
    authorCredit: 'Autor desconocido (1900) · Dominio público vía Wikimedia Commons',
    license: 'Dominio público (PD-old)',
    imageUrl: commonsThumb('Las_lagunetas_san_mateo_1900_desconocido_gran_canaria.jpg'),
    wikimediaPageUrl: commonsPage('Las_lagunetas_san_mateo_1900_desconocido_gran_canaria.jpg'),
    catalogUrl: 'https://www.fotosantiguascanarias.info/',
    activityIds: ['act1', 'act2', 'act4'],
    studentCaption:
      'Fotografía antigua de hace más de cien años mostrando bancales de piedra seca y cultivos en las medianías de Gran Canaria.',
    studentConnection:
      'Ayuda a imaginar cómo era la vida de nuestros bisabuelos y por qué los cestos de caña y los muros de piedra seca eran tan útiles.',
    scientificContext:
      'La fotografía histórica de finales del siglo XIX y principios del XX —cuyo mayor archivo público insular custodia la FEDAC— constituye una fuente primaria para trabajar la memoria intergeneracional (Act. 2), los muros de piedra seca (Act. 1) y los usos agrarios de la cestería (Act. 4).',
  },
  {
    id: 'arch_fedac_guia_1900',
    figureCode: 'FIG. 09',
    title: 'Retrato etnográfico rural en las inmediaciones de Guía y Gáldar (1900)',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Archivo de Fotografía Histórica',
    photographicSource: 'Wikimedia Commons · Alice Carter Cook, 1900 (Dominio público)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'fotografia_historica',
    archivalFund: 'Archivo de Fotografía Histórica de Canarias (FEDAC) · Etnografía y vida rural',
    materialTechnique: 'Fotografía etnográfica histórica sobre soporte de impresión (1900)',
    collectionName: 'Memoria fotográfica intergeneracional y vida cotidiana rural',
    accessionRef: 'Alice Carter Cook (1900) · Dominio público',
    island: 'Gran Canaria',
    locality: 'Comarca de Guía / Gáldar',
    dating: '1900',
    sourceType: 'fotografia_documental',
    authorCredit: 'Alice Carter Cook (1900) · Dominio público vía Wikimedia Commons',
    license: 'Dominio público (PD-US / PD-old)',
    imageUrl: commonsThumb('A_peasant_in_the_vicinity_of_Guia,_Grand_Canary.jpg'),
    wikimediaPageUrl: commonsPage('A_peasant_in_the_vicinity_of_Guia,_Grand_Canary.jpg'),
    catalogUrl: 'https://www.fotosantiguascanarias.info/',
    activityIds: ['act2', 'act3', 'act4'],
    studentCaption:
      'Fotografía tomada en 1900 en el norte de Gran Canaria que muestra la vestimenta y la vida cotidiana del campo canario.',
    studentConnection:
      'Sirve de inspiración para las entrevistas familiares del Taller 2 sobre cómo vivían las personas mayores hace décadas.',
    scientificContext:
      'Publicada en 1900 en el estudio etnográfico de Alice Carter Cook sobre las Islas Canarias, esta fotografía de dominio público permite trabajar la comparación «ayer y hoy» y la empatía hacia las historias rurales y de medianías (Actividades 2 y 3).',
  },
  {
    id: 'arch_ulpgc_torriani',
    figureCode: 'FIG. 10',
    title: 'Lámina histórica de Leonardo Torriani sobre Canarias (1590)',
    institutionId: 'ulpgc_mdc',
    institutionName: 'ULPGC · Memoria Digital de Canarias (mdC)',
    photographicSource: 'Wikimedia Commons · Reproducción de manuscrito de 1590 (PD-Art)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'fotografia_historica',
    archivalFund: 'Memoria Digital de Canarias (mdC) · Fuentes etnohistóricas y cartográficas',
    materialTechnique: 'Dibujo a tinta y aguada sobre papel (códice manuscrito de 1590)',
    collectionName: 'Fondos patrimoniales y fuentes etnohistóricas del siglo XVI',
    accessionRef: 'Torriani (1590) · Referencia documental mdC-ULPGC',
    island: 'Archipiélago Canario',
    locality: 'Gran Canaria / Canarias',
    dating: '1590',
    sourceType: 'fotografia_documental',
    authorCredit: 'Leonardo Torriani (1590) · Dominio público vía Wikimedia Commons',
    license: 'Dominio público (PD-Art)',
    imageUrl: commonsThumb('Canarios_Torriani_1590.jpg'),
    wikimediaPageUrl: commonsPage('Canarios_Torriani_1590.jpg'),
    catalogUrl: 'https://mdc.ulpgc.es/',
    activityIds: ['act3'],
    studentCaption:
      'Dibujo histórico realizado en 1590 por el ingeniero italiano Leonardo Torriani cuando visitó las Islas Canarias.',
    studentConnection:
      'Nos ayuda a situar la etapa de conquista y encuentro cultural del siglo XVI en nuestro Macro Mapa-Mundi.',
    scientificContext:
      'El manuscrito «Descrittione et historia del regno de l’isole Canarie» (1590) de Leonardo Torriani es una fuente etnohistórica y cartográfica de referencia, ampliamente digitalizada y estudiada en la Memoria Digital de Canarias (mdC) de la Biblioteca Universitaria de la ULPGC.',
  },
  {
    id: 'arch_ulpgc_timple',
    figureCode: 'FIG. 11',
    title: 'Timple tradicional canario · Patrimonio musical y oralidad',
    institutionId: 'ulpgc_mdc',
    institutionName: 'ULPGC · Memoria Digital de Canarias (mdC)',
    photographicSource: 'Wikimedia Commons · Fotografía documental organológica (CC BY-SA)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'oralidad_arte',
    archivalFund: 'Memoria Digital de Canarias (mdC) · Patrimonio sonoro y música tradicional',
    materialTechnique: 'Instrumento cordófono artesanal de cinco cuerdas en madera resonante',
    collectionName: 'Patrimonio sonoro, parrandas y tradición oral canaria (mdC)',
    accessionRef: 'Organología tradicional canaria · Referencia mdC',
    island: 'Archipiélago Canario',
    locality: 'Islas Canarias',
    dating: 'Tradición musical insular (ss. XVIII–XXI)',
    sourceType: 'fotografia_documental',
    authorCredit: 'Wikimedia Commons · Fotografía de instrumento tradicional canario',
    license: 'Licencia libre Wikimedia Commons (CC BY-SA)',
    imageUrl: commonsThumb('Canary_Islands_Timple.jpg'),
    wikimediaPageUrl: commonsPage('Canary_Islands_Timple.jpg'),
    catalogUrl: 'https://mdc.ulpgc.es/',
    activityIds: ['act5'],
    studentCaption:
      'Instrumento de cuerda pequeño y tradicional de Canarias que suele acompañar las parrandas y los cantares populares.',
    studentConnection:
      'Los cantares octosílabos que inventamos con los cuatro dedos se cantan y transmiten en parrandas acompañadas por el timple.',
    scientificContext:
      'El timple constituye un marcador identitario de la música tradicional canaria, presente en isas, folías, malagueñas y décimas/cantares. La Memoria Digital de Canarias (ULPGC) conserva grabaciones y estudios musicológicos de acceso abierto para el profesorado.',
  },
  {
    id: 'arch_ull_drago',
    figureCode: 'FIG. 12',
    title: 'Drago Milenario (Dracaena draco) · Flora macaronésica',
    institutionId: 'ull_riull',
    institutionName: 'ULL · Repositorio Institucional (RIULL)',
    photographicSource: 'Wikimedia Commons · Fotografía botánica in situ en Icod (CC BY-SA)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'agua_territorio',
    archivalFund: 'RIULL · Estudios de Botánica y Ecología Macaronésica (ULL)',
    materialTechnique: 'Registro fotográfico botánico de especie endémica macaronésica',
    collectionName: 'Patrimonio botánico macaronésico e identidad natural (referencia ULL)',
    accessionRef: 'Taxón Dracaena draco · Icod de los Vinos',
    island: 'Tenerife',
    locality: 'Icod de los Vinos',
    dating: 'Monumento Natural · Ejemplar centenario',
    sourceType: 'fotografia_documental',
    authorCredit: 'Wikimedia Commons · Fotografía botánica de Dracaena draco',
    license: 'Licencia libre Wikimedia Commons (CC BY-SA)',
    imageUrl: commonsThumb(
      'Drago_milenario_de_Icod,_Dracaena_draco,_Tenerife,_Canarias,_España.jpg'
    ),
    wikimediaPageUrl: commonsPage(
      'Drago_milenario_de_Icod,_Dracaena_draco,_Tenerife,_Canarias,_España.jpg'
    ),
    catalogUrl: 'https://riull.ull.es/xmlui/',
    activityIds: ['act3', 'act6'],
    studentCaption:
      'El famoso Drago de Icod de los Vinos, una planta única de nuestras islas cuyas ramas se abren como un gran paraguas.',
    studentConnection:
      'Inspira el mural colectivo «La genealogía de nuestro Drago», donde cada rama sostiene la historia de un compañero o compañera.',
    scientificContext:
      'Dracaena draco es una especie emblemática de la región macaronésica estudiada extensamente por los departamentos de Botánica y Ecología de la Universidad de La Laguna (tesis y artículos en abierto en RIULL). A diferencia de los árboles dicotiledóneos, es una monocotiledónea arborescente sin anillos anuales de crecimiento.',
  },
  {
    id: 'arch_ull_campus',
    figureCode: 'FIG. 13',
    title: 'Edificio Central de la Universidad de La Laguna · Investigación insular',
    institutionId: 'ull_riull',
    institutionName: 'ULL · Repositorio Institucional (RIULL)',
    photographicSource: 'Wikimedia Commons · Fotografía arquitectónica de acceso abierto (CC BY-SA)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'oralidad_arte',
    archivalFund: 'RIULL · Investigaciones sobre literatura oral y patrimonio canario',
    materialTechnique: 'Arquitectura institucional universitaria (San Cristóbal de La Laguna)',
    collectionName: 'Patrimonio universitario y producción científica canaria en acceso abierto',
    accessionRef: 'ULL · Campus Central, San Cristóbal de La Laguna',
    island: 'Tenerife',
    locality: 'San Cristóbal de La Laguna',
    dating: 'Institución fundada en 1792 · Fotografía contemporánea',
    sourceType: 'fotografia_documental',
    authorCredit: 'Wikimedia Commons · Fotografía arquitectónica de la ULL',
    license: 'Licencia libre Wikimedia Commons (CC BY-SA)',
    imageUrl: commonsThumb('UniversityLaLaguna.JPG'),
    wikimediaPageUrl: commonsPage('UniversityLaLaguna.JPG'),
    catalogUrl: 'https://riull.ull.es/xmlui/',
    activityIds: ['act5', 'act6'],
    studentCaption:
      'Sede de la Universidad de La Laguna, donde investigadoras e investigadores estudian la historia, la lengua y la tradición oral de Canarias.',
    studentConnection:
      'Nos recuerda que los cantares, las palabras canarias y el cuidado del territorio también son temas de investigación científica.',
    scientificContext:
      'El Repositorio Institucional de la Universidad de La Laguna (RIULL) ofrece acceso abierto a trabajos de fin de grado, tesis doctorales e investigaciones sobre literatura oral canaria, arqueología, identidad cultural y didáctica de las ciencias sociales en Canarias.',
  },
  {
    id: 'arch_cmap_patio',
    figureCode: 'FIG. 14',
    title: 'Casa-Museo Antonio Padrón · Centro de Arte Indigenista',
    institutionId: 'antonio_padron',
    institutionName: 'Casa-Museo Antonio Padrón',
    photographicSource: 'Wikimedia Commons · Registro oficial Casa-Museo Antonio Padrón (CC BY-SA)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'oralidad_arte',
    archivalFund: 'Red de Museos del Cabildo de Gran Canaria · Arte indigenista',
    materialTechnique: 'Espacio museográfico y estudio pictórico de Antonio Padrón (Gáldar)',
    collectionName: 'Red de Museos del Cabildo de Gran Canaria · Arte indigenista canario',
    accessionRef: 'CMAP-005 · Gáldar',
    island: 'Gran Canaria',
    locality: 'Gáldar',
    dating: 'Colección museográfica contemporánea (obra s. XX)',
    sourceType: 'fotografia_documental',
    authorCredit: 'Casa-Museo Antonio Padrón · Wikimedia Commons',
    license: 'CC BY-SA (Wikimedia Commons)',
    imageUrl: commonsThumb('CMAP-005.jpg'),
    wikimediaPageUrl: commonsPage('CMAP-005.jpg'),
    catalogUrl: 'https://antoniopadron.grancanaria.com/',
    activityIds: ['act6'],
    studentCaption:
      'Museo de Gáldar dedicado al pintor canario Antonio Padrón, cuyas obras retratan el paisaje y la vida de las islas.',
    studentConnection:
      'Es el espacio real con el que colabora la clase en el Taller 6 para exponer las siluetas «Mi Canariedad Antes / Ahora».',
    scientificContext:
      'La Casa-Museo Antonio Padrón (Cabildo de Gran Canaria) conserva el estudio y la obra de uno de los principales exponentes del indigenismo pictórico canario, integrando la etnografía, la luz volcánica y la identidad popular en un discurso estético ideal para la Actividad 6.',
  },

  // =========================================================================
  // AMPLIACIÓN DE FONDOS: EL MUSEO CANARIO (FIG. 15 – FIG. 19)
  // =========================================================================
  {
    id: 'arch_mc_sede_vegueta',
    figureCode: 'FIG. 15',
    title: 'Sede histórica de El Museo Canario en Vegueta (fundado en 1879)',
    institutionId: 'museo_canario',
    institutionName: 'El Museo Canario',
    photographicSource: 'Wikimedia Commons · Alavisan (Dominio público)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'arqueologia',
    archivalFund: 'Sociedad Científica El Museo Canario · Sede histórica de Vegueta',
    materialTechnique: 'Arquitectura tradicional de Vegueta (calle Dr. Verneau, Las Palmas de Gran Canaria)',
    collectionName: 'Sede institucional · Salas de arqueología, biblioteca y hemeroteca',
    accessionRef: 'EMC · Calle Dr. Verneau, 2 (Vegueta)',
    island: 'Gran Canaria',
    locality: 'Las Palmas de Gran Canaria (Vegueta)',
    dating: 'Institución fundada en 1879 · Registro contemporáneo',
    sourceType: 'fotografia_documental',
    authorCredit: 'Alavisan · Wikimedia Commons (sede de El Museo Canario)',
    license: 'Dominio público (Wikimedia Commons)',
    imageUrl: commonsThumb('Museo_Canario.JPG'),
    wikimediaPageUrl: commonsPage('Museo_Canario.JPG'),
    catalogUrl: 'https://www.elmuseocanario.com/',
    activityIds: ['act1', 'act6'],
    studentCaption:
      'Edificio histórico en el barrio de Vegueta donde desde 1879 se guardan y estudian miles de piezas arqueológicas y documentos antiguos de Canarias.',
    studentConnection:
      'Nos muestra un museo real que protege el patrimonio de Gran Canaria, justo como hacemos nosotros al defender el yacimiento del Taller 1.',
    scientificContext:
      'Fundado en 1879 por el doctor Gregorio Chil y Naranjo junto a un grupo de intelectuales grancanarios, El Museo Canario es la sociedad científica y museística decana del archipiélago. Custodia la mayor colección arqueológica de los antiguos canarios de Gran Canaria, además de una biblioteca y hemeroteca esenciales para la historiografía insular.',
  },
  {
    id: 'arch_mc_idolo_tara',
    figureCode: 'FIG. 16',
    title: 'Ídolo de Tara · Terracota antropomorfa de Gran Canaria',
    institutionId: 'museo_canario',
    institutionName: 'El Museo Canario',
    photographicSource: 'Wikimedia Commons · Ángel M. Felicísimo (CC BY 2.0)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'arqueologia',
    archivalFund: 'Fondo de Arqueología · Sala de manifestaciones simbólicas (EMC)',
    materialTechnique: 'Terracota modelada a mano, engobada en almagre y bruñida (aprox. 27 cm)',
    collectionName: 'Colección Permanente · Plástica figurativa prehispánica de Gran Canaria',
    accessionRef: 'EMC · Ídolo de Tara (colección permanente)',
    island: 'Gran Canaria',
    locality: 'Las Palmas de Gran Canaria (procedencia asociada a Telde / Gran Canaria)',
    dating: 'Época prehispánica',
    sourceType: 'fotografia_documental',
    authorCredit: 'Ángel M. Felicísimo · Wikimedia Commons (pieza expuesta en El Museo Canario)',
    license: 'CC BY 2.0 (Wikimedia Commons)',
    imageUrl: commonsThumb('Ídolo_de_Tara_(39438764815).jpg'),
    wikimediaPageUrl: commonsPage('Ídolo_de_Tara_(39438764815).jpg'),
    catalogUrl: 'https://www.elmuseocanario.com/',
    activityIds: ['act1', 'act6'],
    studentCaption:
      'Famosa figura de barro cocido de unos 27 centímetros, modelada a mano hace siglos y considerada uno de los símbolos del arte prehispánico de Gran Canaria.',
    studentConnection:
      'Sirve para inspirar el Taller 6 («Mi Canariedad») y recordar que en Canarias hubo expresiones artísticas propias mucho antes del siglo XV.',
    scientificContext:
      'Conocida popularmente como «Ídolo de Tara», esta terracota antropomorfa de unos 27 cm de altura es una de las piezas más representativas de El Museo Canario. La investigación arqueológica la relaciona con cultos a la fertilidad y la abundancia agrícola, siendo además un referente iconográfico fundamental del indigenismo canario del siglo XX.',
  },
  {
    id: 'arch_mc_valeron',
    figureCode: 'FIG. 17',
    title: 'Cenobio de Valerón · Granero colectivo y uso de pintaderas',
    institutionId: 'museo_canario',
    institutionName: 'El Museo Canario',
    photographicSource: 'Wikimedia Commons · Guayafanta (CC BY-SA 4.0)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'arqueologia',
    archivalFund: 'Investigación arqueológica sobre graneros y pintaderas (EMC / Gran Canaria)',
    materialTechnique: 'Más de 300 silos excavados en toba volcánica porosa (arquitectura troglodita)',
    collectionName: 'Contexto territorial de las pintaderas y almacenamiento agrícola prehispánico',
    accessionRef: 'Referencia arqueológica · Santa María de Guía (en diálogo con fondos EMC)',
    island: 'Gran Canaria',
    locality: 'Santa María de Guía (Montaña del Gallego)',
    dating: 'Época prehispánica (siglos XI–XV)',
    sourceType: 'fotografia_documental',
    authorCredit: 'Guayafanta · Wikimedia Commons',
    license: 'CC BY-SA 4.0 (Wikimedia Commons)',
    imageUrl: commonsThumb('Cenobio_de_Valerón_(Gran_Canaria)_Vista_general.jpg'),
    wikimediaPageUrl: commonsPage('Cenobio_de_Valerón_(Gran_Canaria)_Vista_general.jpg'),
    catalogUrl: 'https://www.elmuseocanario.com/',
    activityIds: ['act1', 'act4'],
    studentCaption:
      'Granero colectivo con cientos de cuevas excavadas en la roca donde los antiguos canarios guardaban grano y semillas protegidos.',
    studentConnection:
      'Explica dónde se utilizaban las pintaderas de barro del Taller 1 y cómo se conservaban los alimentos antes de existir los envases de plástico (Taller 4).',
    scientificContext:
      'El Cenobio de Valerón constituye el mayor granero colectivo prehispánico de Canarias, con más de 300 silos excavados en toba volcánica. Su estudio arqueológico dialoga directamente con la colección de pintaderas y semillas carbonizadas de El Museo Canario, demostrando estrategias comunitarias de conservación y redistribución de excedentes.',
  },
  {
    id: 'arch_mc_fragmento_tara_2880',
    figureCode: 'FIG. 18',
    title: 'Fragmento de ídolo de terracota hallado en Tara (Telde, 1957)',
    institutionId: 'museo_canario',
    institutionName: 'El Museo Canario',
    photographicSource: 'Wikimedia Commons · Registro oficial de El Museo Canario (CC BY 3.0)',
    sourceRelation: 'coleccion_directa',
    thematicArea: 'arqueologia',
    archivalFund: 'Fondo de Arqueología · Registro de inventario 2880 (El Museo Canario)',
    materialTechnique: 'Arcilla cocida modelada a mano sin torno, con acabado alisado y bruñido',
    collectionName: 'Fondo de Arqueología · Excavaciones y hallazgos en Tara (Telde)',
    accessionRef: 'EMC · Inv. 2880 (hallado en Tara, 1957)',
    island: 'Gran Canaria',
    locality: 'Tara (Telde)',
    dating: 'Época prehispánica · Ingreso/hallazgo 1957',
    sourceType: 'fotografia_documental',
    authorCredit: 'El Museo Canario · Wikimedia Commons (archivo institucional)',
    license: 'CC BY 3.0 (El Museo Canario vía Wikimedia Commons)',
    imageUrl: commonsThumb('El_Museo_Canario_2880.jpg'),
    wikimediaPageUrl: commonsPage('El_Museo_Canario_2880.jpg'),
    catalogUrl: 'https://www.elmuseocanario.com/',
    activityIds: ['act1', 'act4'],
    studentCaption:
      'Fragmento arqueológico real de barro cocido encontrado en Tara (Telde) en 1957 y fotografiado directamente por El Museo Canario.',
    studentConnection:
      'Muestra cómo en una excavación real casi siempre aparecen fragmentos que hay que catalogar con número de inventario y estudiar con paciencia.',
    scientificContext:
      'Registro fotográfico publicado directamente por El Museo Canario bajo licencia abierta CC BY 3.0 (pieza de inventario 2880, hallada en el poblado de Tara, Telde, en 1957). Permite mostrar al alumnado de 6.º de Primaria qué es un número de inventario museográfico y cómo la arqueología reconstruye técnicas alfareras a partir de restos fragmentarios.',
  },
  {
    id: 'arch_mc_carta_bahia_1895',
    figureCode: 'FIG. 19',
    title: 'Carta náutica histórica de la Bahía de Las Palmas (1895 / ed. 1920)',
    institutionId: 'museo_canario',
    institutionName: 'El Museo Canario · Centro de Documentación',
    photographicSource: 'Wikimedia Commons · United Kingdom Hydrographic Office (Dominio público)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'fotografia_historica',
    archivalFund: 'Centro de Documentación, Cartoteca y Archivo Histórico (en diálogo con EMC)',
    materialTechnique: 'Grabado cartográfico náutico impreso (carta n.º 578, ed. 1895–1920)',
    collectionName: 'Cartografía histórica atlántica y documentación portuaria de Gran Canaria',
    accessionRef: 'Admiralty Chart No. 578 (1895–1920) · Referencia documental EMC',
    island: 'Gran Canaria',
    locality: 'Bahía de Las Palmas y La Isleta',
    dating: '1895 (edición actualizada en 1920)',
    sourceType: 'fotografia_documental',
    authorCredit: 'United Kingdom Hydrographic Office (1895–1920) · Dominio público',
    license: 'Dominio público (PD-old)',
    imageUrl: commonsThumb(
      'Admiralty_Chart_No_578_Las_Palmas_Bay,_Published_1895,_New_Edition_1920.jpg'
    ),
    wikimediaPageUrl: commonsPage(
      'Admiralty_Chart_No_578_Las_Palmas_Bay,_Published_1895,_New_Edition_1920.jpg'
    ),
    catalogUrl: 'https://www.elmuseocanario.com/centro-de-documentacion/',
    activityIds: ['act2', 'act3'],
    studentCaption:
      'Mapa náutico de hace más de cien años que dibuja con precisión la costa de Las Palmas, La Isleta y los muelles donde atracaban barcos de todo el mundo.',
    studentConnection:
      'Nos ayuda a leer mapas antiguos y a entender en el Taller 3 por qué los puertos canarios conectaron a nuestras familias con América, África y Europa.',
    scientificContext:
      'La cartografía histórica de finales del siglo XIX y principios del XX —estudiada en el Centro de Documentación y Hemeroteca de El Museo Canario— documenta el papel geoestratégico de Gran Canaria en las rutas marítimas atlánticas, complementando el trabajo con fuentes primarias de los Talleres 2 y 3.',
  },

  // =========================================================================
  // AMPLIACIÓN DE FONDOS: FEDAC · ARCHIVO FOTOGRÁFICO Y CARTA ETNOGRÁFICA (FIG. 20 – FIG. 26)
  // =========================================================================
  {
    id: 'arch_fedac_guiniguada_1890',
    figureCode: 'FIG. 20',
    title: 'Barranco del Guiniguada y Teatro Pérez Galdós (Luis Ojeda Pérez, 1890)',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Archivo de Fotografía Histórica',
    photographicSource: 'Wikimedia Commons · Luis Ojeda Pérez, 1890 (Dominio público)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'fotografia_historica',
    archivalFund: 'Archivo de Fotografía Histórica de Canarias (FEDAC) · Fotógrafos históricos s. XIX',
    materialTechnique: 'Fotografía histórica de finales del siglo XIX (copia en dominio público)',
    collectionName: 'Transformación urbana y paisaje histórico de Gran Canaria (1890)',
    accessionRef: 'Luis Ojeda Pérez (1890) · Referencia fondos históricos FEDAC',
    island: 'Gran Canaria',
    locality: 'Las Palmas de Gran Canaria (Vegueta / Triana)',
    dating: '1890',
    sourceType: 'fotografia_documental',
    authorCredit: 'Luis Ojeda Pérez (1890) · Dominio público vía Wikimedia Commons',
    license: 'Dominio público (PD-old)',
    imageUrl: commonsThumb(
      'Guiniguada_y_teatro_perez_galdos_desde_catedral_1890_luis_ojeda_perez_palmas_gran_canaria.jpg'
    ),
    wikimediaPageUrl: commonsPage(
      'Guiniguada_y_teatro_perez_galdos_desde_catedral_1890_luis_ojeda_perez_palmas_gran_canaria.jpg'
    ),
    catalogUrl: 'https://www.fotosantiguascanarias.info/',
    activityIds: ['act2', 'act3'],
    studentCaption:
      'Vista tomada en 1890 desde la torre de la Catedral mostrando el barranco del Guiniguada abierto y las antiguas casas entre Vegueta y Triana.',
    studentConnection:
      'Permite comparar cómo ha cambiado nuestra isla en más de 130 años y preparar preguntas para la entrevista familiar «Ayer y hoy» del Taller 2.',
    scientificContext:
      'Luis Ojeda Pérez fue uno de los pioneros de la fotografía documental en Canarias durante el último tercio del siglo XIX, ampliamente catalogado en el Archivo de Fotografía Histórica de la FEDAC. Esta panorámica permite analizar en clase los cambios urbanísticos, los puentes históricos y la relación de la ciudad con su barranco.',
  },
  {
    id: 'arch_fedac_puerto_luz_1920',
    figureCode: 'FIG. 21',
    title: 'Bahía de Las Isletas y Puerto de La Luz hacia 1920',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Archivo de Fotografía Histórica',
    photographicSource: 'Wikimedia Commons · Fotografía histórica de 1920 (Dominio público)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'fotografia_historica',
    archivalFund: 'Archivo de Fotografía Histórica de Canarias (FEDAC) · Puertos y migraciones',
    materialTechnique: 'Fotografía histórica en blanco y negro digitalizada (c. 1920)',
    collectionName: 'Memoria portuaria, comercio atlántico y emigración canaria (1920)',
    accessionRef: 'Fondo fotográfico histórico · Puerto de La Luz (1920)',
    island: 'Gran Canaria',
    locality: 'Las Palmas de Gran Canaria (Puerto de La Luz)',
    dating: '1920',
    sourceType: 'fotografia_documental',
    authorCredit: 'Autor desconocido (1920) · Dominio público vía Wikimedia Commons',
    license: 'Dominio público (PD-old)',
    imageUrl: commonsThumb('Bahia_puerto_luz_las_palmas_1920.jpg'),
    wikimediaPageUrl: commonsPage('Bahia_puerto_luz_las_palmas_1920.jpg'),
    catalogUrl: 'https://www.fotosantiguascanarias.info/',
    activityIds: ['act2', 'act3'],
    studentCaption:
      'Fotografía antigua del Puerto de La Luz en 1920 con barcos de vapor y veleros fondeados en la bahía de Las Palmas.',
    studentConnection:
      'Ilustra en el Taller 3 los viajes de ida y vuelta de miles de familias canarias que embarcaron hacia Cuba, Venezuela o Europa.',
    scientificContext:
      'A comienzos del siglo XX, el Puerto de La Luz se consolidó como escala carbonera, comercial y migratoria clave del Atlántico medio. Documentar visualmente estos muelles —tema central en el Archivo Fotográfico de la FEDAC— ayuda al alumnado a comprender Canarias como encrucijada tricontinental.',
  },
  {
    id: 'arch_fedac_carnaval_vegueta',
    figureCode: 'FIG. 22',
    title: 'Carnavales y sociabilidad popular en Vegueta (Raimundo Pou, 1900–1910)',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Archivo de Fotografía Histórica',
    photographicSource: 'Wikimedia Commons · Raimundo Pou, 1900–1910 (Dominio público)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'oralidad_arte',
    archivalFund: 'Archivo de Fotografía Histórica de Canarias (FEDAC) · Fiestas y costumbres',
    materialTechnique: 'Fotografía histórica en blanco y negro sobre placa de época (1900–1910)',
    collectionName: 'Fiestas populares, máscaras y tradición festiva urbana en Gran Canaria',
    accessionRef: 'Raimundo Pou (1900–1910) · Referencia fondos FEDAC',
    island: 'Gran Canaria',
    locality: 'Las Palmas de Gran Canaria (Vegueta)',
    dating: '1900–1910',
    sourceType: 'fotografia_documental',
    authorCredit: 'Raimundo Pou (1900–1910) · Dominio público vía Wikimedia Commons',
    license: 'Dominio público (PD-old)',
    imageUrl: commonsThumb('CARNAVALES_EN_VEGUETA_1900-1910_POU,_RAIMUNDO.jpg'),
    wikimediaPageUrl: commonsPage('CARNAVALES_EN_VEGUETA_1900-1910_POU,_RAIMUNDO.jpg'),
    catalogUrl: 'https://www.fotosantiguascanarias.info/',
    activityIds: ['act2', 'act5'],
    studentCaption:
      'Vecinos y vecinas celebrando el carnaval en las calles de Vegueta hace más de un siglo, entre disfraces, música y coplas.',
    studentConnection:
      'Conecta con el Taller 5 («Cantares») porque las fiestas populares y las calles han sido siempre el lugar donde nacen y se cantan los versos.',
    scientificContext:
      'Raimundo Pou retrató a comienzos del siglo XX la vida social y festiva de Gran Canaria, un patrimonio visual conservado y difundido por la FEDAC. La escena permite contextualizar cómo la poesía popular, las coplas satíricas y los cantares octosílabos formaban parte de la convivencia cotidiana.',
  },
  {
    id: 'arch_fedac_molino_firgas',
    figureCode: 'FIG. 23',
    title: 'Molino de agua tradicional de Firgas · Patrimonio hidráulico',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Carta Etnográfica de Gran Canaria',
    photographicSource: 'Wikimedia Commons · Alba Rodríguez (CC BY-SA 3.0 es)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'agua_territorio',
    archivalFund: 'Carta Etnográfica de Gran Canaria (FEDAC) · Sistemas hidráulicos y molinos',
    materialTechnique: 'Arquitectura hidráulica en cantería, acequia de conducción y muelas de piedra',
    collectionName: 'Patrimonio hidráulico y arquitectura rural de Gran Canaria (BIC)',
    accessionRef: 'Carta Etnográfica FEDAC · Molino de gofio de Firgas',
    island: 'Gran Canaria',
    locality: 'Firgas',
    dating: 'Origen siglo XVI · Rehabilitación patrimonial contemporánea',
    sourceType: 'fotografia_documental',
    authorCredit: 'Alba Rodríguez · Wikimedia Commons',
    license: 'CC BY-SA 3.0 es (Wikimedia Commons)',
    imageUrl: commonsThumb('Molino_de_Agua_en_Firgas,_Gran_Canaria..JPG'),
    wikimediaPageUrl: commonsPage('Molino_de_Agua_en_Firgas,_Gran_Canaria..JPG'),
    catalogUrl: 'https://cartaetnograficagc.org/',
    activityIds: ['act1', 'act4'],
    studentCaption:
      'Molino tradicional movido por la fuerza del agua de las acequias, usado durante siglos en Firgas para moler grano tostado y hacer gofio.',
    studentConnection:
      'Muestra cómo se aprovechaban el agua y los materiales naturales de la isla sin contaminar, inspirando las soluciones sostenibles del Taller 4.',
    scientificContext:
      'El Molino de Firgas (Bien de Interés Cultural) es uno de los hitos inventariados en la Carta Etnográfica de Gran Canaria de la FEDAC dentro de la cultura del agua. Permite explicar la ingeniería hidráulica tradicional (acequias, cantoneras y cubos de caída) y la continuidad histórica de la molienda del gofio.',
  },
  {
    id: 'arch_fedac_molino_mogan',
    figureCode: 'FIG. 24',
    title: 'Molino de viento tradicional de Mogán · Ingeniería eólica vernácula',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Carta Etnográfica de Gran Canaria',
    photographicSource: 'Wikimedia Commons · H. Zell (CC BY-SA 3.0)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'agua_territorio',
    archivalFund: 'Carta Etnográfica de Gran Canaria (FEDAC) · Arquitectura vernácula y molinos',
    materialTechnique: 'Torre cilíndrica de piedra y cal con cubierta cónica y aspas de madera y tela',
    collectionName: 'Molinos harineros de viento en el sur y oeste de Gran Canaria',
    accessionRef: 'Carta Etnográfica FEDAC · Molino Quemado de Mogán',
    island: 'Gran Canaria',
    locality: 'Mogán',
    dating: 'Siglo XIX · Registro etnográfico contemporáneo',
    sourceType: 'fotografia_documental',
    authorCredit: 'H. Zell · Wikimedia Commons',
    license: 'CC BY-SA 3.0 (Wikimedia Commons)',
    imageUrl: commonsThumb('Molino_de_Viento_-_Mogán_-_Gran_Canaria.jpg'),
    wikimediaPageUrl: commonsPage('Molino_de_Viento_-_Mogán_-_Gran_Canaria.jpg'),
    catalogUrl: 'https://cartaetnograficagc.org/',
    activityIds: ['act3', 'act4'],
    studentCaption:
      'Molino tradicional construido en piedra en Mogán cuyas aspas aprovechaban el viento para moler cereal en zonas donde había poca agua.',
    studentConnection:
      'Demuestra el ingenio sostenible de los pueblos canarios para adaptarse al clima seco del sur de la isla (Talleres 3 y 4).',
    scientificContext:
      'Catalogado por la Carta Etnográfica de la FEDAC como elemento señero del patrimonio etnológico del suroeste de Gran Canaria, el molino de viento de Mogán ilustra la adaptación tecnológica de la arquitectura popular a la aridez y a los vientos alisios, contrastando con los molinos de agua de la vertiente norte.',
  },
  {
    id: 'arch_fedac_gofio',
    figureCode: 'FIG. 25',
    title: 'Gofio tradicional canario · Patrimonio alimentario heredado',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Etnografía y Cultura Tradicional',
    photographicSource: 'Wikimedia Commons · TurCanary (CC BY-SA 3.0)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'oficios_etnografia',
    archivalFund: 'Etnografía de la alimentación y molinería tradicional (en diálogo con FEDAC)',
    materialTechnique: 'Cereal tostado (millo o trigo) molido a la piedra en molinos tradicionales',
    collectionName: 'Cultura alimentaria tradicional e identidad cotidiana de Canarias',
    accessionRef: 'Patrimonio alimentario canario · Referencia etnográfica FEDAC',
    island: 'Archipiélago Canario',
    locality: 'Gran Canaria / Canarias',
    dating: 'Tradición continua (raíz prehispánica – actualidad)',
    sourceType: 'fotografia_documental',
    authorCredit: 'TurCanary · Wikimedia Commons',
    license: 'CC BY-SA 3.0 (Wikimedia Commons)',
    imageUrl: commonsThumb('Gofio_Canarias.JPG'),
    wikimediaPageUrl: commonsPage('Gofio_Canarias.JPG'),
    catalogUrl: 'https://cartaetnograficagc.org/',
    activityIds: ['act2', 'act4'],
    studentCaption:
      'Harina de cereal tostado y molido a la piedra, alimento fundamental de Canarias desde los antiguos pobladores hasta nuestras cocinas de hoy.',
    studentConnection:
      'Suele aparecer en las recetas y recuerdos de abuelos y abuelas del Taller 2, y conecta directamente con los molinos y oficios del Taller 4.',
    scientificContext:
      'El gofio (elaborado originariamente con cebada y trigo por la población aborigen, y ampliado desde el siglo XVI con el millo llegado de América) sintetiza la historia cultural tricontinental de Canarias. Su producción artesanal en molinos de agua y viento forma parte esencial del inventario etnográfico de la FEDAC.',
  },
  {
    id: 'arch_fedac_romeria_tirajana',
    figureCode: 'FIG. 26',
    title: 'Romería de los Labradores de Santa Lucía de Tirajana · Patrimonio festivo',
    institutionId: 'fedac',
    institutionName: 'FEDAC · Etnografía y Tradiciones Populares',
    photographicSource: 'Wikimedia Commons · H. Zell (CC BY-SA 3.0)',
    sourceRelation: 'repositorio_referencia',
    thematicArea: 'oralidad_arte',
    archivalFund: 'Etnografía festiva, vestimenta tradicional y parrandas (en diálogo con FEDAC)',
    materialTechnique: 'Panel cerámico policromado conmemorativo de la Romería de los Labradores',
    collectionName: 'Romerías, vestimenta tradicional y folclore vivo de Gran Canaria',
    accessionRef: 'Etnografía festiva · Santa Lucía de Tirajana (referencia FEDAC)',
    island: 'Gran Canaria',
    locality: 'Santa Lucía de Tirajana',
    dating: 'Tradición festiva viva (registro contemporáneo)',
    sourceType: 'fotografia_documental',
    authorCredit: 'H. Zell · Wikimedia Commons',
    license: 'CC BY-SA 3.0 (Wikimedia Commons)',
    imageUrl: commonsThumb('Romeria_de_los_Labradores_-_Santa_Lucía_de_Tirajana.jpg'),
    wikimediaPageUrl: commonsPage('Romeria_de_los_Labradores_-_Santa_Lucía_de_Tirajana.jpg'),
    catalogUrl: 'https://www.fotosantiguascanarias.info/',
    activityIds: ['act5', 'act6'],
    studentCaption:
      'Mural cerámico en Santa Lucía de Tirajana que representa la Romería de los Labradores con vestimenta tradicional, carretas y parrandas.',
    studentConnection:
      'Muestra cómo los cantares (Taller 5), la artesanía y las celebraciones colectivas forman parte de nuestra canariedad viva (Taller 6).',
    scientificContext:
      'Las romerías y fiestas agrarias de Gran Canaria —cuya vestimenta tradicional y oficios asociados documenta y asesora la FEDAC— funcionan como espacios de transmisión intergeneracional de coplas, parrandas, música de timple e identidad comunitaria.',
  },
];
