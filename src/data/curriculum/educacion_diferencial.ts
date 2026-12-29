import { GradeLevelId, LearningObjective } from '../../types/planning';

function buildNeeOasForLevel(
  level: GradeLevelId,
  cycleLabel: string,
  focusTransition: string
): LearningObjective[] {
  const prefix = `edif-${level.toLowerCase()}`;
  return [
    // Unidad 1: Comunicación Integral, Lectura Funcional y Acceso al Currículum (DUA / PACI)
    {
      id: `${prefix}-u1-oa1`,
      code: 'OA NEE 1.1',
      unit: 1,
      unitName: 'Unidad 1: Comunicación Integral, Lectura Funcional y DUA',
      description: `Comprender textos escritos, orales y multimodales adaptados (${cycleLabel}) mediante apoyos visuales, lectura fácil, segmentación guiada y claves contextuales.`,
      prioritized: true,
    },
    {
      id: `${prefix}-u1-oa2`,
      code: 'OA NEE 1.2',
      unit: 1,
      unitName: 'Unidad 1: Comunicación Integral, Lectura Funcional y DUA',
      description:
        'Expresar ideas, necesidades, emociones e información relevante utilizando lenguaje oral, escrito o sistemas de comunicación aumentativa y alternativa (SAAC).',
      prioritized: true,
    },
    {
      id: `${prefix}-u1-oa3`,
      code: 'OA NEE 1.3',
      unit: 1,
      unitName: 'Unidad 1: Comunicación Integral, Lectura Funcional y DUA',
      description:
        'Producir mensajes y textos funcionales breves con sentido comunicativo utilizando organizadores gráficos, plantillas guiadas y tecnologías de apoyo.',
    },
    {
      id: `${prefix}-u1-oa4`,
      code: 'OA NEE 1.4',
      unit: 1,
      unitName: 'Unidad 1: Comunicación Integral, Lectura Funcional y DUA',
      description:
        'Participar activamente en intercambios comunicativos escolares respetando turnos de habla, escucha atenta y comprensión de instrucciones paso a paso.',
    },

    // Unidad 2: Razonamiento Lógico-Matemático Funcional y Resolución de Problemas
    {
      id: `${prefix}-u2-oa1`,
      code: 'OA NEE 2.1',
      unit: 2,
      unitName: 'Unidad 2: Razonamiento Lógico-Matemático Funcional y Vida Diaria',
      description:
        'Aplicar operaciones numéricas fundamentales, cálculo funcional, manejo de dinero y estimación en situaciones cotidianas significativas con apoyo concreto y pictórico.',
      prioritized: true,
    },
    {
      id: `${prefix}-u2-oa2`,
      code: 'OA NEE 2.2',
      unit: 2,
      unitName: 'Unidad 2: Razonamiento Lógico-Matemático Funcional y Vida Diaria',
      description:
        'Resolver problemas matemáticos contextualizados utilizando estrategias diversificadas (material manipulativo, esquemas visuales, calculadora o pasos secuenciados).',
      prioritized: true,
    },
    {
      id: `${prefix}-u2-oa3`,
      code: 'OA NEE 2.3',
      unit: 2,
      unitName: 'Unidad 2: Razonamiento Lógico-Matemático Funcional y Vida Diaria',
      description:
        'Interpretar nociones funcionales de tiempo, calendario, horarios escolares, medidas de longitud/masa y orientación espacial en entornos reales.',
    },
    {
      id: `${prefix}-u2-oa4`,
      code: 'OA NEE 2.4',
      unit: 2,
      unitName: 'Unidad 2: Razonamiento Lógico-Matemático Funcional y Vida Diaria',
      description:
        'Leer e interpretar información sencilla en tablas, boletas, gráficos cotidianos y señalética numérica para tomar decisiones informadas.',
    },

    // Unidad 3: Funciones Ejecutivas, Regulación Emocional y Aprender a Aprender
    {
      id: `${prefix}-u3-oa1`,
      code: 'OA NEE 3.1',
      unit: 3,
      unitName: 'Unidad 3: Funciones Ejecutivas, Autorregulación y Habilidades Cognitivas',
      description:
        'Desarrollar habilidades cognitivas y funciones ejecutivas (atención sostenida, memoria de trabajo, planificación y flexibilidad cognitiva) mediante apoyos PACI y DUA.',
      prioritized: true,
    },
    {
      id: `${prefix}-u3-oa2`,
      code: 'OA NEE 3.2',
      unit: 3,
      unitName: 'Unidad 3: Funciones Ejecutivas, Autorregulación y Habilidades Cognitivas',
      description:
        'Reconocer estados emocionales y señales sensoriales propios aplicando estrategias de autorregulación, calma y solicitud oportuna de ayuda.',
      prioritized: true,
    },
    {
      id: `${prefix}-u3-oa3`,
      code: 'OA NEE 3.3',
      unit: 3,
      unitName: 'Unidad 3: Funciones Ejecutivas, Autorregulación y Habilidades Cognitivas',
      description:
        'Organizar rutinas escolares, materiales, agenda visual y tiempos de estudio mediante listas de verificación y apoyos de metacognición.',
    },
    {
      id: `${prefix}-u3-oa4`,
      code: 'OA NEE 3.4',
      unit: 3,
      unitName: 'Unidad 3: Funciones Ejecutivas, Autorregulación y Habilidades Cognitivas',
      description:
        'Fortalecer la autoestima académica, la tolerancia a la frustración y la perseverancia valorando logros progresivos e individuales.',
    },

    // Unidad 4: Autonomía, Inclusión Escolar y Transición a la Vida Activa
    {
      id: `${prefix}-u4-oa1`,
      code: 'OA NEE 4.1',
      unit: 4,
      unitName: `Unidad 4: Autonomía, Participación e Inclusión (${focusTransition})`,
      description:
        'Desenvolverse con autonomía creciente en las rutinas del establecimiento y en espacios comunitarios aplicando habilidades sociales adaptativas.',
      prioritized: true,
    },
    {
      id: `${prefix}-u4-oa2`,
      code: 'OA NEE 4.2',
      unit: 4,
      unitName: `Unidad 4: Autonomía, Participación e Inclusión (${focusTransition})`,
      description:
        'Participar colaborativamente en actividades del curso y proyectos inclusivos ejerciendo su derecho a la accesibilidad y convivencia respetuosa.',
    },
    {
      id: `${prefix}-u4-oa3`,
      code: 'OA NEE 4.3',
      unit: 4,
      unitName: `Unidad 4: Autonomía, Participación e Inclusión (${focusTransition})`,
      description:
        'Practicar hábitos de autocuidado personal, seguridad vial/digital y prevención de riesgos en la vida cotidiana y escolar.',
    },
    {
      id: `${prefix}-u4-oa4`,
      code: 'OA NEE 4.4',
      unit: 4,
      unitName: `Unidad 4: Autonomía, Participación e Inclusión (${focusTransition})`,
      description: `Explorar intereses personales, habilidades laborales/prácticas y redes de apoyo para ${focusTransition} con acompañamiento familiar e interdisciplinario.`,
    },
  ];
}

export const EDUCACION_DIFERENCIAL_OAS: Partial<
  Record<GradeLevelId, LearningObjective[]>
> = {
  '7B': buildNeeOasForLevel(
    '7B',
    '7° Básico PIE / Decreto 83-170',
    'transición a 2° ciclo básico'
  ),
  '8B': buildNeeOasForLevel(
    '8B',
    '8° Básico PIE / Decreto 83-170',
    'preparación para Enseñanza Media'
  ),
  '1M': buildNeeOasForLevel(
    '1M',
    '1° Medio PIE / Decreto 83-170',
    'adaptación y autonomía en Enseñanza Media'
  ),
  '2M': buildNeeOasForLevel(
    '2M',
    '2° Medio PIE / Decreto 83-170',
    'consolidación de apoyos e intereses'
  ),
  '3M': buildNeeOasForLevel(
    '3M',
    '3° Medio PIE / PACI / DUA',
    'orientación vocacional y vida adulta'
  ),
  '4M': buildNeeOasForLevel(
    '4M',
    '4° Medio PIE / PACI / Transición',
    'transición a la vida activa y post-escolar'
  ),
};
