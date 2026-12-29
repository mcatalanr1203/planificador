import { DifferentiatedSubjectOption } from '../../types/planning';

export const STEM_DIFFERENTIATED_OPTIONS: DifferentiatedSubjectOption[] = [
  // 4. MATEMÁTICA
  {
    id: 'fd-limites-derivadas',
    area: 'matematica',
    areaLabel: 'Matemática',
    name: 'Límites, Derivadas e Integrales',
    shortDescription:
      'Composición e inversa de funciones, límite y continuidad, derivada como razón de cambio, optimización e integral definida (3° y 4° Medio · 5 OA oficiales).',
    oas: [
      {
        id: 'fdo-ldi-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Funciones, composición, inversa y representaciones',
        description:
          'Utilizar diversas formas de representación al argumentar acerca de la resultante de la composición de funciones y la existencia de la función inversa de una función dada.',
        prioritized: true,
      },
      {
        id: 'fdo-ldi-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Procesos infinitos, límites y continuidad',
        description:
          'Argumentar acerca de la existencia de límites de funciones en el infinito y en un punto para determinar convergencia y continuidad en contextos matemáticos, de las ciencias y de la vida diaria, en forma manuscrita y utilizando herramientas tecnológicas digitales.',
        prioritized: true,
      },
      {
        id: 'fdo-ldi-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: La derivada y rapidez instantánea de cambio',
        description:
          'Modelar situaciones o fenómenos que involucren rapidez instantánea de cambio y evaluar la necesidad eventual de ajustar el modelo obtenido.',
        prioritized: true,
      },
      {
        id: 'fdo-ldi-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Aplicaciones de la derivada y optimización',
        description:
          'Resolver problemas que involucren crecimiento o decrecimiento, concavidad, puntos máximos, mínimos o de inflexión de una función, a partir del cálculo de la primera y segunda derivada, en forma manuscrita y utilizando herramientas tecnológicas digitales.',
        prioritized: true,
      },
      {
        id: 'fdo-ldi-oa5',
        code: 'OA 5',
        unit: 4,
        unitName: 'Unidad 4: La integral definida y área bajo la curva',
        description:
          'Modelar situaciones o fenómenos que involucren el concepto de integral como área bajo la curva en contextos matemáticos, de las ciencias y de la vida diaria, en forma manuscrita y utilizando herramientas tecnológicas digitales, y evaluar la necesidad eventual de ajustar el modelo.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Exploración gráfica de composición de funciones y criterio de la recta horizontal para función inversa con GeoGebra',
      'Modelación de procesos infinitos y cálculo numérico/algebraico de límites laterales y asíntotas',
      'Análisis de continuidad por tramos en tarifas progresivas, sensores y fenómenos físicos cotidianos',
      'Aproximación de secantes hacia la recta tangente conectando velocidad media con velocidad instantánea',
      'Taller algebraico de reglas de derivación (potencia, producto, cociente y regla de la cadena)',
      'Estudio de tasas de cambio relacionadas en física, cinética química, volumen y crecimiento poblacional',
      'Resolución de problemas clásicos de optimización geométrica, logística y minimización de costos',
      'Trazado completo de curvas mediante criterios de primera y segunda derivada (extremos e inflexión)',
      'Aproximación numérica de áreas bajo la curva mediante sumas de Riemann inferiores y superiores en GeoGebra',
      'Cálculo de integrales definidas aplicando antiderivadas y el Teorema Fundamental del Cálculo',
      'Modelamiento de área entre curvas, distancia acumulada desde velocidad e intercambio excedente económico',
      'Proyecto de modelamiento infinitesimal aplicado a datos empíricos locales con evaluación de ajuste del modelo',
    ],
  },
  {
    id: 'fd-probabilidad-estadistica',
    area: 'matematica',
    areaLabel: 'Matemática',
    name: 'Probabilidades y Estadística Descriptiva e Inferencial',
    shortDescription:
      'Análisis exploratorio de datos multivariados, dispersión y correlación, distribuciones binomial/normal e inferencia muestral (3° y 4° Medio · 4 OA oficiales).',
    oas: [
      {
        id: 'fdo-ped-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Representación visual y crítica de datos',
        description:
          'Argumentar y comunicar decisiones a partir del análisis crítico de información presente en histogramas, polígonos de frecuencia, frecuencia acumulada, diagramas de cajón y nube de puntos, incluyendo el uso de herramientas digitales.',
        prioritized: true,
      },
      {
        id: 'fdo-ped-oa2',
        code: 'OA 2',
        unit: 2,
        unitName: 'Unidad 2: Medidas de dispersión y correlación muestral',
        description:
          'Resolver problemas que involucren los conceptos de media muestral, desviación estándar, varianza, coeficiente de variación y correlación muestral entre dos variables, tanto de forma manuscrita como haciendo uso de herramientas tecnológicas digitales.',
        prioritized: true,
      },
      {
        id: 'fdo-ped-oa3',
        code: 'OA 3',
        unit: 3,
        unitName: 'Unidad 3: Modelamiento probabilístico (Binomial y Normal)',
        description:
          'Modelar fenómenos o situaciones cotidianas del ámbito científico y del ámbito social que requieran el cálculo de probabilidades y la aplicación de las distribuciones binomial y normal.',
        prioritized: true,
      },
      {
        id: 'fdo-ped-oa4',
        code: 'OA 4',
        unit: 4,
        unitName: 'Unidad 4: Inferencia estadística e intervalos de confianza',
        description:
          'Argumentar inferencias acerca de parámetros (media y varianza) o características de una población, a partir de datos de una muestra aleatoria, bajo el supuesto de normalidad y aplicando procedimientos con base en intervalos de confianza o pruebas de hipótesis.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Auditoría estadística de gráficos publicados en prensa chilena detectando escalas manipuladas y sesgos de lectura',
      'Construcción de diagramas de cajón comparativos e histogramas con software (GeoGebra / Excel / CODAP)',
      'Cálculo e interpretación de varianza, desviación estándar y coeficiente de variación para comparar estabilidad',
      'Análisis de nube de puntos y cálculo del coeficiente de correlación r de Pearson distinguiendo correlación de causalidad',
      'Modelación de experimentos repetidos con distribución binomial en control de calidad y genética',
      'Estandarización de variables aleatorias a distribución normal estándar Z para cálculo de probabilidades',
      'Simulación del Teorema del Límite Central mediante muestreo repetido en planilla de cálculo',
      'Construcción e interpretación de intervalos de confianza evaluando margen de error y tamaño muestral',
      'Taller de pruebas de hipótesis básicas (valor-p y nivel de significancia) en estudios médicos y sociales',
      'Diseño y aplicación de encuesta muestral aleatoria en la comunidad escolar de Villarrica',
      'Informe estadístico inferencial completo con diagnóstico, visualizaciones limpias y conclusiones fundamentadas',
      'Foro estadístico evaluando encuestas electorales y reportes científicos contemporáneos',
    ],
  },
  {
    id: 'fd-pensamiento-computacional',
    area: 'matematica',
    areaLabel: 'Matemática',
    name: 'Pensamiento Computacional y Programación',
    shortDescription:
      'Abstracción algorítmica, representación digital de datos, algoritmos matemáticos, geometría dinámica y aplicaciones con sensores (3° y 4° Medio · 5 OA oficiales).',
    oas: [
      {
        id: 'fdo-pcp-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Ciencias de la Computación y solución algorítmica',
        description:
          'Aplicar conceptos de Ciencias de la Computación —abstracción, organización lógica de datos, análisis de soluciones alternativas y generalización— al crear el código de una solución computacional.',
        prioritized: true,
      },
      {
        id: 'fdo-pcp-oa2',
        code: 'OA 2',
        unit: 2,
        unitName: 'Unidad 2: Representación digital de textos, audio, imagen y números',
        description:
          'Representar diferentes tipos de datos en una variedad de formas que incluya textos, sonidos, imágenes y números.',
        prioritized: true,
      },
      {
        id: 'fdo-pcp-oa3',
        code: 'OA 3',
        unit: 3,
        unitName: 'Unidad 3: Algoritmos matemáticos, patrones y cálculo computacional',
        description:
          'Desarrollar y programar algoritmos para ejecutar procedimientos matemáticos, realizar cálculos y obtener términos definidos por una regla o patrón.',
        prioritized: true,
      },
      {
        id: 'fdo-pcp-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Aplicaciones de análisis simbólico, geométrico y estadístico',
        description:
          'Crear aplicaciones y realizar análisis mediante procesadores simbólicos, de geometría dinámica y de análisis estadístico.',
      },
      {
        id: 'fdo-pcp-oa5',
        code: 'OA 5',
        unit: 4,
        unitName: 'Unidad 4: Aplicaciones interactivas, móviles y sensores',
        description:
          'Desarrollar aplicaciones para dispositivos móviles y provistos de sensores o mecanismos de control, evaluando su usabilidad e impacto.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Descomposición modular y diagramación de flujo de problemas cotidianos mediante pseudocódigo',
      'Conversión numérica binario/hexadecimal, codificación ASCII/UTF-8 y representación matricial RGB de imágenes',
      'Taller de muestreo digital de sonido y compresión básica de archivos multimedia',
      'Programación en Python de algoritmos de sucesiones recursivas, números primos y aproximación numérica',
      'Implementación de estructuras de datos (listas, diccionarios, archivos CSV) para cálculo estadístico automatizado',
      'Creación de guiones interactivos en GeoGebra / Python (SymPy / Matplotlib) para explorar ecuaciones y gráficos',
      'Comparación de eficiencia y complejidad de dos algoritmos alternativos de búsqueda y ordenamiento',
      'Taller de depuración sistemática (debugging) y pruebas unitarias sobre funciones creadas por pares',
      'Programación de microcontroladores o sensores móviles (acelerómetro, temperatura, luz) con Arduino/Micro:bit/App Inventor',
      'Prototipado iterativo de aplicación móvil enfocada en una necesidad escolar o ambiental local',
      'Evaluación de usabilidad, privacidad y seguridad de datos en aplicaciones desarrolladas',
      'Feria tecnológica de demostración de código, simulaciones y prototipos interactivos',
    ],
  },
  {
    id: 'fd-geometria-3d',
    area: 'matematica',
    areaLabel: 'Matemática',
    name: 'Geometría 3D',
    shortDescription:
      'Vectores, isometrías y homotecias, rectas y planos en R³, sólidos de revolución y perspectiva artística/arquitectónica (3° y 4° Medio · 5 OA oficiales).',
    oas: [
      {
        id: 'fdo-g3d-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Transformaciones geométricas vectoriales en el plano',
        description:
          'Argumentar acerca de la validez de soluciones a situaciones que involucren isometrías y homotecias en el plano, haciendo uso de vectores y de representaciones digitales.',
        prioritized: true,
      },
      {
        id: 'fdo-g3d-oa2',
        code: 'OA 2',
        unit: 2,
        unitName: 'Unidad 2: Vectores, rectas y planos en el espacio tridimensional',
        description:
          'Resolver problemas que involucren puntos, rectas y planos en el espacio 3D, haciendo uso de vectores e incluyendo representaciones digitales.',
        prioritized: true,
      },
      {
        id: 'fdo-g3d-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Relaciones 3D–2D, secciones planas y proyecciones',
        description:
          'Resolver problemas que involucran relaciones entre figuras 3D y 2D, vistas, cortes transversales, proyecciones e inscripción de cuerpos geométricos.',
        prioritized: true,
      },
      {
        id: 'fdo-g3d-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Sólidos generados por rotación y traslación',
        description:
          'Formular y verificar conjeturas acerca de la forma, área y volumen de figuras 3D generadas por rotación o traslación de figuras planas en el espacio, incluyendo el uso de herramientas tecnológicas digitales.',
        prioritized: true,
      },
      {
        id: 'fdo-g3d-oa5',
        code: 'OA 5',
        unit: 4,
        unitName: 'Unidad 4: Perspectiva, puntos de fuga y diseño arquitectónico',
        description:
          'Diseñar propuestas y resolver problemas relacionados con perspectiva, proyección paralela y central, puntos de fuga y elevaciones, tanto en arte como en arquitectura, diseño o construcción, aplicando conceptos y procedimientos de la geometría 3D.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Composición vectorial de traslaciones, rotaciones, reflexiones y homotecias en el plano con GeoGebra',
      'Modelación de vectores en R³, producto punto, norma y ecuaciones vectoriales/paramétricas de rectas y planos',
      'Análisis de intersecciones, paralelismo y perpendicularidad entre rectas y planos en el espacio tridimensional',
      'Construcción e identificación de vistas ortogonales (planta, alzado, perfil) y desarrollos planos de poliedros',
      'Exploración digital de cortes transversales planos en cubos, pirámides, cilindros y conos (secciones cónicas)',
      'Generación de cuerpos por traslación y rotación axial en GeoGebra 3D calculando área superficial y volumen',
      'Verificación experimental (principio de Cavalieri y desplazamiento) del volumen de cuerpos compuestos',
      'Taller de dibujo geométrico: proyección axonométrica (isométrica y caballera) de estructuras simples',
      'Construcción de perspectivas cónicas con uno, dos y tres puntos de fuga mediante geometría proyectiva básica',
      'Análisis geométrico de obras arquitectónicas, puentes, cúpulas y obras de arte en perspectiva',
      'Diseño tridimensional paramétrico en GeoGebra 3D / Tinkercad de un módulo habitacional o pabellón sustentable',
      'Exposición técnica de planos, elevaciones y maqueta geométrica sustentada matemáticamente',
    ],
  },

  // 5. CIENCIAS NATURALES
  {
    id: 'fd-biologia-ecosistemas',
    area: 'ciencias',
    areaLabel: 'Ciencias Naturales',
    name: 'Biología de los Ecosistemas',
    shortDescription:
      'Biodiversidad y evolución, bioenergética y servicios ecosistémicos, cambio climático, mitigación e integración científica (3° y 4° Medio · 5 OA oficiales).',
    oas: [
      {
        id: 'fdo-bec-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Origen, evolución y estado de la biodiversidad actual',
        description:
          'Explicar el estado de la biodiversidad actual a partir de teorías y evidencias científicas sobre el origen de la vida, la evolución y la intervención humana.',
        prioritized: true,
      },
      {
        id: 'fdo-bec-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Biodiversidad, bioenergética y servicios ecosistémicos',
        description:
          'Comprender la relación entre la biodiversidad, el funcionamiento de los sistemas naturales y la provisión de servicios que estos brindan al bienestar de las personas y la sociedad, considerando aspectos de bioenergética, dinámica de poblaciones y flujos de materia y energía.',
        prioritized: true,
      },
      {
        id: 'fdo-bec-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Efectos del cambio climático sobre los ecosistemas',
        description:
          'Explicar los efectos del cambio climático sobre la biodiversidad, la productividad biológica y la resiliencia de los ecosistemas, así como sus consecuencias sobre los recursos naturales, las personas y el desarrollo sostenible.',
        prioritized: true,
      },
      {
        id: 'fdo-bec-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Ciencia y tecnología para mitigar y restaurar ecosistemas',
        description:
          'Investigar y comunicar cómo la sociedad, mediante la ciencia y la tecnología, puede prevenir, mitigar o reparar los efectos del cambio climático sobre los componentes y procesos biológicos de los sistemas naturales.',
        prioritized: true,
      },
      {
        id: 'fdo-bec-oa5',
        code: 'OA 5',
        unit: 4,
        unitName: 'Unidad 4: Ciencia integrada, ética y sustentabilidad ecosistémica',
        description:
          'Valorar la importancia de la integración de los conocimientos de la biología con otras ciencias para el análisis y la propuesta de soluciones a problemas actuales presentes en sistemas naturales, considerando las implicancias éticas, sociales y ambientales.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Análisis filogenético y registro fósil sobre adaptación, especiación y amenazas antrópicas a la biodiversidad chilena',
      'Trabajo de campo ecológico en entorno lacustre/bosque templado lluvioso midiendo riqueza de especies y cobertura',
      'Modelación cuantitativa de flujos de energía, pirámides tróficas y ciclos biogeoquímicos (C, N, P, agua)',
      'Simulación de dinámica poblacional (crecimiento exponencial, logístico y relaciones interespecíficas)',
      'Evaluación de servicios ecosistémicos locales (polinización, regulación hídrica, captura de carbono) en Villarrica',
      'Análisis de series de datos de temperatura, precipitación y floraciones algales en lagos del sur de Chile',
      'Estudio experimental de acidificación y estrés térmico en germinación de flora nativa o microorganismos',
      'Investigación comparada de soluciones basadas en la naturaleza: humedales depuradores y restauración ecológica',
      'Análisis interdisciplinario de corredores biológicos, especies invasoras y áreas silvestres protegidas (PN Villarrica)',
      'Debate bioético y ambiental sobre conservación frente a expansión urbana e incendios forestales',
      'Diseño de proyecto escolar de ciencia ciudadana o monitoreo ambiental comunitario',
      'Simposio de divulgación ecológica con informes basados en evidencia local',
    ],
  },
  {
    id: 'fd-biologia-celular-molecular',
    area: 'ciencias',
    areaLabel: 'Ciencias Naturales',
    name: 'Biología Celular y Molecular',
    shortDescription:
      'Relación estructura-función celular, metabolismo y enzimas, regulación génica, señalización, diferenciación y biotecnología (3° y 4° Medio · 6 OA oficiales).',
    oas: [
      {
        id: 'fdo-bcm-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Estructura, función celular y bioquímica básica',
        description:
          'Explicar la estructura y organización de la célula en base a biomoléculas, membranas y organelos, relacionándola con las funciones vitales de organismos procariontes y eucariontes.',
        prioritized: true,
      },
      {
        id: 'fdo-bcm-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Metabolismo energético y catálisis enzimática',
        description:
          'Explicar los mecanismos de obtención y transformación de energía en la célula (fotosíntesis, respiración celular y fermentación) y el rol catalítico de las enzimas en el metabolismo.',
        prioritized: true,
      },
      {
        id: 'fdo-bcm-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Flujo de información genética y síntesis de proteínas',
        description:
          'Analizar el almacenamiento, replicación y expresión de la información genética en el ADN y ARN, explicando los procesos de transcripción, traducción y su regulación.',
        prioritized: true,
      },
      {
        id: 'fdo-bcm-oa4',
        code: 'OA 4',
        unit: 2,
        unitName: 'Unidad 2: Señalización, ciclo celular y diferenciación',
        description:
          'Explicar los mecanismos de señalización celular, regulación del ciclo celular y diferenciación que permiten la coordinación de funciones y la respuesta a estímulos internos y externos.',
      },
      {
        id: 'fdo-bcm-oa5',
        code: 'OA 5',
        unit: 3,
        unitName: 'Unidad 3: Biotecnología molecular, aplicaciones y bioética',
        description:
          'Evaluar aplicaciones biotecnológicas contemporáneas (ADN recombinante, PCR, secuenciación genómica, edición génica y terapias moleculares) considerando su impacto y dilemas bioéticos.',
        prioritized: true,
      },
      {
        id: 'fdo-bcm-oa6',
        code: 'OA 6',
        unit: 4,
        unitName: 'Unidad 4: Ciencia, tecnología y sociedad en biología molecular',
        description:
          'Analizar el desarrollo del conocimiento de biología celular y molecular en Chile y el mundo, considerando diversas líneas de investigación y la relación entre ciencia, tecnología y sociedad.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Laboratorio de microscopía comparativa de células animales, vegetales y microorganismos con tinciones',
      'Práctica experimental de ósmosis y transporte a través de membranas en tejidos vegetales',
      'Experimento controlado de actividad enzimática (catalasa o amilasa) variando temperatura y pH',
      'Modelación paso a paso de glucólisis, ciclo de Krebs, cadena respiratoria y fase dependiente/independiente de la luz',
      'Laboratorio de extracción de ADN genómico vegetal con análisis del rol de detergente, sal y alcohol',
      'Modelación molecular de replicación semiconservativa, transcripción y uso del código genético',
      'Taller de bioinformática introductoria consultando secuencias reales en bases públicas (NCBI / PDB)',
      'Análisis de casos sobre regulación del ciclo celular, oncogenes y mecanismos moleculares del cáncer',
      'Simulación didáctica de PCR y electroforesis en gel para diagnóstico viral o pruebas genéticas',
      'Debate bioético fundamentado sobre edición genética CRISPR-Cas9, organismos transgénicos y patentes biológicas',
      'Investigación de líneas de investigación biomédica o biotecnológica desarrolladas en universidades chilenas',
      'Redacción y defensa de artículo científico escolar en formato IMRyD',
    ],
  },
  {
    id: 'fd-ciencias-salud',
    area: 'ciencias',
    areaLabel: 'Ciencias Naturales',
    name: 'Ciencias de la Salud',
    shortDescription:
      'Salud pública sistémica, interacción genoma-ambiente, estilos de vida y metabolismo, salud ambiental y tecnologías médicas (3° y 4° Medio · 5 OA oficiales).',
    oas: [
      {
        id: 'fdo-csa-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Salud pública y problemática sanitaria local y global',
        description:
          'Analizar desde una perspectiva sistémica problemas complejos en materia de salud pública que afectan a la sociedad a escala local y global, tales como transmisión de infecciones, consumo de drogas, infecciones de transmisión sexual, desequilibrios alimentarios y enfermedades laborales.',
        prioritized: true,
      },
      {
        id: 'fdo-csa-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Genoma, ambiente y condiciones de salud humana',
        description:
          'Explicar cómo la interacción entre genoma y ambiente determina patologías y condiciones de la salud humana.',
        prioritized: true,
      },
      {
        id: 'fdo-csa-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Estilos de vida, metabolismo y salud integral',
        description:
          'Analizar relaciones causales entre los estilos de vida y la salud humana integral a través de sus efectos sobre el metabolismo, la energética celular, la fisiología y la conducta.',
        prioritized: true,
      },
      {
        id: 'fdo-csa-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Calidad ambiental del aire, agua y suelo en la salud',
        description:
          'Investigar y comunicar la relación entre la calidad del aire, las aguas y los suelos con la salud humana, así como los mecanismos biológicos subyacentes.',
        prioritized: true,
      },
      {
        id: 'fdo-csa-oa5',
        code: 'OA 5',
        unit: 4,
        unitName: 'Unidad 4: Innovación biomédica, farmacología y calidad de vida',
        description:
          'Evaluar cómo el desarrollo científico y tecnológico, a través de innovaciones en biotecnología, nanomedicina, medicina nuclear, imagenología y farmacología, entre otras, influyen en la calidad de vida de las personas.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Análisis epidemiológico de datos MINSAL/DEIS sobre prevalencia de enfermedades respiratorias, crónicas e ITS',
      'Evaluación crítica de mitos sanitarios y campañas de prevención de consumo de tabaco, alcohol y sustancias',
      'Estudio de casos sobre epigenética, predisposición genética y factores ambientales en diabetes e hipertensión',
      'Taller experimental de signos vitales, fisiología del estrés y regulación neuroendocrina del sueño',
      'Análisis nutricional cuantitativo de etiquetas (sellos Ley 20.606) y metabolismo energético celular',
      'Investigación sobre calidad del aire invernal por material particulado MP2.5 en el sur de Chile y sistema respiratorio',
      'Evaluación toxicológica de contaminantes en aguas, pesticidas y exposición laboral cotidiana',
      'Taller comparativo de tecnologías diagnósticas médicas: radiografía, TAC, resonancia magnética y medicina nuclear',
      'Estudio sobre farmacovigilancia, resistencia antimicrobiana y uso racional de antibióticos',
      'Debate bioético sobre acceso equitativo a tratamientos de alto costo, telemedicina y salud mental juvenil',
      'Diseño de campaña comunitaria escolar de promoción de salud basada en evidencia biomédica',
      'Feria de Ciencias de la Salud con pósteres científicos y evaluación de impacto comunitario',
    ],
  },
  {
    id: 'fd-fisica-prof',
    area: 'ciencias',
    areaLabel: 'Ciencias Naturales',
    name: 'Física (Profundización)',
    shortDescription:
      'Cambio climático global, origen y evolución del universo, fuerzas centrales, física moderna, sistemas naturales e integración científica (3° y 4° Medio · 6 OA oficiales).',
    oas: [
      {
        id: 'fdo-fis-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Física del cambio climático global',
        description:
          'Analizar, con base en datos científicos actuales e históricos, el fenómeno del cambio climático global, considerando patrones, causas, efectos y consecuencias futuras.',
        prioritized: true,
      },
      {
        id: 'fdo-fis-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Origen y evolución del universo en perspectiva histórica',
        description:
          'Comprender, basándose en el estudio historiográfico, las explicaciones científicas sobre el origen y la evolución del universo.',
        prioritized: true,
      },
      {
        id: 'fdo-fis-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Mecánica clásica y movimiento bajo fuerzas centrales',
        description:
          'Analizar el movimiento de cuerpos bajo la acción de una fuerza central en diversas situaciones cotidianas o fenómenos naturales, con base en conceptos y modelos de la mecánica clásica.',
        prioritized: true,
      },
      {
        id: 'fdo-fis-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Física moderna (relatividad y mecánica cuántica)',
        description:
          'Evaluar la contribución de la física moderna y sus teorías estructuradoras (relatividad y mecánica cuántica) al debate sobre la naturaleza de la realidad y su impacto social y tecnológico.',
        prioritized: true,
      },
      {
        id: 'fdo-fis-oa5',
        code: 'OA 5',
        unit: 3,
        unitName: 'Unidad 3: Física de sistemas naturales (fluidos, termo y EM)',
        description:
          'Investigar y aplicar conocimientos de la física (mecánica de fluidos, electromagnetismo y termodinámica) para la comprensión de fenómenos en sistemas naturales (océanos, atmósfera, interior de la Tierra, entre otros).',
        prioritized: true,
      },
      {
        id: 'fdo-fis-oa6',
        code: 'OA 6',
        unit: 4,
        unitName: 'Unidad 4: Ciencia integrada, ética y soluciones contemporáneas',
        description:
          'Valorar la importancia de la integración de los conocimientos de la física con otras ciencias para el análisis y la propuesta de soluciones a problemas actuales, considerando implicancias éticas, sociales y ambientales.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Modelación del balance radiativo terrestre y efecto invernadero usando datos climáticos históricos e IPCC',
      'Análisis de espectros astronómicos, corrimiento al rojo (Hubble) y radiación cósmica de fondo en Chile',
      'Laboratorio práctico de movimiento circular uniforme y dinámica de fuerzas centrales y gravitación',
      'Simulación PhET de órbitas planetarias verificando las leyes de Kepler y conservación del momentum angular',
      'Debate historiográfico y conceptual entre física clásica, relatividad especial y principio de incertidumbre cuántica',
      'Experiencia virtual/experimental del efecto fotoeléctrico y aplicaciones contemporáneas (celdas solares, láser, MRI)',
      'Laboratorio de mecánica de fluidos (presión hidrostática, Arquímedes y Bernoulli) aplicado a corrientes y vientos',
      'Modelación termodinámica de convección atmosférica, tormentas y dinámica interna terrestre (geotermia/volcanismo)',
      'Experimento de electromagnetismo e inducción (Faraday-Lenz) aplicado a generación renovable y campo geomagnético',
      'Resolución cuantitativa de problemas físicos integrados con propagación de errores experimentales',
      'Proyecto interdisciplinario sobre energías limpias o mitigación de riesgos geofísicos en La Araucanía',
      'Presentación de informe técnico experimental y ponencia científica estudiantil',
    ],
  },
  {
    id: 'fd-quimica-prof',
    area: 'ciencias',
    areaLabel: 'Ciencias Naturales',
    name: 'Química (Profundización)',
    shortDescription:
      'Nanoquímica y polímeros, reacciones ácido-base y redox, termodinámica y cinética, ciclos biogeoquímicos, contaminantes y sostenibilidad (3° y 4° Medio · 6 OA oficiales).',
    oas: [
      {
        id: 'fdo-qui-oa1',
        code: 'OA 1',
        unit: 1,
        unitName: 'Unidad 1: Nanoquímica, química de polímeros y nuevos materiales',
        description:
          'Evaluar el desarrollo del conocimiento científico y tecnológico en nanoquímica y química de polímeros, considerando sus aplicaciones e impacto en las personas y el ambiente.',
        prioritized: true,
      },
      {
        id: 'fdo-qui-oa2',
        code: 'OA 2',
        unit: 1,
        unitName: 'Unidad 1: Reacciones ácido-base, oxidación-reducción y polimerización',
        description:
          'Explicar, por medio de investigaciones experimentales y no experimentales, fenómenos ácido-base, de oxidación-reducción y de polimerización-despolimerización presentes en sistemas naturales y tecnológicos.',
        prioritized: true,
      },
      {
        id: 'fdo-qui-oa3',
        code: 'OA 3',
        unit: 2,
        unitName: 'Unidad 2: Termodinámica y cinética de reacciones químicas',
        description:
          'Evaluar, a partir de leyes termodinámicas y modelos de cinética química, reacciones químicas de interés biológico, industrial y ambiental en sistemas diversos.',
        prioritized: true,
      },
      {
        id: 'fdo-qui-oa4',
        code: 'OA 4',
        unit: 3,
        unitName: 'Unidad 3: Cambio climático global y ciclos biogeoquímicos',
        description:
          'Investigar y explicar la relación entre el cambio climático global y las alteraciones de los ciclos biogeoquímicos (carbono, nitrógeno y agua) desde una perspectiva química.',
        prioritized: true,
      },
      {
        id: 'fdo-qui-oa5',
        code: 'OA 5',
        unit: 3,
        unitName: 'Unidad 3: Contaminantes químicos en aire, agua y suelos',
        description:
          'Evaluar el impacto en la salud y los ecosistemas de contaminantes químicos liberados al aire, las aguas y los suelos por procesos naturales y actividades humanas.',
        prioritized: true,
      },
      {
        id: 'fdo-qui-oa6',
        code: 'OA 6',
        unit: 4,
        unitName: 'Unidad 4: Química sustentable, mitigación e innovación nacional',
        description:
          'Evaluar la contribución de la química y su integración con otras ciencias para comprender, prevenir, mitigar y reparar impactos ambientales y proponer soluciones sustentables.',
        prioritized: true,
      },
    ],
    suggestedActivities: [
      'Investigación comparada sobre nanomateriales, grafeno, polímeros biodegradables y bioplásticos de almidón',
      'Laboratorio práctico de síntesis de polímero biodegradable y prueba de solubilidad/resistencia',
      'Titulación ácido-base experimental de vinagre o antiácidos con determinación de punto de equivalencia y pH',
      'Construcción de celda electroquímica redox (pila de Daniell) y análisis químico de baterías de litio',
      'Experimento de cinética química evaluando efecto de temperatura, concentración y catalizadores en velocidad de reacción',
      'Cálculos termoquímicos con entalpía de reacción (Ley de Hess), entropía y espontaneidad (Gibbs)',
      'Análisis químico experimental del CO₂ disuelto en agua y acidificación acuática en modelos controlados',
      'Evaluación analítica de calidad química del agua (pH, dureza, nitratos, oxígeno disuelto) en muestras locales',
      'Lectura e interpretación de Hojas de Datos de Seguridad (HDS) y química atmosférica de gases efecto invernadero',
      'Estudio de procesos químicos estratégicos en Chile: litio, refinación limpia de cobre e hidrógeno verde',
      'Auditoría de procesos aplicando los 12 principios de la Química Verde en prácticas escolares',
      'Proyecto experimental integrador de química sustentable con defensa ante comisión científica',
    ],
  },
];
