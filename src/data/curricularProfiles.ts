import { AttitudinalGroup, SubjectId } from '../types/planning';

export interface CurricularSubjectProfile {
  pedagogicalFocus: string;
  positiveFactors: string[];
  obstacleFactors: string[];
  preferredStrategyIds: string[];
  monitoringTools: string[];
  oaRemedialHints: string[];
  attitudinalKeywords: string[];
  preferredAttitudinalGroup?: AttitudinalGroup;
}

const DEFAULT_PROFILE: CurricularSubjectProfile = {
  pedagogicalFocus: 'desarrollo de habilidades disciplinares y aplicación contextualizada de los OA',
  positiveFactors: [
    'la secuenciación progresiva de actividades por unidad didáctica',
    'la retroalimentación formativa oportuna durante las sesiones de aula',
    'el trabajo colaborativo entre pares y el monitoreo con tickets de salida',
    'la articulación de los aprendizajes con problemáticas cercanas de Villarrica',
  ],
  obstacleFactors: [
    'brechas heterogéneas en conocimientos previos y comprensión de consignas al inicio del año',
    'inasistencia intermitente en meses de invierno que fragmentó secuencias clave',
    'necesidad de mayor tiempo de consolidación práctica en habilidades de orden superior',
    'dificultades en hábitos de estudio autónomo y organización del tiempo',
  ],
  preferredStrategyIds: ['est-01', 'est-04', 'est-11', 'est-18', 'est-31', 'est-32', 'est-34', 'est-41'],
  monitoringTools: [
    'tickets de salida semanales y listas de cotejo por clase',
    'rúbricas analíticas de desempeño y evaluaciones formativas sin calificación punitiva',
    'portafolio de evidencias y análisis mensual por curso en reuniones UTP',
  ],
  oaRemedialHints: [
    'Reforzar mediante diagnóstico inicial de prerequisitos y modelamiento guiado en Unidad 0.',
    'Consolidar a través de práctica escalonada con retroalimentación descriptiva oportuna.',
    'Abordar con situaciones reales contextualizadas y verificación frecuente de logro.',
  ],
  attitudinalKeywords: ['rigor', 'colaboración', 'responsabilidad'],
};

/**
 * Perfiles pedagógicos completamente diferenciados para cada uno de los 27 electivos FD (Decreto 193/2019).
 */
export const ELECTIVE_CURRICULAR_PROFILES: Record<string, CurricularSubjectProfile> = {
  // --- LENGUA Y LITERATURA ---
  'fd-taller-literatura': {
    pedagogicalFocus: 'creación literaria autoral, experimentación estilística e interpretación estética compartida',
    positiveFactors: [
      'la escritura creativa semanal en bitácora autoral a partir de estímulos narrativos y poéticos',
      'los círculos de taller literario con lectura en voz alta y crítica constructiva entre pares',
      'el diálogo intertextual entre narrativa chilena contemporánea, poesía, cine y crónica local',
      'la socialización de antologías y fanzines estudiantiles frente a audiencias reales',
    ],
    obstacleFactors: [
      'resistencia inicial a reescribir y editar borradores más allá de la primera versión espontánea',
      'dificultades para sostener coherencia de voz narrativa, ritmo poético y verosimilitud interna',
      'desfase en manejo léxico y uso intencionado de figuras retóricas o recursos intertextuales',
      'escasa costumbre de emitir retroalimentación estética fundamentada a los textos de sus pares',
    ],
    preferredStrategyIds: ['est-04', 'est-12', 'est-18', 'est-32', 'est-34', 'est-35', 'est-37', 'est-42'],
    monitoringTools: [
      'portafolio autoral con borradores fechados y versiones editadas por género literario',
      'rúbricas analíticas de creación estética y pautas de coevaluación en círculo de lectores',
      'registros de clínica de estilo y autoevaluación reflexiva de cierre semestral',
    ],
    oaRemedialHints: [
      'Fortalecer mediante clínicas breves de reescritura y lectura modelo de autores chilenos.',
      'Intencionar ejercicios guiados de intertextualidad, focalización narrativa y revisión estilística entre pares.',
      'Consolidar a través de proyectos de edición colectiva (antología, recital o fanzine).',
    ],
    attitudinalKeywords: ['creatividad', 'expresión', 'sensibilidad', 'comunicación'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-lectura-escritura-esp': {
    pedagogicalFocus: 'alfabetización académica, validación bibliográfica, síntesis de fuentes y escritura especializada',
    positiveFactors: [
      'el modelamiento explícito de lectura estratégica de artículos académicos en formato IMRyD',
      'los talleres prácticos de búsqueda en repositorios confiables (SciELO, RedALyC) y fichaje',
      'la enseñanza sistemática de paráfrasis, cita formal APA 7ª ed. y prevención del plagio',
      'las rondas de revisión cruzada entre pares sobre cohesión, precisión léxica y progresión temática',
    ],
    obstacleFactors: [
      'tendencia a copiar literalmente fuentes de internet sin jerarquizar confiabilidad académica',
      'dificultad para sintetizar múltiples autores en un estado del arte con voz expositiva propia',
      'uso impreciso de conectores argumentativos, nominalización y registro formal disciplinar',
      'brechas en la lectura inferencial de tablas, gráficos y marcos metodológicos especializados',
    ],
    preferredStrategyIds: ['est-03', 'est-05', 'est-06', 'est-28', 'est-30', 'est-32', 'est-34', 'est-35', 'est-38'],
    monitoringTools: [
      'matrices de evaluación de fuentes académicas y fichas de lectura crítica revisadas por avance',
      'rúbricas de escritura académica (estructura, citación APA, cohesión y rigor conceptual)',
      'listas de cotejo de revisión por pares y defensa oral de ponencia escolar',
    ],
    oaRemedialHints: [
      'Reforzar desde marzo mediante taller guiado de validación de fuentes, fichaje y paráfrasis.',
      'Consolidar la progresión de párrafos académicos y citación rigurosa mediante entregas por etapas.',
      'Evaluar la transferencia en simposio oral con preguntas críticas del curso.',
    ],
    attitudinalKeywords: ['rigor', 'probidad', 'investigación', 'pensamiento crítico'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-participacion-argumentacion': {
    pedagogicalFocus: 'deliberación democrática, reconstrucción lógica de argumentos y evaluación crítica de evidencias',
    positiveFactors: [
      'los debates parlamentarios y foros deliberativos sobre controversias públicas vigentes',
      'el uso del modelo argumentativo de Toulmin para distinguir tesis, garantías y respaldos empíricos',
      'el análisis crítico de prensa, editoriales y redes sociales identificando falacias y sesgos',
      'la exigencia de respaldar posturas personales con fuentes oficiales verificables (INE, CEP, ciencia)',
    ],
    obstacleFactors: [
      'confusión recurrente entre opinión personal no fundada y argumento sustentado en evidencia legítima',
      'dificultad para contraargumentar racionalmente o reformular la postura del interlocutor con respeto',
      'uso frecuente de falacias de autoridad, generalización apresurada o sesgo de confirmación',
      'desnivel entre expresión oral espontánea y estructuración escrita de columnas o ensayos',
    ],
    preferredStrategyIds: ['est-13', 'est-17', 'est-18', 'est-28', 'est-29', 'est-30', 'est-34', 'est-35'],
    monitoringTools: [
      'rúbricas analíticas de debate parlamentario y mesas deliberativas con evaluación de contraargumentos',
      'dossieres de evidencias verificadas y matrices de detección de falacias en discursos públicos',
      'listas de cotejo de escucha activa y redacción progresiva de ensayos argumentativos',
    ],
    oaRemedialHints: [
      'Modelar explícitamente reconstrucción Toulmin y evaluación de suficiencia probatoria en textos reales.',
      'Incrementar debates estructurados con roles rotativos de refutación y moderación ciudadana.',
      'Fortalecer transición desde deliberación oral hacia postura escrita fundamentada.',
    ],
    attitudinalKeywords: ['democracia', 'argumentación', 'respeto', 'pensamiento crítico'],
    preferredAttitudinalGroup: '3M_4M',
  },

  // --- FILOSOFÍA ---
  'fd-estetica': {
    pedagogicalFocus: 'análisis de la experiencia estética, teorías filosóficas del arte y argumentación de juicios estéticos',
    positiveFactors: [
      'los seminarios socráticos de confrontación entre teorías clásicas (Platón, Kant) y contemporáneas (Danto, Benjamin)',
      'la articulación entre análisis conceptual filosófico y obras visuales, sonoras, fílmicas y territoriales',
      'el registro reflexivo en diario fenomenológico de experiencias estéticas cotidianas y artísticas',
      'los ejercicios de fundamentación escrita de juicios estéticos frente a categorías como lo bello y lo sublime',
    ],
    obstacleFactors: [
      'tendencia inicial a reducir el juicio estético al mero gusto subjetivo ("es lindo/feo") sin fundamentación conceptual',
      'complejidad comprensiva de textos filosóficos primarios sobre estética moderna y vanguardias',
      'dificultad para distinguir entre descripción técnica de una obra y análisis filosófico de su sentido y contexto',
      'necesidad de mayor profundidad crítica al evaluar industria cultural, reproductibilidad técnica y estética digital',
    ],
    preferredStrategyIds: ['est-06', 'est-17', 'est-18', 'est-19', 'est-28', 'est-32', 'est-34', 'est-37', 'est-42'],
    monitoringTools: [
      'comentarios analíticos de textos estéticos primarios y diarios de experiencia estética',
      'rúbricas de juicio estético argumentado y coloquios filosóficos de crítica de obra',
      'portafolio curatorial reflexivo evaluando coherencia conceptual y apropiación de categorías estéticas',
    ],
    oaRemedialHints: [
      'Reforzar mediante lectura dialogada y glosario de categorías estéticas (mímesis, sublime, aura, vanguardia).',
      'Practicar transición desde apreciación intuitiva hacia juicio estético fundamentado en criterios filosóficos.',
      'Consolidar análisis crítico de arte contemporáneo, industria cultural y estética digital.',
    ],
    attitudinalKeywords: ['estética', 'sensibilidad', 'reflexión', 'pensamiento crítico'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-filosofia-politica': {
    pedagogicalFocus:
      'indagación filosófica de la política, distinción de argumentos válidos y falaces, concepciones de ser humano, justicia y libertad, relaciones de poder (Estado e instituciones) y problemas contemporáneos incluyendo desigualdad de género (10 OA: OA 1–6 y OA a–d)',
    positiveFactors: [
      'la lectura comparada de fuentes filosóficas fundamentales (Platón, Aristóteles, Maquiavelo, Hobbes, Locke, Rousseau, Kant, Marx, Mill, Arendt, Rawls, Foucault, Gramsci, Beauvoir, Butler y Nussbaum)',
      'los ejercicios prácticos de análisis de columnas de opinión, programas de gobierno y manuales de convivencia para vincular teoría política y vida cotidiana (OA 1, OA 2, OA 6, OA a, OA b)',
      'los diálogos filosóficos sobre democracia (modelos de David Held), cuerpos intermedios (Tocqueville), libertad de expresión y paradoja de la tolerancia (Popper, Spinoza, Voltaire) (OA 4, OA c, OA d)',
      'la investigación argumentada sobre desigualdad de género (datos INE, Labarca, Mistral) y el Proyecto Interdisciplinario de participación ciudadana articulado con Educación Ciudadana y Argumentación (OA 5)',
    ],
    obstacleFactors: [
      'dificultad para distinguir argumentos válidos de falacias lógicas y detectar supuestos políticos implícitos en discursos cotidianos o redes sociales (OA 6, OA b)',
      'tendencia a abordar conceptos como justicia, libertad, igualdad y bien común desde opiniones contingentes sin reconstruir sus fundamentos filosóficos (OA 3, OA a)',
      'complejidad de fuentes primarias extensas sobre contrato social, hegemonía y monopolio de la coacción al transferirlos a casos actuales (OA 2, OA 4, OA d)',
      'desafíos en el uso público de la razón escrita y la rigurosidad argumentativa al proponer soluciones frente a desigualdades de género y dilemas contemporáneos (OA 5)',
    ],
    preferredStrategyIds: ['est-05', 'est-13', 'est-17', 'est-18', 'est-28', 'est-32', 'est-34', 'est-35', 'est-47'],
    monitoringTools: [
      'análisis crítico comparativo de columnas de opinión, cómic filosófico y programa de gobierno fundamentado (U1–U2: OA 1, OA 3, OA 6, OA a, OA b)',
      'dramatización sobre legitimidad del poder, evaluación de modelos democráticos y proyecto de ley de cuerpos intermedios (U3: OA 2, OA 4, OA c, OA d)',
      'afiche filosófico sobre desigualdad de género, carta filosófica al director (Kant) y encuesta/campaña del Proyecto Interdisciplinario (U4: OA 2, OA 5, OA d)',
    ],
    oaRemedialHints: [
      'Reforzar la distinción entre argumentos válidos y falaces y la formulación de hipótesis políticas mediante lectura guiada de columnas y fuentes primarias (OA 1, OA 6, OA a, OA b).',
      'Andamiar la comparación entre justicia, libertad, responsabilidad, igualdad y felicidad con matrices de autores clásicos y contemporáneos aplicadas a casos locales (OA 3).',
      'Consolidar diálogos filosóficos sobre Estado, poder cotidiano, hegemonía y cuerpos intermedios usando pautas de contraargumentación (OA 2, OA 4, OA c, OA d).',
      'Profundizar la investigación rigurosa sobre desigualdad de género y dilemas de tolerancia/coacción mediante carta filosófica al director y campaña ciudadana (OA 5).',
    ],
    attitudinalKeywords: ['justicia', 'libertad', 'democracia', 'argumentación', 'diálogo', 'género'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-seminario-filosofia': {
    pedagogicalFocus: 'indagación filosófica autónoma, lectura exegética de fuentes primarias y defensa de tesis personal',
    positiveFactors: [
      'la metodología de seminario con lectura analítica minuciosa de textos filosóficos primarios',
      'el acompañamiento personalizado en delimitación de preguntas filosóficas genuinas y corpus bibliográfico',
      'los talleres de reconstrucción lógica de argumentos y anticipación de contraobjeciones',
      'la preparación de coloquios ("disputatio") para someter la tesis personal a réplica dialogada',
    ],
    obstacleFactors: [
      'dificultad para pasar de preguntas informativas o empíricas a preguntas estrictamente filosóficas',
      'autonomía desigual en el fichaje sistemático y lectura sostenida de tratados filosóficos extensos',
      'saltos lógicos o ambigüedades conceptuales al redactar la defensa de una tesis filosófica propia',
      'temor al diálogo filosófico refutativo cuando se confrontan escuelas de pensamiento contrapuestas',
    ],
    preferredStrategyIds: ['est-04', 'est-06', 'est-17', 'est-18', 'est-28', 'est-32', 'est-34', 'est-37', 'est-50'],
    monitoringTools: [
      'fichas analíticas de fuentes primarias y bitácora semanal de investigación filosófica',
      'rúbrica de avance de tesis filosófica (problema, estado de la cuestión, argumentos y objeciones)',
      'evaluación de coloquio oral y defensa argumentada ante réplica docente y de pares',
    ],
    oaRemedialHints: [
      'Modelar formulación de preguntas filosóficas y reconstrucción lógica premisa-conclusión.',
      'Sistematizar tutorías de avance de investigación bibliográfica y revisión de borradores.',
      'Consolidar defensa escrita y oral de tesis con rigor conceptual.',
    ],
    attitudinalKeywords: ['autonomía', 'indagación', 'pensamiento crítico', 'argumentación'],
    preferredAttitudinalGroup: '3M_4M',
  },

  // --- HISTORIA, GEOGRAFÍA Y CS. SOCIALES ---
  'fd-comprension-historica': {
    pedagogicalFocus: 'análisis historiográfico del presente, multicausalidad, memoria colectiva y fuentes orales/documentales',
    positiveFactors: [
      'la contrastación de interpretaciones historiográficas divergentes sobre procesos recientes de Chile y el mundo',
      'los talleres de historia oral y rescate de memoria comunitaria en Villarrica y La Araucanía',
      'el análisis crítico de fuentes primarias documentales, prensa de época y archivos audiovisuales',
      'el estudio del protagonismo de actores sociales, mujeres, jóvenes y pueblos originarios',
    ],
    obstacleFactors: [
      'tendencia a abordar hechos recientes desde el presentismo o juicios binarios sin contexto histórico',
      'dificultad para jerarquizar multicausalidad (factores políticos, económicos, culturales y globales)',
      'escasa práctica previa en crítica interna y externa de fuentes primarias contradictorias',
      'brechas en la redacción de ensayos historiográficos con citación y evidencia contrastada',
    ],
    preferredStrategyIds: ['est-05', 'est-13', 'est-17', 'est-19', 'est-28', 'est-30', 'est-34', 'est-37'],
    monitoringTools: [
      'dossieres de análisis crítico de fuentes primarias y contraste historiográfico',
      'rúbricas de proyectos de historia oral/local y ensayos interpretativos del pasado reciente',
      'líneas de tiempo multicausales y exposiciones museográficas evaluadas con listas de cotejo',
    ],
    oaRemedialHints: [
      'Reforzar mediante talleres explícitos de contraste de dos historiadores y lectura de fuentes de época.',
      'Practicar construcción de explicaciones multicausales situando fenómenos locales en perspectiva global.',
      'Consolidar investigación histórica guiada con rigor metodológico y memoria democrática.',
    ],
    attitudinalKeywords: ['memoria', 'derechos humanos', 'historicidad', 'ciudadanía'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-economia-sociedad': {
    pedagogicalFocus: 'toma de decisiones económicas, mercados, educación financiera, macroeconomía y comercio global',
    positiveFactors: [
      'los talleres prácticos de finanzas personales (CAE, ahorro, interés compuesto, presupuesto y derechos CMF/SERNAC)',
      'la interpretación de indicadores reales de Chile (PIB, IPC, desempleo, IPoM del Banco Central e INE)',
      'el análisis gráfico de oferta, demanda, elasticidad y estudio de casos de fallas de mercado y externalidades',
      'las simulaciones de política fiscal y evaluación de cadenas productivas sostenibles en La Araucanía',
    ],
    obstacleFactors: [
      'confusión entre variables nominales y reales (inflación, poder adquisitivo, tipo de cambio y tasas)',
      'dificultad para leer desplazamientos versus movimientos a lo largo de curvas de oferta y demanda',
      'desconocimiento inicial de conceptos financieros cotidianos (carga anual equivalente, previsión, tributos)',
      'complejidad al relacionar decisiones microeconómicas familiares con políticas macroeconómicas nacionales',
    ],
    preferredStrategyIds: ['est-06', 'est-13', 'est-17', 'est-25', 'est-27', 'est-30', 'est-33', 'est-39'],
    monitoringTools: [
      'talleres cuantitativos evaluados de presupuesto, tasas e interpretación de boletines económicos',
      'controles periódicos de análisis gráfico de mercados e indicadores macroeconómicos',
      'rúbricas de estudio de caso financiero o debate de políticas económicas sustentables',
    ],
    oaRemedialHints: [
      'Nivelar nociones cuantitativas de porcentajes, tasas e interpretación de gráficos económicos en Unidad 0.',
      'Reforzar con casos reales chilenos de mercado, externalidades, presupuesto público y comercio exterior.',
      'Consolidar toma de decisiones financieras informadas y análisis crítico de modelos de desarrollo.',
    ],
    attitudinalKeywords: ['economía', 'probidad', 'responsabilidad', 'sustentabilidad'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-geografia-territorio': {
    pedagogicalFocus: 'construcción social del espacio, riesgos socionaturales, conflictos ambientales y herramientas SIG',
    positiveFactors: [
      'el trabajo territorial situado en la cuenca lacustre de Villarrica y zona volcánica mediante cartografía digital (SIG/QGIS)',
      'el mapeo de amenazas socionaturales, vulnerabilidad y planes SENAPRED locales',
      'el análisis multiescalar de conflictos socioambientales por agua, uso de suelo y justicia espacial',
      'las salidas de observación geográfica en terreno integrando paisaje físico y dinámicas humanas',
    ],
    obstacleFactors: [
      'concepción inicial de la geografía solo como memorización física y no como construcción socioespacial',
      'dificultades técnicas iniciales en lectura cartográfica, escalas y superposición de capas SIG',
      'resistencia para analizar conflictos territoriales integrando intereses de múltiples actores y escalas',
      'acceso intermitente a equipos computacionales fluidos para sesiones extensas de cartografía digital',
    ],
    preferredStrategyIds: ['est-12', 'est-13', 'est-19', 'est-22', 'est-25', 'est-28', 'est-34', 'est-42'],
    monitoringTools: [
      'cartografías temáticas y proyectos en SIG/Google Earth evaluados con rúbrica analítica',
      'fichas de trabajo de campo geográfico y análisis de datos censales/ambientales',
      'informes de estudio de caso sobre riesgos socionaturales y ordenamiento territorial',
    ],
    oaRemedialHints: [
      'Fortalecer lectura de mapas temáticos, escalas y conceptos de amenaza vs. vulnerabilidad territorial.',
      'Integrar talleres guiados paso a paso de SIG/Google Earth con datos comunales de Villarrica.',
      'Consolidar propuestas de justicia socioambiental y ordenamiento sustentable.',
    ],
    attitudinalKeywords: ['territorio', 'sustentabilidad', 'ambiente', 'ciudadanía'],
    preferredAttitudinalGroup: '3M_4M',
  },

  // --- MATEMÁTICA ---
  'fd-limites-derivadas': {
    pedagogicalFocus: 'composición e inversa, límites y continuidad, derivada como razón de cambio, optimización e integral definida',
    positiveFactors: [
      'la visualización dinámica de secantes, rectas tangentes y sumas de Riemann mediante software GeoGebra',
      'el modelamiento explícito paso a paso articulando enfoque gráfico, numérico y algebraico',
      'la conexión de derivadas e integrales con problemas físicos de velocidad, área y optimización',
      'los bancos de ejercicios resueltos y el análisis sistemático de errores algebraicos frecuentes',
    ],
    obstacleFactors: [
      'vacíos previos en factorización, racionalización, operatoria con potencias, raíces y álgebra de funciones',
      'dificultad conceptual para comprender el paso al límite y distinguir tasa media de tasa instantánea',
      'errores procedimentales frecuentes al aplicar regla de la cadena, derivación de cocientes y signos en puntos críticos',
      'interpretación débil del significado geométrico y contextual de la integral como área acumulada',
    ],
    preferredStrategyIds: ['est-01', 'est-03', 'est-04', 'est-08', 'est-22', 'est-27', 'est-29', 'est-33', 'est-39'],
    monitoringTools: [
      'cápsulas diagnósticas de prerequisitos algebraicos y controles formativos por procedimiento',
      'talleres prácticos en GeoGebra con guías de modelamiento manuscrito + verificación digital',
      'evaluaciones escritas con análisis de error y rúbricas de problemas de optimización/área',
    ],
    oaRemedialHints: [
      'Reforzar álgebra funcional, dominio, composición y factorización antes de cálculo de límites.',
      'Articular sistemáticamente interpretación gráfica en GeoGebra con demostración algebraica de derivadas.',
      'Consolidar planteamiento de problemas de optimización y Teorema Fundamental del Cálculo.',
    ],
    attitudinalKeywords: ['rigor', 'resolución', 'modelamiento', 'perseverancia'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-probabilidad-estadistica': {
    pedagogicalFocus: 'estadística descriptiva multivariada, dispersión y correlación, distribuciones binomial/normal e inferencia muestral',
    positiveFactors: [
      'el uso de bases de datos reales y software (Excel/CODAP/GeoGebra) para explorar histogramas, boxplots y dispersión',
      'la auditoría crítica de gráficos de prensa y encuestas públicas para detectar sesgos muestrales',
      'las simulaciones computacionales del Teorema del Límite Central y muestreo repetido',
      'la articulación de cálculo manuscrito con interpretación argumentada de intervalos de confianza y valor-p',
    ],
    obstacleFactors: [
      'interpretación mecánica de media y desviación estándar sin comprender qué revelan sobre homogeneidad',
      'confusión frecuente entre correlación lineal r y causalidad directa entre dos variables',
      'dificultades en estandarización Z, lectura de tablas/áreas bajo la curva normal y combinatoria binomial',
      'comprensión frágil del concepto probabilístico de nivel de confianza y rechazo de hipótesis nula',
    ],
    preferredStrategyIds: ['est-03', 'est-08', 'est-13', 'est-22', 'est-25', 'est-27', 'est-29', 'est-30', 'est-33'],
    monitoringTools: [
      'laboratorios de análisis de datos en planilla de cálculo y guías de cálculo manuscrito paso a paso',
      'informes de investigación muestral escolar con interpretación crítica de correlación e inferencia',
      'tickets de salida de lectura de gráficos y controles breves sobre distribución binomial/normal',
    ],
    oaRemedialHints: [
      'Asegurar interpretación contextual de medidas de dispersión y diagramas de cajón antes de inferencia.',
      'Practicar transición gráfica hacia tabla normal estándar Z mediante modelamiento explícito.',
      'Consolidar redacción de conclusiones inferenciales fundamentadas en intervalos y pruebas de hipótesis.',
    ],
    attitudinalKeywords: ['datos', 'evidencia', 'pensamiento crítico', 'rigor'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-pensamiento-computacional': {
    pedagogicalFocus: 'abstracción algorítmica, representación digital de datos, programación matemática/simbólica y sensores',
    positiveFactors: [
      'el desarrollo iterativo de código en Python con depuración guiada y pruebas de escritorio',
      'los proyectos prácticos de representación de imágenes RGB, texto ASCII/UTF-8 y audio digital',
      'la programación de algoritmos matemáticos de sucesiones, estadística y geometría dinámica',
      'el prototipado de aplicaciones con sensores móviles o microcontroladores (Micro:bit / Arduino / App Inventor)',
    ],
    obstacleFactors: [
      'dificultad inicial en pensamiento algorítmico (descomposición modular, ciclos anidados y trazado de variables)',
      'frustración frente a errores de sintaxis y lógica cuando no se aplican estrategias sistemáticas de debugging',
      'brechas heterogéneas previas en lógica matemática, sistemas numéricos binarios y funciones',
      'restricciones de tiempo o disponibilidad de hardware/sensores para pruebas iterativas en equipo',
    ],
    preferredStrategyIds: ['est-04', 'est-07', 'est-12', 'est-13', 'est-16', 'est-22', 'est-29', 'est-32', 'est-34'],
    monitoringTools: [
      'repositorios o bitácoras semanales de código con casos de prueba automatizados y revisión de pares',
      'rúbricas de proyectos computacionales (abstracción, eficiencia algorítmica, interfaz y documentación)',
      'listas de cotejo de depuración y demostración funcional de prototipos con sensores',
    ],
    oaRemedialHints: [
      'Andamiar mediante pseudocódigo, trazado paso a paso y bancos de código comentado antes de modularizar.',
      'Fomentar programación en parejas ("pair programming") y análisis guiado de errores lógicos frecuentes.',
      'Consolidar integración de estructuras de datos con aplicaciones matemáticas o sensores reales.',
    ],
    attitudinalKeywords: ['tecnología', 'innovación', 'colaboración', 'resolución'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-geometria-3d': {
    pedagogicalFocus: 'isometrías y homotecias vectoriales, rectas y planos en R³, sólidos de revolución y perspectiva aplicada',
    positiveFactors: [
      'la exploración tridimensional interactiva en GeoGebra 3D junto con maquetas físicas tangibles',
      'el tránsito progresivo entre vistas ortogonales 2D, cortes transversales y objetos tridimensionales',
      'la conexión directa de vectores y proyección cónica con arquitectura, dibujo técnico y arte',
      'el aprendizaje cooperativo en desafíos geométricos de área, volumen y secciones planas',
    ],
    obstacleFactors: [
      'dificultad para visualizar rotaciones, planos secantes y proyecciones ortogonales en el espacio R³',
      'errores algebraicos en operaciones con vectores tridimensionales y ecuaciones paramétricas de rectas/planos',
      'confusión entre fórmulas de área lateral/total y volumen de sólidos generados por rotación o traslación',
      'precisión insuficiente al construir perspectivas paralelas, puntos de fuga y elevaciones a escala',
    ],
    preferredStrategyIds: ['est-04', 'est-12', 'est-22', 'est-23', 'est-24', 'est-27', 'est-29', 'est-34'],
    monitoringTools: [
      'fichas de modelamiento en GeoGebra 3D combinadas con desarrollo analítico vectorial en cuaderno',
      'rúbricas de maquetas geométricas, láminas de vistas ortogonales y perspectivas a escala',
      'controles formativos de cálculo de volúmenes de revolución y verificación de conjeturas',
    ],
    oaRemedialHints: [
      'Reforzar mediante ciclo COPISI y manipulación de sólidos concretos antes de formalización en R³.',
      'Utilizar GeoGebra 3D en aula para verificar secciones transversales y sólidos de rotación en tiempo real.',
      'Consolidar proyección cónica, puntos de fuga y diseño geométrico aplicado.',
    ],
    attitudinalKeywords: ['espacialidad', 'creatividad', 'rigor', 'modelamiento'],
    preferredAttitudinalGroup: '3M_4M',
  },

  // --- CIENCIAS NATURALES ---
  'fd-biologia-ecosistemas': {
    pedagogicalFocus: 'biodiversidad y evolución, servicios ecosistémicos, bioenergética, cambio climático y restauración ecológica',
    positiveFactors: [
      'las salidas pedagógicas de observación ecológica en la cuenca del lago Villarrica y bosque templado',
      'el análisis de datos ambientales reales sobre floraciones algales, temperatura y biodiversidad regional',
      'el enfoque de indagación científica y diagramas de flujo de materia, energía y dinámica poblacional',
      'el diseño de propuestas locales basadas en soluciones basadas en la naturaleza y conservación',
    ],
    obstacleFactors: [
      'comprensión fragmentada entre procesos micro (bioenergética, ciclos) y dinámicas macro de resiliencia ecosistémica',
      'dificultad para interpretar gráficos multivariados de series climáticas y tasas de crecimiento poblacional',
      'concepciones previas erróneas sobre evolución por selección natural versus adaptación finalista',
      'necesidad de mayor rigurosidad al estructurar argumentos científicos CER (afirmación–evidencia–razonamiento)',
    ],
    preferredStrategyIds: ['est-12', 'est-19', 'est-21', 'est-25', 'est-26', 'est-30', 'est-34', 'est-37'],
    monitoringTools: [
      'informes de indagación ecológica de campo y análisis cuantitativo de series ambientales',
      'rúbricas de argumentación científica (modelo CER) y evaluación de propuestas de mitigación',
      'mapas sistémicos de redes tróficas, bioenergética y servicios ecosistémicos',
    ],
    oaRemedialHints: [
      'Articular análisis gráfico de datos climáticos locales con modelos de resiliencia y flujos de energía.',
      'Sistematizar escritura de conclusiones científicas bajo estructura CER con evidencia verificable.',
      'Consolidar proyectos de restauración y mitigación vinculados a la biodiversidad regional.',
    ],
    attitudinalKeywords: ['ecosistema', 'sustentabilidad', 'ciencia', 'ética ambiental'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-biologia-celular-molecular': {
    pedagogicalFocus: 'organización subcelular, metabolismo y enzimas, expresión génica, señalización, biotecnología y CTS',
    positiveFactors: [
      'los laboratorios experimentales de microscopía, ósmosis, catálisis enzimática y extracción de ADN',
      'las actividades de bioinformática introductoria y modelamiento molecular del flujo genético',
      'los debates bioéticos informados sobre PCR, terapias génicas CRISPR-Cas9 y biotecnología chilena',
      'el uso de esquemas visuales y analogías moleculares para disminuir la carga cognitiva de rutas metabólicas',
    ],
    obstacleFactors: [
      'alta densidad de vocabulario bioquímico y molecular (enzimas, cofactores, codones, vías de señalización)',
      'confusión recurrente entre mecanismos y localización celular de replicación, transcripción y traducción',
      'dificultad para interpretar gráficos de cinética enzimática y resultados experimentales con grupo control',
      'escaso manejo previo de diseño experimental riguroso con control de variables y análisis de error',
    ],
    preferredStrategyIds: ['est-05', 'est-06', 'est-17', 'est-21', 'est-22', 'est-24', 'est-26', 'est-30', 'est-34'],
    monitoringTools: [
      'informes de laboratorio con diseño experimental, análisis de gráficos enzimáticos y discusión bioquímica',
      'modelos moleculares evaluados y glosarios ilustrados de terminología celular',
      'rúbricas de debate bioético y artículos escolares en formato científico IMRyD',
    ],
    oaRemedialHints: [
      'Reforzar mediante glosario molecular visual y organizadores comparativos de metabolismo y expresión génica.',
      'Intencionar metodología POE en prácticas de laboratorio controlando variables temperatura/pH.',
      'Consolidar evaluación crítica de biotecnología y líneas de investigación molecular en Chile.',
    ],
    attitudinalKeywords: ['bioética', 'investigación', 'rigor', 'ciencia'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-ciencias-salud': {
    pedagogicalFocus: 'salud pública sistémica, interacción genoma–ambiente, estilos de vida y metabolismo, salud ambiental e innovación médica',
    positiveFactors: [
      'el análisis de indicadores epidemiológicos reales (MINSAL/DEIS) y casos clínicos cotidianos',
      'los talleres prácticos de signos vitales, fisiología del estrés, sueño, etiquetado nutricional y autocuidado',
      'la investigación territorial sobre calidad del aire invernal (MP2.5), agua y salud comunitaria',
      'la evaluación basada en evidencia de tecnologías diagnósticas médicas, fármacos y campañas preventivas',
    ],
    obstacleFactors: [
      'persistencia de mitos sanitarios y desinformación digital sobre nutrición, vacunas, drogas y suplementos',
      'dificultad para conectar determinantes sociales y ambientales con mecanismos fisiopatológicos celulares',
      'lectura superficial de tasas epidemiológicas (incidencia vs. prevalencia) y estudios correlacionales de salud',
      'necesidad de mayor rigor científico al fundamentar recomendaciones de bienestar y prevención',
    ],
    preferredStrategyIds: ['est-12', 'est-13', 'est-17', 'est-21', 'est-25', 'est-28', 'est-30', 'est-34', 'est-48'],
    monitoringTools: [
      'análisis evaluados de boletines epidemiológicos y estudios de caso genoma–ambiente',
      'informes de laboratorio fisiológico/nutricional y pautas de verificación crítica de fuentes médicas',
      'rúbricas de campañas escolares de promoción de salud basadas en evidencia biomédica',
    ],
    oaRemedialHints: [
      'Reforzar lectura crítica de evidencia epidemiológica frente a mitos y desinformación en salud.',
      'Articular metabolismo celular y fisiología con hábitos de sueño, nutrición y exposición ambiental local.',
      'Consolidar evaluación ética y científica de tecnologías biomédicas y farmacología.',
    ],
    attitudinalKeywords: ['salud', 'autocuidado', 'evidencia', 'responsabilidad'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-fisica-prof': {
    pedagogicalFocus: 'física del cambio climático, cosmología histórica, fuerzas centrales, relatividad/cuántica y fluidos/electromagnetismo',
    positiveFactors: [
      'el uso de simuladores PhET y datos climáticos/astronómicos reales para contrastar modelos teóricos',
      'el abordaje historiográfico de las revoluciones científicas (astronomía, mecánica clásica y física moderna)',
      'los laboratorios demostrativos de fuerza central, fluidos (Bernoulli) e inducción electromagnética',
      'la resolución guiada de problemas físicos aplicando análisis dimensional, vectores y despeje algebraico',
    ],
    obstacleFactors: [
      'brechas matemáticas en trigonometría, vectores, potencias de base 10 y álgebra de ecuaciones',
      'abstracción contraintuitiva de postulados de relatividad especial, efecto fotoeléctrico y física cuántica',
      'dificultad para interpretar balances energéticos radiativos y fenómenos acoplados de fluidos/termodinámica',
      'omisión de unidades de medida, análisis dimensional e incertidumbre experimental en cálculos',
    ],
    preferredStrategyIds: ['est-04', 'est-08', 'est-21', 'est-22', 'est-25', 'est-26', 'est-27', 'est-29', 'est-30'],
    monitoringTools: [
      'informes de laboratorio físico (POE) con análisis gráfico y propagación elemental de errores',
      'controles formativos de resolución de problemas vectoriales, energéticos y astrofísicos',
      'rúbricas de seminario historiográfico y proyectos de física aplicada al entorno',
    ],
    oaRemedialHints: [
      'Nivelar vectores, trigonometría básica y análisis dimensional antes de fuerzas centrales y fluidos.',
      'Apoyar física moderna con simulaciones PhET, analogías conceptuales y debate historiográfico.',
      'Consolidar aplicación integrada de termodinámica y electromagnetismo a sistemas naturales.',
    ],
    attitudinalKeywords: ['indagación', 'modelamiento', 'rigor', 'ciencia'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-quimica-prof': {
    pedagogicalFocus: 'nanoquímica y polímeros, ácido-base y redox, termodinámica y cinética, ciclos biogeoquímicos, contaminantes y química verde',
    positiveFactors: [
      'las prácticas de laboratorio de titulación ácido-base, celdas electroquímicas, cinética y síntesis de bioplásticos',
      'el análisis químico contextualizado de muestras de agua local, gases atmosféricos y Hojas de Seguridad (HDS)',
      'la vinculación con química sustentable chilena (litio, cobre limpio, economía circular e hidrógeno verde)',
      'el modelamiento guiado de cálculos estequiométricos, pH, entalpía (Hess) y leyes de velocidad',
    ],
    obstacleFactors: [
      'dificultades matemáticas en logaritmos (pH), estequiometría molar, constantes de equilibrio y conversión de unidades',
      'confusión entre conceptos termodinámicos (espontaneidad ΔG) y cinéticos (rapidez y energía de activación)',
      'errores al balancear semirreacciones de oxidación-reducción e identificar agentes oxidantes/reductores',
      'conexión aún débil entre ecuación química simbólica e impacto ambiental de contaminantes reales',
    ],
    preferredStrategyIds: ['est-04', 'est-08', 'est-21', 'est-22', 'est-24', 'est-26', 'est-27', 'est-29', 'est-30'],
    monitoringTools: [
      'informes experimentales de laboratorio (titulación, electroquímica, cinética) evaluados con rúbrica',
      'talleres secuenciados de resolución estequiométrica, termoquímica y pH con análisis de error',
      'evaluación de auditorías químicas ambientales y proyectos bajo los 12 principios de Química Verde',
    ],
    oaRemedialHints: [
      'Reforzar estequiometría, concentraciones molares y logaritmos previos a ácido-base y cinética.',
      'Diferenciar mediante práctica experimental factores termodinámicos de variables cinéticas.',
      'Consolidar análisis químico de contaminantes, ciclos biogeoquímicos y mitigación sustentable.',
    ],
    attitudinalKeywords: ['experimentación', 'sustentabilidad', 'seguridad', 'rigor'],
    preferredAttitudinalGroup: '3M_4M',
  },

  // --- ARTES ---
  'fd-artes-visuales-mediales': {
    pedagogicalFocus: 'innovación visual/audiovisual/multimedial, creación con referentes, gestión curatorial y crítica estética',
    positiveFactors: [
      'el uso sostenido de bitácoras visuales y experimentación con fotografía, videoarte y montaje multimedia',
      'las sesiones de "crítica de taller" con retroalimentación formativa entre pares sobre propósito expresivo',
      'la investigación de referentes chilenos y latinoamericanos conectando imagen, simbolismo y contexto',
      'la planificación curatorial real de exposiciones y muestras abiertas a la comunidad escolar',
    ],
    obstacleFactors: [
      'dificultad para sostener una propuesta estética original más allá de soluciones visuales literales o clichés',
      'gestión desigual del tiempo en etapas de preproducción, rodaje/creación y montaje curatorial final',
      'vocabulario técnico-estético limitado al fundamentar juicios críticos sobre obras visuales o mediales',
      'limitaciones técnicas en edición audiovisual o iluminación cuando se trabaja fuera del aula',
    ],
    preferredStrategyIds: ['est-12', 'est-18', 'est-19', 'est-32', 'est-34', 'est-35', 'est-37', 'est-42'],
    monitoringTools: [
      'bitácoras de proceso visual y portafolios fotográficos/audiovisuales evaluados progresivamente',
      'rúbricas analíticas de obra, curaduría y mediación artística hacia públicos específicos',
      'registros de crítica de taller y ensayos breves de juicio estético comparado',
    ],
    oaRemedialHints: [
      'Fortalecer investigación de referentes y planificación en bitácora previa a la ejecución técnica.',
      'Instalar vocabulario visual/medial preciso en críticas de taller entre pares y juicios escritos.',
      'Consolidar gestión expositiva y exploración de trayectorias profesionales en artes mediales.',
    ],
    attitudinalKeywords: ['creatividad', 'expresión', 'estética', 'patrimonio'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-creacion-musical': {
    pedagogicalFocus: 'composición e innovación sonora, producción musical/DAW, análisis estético y estreno de obras',
    positiveFactors: [
      'los laboratorios de experimentación sonora con voz, instrumentos acústicos y estaciones de audio digital (DAW)',
      'la composición progresiva desde motivos rítmico-melódicos hasta arreglos completos o música incidente',
      'el análisis auditivo guiado de obras doctas, populares, folclóricas y experimentales de diversas épocas',
      'las clínicas de audición comentada y la gestión colaborativa de conciertos de estreno escolar',
    ],
    obstacleFactors: [
      'brechas heterogéneas en lectura/notación musical, teoría armónica y manejo técnico de DAW o instrumentos',
      'bloqueo creativo inicial o repetición de patrones armónicos convencionales sin exploración sonora',
      'dificultad para traducir intuiciones expresivas en argumentos estéticos fundamentados sobre obras ajenas',
      'problemas logísticos de acústica, equipamiento o coordinación grupal en montajes sonoros complejos',
    ],
    preferredStrategyIds: ['est-04', 'est-12', 'est-16', 'est-32', 'est-34', 'est-35', 'est-37', 'est-42'],
    monitoringTools: [
      'maquetas sonoras grabadas, partituras tradicionales/gráficas y bitácoras de composición',
      'rúbricas de proceso creativo, arreglo musical y producción de concierto estudiantil',
      'fichas de análisis auditivo estético y coevaluación de estrenos en aula',
    ],
    oaRemedialHints: [
      'Nivelar nociones rítmico-armónicas y notación gráfica accesible para integrar a todo el curso.',
      'Fomentar audición crítica comparada para enriquecer decisiones compositivas y juicios estéticos.',
      'Consolidar gestión técnica de estrenos musicales y conocimiento de oficios de la industria sonora.',
    ],
    attitudinalKeywords: ['creación', 'sonido', 'expresión', 'colaboración'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-diseno-arquitectura': {
    pedagogicalFocus: 'innovación espacial y funcional, habitabilidad sustentable, prototipado técnico, crítica arquitectónica y oficios del diseño',
    positiveFactors: [
      'los desafíos de diseño centrado en el usuario (Design Thinking) situados en necesidades reales del liceo y Villarrica',
      'el trabajo práctico de croquis, planos a escala, maquetas estructurales y modelado tridimensional',
      'el estudio de arquitectura vernácula en madera del sur de Chile y criterios bioclimáticos/accesibilidad',
      'las entregas de taller con láminas de síntesis, defensa proyectual y retroalimentación cruzada',
    ],
    obstacleFactors: [
      'dificultad para equilibrar propuesta estética con viabilidad estructural, ergonomía y habitabilidad real',
      'imprecisión inicial en escala, proporción espacial, vistas ortogonales y lenguaje técnico de planos',
      'análisis superficial de referentes arquitectónicos centrado solo en la fachada y no en su contexto y función',
      'gestión ajustada del tiempo para pasar desde boceto conceptual hasta maqueta física terminada',
    ],
    preferredStrategyIds: ['est-12', 'est-13', 'est-19', 'est-23', 'est-24', 'est-32', 'est-34', 'est-35'],
    monitoringTools: [
      'láminas de entrega de taller (croquis, plantas, elevaciones) y bitácora de iteración material',
      'rúbricas de maqueta funcional, sustentabilidad constructiva y defensa oral de proyecto',
      'ensayos breves de crítica arquitectónica y análisis estético-funcional de referentes',
    ],
    oaRemedialHints: [
      'Reforzar dominio de escala, representación ortogonal y criterio ergonómico desde las primeras láminas.',
      'Vincular crítica estética arquitectónica con contexto climático, materialidad local y función social.',
      'Consolidar prototipado limpio, comunicación ante públicos y exploración de carreras afines.',
    ],
    attitudinalKeywords: ['diseño', 'sustentabilidad', 'innovación', 'rigor'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-interpretacion-musical': {
    pedagogicalFocus: 'técnica vocal e instrumental, fraseo expresivo, ensamble, gestión de conciertos y crítica de versiones',
    positiveFactors: [
      'las rutinas progresivas de técnica individual y ensayos seccionales orientados a afinación, pulso y equilibrio',
      'la adaptación flexible de repertorio chileno y latinoamericano al instrumental real del curso',
      'la grabación periódica de ensayos para escucha crítica compartida y mejora de la expresividad',
      'la planificación integral de presentaciones públicas con programa, rider técnico y mediación',
    ],
    obstacleFactors: [
      'desniveles amplios de destreza instrumental/vocal previa al ingresar al electivo',
      'estudio individual insuficiente entre clases para memorizar pasajes o consolidar precisión rítmica',
      'ansiedad escénica en presentaciones frente a público y dificultad para escuchar activamente al ensamble',
      'análisis superficial al comparar interpretaciones sin referirse a tempo, articulación, dinámica y timbre',
    ],
    preferredStrategyIds: ['est-03', 'est-04', 'est-07', 'est-16', 'est-32', 'est-34', 'est-35', 'est-47'],
    monitoringTools: [
      'pautas de observación técnica individual (afinación, ritmo, fraseo) y registros de ensayo seccional',
      'grabaciones comparadas de evolución interpretativa y rúbricas de concierto en vivo',
      'fichas de análisis estético de versiones interpretativas e informe vocacional musical',
    ],
    oaRemedialHints: [
      'Diversificar arreglos por niveles de complejidad técnica permitiendo participación significativa de todo el ensamble.',
      'Instalar audición grabada de ensayos con pauta concreta de ajuste de balance sonoro y fraseo.',
      'Consolidar gestión de conciertos escolares y análisis estético fundamentado de repertorios.',
    ],
    attitudinalKeywords: ['expresión', 'disciplina', 'trabajo en equipo', 'música'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-danza': {
    pedagogicalFocus: 'conciencia corporal, investigación de movimiento, creación coreográfica, puesta en escena y análisis estético',
    positiveFactors: [
      'el trabajo consciente de respiración, alineación, cuidado corporal y exploración espacial segura',
      'los laboratorios de improvisación y creación coreográfica grupal inspirados en música, relatos y entorno',
      'el ambiente de confianza y respeto corporal que favorece la desinhibición expresiva del grupo',
      'la apreciación comentada de obras de danza contemporánea, folclórica y urbana con diálogo estético',
    ],
    obstacleFactors: [
      'inhibición corporal inicial o temor al juicio de pares al improvisar movimientos propios',
      'desigualdad en preparación física, control postural, equilibrio y memoria coreográfica secuencial',
      'dificultad para sostener cohesión temporal (unísono, canon) y uso consciente de niveles espaciales en grupo',
      'vocabulario específico escaso al redactar o argumentar juicios estéticos sobre obras de danza',
    ],
    preferredStrategyIds: ['est-11', 'est-16', 'est-18', 'est-32', 'est-34', 'est-35', 'est-42', 'est-47'],
    monitoringTools: [
      'escalas de apreciación de práctica corporal, control postural y uso expresivo de energía/espacio',
      'rúbricas de creación coreográfica grupal y gestión de puesta en escena escolar',
      'bitácoras corporales y análisis estético escrito/oral de obras coreográficas observadas',
    ],
    oaRemedialHints: [
      'Consolidar clima de aula seguro y rutinas progresivas de conciencia postural antes de coreografías complejas.',
      'Guiar composición espacial mediante estructuras claras (canon, contraste, niveles) y feedback entre pares.',
      'Fortalecer lectura estética de danza y vínculo con trayectorias escénicas/corporales.',
    ],
    attitudinalKeywords: ['corporalidad', 'expresión', 'respeto', 'creatividad'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-teatro': {
    pedagogicalFocus: 'lenguaje teatral, voz y gesto dramático, creación/adaptación escénica, montaje y crítica teatral',
    positiveFactors: [
      'el entrenamiento sistemático de proyección vocal, presencia escénica, escucha grupal y acción dramática',
      'los talleres de improvisación y dramaturgia colectiva conectada a problemáticas e historias locales',
      'la asunción de roles complementarios en montaje teatral (actuación, dirección, escenografía, iluminación, sonido)',
      'los foros analíticos tras observar montajes teatrales para construir juicios estéticos fundamentados',
    ],
    obstacleFactors: [
      'timidez escénica o dificultad de proyección vocal y dicción frente a audiencias reales',
      'memorización tardía de textos dramáticos que limita profundizar intenciones y subtexto del personaje',
      'tendencia a sobreactuar estereotipos en lugar de construir conflicto dramático verosímil y escucha en escena',
      'coordinación ajustada entre ensayos actorales y diseño técnico de puesta en escena antes del estreno',
    ],
    preferredStrategyIds: ['est-12', 'est-16', 'est-18', 'est-32', 'est-34', 'est-35', 'est-42', 'est-47'],
    monitoringTools: [
      'listas de cotejo de entrenamiento vocal/corporal, verdad escénica y escucha actoral en ensayos',
      'rúbricas de dramaturgia/adaptación teatral, dirección técnica y estreno frente a público',
      'bitácoras de montaje y ensayos breves de crítica teatral estética',
    ],
    oaRemedialHints: [
      'Sistematizar ensayos escalonados con metas tempranas de texto aprendido para liberar exploración actoral.',
      'Reforzar análisis dramatúrgico (objetivo, conflicto, subtexto) y lectura estética de montajes referentes.',
      'Consolidar autoevaluación de proceso escénico y vinculación con oficios teatrales y comunicativos.',
    ],
    attitudinalKeywords: ['teatro', 'expresión', 'empatía', 'colaboración'],
    preferredAttitudinalGroup: '3M_4M',
  },

  // --- EDUCACIÓN FÍSICA Y SALUD ---
  'fd-estilos-vida-activos': {
    pedagogicalFocus: 'adherencia regular a actividad física de intensidad moderada a vigorosa, bienestar integral, entorno natural y tecnología',
    positiveFactors: [
      'la diversificación de disciplinas motrices elegidas según interés estudiantil (circuitos, senderismo, deportes, baile)',
      'el monitoreo autónomo de frecuencia cardíaca, escala de esfuerzo percibido (Borg) y progresión personal',
      'la utilización activa de espacios naturales de Villarrica y aplicaciones digitales de seguimiento saludable',
      'el liderazgo estudiantil en pausas activas y campañas escolares de bienestar físico y mental',
    ],
    obstacleFactors: [
      'irregularidad en asistencia con vestimenta adecuada o constancia de práctica física fuera del horario escolar',
      'niveles heterogéneos de condición física basal y adherencia inicial debido a sedentarismo previo',
      'dificultad para autorregular intensidades reales de trabajo cardiovascular (tendencia a sobreexigencia o pasividad)',
      'necesidad de mayor articulación reflexiva entre ejercicio físico, sueño, alimentación y salud mental',
    ],
    preferredStrategyIds: ['est-11', 'est-16', 'est-19', 'est-32', 'est-35', 'est-37', 'est-47', 'est-49', 'est-50'],
    monitoringTools: [
      'fichas de evaluación diagnóstica y progresión de condición física saludable (inicio–mitad–cierre)',
      'bitácoras o registros digitales de adherencia semanal, zonas de esfuerzo y bienestar percibido',
      'rúbricas de diseño e implementación de estrategias escolares de promoción de vida activa',
    ],
    oaRemedialHints: [
      'Personalizar metas de condición física según diagnóstico inicial evitando comparaciones punitivas.',
      'Integrar seguimiento digital sencillo de hábitos activos y aprovechamiento de entornos locales seguros.',
      'Consolidar autonomía en diseño de programas personales y campañas comunitarias de bienestar.',
    ],
    attitudinalKeywords: ['salud', 'bienestar', 'perseverancia', 'autocuidado'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-ciencias-ejercicio': {
    pedagogicalFocus: 'fisiología del ejercicio (adaptaciones agudas y crónicas), sistemas de entrenamiento, nutrición/ayudas ergogénicas y biomecánica',
    positiveFactors: [
      'la articulación práctica entre sesiones de entrenamiento sistematizado y medición fisiológica en terreno',
      'el análisis basado en evidencia científica de sistemas de entrenamiento (HIIT, fuerza, resistencia) y periodización',
      'los talleres de videoanálisis biomecánico de gestos deportivos y evaluación crítica de nutrición/ergogenia',
      'el trabajo aplicado en duplas desempeñando roles de entrenador y deportista con registro de carga',
    ],
    obstacleFactors: [
      'desfase entre comprensión teórica fisiológica/biomecánica y diseño coherente de microciclos de entrenamiento',
      'creencias previas sin respaldo científico sobre suplementos deportivos, pérdida de peso y ayudas ergogénicas',
      'dificultad para controlar variables en la medición de frecuencias, cargas externas y progresión individual',
      'necesidad de mayor rigurosidad al analizar determinantes psicológicos y sociológicos del rendimiento deportivo',
    ],
    preferredStrategyIds: ['est-01', 'est-07', 'est-13', 'est-21', 'est-25', 'est-26', 'est-30', 'est-34', 'est-37'],
    monitoringTools: [
      'baterías funcionales de rendimiento y planillas de registro de carga/frecuencia en microciclos',
      'informes técnicos de análisis fisiológico, biomecánico y evaluación nutricional deportiva',
      'rúbricas de diseño y aplicación de programas de entrenamiento evaluados en pares',
    ],
    oaRemedialHints: [
      'Reforzar conexión entre principios fisiológicos de adaptación y diseño práctico de cargas progresivas.',
      'Desmontar mitos nutricionales y de suplementación mediante análisis de evidencia científica.',
      'Consolidar evaluación integral de factores biomecánicos, psicológicos y sociológicos del deporte.',
    ],
    attitudinalKeywords: ['rendimiento', 'ciencia', 'autocuidado', 'rigor'],
    preferredAttitudinalGroup: '3M_4M',
  },
  'fd-expresion-corporal': {
    pedagogicalFocus: 'conciencia corporal, improvisación motriz, leyes de movimiento (tiempo/espacio/peso/flujo) y eficiencia expresiva',
    positiveFactors: [
      'los espacios cuidados de exploración somática, respiración y diálogo tónico-postural en grupo',
      'las dinámicas de improvisación guiada utilizando factores de movimiento (espacio, tiempo, peso, energía, flujo)',
      'la integración progresiva de acondicionamiento físico funcional al servicio de la eficiencia y expresividad motriz',
      'la creación colaborativa de secuencias expresivas sin palabras valorando la diversidad corporal',
    ],
    obstacleFactors: [
      'pudor o rigidez corporal inicial que restringe la exploración creativa de movimientos no convencionales',
      'dificultad para modular intencionalmente contraste entre fuerza, fluidez, velocidad y control postural',
      'desconexión ocasional entre preparación física base (core, flexibilidad, equilibrio) y exigencias expresivas',
      'escasa práctica previa de autoevaluación consciente sobre el propio cuerpo en movimiento',
    ],
    preferredStrategyIds: ['est-11', 'est-16', 'est-18', 'est-32', 'est-34', 'est-35', 'est-42', 'est-47'],
    monitoringTools: [
      'escalas de observación de conciencia postural, fluidez motriz y manejo de espacio/tiempo/energía',
      'rúbricas de improvisación y creación de secuencias corporales colectivas',
      'bitácoras reflexivas de percepción corporal y coevaluación respetuosa entre pares',
    ],
    oaRemedialHints: [
      'Generar rutinas progresivas de desinhibición y confianza corporal antes de improvisaciones abiertas.',
      'Trabajar explícitamente calidades de energía, peso y flujo combinadas con fortalecimiento motriz funcional.',
      'Consolidar creación corporal propia evaluando eficiencia del movimiento y comunicación expresiva.',
    ],
    attitudinalKeywords: ['corporalidad', 'expresión', 'respeto', 'autonomía'],
    preferredAttitudinalGroup: '3M_4M',
  },
};

/**
 * Perfiles pedagógicos específicos para las 20 asignaturas base (Plan Común + Ed. Diferencial NEE).
 */
export const SUBJECT_CURRICULAR_PROFILES: Record<SubjectId, CurricularSubjectProfile> = {
  lenguaje: {
    pedagogicalFocus: 'comprensión lectora crítica, interpretación literaria, escritura procesual y comunicación oral argumentada',
    positiveFactors: [
      'las rutinas semanales de lectura estratégica de textos literarios y no literarios con foco inferencial',
      'el trabajo por etapas en producción escrita (planificación, borrador, revisión entre pares y edición)',
      'los debates, tertulias literarias y análisis crítico de discursos mediáticos contemporáneos',
      'la explicitación de estrategias lectoras (subrayado de ideas clave, propósito comunicativo e inferencia)',
    ],
    obstacleFactors: [
      'dificultades en comprensión lectora inferencial y crítica ante textos extensos o argumentativos complejos',
      'brechas en cohesión, uso de conectores, ortografía acentual/puntual y progresión temática escrita',
      'lectura superficial en medios digitales con dificultad para distinguir hechos, sesgos y posturas implícitas',
      'baja autonomía en la revisión y reescritura reflexiva de textos propios',
    ],
    preferredStrategyIds: ['est-03', 'est-04', 'est-05', 'est-17', 'est-18', 'est-28', 'est-32', 'est-34', 'est-39'],
    monitoringTools: [
      'controles diagnósticos e intermedios de comprensión lectora (localización, interpretación, reflexión)',
      'rúbricas analíticas de proceso escritor en portafolio y exposiciones orales argumentadas',
      'tickets de salida de análisis de fuentes y práctica guiada tipo DIA/PAES',
    ],
    oaRemedialHints: [
      'Fortalecer estrategias explícitas de inferencia global, evaluación de propósito y análisis de discursos.',
      'Implementar clínica procesual de escritura centrada en cohesión, tesis y respaldo textual.',
      'Consolidar interpretación literaria conectando conflicto, narrador/hablante y contexto sociocultural.',
    ],
    attitudinalKeywords: ['lectura', 'comunicación', 'pensamiento crítico', 'empatía'],
  },
  matematica: {
    pedagogicalFocus: 'resolución de problemas, modelamiento matemático, argumentación cuantitativa y tránsito COPISI',
    positiveFactors: [
      'el modelamiento explícito paso a paso ("Yo hago / Hacemos / Tú haces") y bancos de ejercicios comentados',
      'el tránsito Concreto–Pictórico–Simbólico (COPISI) apoyado con visualizaciones en GeoGebra',
      'el análisis sistemático de errores algebraicos y numéricos frecuentes como instancia formativa',
      'los talleres guiados de resolución de problemas contextualizados mediante el método de Pólya',
    ],
    obstacleFactors: [
      'rezago acumulado en operatoria básica con racionales, enteros, potencias y lenguaje algebraico inicial',
      'dificultad para traducir enunciados verbales cotidianos a ecuaciones, funciones o modelos geométricos',
      'automatización mecánica de algoritmos sin verificar razonabilidad o pertinencia del resultado',
      'ansiedad matemática y baja tolerancia ante desafíos de múltiples pasos sin respuesta inmediata',
    ],
    preferredStrategyIds: ['est-01', 'est-02', 'est-03', 'est-04', 'est-08', 'est-22', 'est-23', 'est-27', 'est-29', 'est-39', 'est-47'],
    monitoringTools: [
      'cápsulas diagnósticas iniciales de prerequisitos y controles formativos semanales breves',
      'rúbricas de resolución de problemas (comprensión, estrategia, ejecución y argumentación)',
      'análisis sistemático de ítems descendidos post-prueba y ensayos de habilidades matemáticas',
    ],
    oaRemedialHints: [
      'Nivelar en las primeras 10 minutos operatoria numérica/algebraica basal antes de introducir el nuevo OA.',
      'Consolidar modelamiento mediante problemas verbales graduados en tres niveles de complejidad.',
      'Promover clima de aula que valide el ensayo-error y la verificación lógica de soluciones.',
    ],
    attitudinalKeywords: ['perseverancia', 'rigor', 'resolución', 'creatividad'],
  },
  historia: {
    pedagogicalFocus: 'pensamiento histórico y geográfico, análisis multicausal de fuentes, formación económica y ciudadanía democrática',
    positiveFactors: [
      'la lectura crítica guiada de fuentes primarias históricas, mapas temáticos y estadísticas socioeconómicas',
      'el uso de organizadores cronológicos y líneas de tiempo multicausales para articular Chile y el mundo',
      'los debates historiográficos y estudios de caso vinculados al territorio de Villarrica y La Araucanía',
      'la conexión explícita entre procesos del pasado, derechos humanos y ciudadanía contemporánea',
    ],
    obstacleFactors: [
      'dificultad para ubicar temporal y espacialmente procesos simultáneos y relaciones causa–consecuencia',
      'lectura literal de fuentes históricas sin identificar intencionalidad, contexto ni perspectiva del autor',
      'aprendizaje memorístico de fechas y hechos aislado de su interpretación estructural o económica',
      'brechas en argumentación escrita histórica fundamentada con evidencias documentales',
    ],
    preferredStrategyIds: ['est-05', 'est-06', 'est-13', 'est-17', 'est-19', 'est-25', 'est-28', 'est-30', 'est-34'],
    monitoringTools: [
      'guías evaluadas de análisis de fuentes primarias, mapas históricos e indicadores económicos',
      'rúbricas de debate histórico, ensayos breves y líneas de tiempo interpretativas',
      'controles formativos de multicausalidad y lectura crítica de prensa/estadísticas',
    ],
    oaRemedialHints: [
      'Reforzar cronología multiescalar y vocabulario conceptual (Estado, soberanía, mercado, totalitarismo).',
      'Modelar preguntas de crítica de fuente (autor, contexto, propósito y contraste con otra fuente).',
      'Consolidar articulación entre memoria histórica, derechos humanos y territorio actual.',
    ],
    attitudinalKeywords: ['democracia', 'derechos humanos', 'patrimonio', 'pensamiento crítico'],
  },
  ciencias_naturales: {
    pedagogicalFocus: 'indagación científica integrada (biología, física y química), modelamiento experimental y alfabetización científica',
    positiveFactors: [
      'las actividades experimentales frecuentes bajo metodología POE (Predecir–Observar–Explicar)',
      'el uso de maquetas, modelos físicos y simuladores PhET para visualizar partículas, fuerzas y células',
      'la lectura guiada de gráficos experimentales y escritura estructurada bajo formato CER',
      'el vínculo de contenidos científicos con fenómenos cotidianos de salud, clima y entorno local',
    ],
    obstacleFactors: [
      'ideas previas arraigadas difíciles de reestructurar respecto de fuerza, energía, materia y microorganismos',
      'dificultad para identificar variable independiente, dependiente y control en un diseño experimental',
      'obstáculos matemáticos en lectura de escalas, proporciones y gráficos cartesianos de laboratorio',
      'vocabulario científico abstracto que requiere andamiaje visual y concreto sostenido',
    ],
    preferredStrategyIds: ['est-05', 'est-06', 'est-21', 'est-22', 'est-24', 'est-25', 'est-26', 'est-30', 'est-31'],
    monitoringTools: [
      'bitácoras e informes de laboratorio POE con evaluación de hipótesis y variables',
      'tickets de salida de interpretación de gráficos y construcción de explicaciones CER',
      'rúbricas de maquetas explicativas y pruebas formativas de indagación científica',
    ],
    oaRemedialHints: [
      'Reforzar diseño experimental básico (pregunta investigable, hipótesis y variables) desde marzo.',
      'Acompañar fenómenos microscópicos con modelos concretos y simulaciones PhET interactivas.',
      'Consolidar interpretación de tablas/gráficos y argumentación basada en evidencia.',
    ],
    attitudinalKeywords: ['indagación', 'curiosidad', 'sustentabilidad', 'autocuidado'],
  },
  biologia: {
    pedagogicalFocus: 'sistemas vivos, evolución y biodiversidad, genética y división celular, homeostasis y ecología aplicada',
    positiveFactors: [
      'los laboratorios de microscopía, extracción celular y observación de ecosistemas locales',
      'el uso de organizadores gráficos y modelos tridimensionales de ADN, mitosis/meiosis y sinapsis',
      'la metodología de estudios de caso en salud sexual, inmunología y problemáticas ambientales',
      'la práctica sistemática de lectura de gráficos fisiológicos, curvas poblacionales y árboles filogenéticos',
    ],
    obstacleFactors: [
      'complejidad de distinguir procesos celulares (mitosis vs. meiosis; transcripción vs. traducción)',
      'dificultad para interpretar evidencia evolutiva, genética mendeliana y flujos energéticos tróficos',
      'alta densidad terminológica biológica que obstaculiza la comprensión de preguntas científicas',
      'tendencia a respuestas descriptivas generales sin explicitar mecanismos biológicos causales',
    ],
    preferredStrategyIds: ['est-05', 'est-06', 'est-13', 'est-21', 'est-24', 'est-25', 'est-26', 'est-30', 'est-39'],
    monitoringTools: [
      'informes de prácticas experimentales y análisis de casos clínicos o ecológicos',
      'mapas conceptuales comparativos de procesos celulares/fisiológicos y glosarios ilustrados',
      'controles breves de interpretación de gráficos y preguntas científicas contextualizadas',
    ],
    oaRemedialHints: [
      'Consolidar vocabulario celular/genético con glosario visual y cuadros comparativos guiados.',
      'Practicar lectura de gráficos biológicos y resolución de problemas genéticos paso a paso.',
      'Vincular fisiología, inmunología y ecología con evidencias locales y prevención sanitaria.',
    ],
    attitudinalKeywords: ['vida', 'biodiversidad', 'autocuidado', 'evidencia'],
  },
  fisica: {
    pedagogicalFocus: 'ondas y sonido/luz, cinemática y dinámica clásica, energía y trabajo, electricidad doméstica y astronomía',
    positiveFactors: [
      'las demostraciones experimentales simples en aula y simuladores PhET de ondas, movimiento y circuitos',
      'el modelamiento guiado de despeje de fórmulas, diagramas de cuerpo libre y análisis de unidades SI',
      'la interpretación de gráficos posición–tiempo, velocidad–tiempo y espectros ondulatorios',
      'el análisis de errores frecuentes en conversión de unidades y signo de magnitudes vectoriales',
    ],
    obstacleFactors: [
      'vacíos matemáticos en proporcionalidad, ecuaciones lineales, potencias y gráficos en el plano cartesiano',
      'concepciones intuitivas aristotélicas sobre fuerza, inercia, gravedad y propagación de ondas',
      'dificultad para seleccionar la ley o ecuación pertinente frente a un enunciado contextualizado',
      'errores recurrentes en conversión de unidades (km/h a m/s, kWh, prefijos) y lectura vectorial',
    ],
    preferredStrategyIds: ['est-03', 'est-04', 'est-08', 'est-21', 'est-22', 'est-25', 'est-26', 'est-27', 'est-29'],
    monitoringTools: [
      'guías escalonadas de resolución física (datos, diagrama, fórmula, unidad y validación)',
      'reportes breves de laboratorio POE y simulaciones virtuales evaluadas por rúbrica',
      'controles formativos de interpretación de gráficos cinemáticos y circuitos eléctricos',
    ],
    oaRemedialHints: [
      'Reforzar conversión de unidades, despeje algebraico y gráficos cartesianos al inicio del semestre.',
      'Desmontar ideas previas sobre fuerza y movimiento mediante experiencias POE y simulaciones PhET.',
      'Consolidar seguridad eléctrica, conservación energética y análisis cuantitativo aplicado.',
    ],
    attitudinalKeywords: ['modelamiento', 'rigor', 'indagación', 'seguridad'],
  },
  quimica: {
    pedagogicalFocus: 'estructura atómica y enlace, estequiometría y disoluciones, reacciones químicas, química orgánica y medioambiente',
    positiveFactors: [
      'las prácticas experimentales de laboratorio (cambios químicos, pH, disoluciones, gases y conductividad)',
      'el tránsito desde modelos atómicos/moleculares concretos hacia representación simbólica y estequiométrica',
      'el banco de ejercicios resueltos paso a paso para balanceo de ecuaciones, mol y concentración porcentual/molar',
      'la conexión contextual con calidad del aire local, química cotidiana y seguridad en manipulación',
    ],
    obstacleFactors: [
      'abstracción elevada del concepto de mol, masa molar y proporcionalidad estequiométrica',
      'dificultades persistentes en balanceo por tanteo, nomenclatura inorgánica/orgánica y enlaces',
      'errores aritméticos en cálculos de disoluciones (% m/m, % m/v, molaridad y diluciones)',
      'lectura fragmentada de la tabla periódica sin relacionar configuración electrónica con reactividad',
    ],
    preferredStrategyIds: ['est-04', 'est-08', 'est-21', 'est-22', 'est-23', 'est-24', 'est-26', 'est-27', 'est-29'],
    monitoringTools: [
      'informes de laboratorio químico con registro de observaciones, ecuaciones y cálculo de rendimiento',
      'talleres escalonados de balanceo, mol y disoluciones con corrección activa de errores',
      'tickets de salida de tabla periódica, enlace químico y nomenclatura orgánica',
    ],
    oaRemedialHints: [
      'Reforzar concepto de mol, masa molar y proporcionalidad antes de avanzar a disoluciones y reactivo limitante.',
      'Utilizar modelos moleculares físicos y simuladores PhET para visualizar conservación de masa y enlace.',
      'Consolidar química orgánica y reacciones cotidianas con prácticas seguras y contextualizadas.',
    ],
    attitudinalKeywords: ['experimentación', 'seguridad', 'sustentabilidad', 'rigor'],
  },
  ciencias_ciudadania: {
    pedagogicalFocus: 'alfabetización científica ciudadana en Bienestar y Salud, Seguridad y Autocuidado, Ambiente y Tecnología',
    positiveFactors: [
      'el enfoque modular basado en proyectos ciudadanos sobre salud juvenil, riesgos volcánicos/sísmicos y ambiente local',
      'el análisis crítico de evidencias sanitarias, etiquetas, Hojas de Seguridad (HDS) y desinformación científica',
      'la comparación respetuosa entre medicina convencional y medicina tradicional mapuche del territorio',
      'el diseño colaborativo de prototipos o campañas preventivas escolares de impacto comunitario',
    ],
    obstacleFactors: [
      'persistencia de pseudociencia y creencias no verificadas tomadas desde redes sociales sobre salud y ambiente',
      'dificultad para integrar conocimientos de biología, química y física en un mismo problema ciudadano complejo',
      'desigual rigor metodológico al recolectar y graficar datos en proyectos ambientales o de seguridad',
      'necesidad de fortalecer la argumentación científica oral y escrita ante la comunidad escolar',
    ],
    preferredStrategyIds: ['est-12', 'est-13', 'est-17', 'est-19', 'est-20', 'est-25', 'est-28', 'est-30', 'est-34'],
    monitoringTools: [
      'rúbricas de proyectos ciudadanos por módulo (Salud, Seguridad, Sostenibilidad y Tecnología)',
      'pautas de evaluación de confiabilidad de fuentes científicas y análisis de casos locales',
      'informes de diagnóstico territorial y presentaciones comunitarias evaluadas con lista de cotejo',
    ],
    oaRemedialHints: [
      'Fortalecer lectura crítica de datos epidemiológicos, ambientales y hojas de seguridad cotidiana.',
      'Articular los 4 módulos MINEDUC mediante proyectos integrados contextualizados en Villarrica.',
      'Consolidar argumentación basada en evidencia científica y criterios éticos frente a tecnologías.',
    ],
    attitudinalKeywords: ['ciudadanía', 'salud', 'ambiente', 'tecnología'],
    preferredAttitudinalGroup: '3M_4M',
  },
  educacion_ciudadana: {
    pedagogicalFocus: 'democracia y Estado de Derecho, derechos humanos, justicia económica, pluralismo y participación ciudadana activa',
    positiveFactors: [
      'el análisis de casos reales de acceso a la justicia, probidad pública, derechos laborales y políticas estatales',
      'las mesas deliberativas comparando perspectivas filosófico-políticas (liberalismo, republicanismo, comunitarismo)',
      'la evaluación crítica de redes sociales, algoritmos, medios masivos y resguardo de la privacidad ciudadana',
      'los proyectos escolares de participación democrática y mejora territorial inclusiva',
    ],
    obstacleFactors: [
      'desafección cívica inicial y escaso conocimiento de atribuciones concretas de instituciones públicas y locales',
      'dificultad para relacionar conceptos normativos (libertad, igualdad, solidaridad) con presupuestos y políticas públicas',
      'opiniones polarizadas expresadas sin evidencia jurídica, institucional o socioeconómica verificada',
      'poca práctica previa en elaboración de proyectos ciudadanos viables con diagnóstico comunitario',
    ],
    preferredStrategyIds: ['est-12', 'est-13', 'est-17', 'est-18', 'est-25', 'est-28', 'est-34', 'est-35', 'est-47'],
    monitoringTools: [
      'rúbricas de deliberación ciudadana y estudio de casos constitucionales/de derechos humanos',
      'dossieres de análisis crítico de políticas públicas, mundo laboral y ciudadanía digital',
      'evaluación de proyecto ciudadano escolar en dimensiones de diagnóstico, ejecución y corresponsabilidad',
    ],
    oaRemedialHints: [
      'Conectar institucionalidad democrática y Estado de Derecho con mecanismos concretos de tutela de derechos.',
      'Reforzar lectura de indicadores laborales, tributarios y socioambientales en debates fundamentados.',
      'Consolidar ciudadanía digital crítica y proyectos escolares de participación activa.',
    ],
    attitudinalKeywords: ['democracia', 'derechos humanos', 'pluralismo', 'participación'],
    preferredAttitudinalGroup: '3M_4M',
  },
  filosofia: {
    pedagogicalFocus: 'asombro y pregunta filosófica, ontología, epistemología y verdad, ética política y argumentación crítica',
    positiveFactors: [
      'las comunidades de indagación y seminarios socráticos a partir de preguntas radicales del estudiantado',
      'el diálogo guiado con fragmentos filosóficos breves de diversas tradiciones y épocas',
      'los ejercicios explícitos de análisis de validez argumentativa, detección de falacias y contradicciones',
      'la transferencia de dilemas éticos, epistemológicos y tecnológicos hacia la realidad juvenil actual',
    ],
    obstacleFactors: [
      'dificultad inicial para superar el relativismo acrítico ("cada uno opina lo que quiere") sin fundamentar razones',
      'obstáculos comprensivos ante vocabulario filosófico técnico (ontología, epistemología, validez vs. verdad)',
      'resistencia a formular preguntas filosóficas abiertas más allá de respuestas cerradas de memoria',
      'desfase entre participación oral entusiasta y solidez estructural al redactar ensayos filosóficos',
    ],
    preferredStrategyIds: ['est-06', 'est-13', 'est-17', 'est-18', 'est-28', 'est-30', 'est-32', 'est-34', 'est-47'],
    monitoringTools: [
      'bitácoras de preguntas filosóficas y comentarios analíticos de textos primarios breves',
      'rúbricas de diálogo filosófico, identificación de falacias y ensayos argumentativos',
      'coevaluación crítica sobre solidez, coherencia interna y respeto deliberativo',
    ],
    oaRemedialHints: [
      'Andamiar lectura filosófica mediante glosario conceptual y análisis guiado de premisas y conclusiones.',
      'Sistematizar práctica escrita de evaluación de argumentos y detección de falacias cotidianas.',
      'Consolidar postura ética y epistemológica fundamentada frente a ciencia, tecnología y sociedad.',
    ],
    attitudinalKeywords: ['asombro', 'argumentación', 'ética', 'pensamiento crítico'],
    preferredAttitudinalGroup: '3M_4M',
  },
  ingles: {
    pedagogicalFocus: 'comprensión auditiva y lectora (listening/reading) y producción oral y escrita comunicativa (speaking/writing)',
    positiveFactors: [
      'las rutinas comunicativas contextualizadas de listening y speaking con audios auténticos graduados',
      'el andamiaje visual de vocabulario temático, chunks funcionales y estrategias de skimming/scanning',
      'los talleres procesuales de escritura breve (correos, reseñas, ensayos) con conectores y edición guiada',
      'el clima de aula seguro que reduce la ansiedad lingüística al interactuar oralmente en inglés',
    ],
    obstacleFactors: [
      'brechas muy heterogéneas en vocabulario receptivo y dominio gramatical elemental al ingreso del nivel',
      'ansiedad comunicativa y temor al error fonético que inhiben la participación oral espontánea',
      'dificultad para comprender audios a velocidad natural sin apoyo de transcripción o predicción previa',
      'traducción literal palabra por palabra desde el español al redactar textos escritos en inglés',
    ],
    preferredStrategyIds: ['est-02', 'est-03', 'est-06', 'est-11', 'est-15', 'est-18', 'est-32', 'est-41', 'est-46', 'est-47'],
    monitoringTools: [
      'listas de cotejo comunicativas de interacción oral (role-play, exposiciones breves) sin sanción punitiva',
      'controles formativos de comprensión auditiva y lectora con estrategias explícitas (skimming/scanning)',
      'rúbricas de proceso escritor evaluando coherencia comunicativa, vocabulario temático y cohesión',
    ],
    oaRemedialHints: [
      'Reforzar comprensión auditiva con pre-listening visual, palabras clave y repetición segmentada.',
      'Generar interacciones orales en parejas (Think-Pair-Share) antes de exposiciones frente al curso.',
      'Consolidar escritura procesual con plantillas de conectores y vocabulario de alta frecuencia.',
    ],
    attitudinalKeywords: ['comunicación', 'interculturalidad', 'confianza', 'inglés'],
  },
  artes_visuales: {
    pedagogicalFocus: 'creación visual personal/colectiva, experimentación de lenguajes y materiales, análisis estético y patrimonio',
    positiveFactors: [
      'el trabajo de taller práctico explorando técnicas pictóricas, gráficas, tridimensionales y fotografía',
      'el uso de bitácora de bocetos, investigación de referentes visuales y registro de decisiones creativas',
      'las instancias de apreciación comentada de arte chileno, latinoamericano y patrimonio regional',
      'la retroalimentación formativa sobre composición, color, luz y propósito expresivo durante el proceso',
    ],
    obstacleFactors: [
      'autocensura estética ("no sé dibujar") que frena la experimentación con lenguajes expresivos diversos',
      'tendencia a entregar trabajos finales sin desarrollar etapa previa de investigación, boceto y bitácora',
      'desfase en manejo de terminología visual (composición, contraste, perspectiva, simbolismo) al analizar obras',
      'tiempos acotados de clase para secado, montaje y limpieza en técnicas materiales complejas',
    ],
    preferredStrategyIds: ['est-04', 'est-12', 'est-19', 'est-32', 'est-34', 'est-35', 'est-37', 'est-42'],
    monitoringTools: [
      'bitácora artística de bocetos, pruebas de color/materialidad y referentes investigados',
      'rúbricas analíticas de proceso creativo y obra visual final con criterios conocidos previamente',
      'pautas de apreciación estética y autoevaluación de decisiones expresivas',
    ],
    oaRemedialHints: [
      'Valorar y evaluar explícitamente la bitácora de exploración y no solo el acabado técnico final.',
      'Ampliar repertorio con lenguajes contemporáneos (collage, fotografía, esténcil, intervención espacial).',
      'Consolidar análisis estético conectado a identidad territorial y referentes artísticos diversos.',
    ],
    attitudinalKeywords: ['creatividad', 'expresión', 'patrimonio', 'sensibilidad'],
  },
  musica: {
    pedagogicalFocus: 'interpretación vocal e instrumental, creación sonora y arreglo, audición crítica y contextos culturales musicales',
    positiveFactors: [
      'la práctica musical colectiva progresiva adaptando melodías, ritmos y acompañamientos al curso',
      'la audición guiada de repertorios chilenos, pueblos originarios, música popular y universal',
      'la integración de creación sonora y paisajes acústicos vinculados a experiencias del entorno',
      'el ensayo grupal colaborativo con respeto por los roles rítmicos, melódicos y armónicos',
    ],
    obstacleFactors: [
      'disparidad marcada entre estudiantes con práctica instrumental previa y quienes recién se inician',
      'dificultades en mantención estable del pulso, coordinación rítmica y afinación grupal',
      'inhibición vocal al cantar frente a compañeros en etapas de cambio vocal o inseguridad',
      'análisis musical descriptivo básico sin vincular elementos sonoros (timbre, forma, textura) con su contexto',
    ],
    preferredStrategyIds: ['est-03', 'est-07', 'est-16', 'est-32', 'est-34', 'est-35', 'est-42', 'est-47'],
    monitoringTools: [
      'listas de cotejo de práctica musical progresiva (pulso, ritmo, entonación y ajuste grupal)',
      'rúbricas de interpretación y creación sonora por niveles de desempeño accesibles',
      'fichas de audición apreciativa contextualizada y coevaluación de ensayos',
    ],
    oaRemedialHints: [
      'Graduar arreglos instrumentales/vocales en capas rítmicas y melódicas de distinta dificultad.',
      'Instalar audición activa guiada identificando explícitamente timbre, forma y contexto cultural.',
      'Fomentar creación grupal y clima seguro para la expresión vocal e instrumental.',
    ],
    attitudinalKeywords: ['música', 'expresión', 'colaboración', 'cultura'],
  },
  educacion_fisica: {
    pedagogicalFocus: 'habilidades motrices y deportes colaborativos, condición física orientada a la salud, vida activa y autocuidado',
    positiveFactors: [
      'las sesiones prácticas estructuradas en circuitos progresivos, juegos predeportivos y deportes colectivos',
      'la evaluación centrada en el progreso personal de condición física saludable y hábitos de autocuidado',
      'el trabajo en equipo promoviendo juego limpio, inclusión motriz, liderazgo y respeto a la diversidad',
      'la articulación entre práctica motriz, hidratación, calentamiento, higiene y prevención de lesiones',
    ],
    obstacleFactors: [
      'inasistencia práctica reiterada o falta de indumentaria deportiva que disminuye tiempo motor efectivo',
      'brechas amplias en coordinación motriz, resistencia aeróbica y fuerza funcional al inicio del año',
      'desmotivación de estudiantes menos familiarizados con deportes tradicionales competitivos',
      'conocimiento superficial sobre dosificación segura del esfuerzo, frecuencia cardíaca y recuperación',
    ],
    preferredStrategyIds: ['est-11', 'est-15', 'est-16', 'est-19', 'est-32', 'est-35', 'est-47', 'est-49', 'est-50'],
    monitoringTools: [
      'pautas diagnósticas y formativas de progreso individual en cualidades físicas saludables',
      'escalas de apreciación de participación activa, trabajo en equipo, seguridad y juego limpio',
      'autoevaluaciones y registros simples de frecuencia cardíaca, esfuerzo y hábitos de vida activa',
    ],
    oaRemedialHints: [
      'Diversificar actividades motrices (circuitos funcionales, expresión corporal, juegos cooperativos) para incluir a todos.',
      'Evaluar mejora personal respecto del propio diagnóstico y constancia de práctica saludable.',
      'Consolidar autonomía en calentamiento, estiramiento, hidratación y manejo del esfuerzo.',
    ],
    attitudinalKeywords: ['salud', 'juego limpio', 'inclusión', 'perseverancia'],
  },
  tecnologia: {
    pedagogicalFocus: 'análisis de necesidades locales, diseño y prototipado de soluciones tecnológicas, pruebas de calidad e impacto ambiental/digital',
    positiveFactors: [
      'el Aprendizaje Basado en Proyectos (ABP) diseñando objetos o servicios que resuelven problemas reales escolares',
      'el trabajo sistemático por fases (diagnóstico, diseño técnico, planificación, construcción y prueba)',
      'la evaluación crítica del ciclo de vida de materiales, sustentabilidad, reciclaje y consumo energético',
      'el uso responsable y creativo de herramientas digitales de diseño, presentaciones y hojas de cálculo',
    ],
    obstacleFactors: [
      'tendencia a construir directamente sin completar fase previa de planificación, bocetos y selección material',
      'dificultad para anticipar costos, seguridad de uso de herramientas y tiempos reales de fabricación',
      'uso mecánico de herramientas digitales sin criterio crítico sobre privacidad, ciberseguridad o validez',
      'evaluación superficial del propio producto sin aplicar pruebas de funcionalidad ni recoger mejoras de usuarios',
    ],
    preferredStrategyIds: ['est-04', 'est-12', 'est-13', 'est-16', 'est-24', 'est-32', 'est-34', 'est-35', 'est-46'],
    monitoringTools: [
      'bitácoras de proyecto tecnológico con bocetos, carta Gantt simple y listado de materiales/seguridad',
      'rúbricas de prototipo funcional evaluando pertinencia, calidad constructiva y criterio ambiental',
      'pautas de prueba de usuario y coevaluación de impacto social/ambiental de la solución',
    ],
    oaRemedialHints: [
      'Exigir aprobación de diseño previo, plano simple y protocolos de seguridad antes del armado.',
      'Intencionar análisis de sustentabilidad material y uso seguro de herramientas digitales.',
      'Consolidar etapa de prueba real, detección de fallas y rediseño iterativo.',
    ],
    attitudinalKeywords: ['innovación', 'sustentabilidad', 'diseño', 'responsabilidad'],
  },
  orientacion: {
    pedagogicalFocus: 'autoconocimiento y bienestar socioemocional, prevención de riesgos, convivencia escolar, ciudadanía y proyecto de vida',
    positiveFactors: [
      'los círculos de conversación guiada en clima de confianza, confidencialidad y escucha empática',
      'las dinámicas participativas sobre regulación emocional, vínculos sanos y prevención de violencia/ciberacoso',
      'la articulación con familia, equipo de convivencia y orientación vocacional en trayectorias futuras',
      'los talleres prácticos de hábitos de estudio, organización semanal y toma de decisiones responsables',
    ],
    obstacleFactors: [
      'resistencia de algunos estudiantes a expresar emociones o dificultades personales en sesiones grupales amplias',
      'contingencias de convivencia cotidiana que demandan tiempo adicional de contención y mediación formativa',
      'baja sistematización previa de técnicas de autorregulación emocional y planificación del estudio',
      'incertidumbre vocacional o desinformación respecto de trayectorias educativas y laborales post-egreso',
    ],
    preferredStrategyIds: ['est-13', 'est-16', 'est-18', 'est-35', 'est-47', 'est-48', 'est-49', 'est-50'],
    monitoringTools: [
      'registros cualitativos de participación en consejos de curso, dinámicas formativas y círculos de diálogo',
      'bitácoras personales de metas socioemocionales, hábitos de estudio y proyecto de vida',
      'escalas de apreciación formativa de convivencia, empatía y articulación con apoderados/PIE',
    ],
    oaRemedialHints: [
      'Resguardar espacios breves semanales de diálogo seguro en grupos pequeños o parejas.',
      'Integrar herramientas prácticas de regulación emocional, convivencia digital y proyecto vocacional.',
      'Articular seguimiento oportuno con Equipo de Convivencia, PIE y familias.',
    ],
    attitudinalKeywords: ['bienestar', 'convivencia', 'empatía', 'proyecto de vida'],
  },
  educacion_diferencial: {
    pedagogicalFocus: 'Programa NEE / PIE (Decreto 83 DUA y Decreto 170): acceso curricular, habilidades cognitivas, lectoescritura/cálculo funcional, autorregulación y vida adulta',
    positiveFactors: [
      'la codocencia sistemática en aula común y apoyos personalizados en aula de recursos junto al equipo multiprofesional',
      'la aplicación de principios DUA (múltiples medios de representación, expresión y compromiso) en guías y evaluaciones',
      'la implementación y seguimiento trimestral de Planes de Adecuación Curricular Individual (PACI) y PAI',
      'la segmentación de consignas, apoyos visuales concretos, tiempos flexibles y trabajo articulado con las familias',
    ],
    obstacleFactors: [
      'alta heterogeneidad de diagnósticos NEE transitorias y permanentes que exige diversificación continua de apoyos',
      'desfase en funciones ejecutivas (atención sostenida, memoria de trabajo, planificación y autorregulación emocional)',
      'dificultades en comprensión lectora funcional, fluidez o razonamiento lógico-matemático basal',
      'necesidad de mayor coordinación horaria previa entre docente de asignatura y educadora diferencial para codocencia',
    ],
    preferredStrategyIds: ['est-01', 'est-03', 'est-23', 'est-32', 'est-41', 'est-42', 'est-43', 'est-44', 'est-45', 'est-46', 'est-48', 'est-49'],
    monitoringTools: [
      'seguimiento trimestral de metas PACI/PAI y registro de progreso individual por OA adaptado (Decreto 83/170)',
      'listas de cotejo funcionales de autonomía, lectoescritura, cálculo práctico y habilidades adaptativas',
      'reuniones bimestrales de equipo PIE, codocencia y entrevistas de retroalimentación con apoderados',
    ],
    oaRemedialHints: [
      'Implementar adecuaciones curriculares de acceso (tiempo, segmentación, apoyos visuales) y objetivos priorizados PACI.',
      'Fortalecer funciones ejecutivas y habilidades instrumentales funcionales mediante ciclo COPISI y modelamiento cercano.',
      'Asegurar coordinación permanente entre aula común, aula de recursos, profesionales PIE y familia.',
    ],
    attitudinalKeywords: ['inclusión', 'DUA', 'autonomía', 'NEE', 'PIE'],
    preferredAttitudinalGroup: 'NEE',
  },
  fd_1: {
    pedagogicalFocus: 'profundización disciplinar del bloque FD 1 (indagación teórica, modelamiento metodológico y síntesis aplicada)',
    positiveFactors: [
      'la profundización metodológica semanal propia del bloque de Formación Diferenciada 1',
      'el aprendizaje basado en problemas y proyectos de indagación contextualizados',
      'la retroalimentación formativa cercana sobre productos académicos y procedimientos especializados',
      'el trabajo autónomo guiado con fuentes primarias, datos o repertorios técnicos específicos',
    ],
    obstacleFactors: [
      'mayor demanda cognitiva y terminológica respecto de la Formación General común',
      'necesidad de nivelar prerequisitos instrumentales al inicio del año lectivo',
      'gestión del tiempo autónomo en proyectos de indagación extensos por etapas',
      'heterogeneidad en hábitos de argumentación y defensa fundamentada de hallazgos',
    ],
    preferredStrategyIds: ['est-04', 'est-12', 'est-13', 'est-25', 'est-28', 'est-30', 'est-32', 'est-34'],
    monitoringTools: [
      'rúbricas analíticas de proceso, indagación o producción especializada en FD 1',
      'controles formativos periódicos y bitácoras de avance por unidad',
      'evaluación de presentaciones o defensas finales ante pares y docentes',
    ],
    oaRemedialHints: [
      'Reforzar prerequisitos metodológicos del bloque FD 1 en la Unidad 0 de nivelación.',
      'Dividir proyectos de profundización en hitos semanales con retroalimentación descriptiva.',
      'Consolidar comunicación y defensa rigurosa de resultados disciplinares.',
    ],
    attitudinalKeywords: ['profundización', 'indagación', 'autonomía', 'pensamiento crítico'],
    preferredAttitudinalGroup: '3M_4M',
  },
  fd_2: {
    pedagogicalFocus: 'análisis crítico, aplicación metodológica y proyectos especializados del bloque FD 2',
    positiveFactors: [
      'el análisis aplicado de casos, datos o producciones propias del bloque de Formación Diferenciada 2',
      'la articulación entre teoría especializada y resolución práctica de desafíos del entorno',
      'las instancias de coevaluación entre pares y retroalimentación formativa focalizada',
      'el uso de herramientas técnicas, digitales o analíticas pertinentes al electivo FD 2',
    ],
    obstacleFactors: [
      'brechas iniciales en manejo procedimental y lectura crítica especializada',
      'dificultad para transferir modelos teóricos hacia situaciones nuevas o problemáticas locales',
      'ritmos diversos de apropiación conceptual en temas de mayor abstracción',
      'necesidad de mayor práctica sistemática en sustentación argumentativa de conclusiones',
    ],
    preferredStrategyIds: ['est-05', 'est-13', 'est-17', 'est-25', 'est-29', 'est-32', 'est-35', 'est-38'],
    monitoringTools: [
      'talleres prácticos aplicados y controles formativos por objetivo diferenciado en FD 2',
      'rúbricas de proyectos o ensayos críticos y seguimiento de portafolio',
      'listas de cotejo de revisión cruzada y exposición de cierre semestral',
    ],
    oaRemedialHints: [
      'Nivelar conceptos instrumentales basales al iniciar el electivo FD 2.',
      'Modelar análisis de errores frecuentes y transferencias hacia casos reales.',
      'Consolidar proyectos aplicados con retroalimentación iterativa.',
    ],
    attitudinalKeywords: ['análisis', 'rigor', 'colaboración', 'aplicación'],
    preferredAttitudinalGroup: '3M_4M',
  },
  fd_3: {
    pedagogicalFocus: 'praxis especializada, diseño de proyectos, bienestar o innovación en el bloque FD 3',
    positiveFactors: [
      'la metodología práctica de taller y desarrollo de proyectos aplicados en el bloque FD 3',
      'el trabajo colaborativo con roles definidos y seguimiento periódico de metas',
      'la vinculación directa de los aprendizajes con trayectorias vocacionales y entorno comunitario',
      'la evaluación diversificada centrada en procesos, prototipos, prácticas o desempeños reales',
    ],
    obstacleFactors: [
      'desniveles iniciales en destrezas técnicas o hábitos de trabajo autónomo del bloque FD 3',
      'coordinación de tiempos para completar fases de diseño, ejecución práctica y evaluación crítica',
      'dificultad para documentar y fundamentar técnicamente las decisiones tomadas en el proceso',
      'necesidad de fortalecer el vínculo reflexivo entre práctica realizada y criterios de calidad',
    ],
    preferredStrategyIds: ['est-11', 'est-12', 'est-16', 'est-19', 'est-32', 'est-34', 'est-37', 'est-42'],
    monitoringTools: [
      'bitácoras de proceso práctico y rúbricas de proyectos o desempeños en FD 3',
      'escalas de apreciación formativa y coevaluación de trabajo colaborativo',
      'presentaciones finales vinculadas a entorno local y proyección vocacional',
    ],
    oaRemedialHints: [
      'Instalar metas semanales verificables desde el inicio para sostener continuidad práctica.',
      'Reforzar fundamentación técnica y autoevaluación de proceso en cada unidad.',
      'Consolidar vinculación con comunidad escolar y proyección post-egreso.',
    ],
    attitudinalKeywords: ['proyecto', 'autonomía', 'entorno', 'proyección'],
    preferredAttitudinalGroup: '3M_4M',
  },
};

export function getCurricularProfile(
  subjectId: SubjectId,
  differentiatedOptionId?: string
): CurricularSubjectProfile {
  if (
    (subjectId === 'fd_1' || subjectId === 'fd_2' || subjectId === 'fd_3') &&
    differentiatedOptionId &&
    ELECTIVE_CURRICULAR_PROFILES[differentiatedOptionId]
  ) {
    return ELECTIVE_CURRICULAR_PROFILES[differentiatedOptionId];
  }
  return SUBJECT_CURRICULAR_PROFILES[subjectId] ?? DEFAULT_PROFILE;
}
