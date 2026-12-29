import { GradeLevelId, LearningObjective } from '../../types/planning';

type PartialLevelMap = Partial<Record<GradeLevelId, LearningObjective[]>>;

// Nota: Cuando el docente selecciona un diferenciado específico en "Diferenciados FD" (27 opciones oficiales MINEDUC HC),
// el sistema carga los OA exactos (OA 1..N) de ese electivo. Estos conjuntos operan como referencia general por defecto
// si aún no se ha asignado un electivo específico al bloque FD 1, FD 2 o FD 3.

export const FD_1_OAS: PartialLevelMap = {
  '3M': [
    { id: 'fd1-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Indagación y análisis disciplinar avanzado', description: 'Analizar problemas complejos propios del área de profundización (Humanidades, STEM o Artes), formulando preguntas investigables y criterios teóricos sólidos.', prioritized: true },
    { id: 'fd1-3m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Indagación y análisis disciplinar avanzado', description: 'Explicar y modelar fenómenos o procesos centrales del área diferenciada utilizando fuentes primarias, representaciones múltiples y lenguaje técnico riguroso.', prioritized: true },
    { id: 'fd1-3m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Experimentación, argumentación y desarrollo metodológico', description: 'Evaluar evidencias empíricas, procedimientos metodológicos o propuestas interpretativas aplicando criterios propios de la disciplina.', prioritized: true },
    { id: 'fd1-3m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Experimentación, argumentación y desarrollo metodológico', description: 'Diseñar y aplicar estrategias, modelos, prototipos u obras situadas para resolver desafíos disciplinares y territoriales.', prioritized: true },
    { id: 'fd1-3m-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Profundización crítica e interdisciplinariedad', description: 'Argumentar posturas personales fundamentadas frente a debates científicos, éticos, sociales o estéticos contemporáneos.', prioritized: true },
    { id: 'fd1-3m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Síntesis aplicada y comunicación especializada', description: 'Comunicar investigaciones, proyectos o creaciones del área diferenciada mediante formatos académicos o escénicos ante audiencias específicas.', prioritized: true },
  ],
  '4M': [
    { id: 'fd1-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Teorías estructuradoras y análisis especializado', description: 'Comprender e interpretar modelos teóricos y problemáticas avanzadas de la disciplina, contrastando diversas escuelas o líneas de investigación.', prioritized: true },
    { id: 'fd1-4m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Teorías estructuradoras y análisis especializado', description: 'Aplicar metodologías propias del área diferenciada (experimentales, matemáticas, historiográficas, filosóficas o creativas) con autonomía creciente.', prioritized: true },
    { id: 'fd1-4m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Diseño de proyectos y resolución de problemas complejos', description: 'Evaluar soluciones tecnológicas, científicas, ciudadanas o artísticas frente a desafíos reales del entorno local y global.', prioritized: true },
    { id: 'fd1-4m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Diseño de proyectos y resolución de problemas complejos', description: 'Integrar conocimientos del área diferenciada con otras disciplinas para abordar problemáticas complejas con responsabilidad ética.', prioritized: true },
    { id: 'fd1-4m-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Investigación autónoma y revisión crítica', description: 'Evaluar críticamente procesos y resultados propios y de pares considerando validez, rigor argumentativo y pertinencia contextual.', prioritized: true },
    { id: 'fd1-4m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Seminario de egreso y defensa fundamentada', description: 'Sustentar un proyecto, investigación u obra final de Formación Diferenciada ante la comunidad educativa y académica.', prioritized: true },
  ],
};

export const FD_2_OAS: PartialLevelMap = {
  '3M': [
    { id: 'fd2-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Fundamentos y modelamiento en FD 2', description: 'Analizar conceptos, fenómenos o lenguajes propios del electivo FD 2 utilizando representaciones simbólicas, gráficas o conceptuales pertinentes.', prioritized: true },
    { id: 'fd2-3m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Fundamentos y modelamiento en FD 2', description: 'Investigar fuentes especializadas o datos empíricos evaluando su validez, suficiencia y pertinencia para comprender problemas actuales.', prioritized: true },
    { id: 'fd2-3m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Análisis crítico y aplicación metodológica', description: 'Resolver problemas o desafíos propios del área diferenciada mediante herramientas técnicas, digitales, experimentales o creativas.', prioritized: true },
    { id: 'fd2-3m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Análisis crítico y aplicación metodológica', description: 'Evaluar argumentos, modelos o producciones disciplinares identificando supuestos, sesgos, alcances y limitaciones.', prioritized: true },
    { id: 'fd2-3m-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Elaboración y evaluación de propuestas', description: 'Diseñar proyectos o propuestas fundamentadas orientadas a contextos científicos, ciudadanos, económicos o culturales.', prioritized: true },
    { id: 'fd2-3m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Comunicación y proyección disciplinar', description: 'Comunicar hallazgos, análisis o creaciones del electivo FD 2 mediante productos escritos, orales o multimodales rigurosos.', prioritized: true },
  ],
  '4M': [
    { id: 'fd2-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Profundización disciplinar e inferencia en FD 2', description: 'Evaluar modelos, sistemas o interpretaciones complejas del electivo FD 2 considerando evidencias actualizadas y rigor metodológico.', prioritized: true },
    { id: 'fd2-4m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Profundización disciplinar e inferencia en FD 2', description: 'Formular hipótesis, conjeturas o tesis fundamentadas frente a desafíos propios del campo disciplinar y su proyección social.', prioritized: true },
    { id: 'fd2-4m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Investigación aplicada y contrastación de evidencia', description: 'Aplicar procedimientos avanzados de indagación, cálculo, análisis estético o experimentación controlando variables y fuentes.', prioritized: true },
    { id: 'fd2-4m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Investigación aplicada y contrastación de evidencia', description: 'Evaluar implicancias éticas, socioambientales y laborales asociadas a los desarrollos contemporáneos del área.', prioritized: true },
    { id: 'fd2-4m-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Construcción de postura crítica autónoma', description: 'Integrar evidencias y perspectivas disciplinares en la deliberación o creación autónoma sobre problemas complejos.', prioritized: true },
    { id: 'fd2-4m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Socialización de proyecto diferenciado', description: 'Defender públicamente los resultados de su proyecto anual de FD 2 integrando retroalimentación de pares y docentes.', prioritized: true },
  ],
};

export const FD_3_OAS: PartialLevelMap = {
  '3M': [
    { id: 'fd3-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Exploración y praxis en FD 3', description: 'Explorar e interpretar los principios fundamentales del tercer bloque diferenciado (salud, computación, economía, expresión o creación).', prioritized: true },
    { id: 'fd3-3m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Exploración y praxis en FD 3', description: 'Investigar relaciones causales, funcionales o estéticas entre variables y contextos reales propios de la especialidad elegida.', prioritized: true },
    { id: 'fd3-3m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Diseño, práctica y gestión de proyectos', description: 'Planificar y ejecutar acciones prácticas, programas, prototipos o intervenciones acordes con el electivo FD 3.', prioritized: true },
    { id: 'fd3-3m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Diseño, práctica y gestión de proyectos', description: 'Evaluar críticamente procesos, riesgos, calidad técnica e impacto comunitario de sus implementaciones.', prioritized: true },
    { id: 'fd3-3m-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Integración contextual y desarrollo personal', description: 'Relacionar las competencias del electivo FD 3 con ámbitos vocacionales, ciudadanos y de bienestar integral.', prioritized: true },
    { id: 'fd3-3m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Presentación y evaluación de cierre', description: 'Comunicar y evaluar resultados del proceso anual de FD 3 ante audiencias escolares o comunitarias.', prioritized: true },
  ],
  '4M': [
    { id: 'fd3-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Consolidación aplicada en FD 3', description: 'Analizar problemáticas complejas y contemporáneas vinculadas al electivo FD 3 desde una perspectiva sistémica y aplicada.', prioritized: true },
    { id: 'fd3-4m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Consolidación aplicada en FD 3', description: 'Evaluar evidencias, tecnologías o metodologías innovadoras del área considerando impacto ético, social y ambiental.', prioritized: true },
    { id: 'fd3-4m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Producción y liderazgo de proyectos', description: 'Diseñar y gestionar soluciones, programas, aplicaciones u obras con alto grado de autonomía y rigor técnico.', prioritized: true },
    { id: 'fd3-4m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Producción y liderazgo de proyectos', description: 'Evaluar procesos y productos propios y de pares utilizando criterios disciplinares explícitos y evidencias observables.', prioritized: true },
    { id: 'fd3-4m-oa5', code: 'OA 5', unit: 3, unitName: 'Unidad 3: Vinculación vocacional y entorno', description: 'Proyectar las habilidades adquiridas en FD 3 hacia trayectorias de educación superior, empleo y ciudadanía activa.', prioritized: true },
    { id: 'fd3-4m-oa6', code: 'OA 6', unit: 4, unitName: 'Unidad 4: Defensa de proyecto de egreso', description: 'Comunicar y defender el proyecto integrador final de FD 3 demostrando dominio procedimental y reflexivo.', prioritized: true },
  ],
};
