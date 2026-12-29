import { GradeLevelId, LearningObjective } from '../../types/planning';

type PartialLevelMap = Partial<Record<GradeLevelId, LearningObjective[]>>;

export const ARTES_VISUALES_OAS: PartialLevelMap = {
  '7B': [
    { id: 'art-7b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Creación en el plano y diversidad cultural', description: 'Crear trabajos visuales basados en las percepciones, emociones e ideas generadas a partir de la observación de manifestaciones estéticas de diversas culturas.', prioritized: true },
    { id: 'art-7b-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Expresión en volumen e identidad', description: 'Crear trabajos visuales a partir de intereses personales experimentando con materiales sustentables en dibujo, pintura y escultura.', prioritized: true },
    { id: 'art-7b-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Expresión en volumen e identidad', description: 'Crear trabajos visuales a partir de la imaginación utilizando desafíos creativos con medios contemporáneos.' },
    { id: 'art-7b-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Espacios públicos y patrimonio local', description: 'Interpretar manifestaciones visuales patrimoniales y contemporáneas atendiendo a criterios como características del medio de expresión y materialidad.', prioritized: true },
    { id: 'art-7b-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Arte y medios digitales', description: 'Interpretar trabajos visuales propios y de sus pares considerando propósito expresivo y uso de elementos del lenguaje visual.' },
    { id: 'art-7b-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Arte y medios digitales', description: 'Comparar y valorar diversas manifestaciones visuales de Chile y Latinoamérica considerando contextos históricos y culturales.' },
  ],
  '8B': [
    { id: 'art-8b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Las personas y el paisaje', description: 'Crear trabajos visuales basados en la apreciación y el análisis de manifestaciones estéticas referidas a la relación entre personas, naturaleza y medioambiente.', prioritized: true },
    { id: 'art-8b-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Personas, objetos y diseño', description: 'Crear trabajos visuales a partir de diferentes desafíos creativos usando medios de expresión contemporáneos como instalación y fotografía.', prioritized: true },
    { id: 'art-8b-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Arte y naturaleza', description: 'Crear trabajos visuales a partir de la imaginación y la observación del entorno natural aplicando principios de diseño y color.' },
    { id: 'art-8b-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Apreciación estética y crítica', description: 'Analizar manifestaciones visuales patrimoniales y contemporáneas contemplando su contexto cultural y propósito expresivo.', prioritized: true },
    { id: 'art-8b-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Apreciación estética y crítica', description: 'Evaluar trabajos visuales propios y de otros considerando criterios estéticos, técnicos y comunicativos.' },
  ],
  '1M': [
    { id: 'art-1m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Grabado y libro de artista', description: 'Crear proyectos visuales con diversos propósitos basados en la apreciación y reflexión acerca de la arquitectura, los espacios y el diseño urbano.', prioritized: true },
    { id: 'art-1m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Arquitectura y espacio público', description: 'Realizar creaciones visuales de grabado, ilustración y pintura considerando criterios estéticos de composición y materialidad.', prioritized: true },
    { id: 'art-1m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Diseño contemporáneo e identidad', description: 'Crear proyectos visuales basados en el análisis de diseño gráfico, industrial o textil contemporáneo en diálogo con la cultura local.' },
    { id: 'art-1m-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Diseño contemporáneo e identidad', description: 'Realizar juicios críticos de manifestaciones visuales considerando las relaciones entre propósitos expresivos y medios utilizados.' },
    { id: 'art-1m-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Juicios críticos sobre artes visuales', description: 'Argumentar juicios estéticos de obras visuales y diseños propios y de otros considerando criterios de lenguaje visual y contexto.', prioritized: true },
    { id: 'art-1m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Juicios críticos sobre artes visuales', description: 'Evaluar proyectos visuales en relación con el uso de materiales sustentables, originalidad y difusión comunitaria.' },
  ],
  '2M': [
    { id: 'art-2m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Problemáticas juveniles y medio expresivo', description: 'Crear proyectos visuales basados en la valoración crítica de manifestaciones estéticas contemporáneas y problemáticas juveniles.', prioritized: true },
    { id: 'art-2m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Cine, videoarte y fotografía', description: 'Crear obras y proyectos audiovisuales, fotográficos o digitales experimentando con lenguaje visual, montaje y narrativa.', prioritized: true },
    { id: 'art-2m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Espacio público, muralismo e intervención', description: 'Crear proyectos visuales de intervención espacial o muralismo comunitario evaluando su impacto estético y comunicativo.' },
    { id: 'art-2m-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Espacio público, muralismo e intervención', description: 'Analizar manifestaciones de artes mediales, cine y fotografía considerando lenguaje audiovisual y recepción.' },
    { id: 'art-2m-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Curaduría y apreciación estética', description: 'Argumentar evaluaciones estéticas de obras propias y patrimoniales relacionando intención expresiva, técnica y recepción.', prioritized: true },
    { id: 'art-2m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Curaduría y apreciación estética', description: 'Evaluar proyectos visuales propios y de sus pares integrando criterios de sustentabilidad, originalidad e impacto comunitario.' },
  ],
  '3M': [
    { id: 'art-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Experimentación artística contemporánea', description: 'Innovar al resolver desafíos y problemas de las artes visuales considerando aspectos expresivos, estéticos y la evaluación crítica de referentes.', prioritized: true },
    { id: 'art-3m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Lenguajes visuales y multimediales', description: 'Crear obras y proyectos visuales o audiovisuales que expresen posturas personales frente a temáticas sociales y culturales.', prioritized: true },
    { id: 'art-3m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Diseño y arquitectura sustentable', description: 'Diseñar proyectos visuales aplicados al entorno escolar o comunitario aplicando criterios estéticos, funcionales y sustentables.', prioritized: true },
    { id: 'art-3m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Curaduría y difusión cultural', description: 'Argumentar juicios estéticos y curatoriales sobre manifestaciones visuales contemporáneas, nacionales e internacionales.', prioritized: true },
  ],
  '4M': [
    { id: 'art-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Portafolio visual y lenguaje propio', description: 'Desarrollar proyectos visuales personales integrando investigación estética, dominio técnico y reflexión conceptual.', prioritized: true },
    { id: 'art-4m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Arte público, territorio y memoria', description: 'Crear propuestas artísticas situadas en el territorio dialogando con la historia local y las comunidades.', prioritized: true },
    { id: 'art-4m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Artes mediales e innovación visual', description: 'Experimentar con medios digitales, fotografía y gráfica contemporánea para comunicar ideas complejas.' },
    { id: 'art-4m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Exposición final y crítica estética', description: 'Diseñar y montar muestras artísticas colectivas fundamentando el guion curatorial ante la comunidad educativa.', prioritized: true },
  ],
};

export const MUSICA_OAS: PartialLevelMap = {
  '7B': [
    { id: 'mus-7b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Conociendo nuestras raíces y el sonido', description: 'Reconocer sentimientos, sensaciones e ideas al escuchar manifestaciones y obras musicales de Chile y el mundo.', prioritized: true },
    { id: 'mus-7b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Conociendo nuestras raíces y el sonido', description: 'Identificar conscientemente los elementos del lenguaje musical y los procedimientos compositivos evidentes en la música escuchada.' },
    { id: 'mus-7b-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Polifonía y ensambles vocales e instrumentales', description: 'Cantar y tocar repertorio diverso desarrollando habilidades tales como precisión rítmica y melódica, expresividad y escucha.', prioritized: true },
    { id: 'mus-7b-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: La música y sus contextos culturales', description: 'Interpretar repertorio diverso a una y más voces con precisión rítmica y melódica, incorporando medios de registro musical.', prioritized: true },
    { id: 'mus-7b-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Creación sonora y tecnología', description: 'Improvisar y crear música dando énfasis a la experimentación con el material sonoro, el timbre y el ritmo.' },
    { id: 'mus-7b-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Creación sonora y tecnología', description: 'Reconocer fortalezas y áreas de crecimiento personal en la audición, interpretación y creación musical.' },
    { id: 'mus-7b-oa7', code: 'OA 7', unit: 4, unitName: 'Unidad 4: Creación sonora y tecnología', description: 'Reconocer el rol de la música en la sociedad considerando sus funciones comunicativas, rituales y patrimoniales.' },
  ],
  '8B': [
    { id: 'mus-8b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Música de tradición oral y folclor', description: 'Comunicar sentimientos, sensaciones e ideas al escuchar manifestaciones musicales de Chile y el mundo considerando sus contextos.', prioritized: true },
    { id: 'mus-8b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Música de tradición oral y folclor', description: 'Describir analíticamente los elementos del lenguaje musical y su organización formal en obras escuchadas e interpretadas.' },
    { id: 'mus-8b-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: La música popular y sus lenguajes', description: 'Cantar y tocar repertorio relacionado con la música escuchada desarrollando habilidades musicales técnicas y expresivas.', prioritized: true },
    { id: 'mus-8b-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Música y medios audiovisuales', description: 'Interpretar repertorio diverso a una y más voces, con precisión rítmica, melódica y armónica en ensambles.', prioritized: true },
    { id: 'mus-8b-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Composición y arreglos grupales', description: 'Improvisar y crear música aplicando experiencias y conocimientos acerca del lenguaje musical y la estructura formal.' },
    { id: 'mus-8b-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Composición y arreglos grupales', description: 'Explicar fortalezas y áreas de mejora personal y grupal en procesos de interpretación y creación musical.' },
    { id: 'mus-8b-oa7', code: 'OA 7', unit: 4, unitName: 'Unidad 4: Composición y arreglos grupales', description: 'Apreciar el rol de la música en los medios de comunicación, el cine y la construcción de identidades.' },
  ],
  '1M': [
    { id: 'mus-1m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Lo que la música nos cuenta', description: 'Apreciar musicalmente manifestaciones y obras musicales de Chile y el mundo presentes en la tradición oral, escrita y popular.', prioritized: true },
    { id: 'mus-1m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Lo que la música nos cuenta', description: 'Comparar músicas con características diferentes, basándose tanto en elementos del lenguaje musical como en sus propósitos expresivos.' },
    { id: 'mus-1m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Escuchando, cantando y tocando', description: 'Cantar y tocar repertorio diverso y relacionado con la música escuchada desarrollando precisión técnica, expresividad y estilo.', prioritized: true },
    { id: 'mus-1m-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: La música y otras artes', description: 'Interpretar repertorio diverso a una y más voces con precisión rítmica y melódica, incorporando la lectoescritura musical.', prioritized: true },
    { id: 'mus-1m-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Creando y compartiendo música', description: 'Improvisar y crear música aplicando conocimiento de elementos musicales y recursos tecnológicos disponibles.' },
    { id: 'mus-1m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Creando y compartiendo música', description: 'Analizar fortalezas y áreas de crecimiento personal en la audición, interpretación y creación musical proponiendo estrategias de mejora.' },
    { id: 'mus-1m-oa7', code: 'OA 7', unit: 4, unitName: 'Unidad 4: Creando y compartiendo música', description: 'Evaluar la relevancia de la música en diferentes manifestaciones culturales, históricas y artísticas.' },
  ],
  '2M': [
    { id: 'mus-2m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Música e identidad en América Latina', description: 'Valorar críticamente el rol de los medios de registro y transmisión en la evolución de la música en diferentes períodos.', prioritized: true },
    { id: 'mus-2m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Música e identidad en América Latina', description: 'Evaluar músicas de diversas procedencias analizando elementos del lenguaje musical y su impacto sociocultural.' },
    { id: 'mus-2m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Interpretación musical y ensamble', description: 'Cantar y tocar repertorio latinoamericano, popular y docto con dominio técnico, afinación, pulso y trabajo colaborativo.', prioritized: true },
    { id: 'mus-2m-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Arreglos y lenguaje armónico', description: 'Interpretar repertorio diverso a varias voces e instrumentos aplicando elementos armónicos, rítmicos y dinámicos.', prioritized: true },
    { id: 'mus-2m-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Arreglos y lenguaje armónico', description: 'Improvisar y crear música aplicando conocimientos armónicos y rítmicos con autonomía expresiva.' },
    { id: 'mus-2m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Creación musical con soporte digital', description: 'Crear obras musicales originales o arreglos fundamentando decisiones estéticas y comunicativas.' },
    { id: 'mus-2m-oa7', code: 'OA 7', unit: 4, unitName: 'Unidad 4: Creación musical con soporte digital', description: 'Evaluar el impacto de la música y sus lenguajes en los medios de comunicación, el patrimonio y la identidad cultural.' },
  ],
  '3M': [
    { id: 'mus-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Propósitos expresivos e interpretación', description: 'Innovar al resolver desafíos musicales considerando aspectos expresivos, técnicos y estéticos de distintos géneros.', prioritized: true },
    { id: 'mus-3m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Producción y creación sonora', description: 'Crear obras musicales de diversos estilos integrando composición melódica, armónica, rítmica y recursos digitales.', prioritized: true },
    { id: 'mus-3m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Ensamble musical y puesta en escena', description: 'Interpretar repertorio vocal e instrumental en conjunto demostrando dominio técnico, musicalidad y escucha activa.', prioritized: true },
    { id: 'mus-3m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Apreciación estética y crítica musical', description: 'Argumentar juicios estéticos sobre manifestaciones musicales chilenas y universales considerando contexto y recepción.', prioritized: true },
  ],
  '4M': [
    { id: 'mus-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Repertorio avanzado e identidad sonora', description: 'Interpretar repertorio musical complejo individual o colectivamente aplicando criterios técnicos y estilísticos fundamentados.', prioritized: true },
    { id: 'mus-4m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Composición y producción musical', description: 'Diseñar y producir proyectos musicales originales integrando lenguaje musical y herramientas de registro multipista.', prioritized: true },
    { id: 'mus-4m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Música, cultura y sociedad contemporánea', description: 'Analizar críticamente fenómenos sonoros y de la industria musical actual desde dimensiones estéticas y éticas.' },
    { id: 'mus-4m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Concierto de cierre y gestión cultural', description: 'Planificar y ejecutar presentaciones musicales abiertas a la comunidad demostrando autonomía y liderazgo artístico.', prioritized: true },
  ],
};

export const EDUCACION_FISICA_OAS: PartialLevelMap = {
  '7B': [
    { id: 'ef-7b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Habilidades motrices en deportes colectivos e individuales', description: 'Aplicar, combinar y ajustar las habilidades motrices específicas de locomoción, manipulación y estabilidad en deportes individuales y de oposición/colaboración.', prioritized: true },
    { id: 'ef-7b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Habilidades motrices en deportes colectivos e individuales', description: 'Seleccionar y aplicar estrategias y tácticas específicas para la resolución de problemas durante la práctica de juegos o deportes.' },
    { id: 'ef-7b-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Vida activa y condición física saludable', description: 'Desarrollar la resistencia cardiovascular, la fuerza muscular, la velocidad y la flexibilidad para alcanzar una condición física saludable.', prioritized: true },
    { id: 'ef-7b-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Danzas folclóricas y expresión motriz', description: 'Practicar regularmente una variedad de actividades físicas alternativas y/o deportivas en diferentes entornos demostrando conductas seguras.', prioritized: true },
    { id: 'ef-7b-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Liderazgo, juego limpio y autocuidado', description: 'Participar en actividades físicas y deportivas promocionando el trabajo en equipo, juego limpio y hábitos de vida activa.', prioritized: true },
  ],
  '8B': [
    { id: 'ef-8b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Táctica y técnica en deportes de colaboración y oposición', description: 'Seleccionar y aplicar estrategias y tácticas específicas para la resolución de problemas durante la práctica de juegos o deportes.', prioritized: true },
    { id: 'ef-8b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Táctica y técnica en deportes de colaboración y oposición', description: 'Ejecutar habilidades motrices específicas de locomoción, manipulación y estabilidad con fluidez en diversas disciplinas deportivas.' },
    { id: 'ef-8b-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Planificación del entrenamiento físico personal', description: 'Evaluar su condición física utilizando parámetros de frecuencia cardíaca e intensidad y aplicar principios de entrenamiento.', prioritized: true },
    { id: 'ef-8b-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Expresión corporal, ritmo y folclor', description: 'Practicar y ejecutar danzas folclóricas y composiciones rítmicas demostrando coordinación, ritmo y trabajo grupal.', prioritized: true },
    { id: 'ef-8b-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Actividades en la naturaleza y convivencia deportiva', description: 'Participar en actividades físicas en contacto con la naturaleza aplicando medidas de seguridad y cuidado ambiental.', prioritized: true },
  ],
  '1M': [
    { id: 'ef-1m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Deportes de colaboración y oposición', description: 'Perfeccionar y aplicar con control las habilidades motrices específicas de locomoción, manipulación y estabilidad en deportes individuales y colectivos.', prioritized: true },
    { id: 'ef-1m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Deportes de colaboración y oposición', description: 'Modificar y evaluar estrategias y tácticas propias y del equipo durante situaciones reales de juego o competencia.' },
    { id: 'ef-1m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Condición física y salud', description: 'Diseñar y aplicar un plan de entrenamiento personal para mejorar su condición física considerando frecuencia, intensidad, tiempo y tipo de ejercicio.', prioritized: true },
    { id: 'ef-1m-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Actividades motrices rítmicas y recreativas', description: 'Practicar regularmente actividad física y deportiva de intensidad moderada a vigorosa demostrando hábitos de autocuidado e higiene.', prioritized: true },
    { id: 'ef-1m-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Liderazgo y organización deportiva', description: 'Participar y liderar iniciativas que promuevan la vida activa en su comunidad escolar respetando normas y juego limpio.', prioritized: true },
  ],
  '2M': [
    { id: 'ef-2m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Estrategias tácticas en deportes colectivos', description: 'Aplicar individual y colectivamente estrategias y tácticas ofensivas y defensivas en situaciones reales de juego.', prioritized: true },
    { id: 'ef-2m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Estrategias tácticas en deportes colectivos', description: 'Evaluar su desempeño técnico y táctico en deportes individuales o colectivos aplicando conocimiento reglamentario.' },
    { id: 'ef-2m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Evaluación y mejora de capacidades físicas', description: 'Evaluar programas de entrenamiento personal considerando metas de salud, prevención de lesiones y bienestar integral.', prioritized: true },
    { id: 'ef-2m-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Danzas, expresión motriz y medio natural', description: 'Ejecutar proyectos motrices grupales, coreografías o actividades en entorno natural aplicando protocolos de seguridad.', prioritized: true },
    { id: 'ef-2m-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Promoción de vida activa comunitaria', description: 'Organizar torneos o encuentros deportivos inclusivos promoviendo el respeto, arbitraje justo y vida activa.', prioritized: true },
  ],
  '3M': [
    { id: 'ef-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Vida activa, condición física y bienestar', description: 'Practicar con autonomía actividades físicas y deportivas de acuerdo con sus intereses, evaluando su impacto en la salud física y mental.', prioritized: true },
    { id: 'ef-3m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Entrenamiento funcional y prevención de riesgos', description: 'Diseñar y ajustar rutinas de entrenamiento personal fundamentadas en principios fisiológicos, nutrición e hidratación.', prioritized: true },
    { id: 'ef-3m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Deportes alternativos y gestión deportiva', description: 'Participar en la organización de actividades deportivas y recreativas escolares fomentando inclusión y convivencia.', prioritized: true },
    { id: 'ef-3m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Recreación, entorno natural y autocuidado', description: 'Evaluar oportunidades de actividad física en su entorno comunitario para consolidar hábitos activos permanentes.', prioritized: true },
  ],
  '4M': [
    { id: 'ef-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Proyecto personal de actividad física y salud', description: 'Diseñar y sostener autónomamente un programa de vida activa adaptado a su proyecto de vida postescolar.', prioritized: true },
    { id: 'ef-4m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Táctica avanzada, arbitraje y fair play', description: 'Aplicar competencias motrices, reglamentarias y de arbitraje en encuentros deportivos con ética y respeto.', prioritized: true },
    { id: 'ef-4m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Manejo del estrés y bienestar corporal', description: 'Utilizar prácticas corporales, de relajación y ejercicio aeróbico como herramientas de manejo del estrés académico.', prioritized: true },
    { id: 'ef-4m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Liderazgo comunitario en vida saludable', description: 'Liderar eventos recreativos y deportivos en el liceo promoviendo inclusión y estilos de vida saludables.', prioritized: true },
  ],
};

export const TECNOLOGIA_OAS: PartialLevelMap = {
  '7B': [
    { id: 'tec-7b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Planteamiento del problema e identificación de necesidades', description: 'Identificar necesidades personales o grupales del entorno cercano que impliquen soluciones de reparación, adaptación o mejora.', prioritized: true },
    { id: 'tec-7b-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Diseño y planificación de soluciones sustentables', description: 'Diseñar e implementar soluciones que respondan a las necesidades de reparación, adaptación o mejora de objetos o entornos.', prioritized: true },
    { id: 'tec-7b-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Elaboración y prueba de objetos tecnológicos', description: 'Evaluar la solución implementada según criterios de sustentabilidad, funcionalidad, seguridad y eficiencia.', prioritized: true },
    { id: 'tec-7b-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Elaboración y prueba de objetos tecnológicos', description: 'Comunicar el diseño, la planificación o los procesos de resolución tecnológica utilizando herramientas digitales y gráficas.' },
    { id: 'tec-7b-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Comunicación y tecnología digital responsable', description: 'Contrastando fuentes digitales, evaluar el impacto social y ambiental de tecnologías en la vida cotidiana.' },
    { id: 'tec-7b-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Comunicación y tecnología digital responsable', description: 'Caracterizar algunos de los efectos que han tenido las soluciones tecnológicas de reparación o mejora en el medioambiente.' },
  ],
  '8B': [
    { id: 'tec-8b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Necesidades de la comunidad y diseño sustentable', description: 'Identificar oportunidades o necesidades personales, grupales o locales que impliquen la creación de un servicio o producto tecnológico.', prioritized: true },
    { id: 'tec-8b-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Construcción y optimización de prototipos', description: 'Diseñar y crear un producto tecnológico que atienda a la oportunidad o necesidad establecida respetando criterios de eficiencia y sustentabilidad.', prioritized: true },
    { id: 'tec-8b-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Evaluación de calidad e impacto ambiental', description: 'Evaluar el producto tecnológico creado aplicando criterios propios y técnicos y proponer mejoras de diseño.', prioritized: true },
    { id: 'tec-8b-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Evaluación de calidad e impacto ambiental', description: 'Comunicar el diseño, la planificación o los otros procesos de la creación o funcionamiento de productos tecnológicos.' },
    { id: 'tec-8b-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Ciudadanía digital y datos', description: 'Examinar soluciones tecnológicas existentes considerando su ciclo de vida, privacidad digital e impacto comunitario.' },
    { id: 'tec-8b-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Ciudadanía digital y datos', description: 'Evaluar el impacto social, ético y ambiental de las tecnologías digitales y redes de comunicación en la vida cotidiana.' },
  ],
  '1M': [
    { id: 'tec-1m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Desarrollo e implementación de un servicio', description: 'Identificar necesidades que impliquen la reducción de efectos perjudiciales relacionados con el uso de recursos energéticos y materiales.', prioritized: true },
    { id: 'tec-1m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Diseño de proyectos de eficiencia y sustentabilidad', description: 'Proponer soluciones que apunten a resolver necesidades de reducción de efectos perjudiciales en la comunidad usando recursos digitales.', prioritized: true },
    { id: 'tec-1m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Evaluación técnica y económica de soluciones', description: 'Evaluar las propuestas de soluciones que apuntan a resolver necesidades considerando costo, viabilidad e impacto ambiental.', prioritized: true },
    { id: 'tec-1m-oa4', code: 'OA 4', unit: 3, unitName: 'Unidad 3: Evaluación técnica y económica de soluciones', description: 'Comunicar propuestas de solución para reducir los efectos perjudiciales proyectados a partir de herramientas TIC.' },
    { id: 'tec-1m-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Comunicación e impacto social de la tecnología', description: 'Evaluar el impacto ambiental y social de productos y servicios tecnológicos en contextos locales y nacionales.' },
    { id: 'tec-1m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Comunicación e impacto social de la tecnología', description: 'Comunicar propuestas de solución mediante herramientas digitales integrando criterios de propiedad intelectual y ética.' },
  ],
  '2M': [
    { id: 'tec-2m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Innovación tecnológica y comunidad', description: 'Identificar necesidades personales o del entorno que puedan ser resueltas mediante la innovación de productos o servicios tecnológicos.', prioritized: true },
    { id: 'tec-2m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Prototipado digital y validación', description: 'Diseñar y construir prototipos tecnológicos o digitales aplicando metodologías de diseño centrado en el usuario.', prioritized: true },
    { id: 'tec-2m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Evaluación de impacto ético y ambiental', description: 'Evaluar críticamente los efectos éticos, laborales y ecológicos de tecnologías emergentes y automatización.', prioritized: true },
    { id: 'tec-2m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Difusión y gestión de proyectos digitales', description: 'Comunicar y validar proyectos tecnológicos ante audiencias reales usando plataformas colaborativas.' },
    { id: 'tec-2m-oa5', code: 'OA 5', unit: 4, unitName: 'Unidad 4: Difusión y gestión de proyectos digitales', description: 'Evaluar la sustentabilidad, accesibilidad y seguridad digital de proyectos implementados en la comunidad escolar.' },
  ],
};

export const ORIENTACION_OAS: PartialLevelMap = {
  '7B': [
    { id: 'ori-7b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Crecimiento personal e identidad', description: 'Construir, en forma individual y colectiva, representaciones positivas de sí mismos incorporando sus características, intereses y potencialidades.', prioritized: true },
    { id: 'ori-7b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Crecimiento personal e identidad', description: 'Analizar, considerando sus experiencias e inquietudes, la importancia que tiene para el desarrollo personal la integración de las distintas dimensiones de la sexualidad.' },
    { id: 'ori-7b-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Bienestar y autocuidado', description: 'Identificar situaciones que puedan exponer a las y los adolescentes al consumo de sustancias y conductas de riesgo, practicando estrategias de autocuidado.', prioritized: true },
    { id: 'ori-7b-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Bienestar y autocuidado', description: 'Integrar a su vida cotidiana acciones que favorezcan el bienestar y la vida saludable en el plano personal y en la comunidad escolar.' },
    { id: 'ori-7b-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Relaciones interpersonales y convivencia', description: 'Analizar sus relaciones, presenciales o virtuales por medio de las redes sociales, y las de su entorno inmediato, atendiendo a los derechos y el respeto.', prioritized: true },
    { id: 'ori-7b-oa6', code: 'OA 6', unit: 3, unitName: 'Unidad 3: Relaciones interpersonales y convivencia', description: 'Discriminar conflictos y utilizar estrategias pacíficas de resolución mediante diálogo, empatía y mediación entre pares.' },
    { id: 'ori-7b-oa7', code: 'OA 7', unit: 4, unitName: 'Unidad 4: Pertenencia, participación y hábitos de estudio', description: 'Reconocer intereses, inquietudes, problemas o necesidades compartidas con su grupo de pertenencia para organizar iniciativas solidarias y mejorar el aprendizaje.', prioritized: true },
    { id: 'ori-7b-oa8', code: 'OA 8', unit: 4, unitName: 'Unidad 4: Pertenencia, participación y hábitos de estudio', description: 'Elaborar acuerdos orientados al logro de fines compartidos por el curso utilizando los espacios de participación disponibles.' },
  ],
  '8B': [
    { id: 'ori-8b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Autoconocimiento y manejo emocional', description: 'Construir en forma individual y colectiva representaciones positivas de sí mismos valorando sus emociones y estrategias de regulación.', prioritized: true },
    { id: 'ori-8b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Autoconocimiento y manejo emocional', description: 'Reconocer y validar sus emociones y las de los demás practicando la empatía y la comunicación asertiva.' },
    { id: 'ori-8b-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Afectividad, sexualidad y prevención', description: 'Analizar el significado de la afectividad y sexualidad en sus vidas integrando dimensiones biológica, emocional, ética y autocuidado.', prioritized: true },
    { id: 'ori-8b-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Afectividad, sexualidad y prevención', description: 'Evaluar factores protectores y de riesgo respecto al consumo de sustancias, hábitos digitales y salud mental.' },
    { id: 'ori-8b-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Convivencia digital y resolución de conflictos', description: 'Practicar estrategias de resolución constructiva de conflictos y prevención del acoso escolar y ciberacoso.', prioritized: true },
    { id: 'ori-8b-oa6', code: 'OA 6', unit: 3, unitName: 'Unidad 3: Convivencia digital y resolución de conflictos', description: 'Promover relaciones igualitarias libres de estereotipos y discriminación dentro de la comunidad escolar.' },
    { id: 'ori-8b-oa7', code: 'OA 7', unit: 4, unitName: 'Unidad 4: Proyección académica hacia Enseñanza Media', description: 'Participar activamente en iniciativas de curso orientadas al bien común y clima positivo.' },
    { id: 'ori-8b-oa8', code: 'OA 8', unit: 4, unitName: 'Unidad 4: Proyección académica hacia Enseñanza Media', description: 'Elaborar un plan personal de trabajo escolar organizando tiempos y metas de aprendizaje para la transición a Enseñanza Media.', prioritized: true },
  ],
  '1M': [
    { id: 'ori-1m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Identidad adolescente y adaptación a Enseñanza Media', description: 'Comparar distintas alternativas posibles de sus proyectos de vida, en los ámbitos laboral, familiar u otros, considerando intereses y valores.', prioritized: true },
    { id: 'ori-1m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Identidad adolescente y adaptación a Enseñanza Media', description: 'Analizar de manera fundamentada temáticas y situaciones relacionadas con la sexualidad y vínculos afectivos desde una perspectiva integral.' },
    { id: 'ori-1m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Autocuidado, salud mental y factores protectores', description: 'Evaluar, en sí mismos y en su entorno, situaciones de riesgo y factores protectores relativos al consumo de drogas y bienestar emocional.', prioritized: true },
    { id: 'ori-1m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Autocuidado, salud mental y factores protectores', description: 'Promover acciones cotidianas de bienestar integral, descanso saludable y manejo positivo del estrés escolar.' },
    { id: 'ori-1m-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Relaciones sanas y ciudadanía escolar', description: 'Evaluar sus relaciones interpersonales en espacios presenciales y digitales fomentando la equidad de género y el buen trato.', prioritized: true },
    { id: 'ori-1m-oa6', code: 'OA 6', unit: 3, unitName: 'Unidad 3: Relaciones sanas y ciudadanía escolar', description: 'Discriminar conflictos escolares y comunitarios aplicando diálogo respetuoso y mediación democrática.' },
    { id: 'ori-1m-oa7', code: 'OA 7', unit: 4, unitName: 'Unidad 4: Gestión del tiempo y estrategias de estudio', description: 'Gestionar de manera autónoma estrategias de estudio, organización del tiempo y preparación de evaluaciones en Enseñanza Media.', prioritized: true },
    { id: 'ori-1m-oa8', code: 'OA 8', unit: 4, unitName: 'Unidad 4: Gestión del tiempo y estrategias de estudio', description: 'Participar en la elaboración e implementación de acuerdos y proyectos de curso orientados al bien común.' },
  ],
  '2M': [
    { id: 'ori-2m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Proyecto de vida y toma de decisiones vocacionales', description: 'Evaluar alternativas vocacionales, electivos y trayectorias educativas considerando habilidades personales y contexto.', prioritized: true },
    { id: 'ori-2m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Proyecto de vida y toma de decisiones vocacionales', description: 'Analizar decisiones afectivas y proyectos personales desde la autonomía, el respeto mutuo y la responsabilidad.' },
    { id: 'ori-2m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Bienestar integral y prevención de riesgos', description: 'Desarrollar estrategias de autocuidado frente a presiones sociales, estrés académico y uso saludable de tecnologías.', prioritized: true },
    { id: 'ori-2m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Bienestar integral y prevención de riesgos', description: 'Promover acciones cotidianas de vida saludable, manejo emocional y factores protectores en la comunidad escolar.' },
    { id: 'ori-2m-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Convivencia inclusiva y liderazgo positivo', description: 'Promover relaciones basadas en el respeto a la diversidad, resolución dialogada de conflictos y prevención de violencia.', prioritized: true },
    { id: 'ori-2m-oa6', code: 'OA 6', unit: 3, unitName: 'Unidad 3: Convivencia inclusiva y liderazgo positivo', description: 'Discriminar conflictos interpersonales y grupales aplicando diálogo respetuoso, empatía y mediación democrática.' },
    { id: 'ori-2m-oa7', code: 'OA 7', unit: 4, unitName: 'Unidad 4: Elección de diferenciados y metas académicas', description: 'Tomar decisiones informadas respecto a asignaturas de profundización para 3° y 4° Medio vinculadas a sus metas.', prioritized: true },
    { id: 'ori-2m-oa8', code: 'OA 8', unit: 4, unitName: 'Unidad 4: Elección de diferenciados y metas académicas', description: 'Gestionar iniciativas solidarias y acuerdos colectivos del curso demostrando participación responsable.' },
  ],
  '3M': [
    { id: 'ori-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Exploración vocacional y educación superior', description: 'Investigar trayectorias formativas técnico-profesionales, universitarias y laborales evaluando requisitos y financiamiento.', prioritized: true },
    { id: 'ori-3m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Manejo del estrés y salud socioemocional', description: 'Aplicar técnicas de autorregulación emocional y manejo del tiempo para mantener equilibrio entre estudio y bienestar.', prioritized: true },
    { id: 'ori-3m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Participación juvenil y ética ciudadana', description: 'Ejercer participación democrática y liderazgo solidario en iniciativas del establecimiento y la comunidad local.', prioritized: true },
    { id: 'ori-3m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Planificación de metas hacia IV° Medio', description: 'Establecer metas académicas concretas y hábitos de preparación progresiva hacia la transición postescolar.', prioritized: true },
  ],
  '4M': [
    { id: 'ori-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Proyecto de vida postescolar y postulaciones', description: 'Planificar pasos concretos de postulación a educación superior, becas (FUAS/gratuidad) o inserción laboral responsable.', prioritized: true },
    { id: 'ori-4m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Autonomía financiera y vida adulta', description: 'Analizar herramientas básicas de presupuesto personal, contratos laborales y derechos del joven adulto.', prioritized: true },
    { id: 'ori-4m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Resiliencia, cierre de etapa y salud mental', description: 'Fortalecer estrategias de afrontamiento saludable ante la incertidumbre vocacional, evaluaciones nacionales y cierre escolar.', prioritized: true },
    { id: 'ori-4m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Compromiso ciudadano y legado escolar', description: 'Reflexionar sobre su trayectoria en el Liceo Bicentenario Araucanía y su compromiso ético con la sociedad.', prioritized: true },
  ],
};
