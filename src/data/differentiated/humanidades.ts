import { DifferentiatedSubjectOption } from '../../types/planning';

export const HUMANIDADES_DIFFERENTIATED_OPTIONS: DifferentiatedSubjectOption[] = [
  // 1. LENGUA Y LITERATURA
  {
    id: 'fd-taller-literatura',
    area: 'lenguaje',
    areaLabel: 'Lengua y Literatura',
    name: 'Taller de Literatura',
    shortDescription:
      'Producción creativa literaria, experimentación con recursos estilísticos y lectura estética compartida (3° y 4° Medio · 6 OA oficiales).',
    oas: [
      {
        id: 'fdo-tl-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Creación literaria, imaginación y voz autoral',
        description:
          'Producir textos pertenecientes a diversos géneros discursivos y literarios para expresar e interpretar experiencias humanas y visiones de mundo, asumiendo una postura estética personal.',
        prioritized: true,
      },
      {
        id: 'fdo-tl-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Creación literaria, imaginación y voz autoral',
        description:
          'Construir textos literarios a partir de la exploración de diversas fuentes, referentes literarios nacionales e internacionales, imaginarios culturales y experiencias personales o colectivas.',
        prioritized: true,
      },
      {
        id: 'fdo-tl-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Experimentación intertextual y recursos estilísticos',
        description:
          'Experimentar con diversas estrategias compositivas, registros, perspectivas narrativas, recursos fónicos, léxicos y sintácticos para enriquecer el efecto estético de sus creaciones.',
        prioritized: true,
      },
      {
        id: 'fdo-tl-oa4',
        code: 'OA 4',
        unit: 2,
        unitName: 'Unidad 2: Experimentación intertextual y recursos estilísticos',
        description:
          'Establecer relaciones intertextuales con otras obras literarias y artísticas (cine, música, fotografía y artes visuales) en la creación y lectura interpretativa de textos propios.',
      },
      {
        id: 'fdo-tl-oa5',
        code: 'OA 5',
        unit: 3,
        unitName: 'Unidad 3: Talleres de escritura, revisión y crítica literaria',
        description:
          'Evaluar y retroalimentar críticamente creaciones literarias propias y de sus pares en comunidades de lectores, considerando propósito estético, coherencia interna y estilo.',
        prioritized: true,
      },
      {
        id: 'fdo-tl-oa6',
        code: 'OA 6',
        unit: 4,
        unitName: 'Unidad 4: Edición, antología y socialización de obra',
        description:
          'Producir y editar publicaciones literarias o montajes expresivos individuales y colectivos (antologías, fanzines, recitales o audiolibros) destinados a públicos diversos.',
      },
    ],
    suggestedActivities: [
      'Bitácora de escritura creativa semanal a partir de estímulos visuales, sonoros y crónicas locales de Villarrica y La Araucanía',
      'Taller de microficción y cuento contemporáneo explorando voz narrativa, elipsis y remate significativo',
      'Lectura comparada de poesía chilena y latinoamericana con creación de poemarios en verso libre',
      'Ejercicio de reescritura intertextual y parodia a partir de mitos, relatos clásicos o canciones contemporáneas',
      'Laboratorio de dramaturgia breve: conflicto escénico, acotaciones y lectura dramatizada en grupos',
      'Círculo de taller literario con rúbrica de retroalimentación estética constructiva entre pares',
      'Clínica de estilo y edición: corrección de ritmo, metáforas, cohesión e intención poética',
      'Exploración de crónica literaria y autoficción vinculada a memoria familiar y territorio',
      'Diseño de libro-objeto, fanzine o antología digital ilustrada del taller semestral',
      'Conversatorio con autores regionales o análisis de entrevistas sobre oficio literario',
      'Montaje de recital poético, podcast narrativo o café literario abierto a la comunidad escolar',
      'Portafolio antológico final con prólogo reflexivo sobre la evolución de la propia voz autoral',
    ],
  },
  {
    id: 'fd-lectura-escritura-esp',
    area: 'lenguaje',
    areaLabel: 'Lengua y Literatura',
    name: 'Lectura y Escritura Especializadas',
    shortDescription:
      'Alfabetización académica, síntesis de literatura especializada y producción de textos de investigación en diversas disciplinas (3° y 4° Medio · 5 OA oficiales).',
    oas: [
      {
        id: 'fdo-le-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Comunidades discursivas y géneros especializados',
        description:
          'Producir textos pertenecientes a diversos géneros discursivos propios de ámbitos académicos y disciplinares, ajustándose a sus convenciones, propósito comunicativo y audiencia.',
        prioritized: true,
      },
      {
        id: 'fdo-le-oa2',
        code: 'OA 2',
        unit: 2,
        unitName: 'Unidad 2: Búsqueda, validación y síntesis de fuentes académicas',
        description:
          'Buscar, evaluar y seleccionar información confiable en fuentes especializadas (artículos científicos, monografías y repositorios académicos) considerando rigor metodológico y pertinencia.',
        prioritized: true,
      },
      {
        id: 'fdo-le-oa3',
        code: 'OA 3',
        unit: 3,
        unitName: 'Unidad 3: Escritura académica, citación y rigor argumentativo',
        description:
          'Utilizar diversas estrategias para construir y transformar el conocimiento por escrito (fichaje, paráfrasis, síntesis, cita directa e indirecta y referenciación formal), resguardando la probidad académica.',
        prioritized: true,
      },
      {
        id: 'fdo-le-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Escritura académica, citación y rigor argumentativo',
        description:
          'Revisar y editar textos especializados atendiendo a la progresión temática, cohesión, precisión terminológica, multimodalidad y convenciones de la comunidad discursiva.',
      },
      {
        id: 'fdo-le-oa5',
        code: 'OA 5',
        unit: 4,
        unitName: 'Unidad 4: Comunicación académica y defensa de investigaciones',
        description:
          'Comunicar y socializar hallazgos de investigación mediante géneros escritos y orales formales (ensayo académico, informe técnico, póster científico y ponencia), respondiendo preguntas críticas.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Análisis estructural comparativo de artículos científicos (IMRyD), ensayos humanísticos e informes técnicos',
      'Taller práctico de búsqueda booleana en bases de datos académicas (SciELO, RedALyC, Google Scholar)',
      'Evaluación de confiabilidad de fuentes mediante matriz de autoría, respaldo empírico y vigencia',
      'Construcción de fichas de resumen, matrices de síntesis bibliográfica y mapas de estado del arte',
      'Taller intensivo de paráfrasis rigurosa y normas de citación APA 7ª edición para evitar el plagio',
      'Redacción guiada de introducción académica con planteamiento del problema, objetivo y justificación',
      'Laboratorio de conectores académicos, nominalización y precisión léxica por área del conocimiento',
      'Diseño de tablas, gráficos y esquemas multimodales integrados coherentemente en informes escritos',
      'Revisión cruzada entre pares ("revisión por pares ciega") usando pauta de rigor discursivo',
      'Redacción y edición final de artículo o monografía de investigación escolar interdisciplinaria',
      'Diseño de póster científico o infografía académica de divulgación',
      'Simposio escolar: presentación oral cronometrada (ponencia) y defensa ante preguntas del curso',
    ],
  },
  {
    id: 'fd-participacion-argumentacion',
    area: 'lenguaje',
    areaLabel: 'Lengua y Literatura',
    name: 'Participación y Argumentación en Democracia',
    shortDescription:
      'Diálogo racional, evaluación crítica de evidencias y deliberación ciudadana sobre controversias públicas (3° y 4° Medio · 7 OA oficiales).',
    oas: [
      {
        id: 'fdo-pad-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Controversias públicas y diálogo argumentado',
        description:
          'Construir colectivamente conclusiones, soluciones, preguntas, hipótesis o acuerdos que surjan de discusiones argumentadas y razonadas, en torno a temas controversiales de la vida y la sociedad actual.',
        prioritized: true,
      },
      {
        id: 'fdo-pad-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Controversias públicas y diálogo argumentado',
        description:
          'Dialogar argumentativamente, privilegiando el componente racional de la argumentación, estableciendo relaciones lógicas válidas y extrayendo conclusiones razonadas.',
        prioritized: true,
      },
      {
        id: 'fdo-pad-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Legitimidad del conocimiento y evaluación de evidencias',
        description:
          'Evaluar diversas formas en que se legitima el conocimiento contenido en los discursos (investigación científica, autoridad, experiencia personal, entre otras), considerando aceptabilidad, suficiencia y pertinencia.',
        prioritized: true,
      },
      {
        id: 'fdo-pad-oa4',
        code: 'OA 4',
        unit: 2,
        unitName: 'Unidad 2: Legitimidad del conocimiento y evaluación de evidencias',
        description:
          'Elaborar argumentos, basándose en evidencias o información pública legitimada, pertinentes al tema o problema analizado.',
        prioritized: true,
      },
      {
        id: 'fdo-pad-oa5',
        code: 'OA 5',
        unit: 3,
        unitName: 'Unidad 3: Comunidades discursivas y análisis crítico público',
        description:
          'Utilizar formas de argumentación y de legitimación del conocimiento pertinentes al ámbito de participación, a la comunidad discursiva y a los propósitos de sus argumentaciones.',
      },
      {
        id: 'fdo-pad-oa6',
        code: 'OA 6',
        unit: 3,
        unitName: 'Unidad 3: Comunidades discursivas y análisis crítico público',
        description:
          'Evaluar críticamente argumentaciones surgidas en distintos ámbitos de la sociedad, enfocándose en su alcance comunitario, pertinencia, legitimidad de evidencias y validez lógica.',
        prioritized: true,
      },
      {
        id: 'fdo-pad-oa7',
        code: 'OA 7',
        unit: 4,
        unitName: 'Unidad 4: Postura ciudadana fundamentada e intervención pública',
        description:
          'Construir una postura personal sobre diversos temas controversiales y problemáticas de la sociedad, a partir de sus investigaciones y de la confrontación de argumentaciones y evidencias.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Mapeo de controversias públicas contemporáneas (locales y nacionales) identificando actores y posturas',
      'Taller de reconstrucción de argumentos mediante modelo de Toulmin (tesis, base, garantía, respaldo, reserva)',
      'Análisis crítico de editoriales, columnas de opinión y debates televisivos reales en Chile',
      'Detección y desmontaje de falacias informales, sesgos cognitivos y desinformación en redes sociales',
      'Evaluación comparada de criterios de validez científica versus argumentos de autoridad o experiencia',
      'Taller de redacción de cartas al director y columnas de opinión con datos públicos verificables (INE, CEP, MINEDUC)',
      'Simulación de consejo deliberativo escolar con búsqueda de consensos sobre convivencia y entorno',
      'Debate formato parlamentario británico con mociones controversiales y refutación en tiempo real',
      'Mesa de diálogo socrático evaluando escucha activa, reformulación respetuosa y rigor lógico',
      'Elaboración de dossier de evidencias verificadas para respaldar postura ciudadana personal',
      'Campaña argumentativa multimodal (podcast, video-ensayo o foro abierto) sobre desafío socioambiental de Villarrica',
      'Foro interescolar de cierre con síntesis escrita de posturas fundamentadas',
    ],
  },

  // 2. FILOSOFÍA
  {
    id: 'fd-estetica',
    area: 'filosofia',
    areaLabel: 'Filosofía',
    name: 'Estética',
    shortDescription:
      'Experiencia estética, teorías filosóficas de lo bello y lo sublime, sentido de la obra de arte y crítica cultural contemporánea (3° y 4° Medio · 6 OA oficiales).',
    oas: [
      {
        id: 'fdo-est-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Experiencia estética y sensibilidad humana',
        description:
          'Analizar textos filosóficos referidos a conceptos y problemas estéticos fundamentales, como la belleza, la fealdad, el gusto, la sensibilidad y la experiencia estética.',
        prioritized: true,
      },
      {
        id: 'fdo-est-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Experiencia estética y sensibilidad humana',
        description:
          'Formular preguntas y problemas filosóficos referidos a la experiencia estética y al fenómeno artístico a partir del diálogo con obras de diversas tradiciones y contextos.',
        prioritized: true,
      },
      {
        id: 'fdo-est-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: ¿Qué es el arte? Teorías clásicas y contemporáneas',
        description:
          'Analizar y contrastar teorías filosóficas sobre el arte y sus criterios de valoración (mímesis, expresión, formalismo, teoría institucional y vanguardias), evaluando su vigencia actual.',
        prioritized: true,
      },
      {
        id: 'fdo-est-oa4',
        code: 'OA 4',
        unit: 2,
        unitName: 'Unidad 2: ¿Qué es el arte? Teorías clásicas y contemporáneas',
        description:
          'Interpretar obras artísticas visuales, sonoras, literarias, audiovisuales o escénicas desde categorías estéticas (lo bello, lo sublime, lo trágico, lo grotesco y lo político).',
      },
      {
        id: 'fdo-est-oa5',
        code: 'OA 5',
        unit: 3,
        unitName: 'Unidad 3: Arte, sociedad, técnica e industria cultural',
        description:
          'Evaluar críticamente la relación entre arte, ética, política, técnica e industria cultural contemporánea (reproductibilidad técnica, arte público y estética digital).',
        prioritized: true,
      },
      {
        id: 'fdo-est-oa6',
        code: 'OA 6',
        unit: 4,
        unitName: 'Unidad 4: Juicio estético y crítica filosófica situada',
        description:
          'Construir y defender juicios estéticos y posturas filosóficas personales sobre producciones artísticas y fenómenos cotidianos, fundamentando con rigor conceptual.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Diario fenomenológico de experiencias estéticas cotidianas en paisajes lacustres, música y espacios urbanos',
      'Seminario socrático comparando la noción de mímesis en Platón y Aristóteles frente al arte abstracto',
      'Lectura guiada de Hume y Kant sobre la subjetividad del gusto y la pretensión de universalidad del juicio estético',
      'Taller de análisis de lo sublime, lo trágico y lo grotesco en obras visuales, cinematográficas y literarias',
      'Debate filosófico "¿Todo puede ser arte?" a partir de Duchamp (ready-made), Danto y arte conceptual chileno',
      'Estudio de caso sobre Walter Benjamin ("La obra de arte en la época de su reproductibilidad técnica") y redes sociales',
      'Análisis crítico de muralismo, arte público, textiles mapuche y cine latinoamericano como estética situada',
      'Taller de estética digital: memes, videoclips, filtros e imágenes generadas por algoritmos',
      'Redacción de ensayo filosófico de crítica estética sobre una obra seleccionada por el estudiante',
      'Curaduría filosófica: montaje de exposición comentada con fichas conceptuales y preguntas abiertas al público',
      'Foro deliberativo sobre límites éticos y censura en expresiones artísticas contemporáneas',
      'Coloquio final de defensa de juicios estéticos argumentados ante la comunidad educativa',
    ],
  },
  {
    id: 'fd-filosofia-politica',
    area: 'filosofia',
    areaLabel: 'Filosofía',
    name: 'Filosofía Política',
    shortDescription:
      'Poder, legitimidad, Estado, justicia, libertad, igualdad y problemas políticos contemporáneos (3° y 4° Medio · 10 OA oficiales: 6 de conocimiento y 4 de habilidades).',
    oas: [
      {
        id: 'fdo-fpo-oa1',
        code: 'OA 1',
        unit: 1,
        units: [1],
        kind: 'conocimiento',
        unitName: 'Unidad 1: La filosofía es necesaria para la teoría y la práctica política',
        description:
          'Formular preguntas e hipótesis acerca de un problema político a partir de la lectura de textos filosóficos fundamentales, considerando diversas perspectivas y métodos propios de la disciplina.',
        prioritized: true,
      },
      {
        id: 'fdo-fpo-oa6',
        code: 'OA 6',
        unit: 1,
        units: [1, 2],
        kind: 'conocimiento',
        unitName: 'Unidades 1 y 2: La filosofía política y concepciones de sociedad',
        description:
          'Distinguir argumentos válidos o falaces, a fin de comparar razonamientos filosóficos relativos al poder y la política desde diversas corrientes de pensamiento filosófico y posicionarse de modo consistente frente a ellos.',
        prioritized: true,
      },
      {
        id: 'fdo-fpo-oaa',
        code: 'OA a',
        unit: 1,
        units: [1, 2],
        kind: 'habilidad',
        unitName: 'Unidades 1 y 2: Habilidades de indagación y cuestionamiento filosófico',
        description:
          'Formular preguntas significativas para su vida a partir del análisis de conceptos y teorías filosóficas, poniendo en duda aquello que aparece como “cierto” o “dado” y proyectando diversas respuestas posibles.',
        prioritized: false,
      },
      {
        id: 'fdo-fpo-oab',
        code: 'OA b',
        unit: 1,
        units: [1, 2],
        kind: 'habilidad',
        unitName: 'Unidades 1 y 2: Habilidades de análisis y fundamentación de textos filosóficos',
        description:
          'Analizar y fundamentar problemas presentes en textos filosóficos, considerando sus supuestos, conceptos, métodos de razonamiento e implicancias en la vida cotidiana.',
        prioritized: false,
      },
      {
        id: 'fdo-fpo-oa3',
        code: 'OA 3',
        unit: 2,
        units: [2],
        kind: 'conocimiento',
        unitName: 'Unidad 2: Concepciones del ser humano y la sociedad en que queremos vivir',
        description:
          'Examinar críticamente textos de la tradición filosófica que expresen diversas perspectivas sobre la justicia, la libertad, la responsabilidad, la igualdad y la felicidad, considerando cómo estos conceptos se relacionan con diversas visiones del ser humano, la ética y la política.',
        prioritized: true,
      },
      {
        id: 'fdo-fpo-oa2',
        code: 'OA 2',
        unit: 3,
        units: [3, 4],
        kind: 'conocimiento',
        unitName: 'Unidades 3 y 4: Relaciones de poder y problemas políticos contemporáneos',
        description:
          'Evaluar críticamente, desde el horizonte del bien común, las relaciones de poder y su expresión tanto en la institucionalidad política como entre los individuos de una sociedad en contextos de la vida cotidiana.',
        prioritized: true,
      },
      {
        id: 'fdo-fpo-oa4',
        code: 'OA 4',
        unit: 3,
        units: [3],
        kind: 'conocimiento',
        unitName: 'Unidad 3: Individuo, Sociedad y Estado: relaciones de poder',
        description:
          'Participar activamente en diálogos filosóficos acerca de las formas de organización del poder en la sociedad, sus fundamentos y finalidades, tomando en cuenta diversas posiciones acerca del Estado, los actores sociales y las instituciones.',
        prioritized: true,
      },
      {
        id: 'fdo-fpo-oac',
        code: 'OA c',
        unit: 3,
        units: [3, 4],
        kind: 'habilidad',
        unitName: 'Unidades 3 y 4: Habilidades de diálogo filosófico argumentado',
        description:
          'Participar en diálogos sobre grandes problemas de la filosofía pertinentes para sus contextos, sostenidos a partir de argumentos de los distintos participantes, utilizando métodos de razonamiento filosófico y valorando la controversia y la diversidad como factores fundamentales para el desarrollo del pensamiento.',
        prioritized: false,
      },
      {
        id: 'fdo-fpo-oad',
        code: 'OA d',
        unit: 3,
        units: [3, 4],
        kind: 'habilidad',
        unitName: 'Unidades 3 y 4: Habilidades de elaboración de visiones personales fundamentadas',
        description:
          'Elaborar visiones personales respecto de problemas filosóficos a partir de las perspectivas de diversos filósofos, siendo capaces tanto de reconstruir sus fundamentos como de cuestionarlos y plantear nuevos puntos de vista.',
        prioritized: false,
      },
      {
        id: 'fdo-fpo-oa5',
        code: 'OA 5',
        unit: 4,
        units: [4],
        kind: 'conocimiento',
        unitName: 'Unidad 4: Aproximaciones a problemas políticos contemporáneos',
        description:
          'Investigar problemas sociales relacionados con sus contextos y la desigualdad de género, considerando diversas perspectivas filosóficas, cuidando la rigurosidad argumentativa, proponiendo soluciones para su mejora y utilizando diferentes formas de expresión.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      '[U1] Act. 1 (8 h): ¿Nos interesa la (filosofía) política? — Crónica cotidiana escolar, datos Servel, Foucault (El orden del discurso), debate electoral y textos de Arendt, Aristóteles, Butler, Maquiavelo, Locke y Rawls (OA 1, OA 6, OA b)',
      '[U1] Act. 2 (12 h): ¿De qué se trata la filosofía política? — Opiniones políticas en redes sociales, lectura de Leo Strauss y Mariátegui, decálogo filosófico e interrogación sobre migración (OA 1, OA 6, OA a)',
      '[U1] Act. 3 (12 h): La filosofía política en nuestras conversaciones cotidianas — Contraste de corrientes (Adam Smith vs. Marx), diálogo platónico (República I) y elaboración de cómic filosófico (OA 1, OA 6, OA b)',
      '[U1] Act. 4 (14 h): ¿Por qué tengo estas ideas políticas? — Crítica al dogmatismo en Hobbes (Leviatán), contraste de tesis (Maquiavelo, Platón, Smith, Epicuro) y fundamentación autoevaluada (OA 1, OA 6, OA a)',
      '[U1] Eval. Sumativa (10 h): Interrogando filosóficamente las opiniones políticas — Síntesis de Unidad 1 y análisis crítico comparativo de dos columnas de opinión contingentes con postura personal (OA 6, OA b)',
      '[U2] Act. 1 (12 h): ¿Qué cosas haría si no fuera porque vivo en sociedad? — Sociabilidad y naturaleza humana en Tomás de Aquino, Rousseau, Maquiavelo, Aristóteles, Kant y Stuart Mill (OA 3, OA 6, OA b)',
      '[U2] Act. 2 (12 h): ¿Qué tanto le debo a la sociedad? — División del trabajo y bien común (Adam Smith, Hobbes, Rousseau, Freud, Marx) con reflexión escrita comparada sobre felicidad en sociedad (OA 3, OA 6, OA b)',
      '[U2] Act. 3 (10 h): ¿Qué hacemos para garantizar la justicia? — Justicia como virtud y leyes en Platón, Montesquieu (Cartas persas) y John Rawls (Teoría de la justicia) aplicada a caso contingente (OA 3, OA 6, OA a)',
      '[U2] Act. 4 (12 h): ¿De qué se habla cuando se habla de libertad? — Libertad positiva/negativa en discursos actuales y contraste entre Bobbio, Dussel, Hayek, Locke, Rousseau y Marx (OA 3, OA 6, OA b)',
      '[U2] Eval. Sumativa (10 h): Elaboración de un programa de gobierno — Diagnóstico político, análisis de programas presidenciales y redacción grupal de programa de gobierno fundamentado (OA 6, OA a, OA b)',
      '[U3] Act. 1 (10 h): Concepciones de poder en la ficción — Lectura de fuentes (Maquiavelo, Hobbes, Locke, Rousseau, Roberto Torretti) e inferencia de concepciones del poder desde cine y literatura (OA 2, OA 4, OA c)',
      '[U3] Act. 2 (14 h): ¿Dónde está el poder? — Contrato social (Hobbes, Rousseau, Rawls, Kant), hegemonía (Gramsci) y micropoderes (Foucault) aplicados a un Manual de Convivencia de Curso (OA 2, OA 4, OA d)',
      '[U3] Act. 3 (12 h): ¿Qué significa vivir en un país democrático? — Investigación de Índices de Democracia (The Economist) y evaluación crítica de los 7 modelos de democracia de David Held (OA 2, OA 4, OA c)',
      '[U3] Act. 4 (12 h): El poder de las organizaciones — Cuerpos intermedios frente al Estado (Rousseau, Adam Smith, Tocqueville) y elaboración/defensa de proyecto de ley de asociaciones (OA 2, OA 4, OA c)',
      '[U3] Eval. Sumativa (8 h): Dramatización — Mapa conceptual integrador Unidades 2–3 y diálogo dramatizado entre autoridades políticas sobre legitimidad y poder (OA 4, OA c)',
      '[U4] Act. 1 (12 h): Estudio de caso — Deliberación argumentada sobre dilema político complejo entre dos bienes sociales enfrentados (bien común, libertad individual y rol del Estado) (OA 2, OA 5, OA c)',
      '[U4] Act. 2 (12 h): Cuando lo que decimos afecta a otros — Debate sobre límites de la libertad de expresión y paradoja de la tolerancia (Platón, Hobbes, Mill, Voltaire, Popper, Spinoza) (OA 2, OA 5, OA d)',
      '[U4] Act. 3 (12 h): Los medios de coacción en la sociedad — Derecho de rebelión y monopolio de la coacción (Tomás de Aquino, Locke, Weber, Foucault, Popper) con redacción de manifiesto ciudadano (OA 2, OA 5, OA d)',
      '[U4] Act. 4 (12 h): Aproximaciones filosóficas a las desigualdades de género — Datos INE, perspectiva histórica (Amanda Labarca, Mistral) y filosófica (Beauvoir, Blanco, Butler, Nussbaum) con afiche filosófico (OA 2, OA 5, OA d)',
      '[U4] Eval. Sumativa (8 h): Escritura de una carta (filosófica) al director — Uso público de la razón (Kant) y redacción argumentada de carta al director sobre un problema social contingente (OA 2, OA d)',
      '[U4] Proyecto Interdisciplinario (4 sem / 6 fases): "Participación ciudadana: ¡La necesitamos ahora!" — Encuesta y campaña escolar articulando Filosofía Política (OA 5), Educación Ciudadana (OA 8) y Participación y Argumentación (OA 1)',
    ],
  },
  {
    id: 'fd-seminario-filosofia',
    area: 'filosofia',
    areaLabel: 'Filosofía',
    name: 'Seminario de Filosofía',
    shortDescription:
      'Investigación filosófica profunda, lectura rigurosa de fuentes primarias, diálogo crítico y formulación de tesis personal (3° y 4° Medio · 5 OA oficiales).',
    oas: [
      {
        id: 'fdo-sem-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Problemas filosóficos fundamentales y formulación de preguntas',
        description:
          'Formular preguntas filosóficas relevantes y originales sobre grandes problemas de la metafísica, la epistemología, la ética o la antropología filosófica a partir de su propio contexto.',
        prioritized: true,
      },
      {
        id: 'fdo-sem-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Problemas filosóficos fundamentales y formulación de preguntas',
        description:
          'Analizar e interpretar fuentes filosóficas primarias y secundarias complejas de diversas épocas y tradiciones, reconstruyendo conceptos centrales y supuestos argumentativos.',
        prioritized: true,
      },
      {
        id: 'fdo-sem-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Diálogo filosófico, método y confrontación de escuelas',
        description:
          'Evaluar la solidez, validez lógica y coherencia interna de distintas posturas filosóficas frente a un mismo problema, contrastando objeciones y contraargumentos.',
        prioritized: true,
      },
      {
        id: 'fdo-sem-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Investigación filosófica autónoma e indagación teórica',
        description:
          'Investigar de manera sistemática y rigurosa un problema filosófico específico mediante el fichaje, análisis conceptual y diálogo bibliográfico con autores pertinentes.',
        prioritized: true,
      },
      {
        id: 'fdo-sem-oa5',
        code: 'OA 5',
        unit: 4,
        unitName: 'Unidad 4: Formulación y defensa de tesis filosófica',
        description:
          'Formular y defender una tesis filosófica personal y fundamentada respecto de un problema relevante para su contexto, mediante ensayo escrito y exposición dialogada.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Seminario de lectura analítica y comentario de texto sobre fragmentos primarios de Platón, Descartes, Kant o Nietzsche',
      'Laboratorio de formulación de preguntas filosóficas genuinas diferenciándolas de preguntas empíricas o técnicas',
      'Taller de reconstrucción formal de argumentos deductivos e inductivos en tratados filosóficos',
      'Mesa redonda de confrontación entre tradiciones (racionalismo vs. empirismo, existencialismo vs. determinismo)',
      'Taller de lectura e interpretación de filosofía contemporánea sobre mente, inteligencia artificial, técnica y sentido',
      'Diseño de proyecto individual o en dupla de Seminario: delimitación temática, pregunta guía y corpus bibliográfico',
      'Elaboración de fichas analíticas de lectura filosófica con glosario técnico de autores',
      'Clínica metodológica de tesis filosófica: formulación de hipótesis conceptual y anticipación de objeciones',
      'Tutorías entre pares de revisión lógica y coherencia argumentativa sobre borradores de ensayo',
      'Redacción del ensayo filosófico final con aparato crítico y citación académica rigurosa',
      'Defensa oral ("Disputatio" / Coloquio de Seminario) frente a réplica crítica de docentes y pares',
      'Publicación de cuadernillo o repositorio digital de ensayos filosóficos del curso',
    ],
  },

  // 3. HISTORIA, GEOGRAFÍA Y CIENCIAS SOCIALES
  {
    id: 'fd-comprension-historica',
    area: 'historia',
    areaLabel: 'Historia, Geografía y Cs. Sociales',
    name: 'Comprensión Histórica del Presente',
    shortDescription:
      'Procesos históricos recientes, historiografía, memoria colectiva y sujetos históricos en Chile y el mundo (3° y 4° Medio · 5 OA oficiales).',
    oas: [
      {
        id: 'fdo-chp-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Historia reciente, cambio social y multicausalidad',
        description:
          'Analizar diversas perspectivas historiográficas sobre cambios recientes en la sociedad chilena y mundial para comprender la historicidad del presente.',
        prioritized: true,
      },
      {
        id: 'fdo-chp-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Historia reciente, cambio social y multicausalidad',
        description:
          'Analizar diversos procesos históricos recientes de Chile y América Latina, identificando factores multicausales, continuidades y transformaciones estructurales.',
        prioritized: true,
      },
      {
        id: 'fdo-chp-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Sujetos históricos, actores sociales y memoria',
        description:
          'Elaborar preguntas y problemas históricos y analizar el protagonismo de sujetos y movimientos sociales, mujeres, jóvenes y pueblos originarios en la historia reciente.',
        prioritized: true,
      },
      {
        id: 'fdo-chp-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Fuentes históricas, memoria colectiva y conflicto',
        description:
          'Evaluar la relación entre historia, memoria colectiva, patrimonio y derechos humanos, contrastando fuentes orales, documentales, visuales y audiovisuales.',
        prioritized: true,
      },
      {
        id: 'fdo-chp-oa5',
        code: 'OA 5',
        unit: 4,
        unitName: 'Unidad 4: Investigación historiográfica local y presente',
        description:
          'Comunicar los resultados de investigaciones históricas sobre procesos locales o nacionales del pasado reciente, fundamentando interpretaciones con rigor metodológico.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Contraste historiográfico de dos interpretaciones divergentes sobre un mismo proceso del Chile reciente (1960–2020)',
      'Línea de tiempo multicausal articulando procesos globales (Guerra Fría, globalización) con hitos de La Araucanía',
      'Taller de historia oral: diseño de guion, entrevista ética a referentes locales y análisis de testimonio',
      'Análisis crítico de prensa histórica, caricaturas políticas, fotografía documental y archivo audiovisual',
      'Estudio del protagonismo histórico de movimientos sociales, estudiantiles, sindicales y de mujeres en Chile',
      'Análisis de historia reciente en la zona lacustre (Villarrica, Pucón, Lican Ray) y relaciones interculturales mapuche',
      'Debate historiográfico sobre memoria colectiva, sitios de memoria, patrimonio y garantías de no repetición',
      'Taller de formulación de preguntas de investigación histórica y crítica interna/externa de fuentes primarias',
      'Elaboración de dossier documental anotado con fuentes primarias y secundarias contrastadas',
      'Redacción de ensayo o crónica histórico-interpretativa vinculando pasado reciente y problemáticas actuales',
      'Producción de microdocumental, cápsula museográfica o exposición histórica para el liceo',
      'Coloquio de historia reciente: presentación y defensa metodológica de investigaciones estudiantiles',
    ],
  },
  {
    id: 'fd-economia-sociedad',
    area: 'historia',
    areaLabel: 'Historia, Geografía y Cs. Sociales',
    name: 'Economía y Sociedad',
    shortDescription:
      'Microeconomía, mercados, educación financiera, macroeconomía, rol del Estado y comercio global (3° y 4° Medio · 6 OA oficiales).',
    oas: [
      {
        id: 'fdo-eco-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: El problema económico, decisiones y escasez',
        description:
          'Explicar el problema económico de la escasez y las necesidades ilimitadas mediante el análisis de decisiones económicas personales, familiares, empresariales y estatales.',
        prioritized: true,
      },
      {
        id: 'fdo-eco-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: El problema económico, decisiones y escasez',
        description:
          'Analizar el funcionamiento del mercado considerando oferta, demanda, fijación de precios, competencia perfecta e imperfecta, externalidades y fallas de mercado.',
        prioritized: true,
      },
      {
        id: 'fdo-eco-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Sistema financiero, trabajo y economía personal',
        description:
          'Evaluar situaciones cotidianas y decisiones de consumo, ahorro, endeudamiento, inversión, trabajo y previsión social considerando riesgos y derechos del consumidor.',
        prioritized: true,
      },
      {
        id: 'fdo-eco-oa4',
        code: 'OA 4',
        unit: 2,
        unitName: 'Unidad 2: Sistema financiero, trabajo y economía personal',
        description:
          'Explicar el rol del sistema financiero y de las instituciones bancarias, reguladoras y crediticias en la economía nacional y familiar.',
      },
      {
        id: 'fdo-eco-oa5',
        code: 'OA 5',
        unit: 3,
        unitName: 'Unidad 3: Macroeconomía, rol del Estado y políticas públicas',
        description:
          'Analizar el rol del Estado en la economía (política fiscal, gasto público, tributación y política monetaria) e interpretar indicadores macroeconómicos como PIB, IPC y desempleo.',
        prioritized: true,
      },
      {
        id: 'fdo-eco-oa6',
        code: 'OA 6',
        unit: 4,
        unitName: 'Unidad 4: Globalización económica, comercio y sustentabilidad',
        description:
          'Evaluar la inserción económica de Chile en el mundo globalizado considerando comercio internacional, acuerdos comerciales, desarrollo regional y economía sustentable.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Análisis de costo de oportunidad y frontera de posibilidades de producción con ejemplos cotidianos',
      'Simulación gráfica de desplazamientos de oferta, demanda, precios máximos/mínimos y elasticidad',
      'Estudio de casos reales de fallas de mercado en Chile: monopolios, colusión y externalidades ambientales',
      'Taller práctico de educación financiera: cálculo de CAE, interés compuesto, tarjetas de crédito y presupuesto juvenil',
      'Análisis comparativo de instrumentos de ahorro, APV, fondos mutuos e inflación usando datos de la CMF y SERNAC',
      'Lectura guiada de informes IPoM del Banco Central de Chile y boletines de empleo e IPC del INE',
      'Juego de roles de presupuesto fiscal: priorización de gasto público en salud, educación, vivienda e infraestructura',
      'Debate sobre sistemas tributarios (IVA vs. impuesto a la renta), informalidad laboral y equidad social',
      'Mapeo de exportaciones e importaciones de Chile y cadenas productivas de La Araucanía (agro, turismo, energía)',
      'Análisis de modelos de economía circular, comercio justo y cooperativismo territorial sustentable',
      'Proyecto de diagnóstico y asesoría financiera simulada para un hogar o emprendimiento local',
      'Foro económico de egreso evaluando desafíos de crecimiento verde y productividad en Chile',
    ],
  },
  {
    id: 'fd-geografia-territorio',
    area: 'historia',
    areaLabel: 'Historia, Geografía y Cs. Sociales',
    name: 'Geografía, Territorio y Desafíos Socioambientales',
    shortDescription:
      'Espacio geográfico, riesgos socionaturales, conflictos socioambientales, ordenamiento territorial y herramientas SIG (3° y 4° Medio · 6 OA oficiales).',
    oas: [
      {
        id: 'fdo-geo-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Construcción social del espacio y territorio',
        description:
          'Explicar el espacio geográfico como una construcción social resultado de la interacción entre sistemas físicos, humanos, culturales, económicos y políticos.',
        prioritized: true,
      },
      {
        id: 'fdo-geo-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Construcción social del espacio y territorio',
        description:
          'Reconocer las dinámicas físico-naturales que configuran el territorio nacional y la interdependencia entre los ecosistemas, el clima y los asentamientos humanos.',
      },
      {
        id: 'fdo-geo-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Riesgos socionaturales, vulnerabilidad y resiliencia',
        description:
          'Analizar decisiones políticas, económicas y sociales que generan riesgos de desastres socionaturales en Chile, evaluando vulnerabilidad territorial y prevención.',
        prioritized: true,
      },
      {
        id: 'fdo-geo-oa4',
        code: 'OA 4',
        unit: 2,
        unitName: 'Unidad 2: Riesgos socionaturales, vulnerabilidad y resiliencia',
        description:
          'Evaluar la organización territorial y el acceso inequitativo a bienes públicos, infraestructura, servicios urbanos y calidad ambiental en distintas escalas.',
        prioritized: true,
      },
      {
        id: 'fdo-geo-oa5',
        code: 'OA 5',
        unit: 3,
        unitName: 'Unidad 3: Conflictos socioambientales, agua y justicia espacial',
        description:
          'Analizar conflictos socioambientales vinculados al uso del suelo, cuencas hídricas, energía y extractivismo en Chile y La Araucanía, evaluando vías de resolución justa.',
        prioritized: true,
      },
      {
        id: 'fdo-geo-oa6',
        code: 'OA 6',
        unit: 4,
        unitName: 'Unidad 4: Cartografía digital, SIG y ordenamiento territorial',
        description:
          'Recoger, sistematizar y comunicar información geográfica usando trabajo de campo, cartografía digital y Sistemas de Información Geográfica (SIG) para proponer mejoras territoriales.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Análisis multiescalar del territorio de Villarrica (cuenca lacustre, zona volcánica y periurbana) mediante imágenes satelitales',
      'Cartografía participativa de usos cotidianos del espacio urbano, conectividad rural y equipamiento comunitario',
      'Mapeo de amenazas geológicas e hidrometeorológicas locales (volcán Villarrica, sismos, remociones en masa)',
      'Evaluación de planes comunales de reducción del riesgo de desastres y zonas seguras SENAPRED',
      'Estudio de caso sobre segregación socioespacial, acceso a áreas verdes e islas de calor urbanas en ciudades chilenas',
      'Análisis de conflictos socioambientales vinculados al agua, humedales urbanos, monocultivos y conservación',
      'Debate de actores simulado sobre Plan Regulador Comunal equilibrando vivienda, turismo sustentable y bosque nativo',
      'Taller práctico de Sistemas de Información Geográfica (QGIS / Google Earth / IDE Chile) superponiendo capas territoriales',
      'Salida de trabajo de campo geográfico con levantamiento de ficha de observación del paisaje e infraestructura',
      'Análisis demográfico y migratorio interno comparando censos INE y proyecciones regionales',
      'Propuesta fundamentada de ordenamiento territorial o corredor ecológico para la comuna',
      'Exposición de atlas o StoryMap digital interactivo elaborado por equipos estudiantiles',
    ],
  },
];
