import { AttitudinalObjective, GradeLevelId, SubjectId } from '../types/planning';

export const ATTITUDINAL_OBJECTIVES: AttitudinalObjective[] = [
  // =========================================================================
  // 1° Básico a 2° Medio: Objetivos Actitudinales MINEDUC (OA A - OA H)
  // =========================================================================
  {
    id: 'act-7b2m-01',
    code: 'OA A',
    group: '7B_2M',
    groupLabel: '1° Básico a 2° Medio (Actitudinales)',
    description:
      'Manifestar interés y disposición activa frente al aprendizaje, la lectura y la indagación científica, humanista o artística.',
  },
  {
    id: 'act-7b2m-02',
    code: 'OA B',
    group: '7B_2M',
    groupLabel: '1° Básico a 2° Medio (Actitudinales)',
    description:
      'Demostrar rigor, perseverancia, orden y responsabilidad en la realización de tareas escolares, experimentos o proyectos.',
  },
  {
    id: 'act-7b2m-03',
    code: 'OA C',
    group: '7B_2M',
    groupLabel: '1° Básico a 2° Medio (Actitudinales)',
    description:
      'Trabajar en equipo de manera colaborativa, respetuosa y responsable, cumpliendo compromisos y valorando los aportes de otros.',
  },
  {
    id: 'act-7b2m-04',
    code: 'OA D',
    group: '7B_2M',
    groupLabel: '1° Básico a 2° Medio (Actitudinales)',
    description:
      'Respetar la diversidad cultural, social, de opiniones y de ritmos de aprendizaje, promoviendo el diálogo empático y la no discriminación.',
  },
  {
    id: 'act-7b2m-05',
    code: 'OA E',
    group: '7B_2M',
    groupLabel: '1° Básico a 2° Medio (Actitudinales)',
    description:
      'Actuar con honestidad intelectual al citar fuentes, usar evidencias y utilizar tecnologías digitales de forma segura y ética.',
  },
  {
    id: 'act-7b2m-06',
    code: 'OA F',
    group: '7B_2M',
    groupLabel: '1° Básico a 2° Medio (Actitudinales)',
    description:
      'Demostrar valoración por el cuidado de la salud personal, la seguridad en laboratorio o aula y la prevención de riesgos cotidianos.',
  },
  {
    id: 'act-7b2m-07',
    code: 'OA G',
    group: '7B_2M',
    groupLabel: '1° Básico a 2° Medio (Actitudinales)',
    description:
      'Reconocer la importancia del entorno natural y el patrimonio cultural de Chile y La Araucanía, promoviendo el desarrollo sustentable.',
  },
  {
    id: 'act-7b2m-08',
    code: 'OA H',
    group: '7B_2M',
    groupLabel: '1° Básico a 2° Medio (Actitudinales)',
    description:
      'Demostrar una actitud propositiva, flexible y creativa frente a desafíos, reconociendo el error como oportunidad de aprendizaje.',
  },

  // =========================================================================
  // 3° y 4° Medio: Actitudes asociadas a las Habilidades para el Siglo XXI
  // =========================================================================
  {
    id: 'act-3m4m-01',
    code: 'S.XXI-1',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Pensamiento crítico y reflexivo: cuestionar supuestos, evaluar evidencias y fundamentar posturas propias con rigor y apertura.',
  },
  {
    id: 'act-3m4m-02',
    code: 'S.XXI-2',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Creatividad e innovación: generar respuestas originales y flexibles ante problemas complejos del entorno académico y territorial.',
  },
  {
    id: 'act-3m4m-03',
    code: 'S.XXI-3',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Colaboración y comunicación efectiva: cooperar asertivamente en equipos diversos asumiendo liderazgo compartido y escucha activa.',
  },
  {
    id: 'act-3m4m-04',
    code: 'S.XXI-4',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Metacognición y autonomía: monitorear y regular el propio proceso de aprendizaje identificando metas vocacionales y estrategias de mejora.',
  },
  {
    id: 'act-3m4m-05',
    code: 'S.XXI-5',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Responsabilidad personal, ciudadana y ética digital: participar constructivamente en la sociedad promoviendo equidad, sustentabilidad y bienestar común.',
  },
  {
    id: 'act-3m4m-06',
    code: 'S.XXI-6',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Alfabetización informacional: buscar, discriminar, verificar y citar fuentes científicas, estadísticas o humanistas de alta confiabilidad.',
  },
  {
    id: 'act-3m4m-07',
    code: 'S.XXI-7',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Alfabetización digital y uso responsable de TIC: emplear herramientas digitales para modelar, crear y difundir conocimiento con seguridad y probidad.',
  },
  {
    id: 'act-3m4m-08',
    code: 'S.XXI-8',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Ciudadanía local y global: comprender desafíos territoriales, interculturales y socioambientales proponiendo acciones corresponsables.',
  },
  {
    id: 'act-3m4m-09',
    code: 'S.XXI-9',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Vida, proyecto vocacional y carrera: gestionar el tiempo, tomar decisiones informadas y proyectar metas académicas o laborales con flexibilidad.',
  },
  {
    id: 'act-3m4m-10',
    code: 'S.XXI-10',
    group: '3M_4M',
    groupLabel: '3° y 4° Medio (Habilidades Siglo XXI)',
    description:
      'Responsabilidad personal y social en el trabajo científico-humanista: evaluar implicancias bioéticas, económicas y culturales del conocimiento.',
  },

  // =========================================================================
  // OAT: Objetivos de Aprendizaje Transversales (Todas las 9 Dimensiones MINEDUC)
  // =========================================================================
  // 1. Dimensión Física
  {
    id: 'oat-01',
    code: 'OAT 01',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Física: favorecer el desarrollo físico personal y el autocuidado, en el contexto de la valoración de la vida y el propio cuerpo, mediante hábitos de higiene, prevención de riesgos y vida activa.',
  },
  {
    id: 'oat-07',
    code: 'OAT 02',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Física: practicar actividad física adecuada a sus intereses y aptitudes, fortaleciendo una vida saludable y el bienestar integral.',
  },

  // 2. Dimensión Afectiva
  {
    id: 'oat-08',
    code: 'OAT 03',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Afectiva: adquirir un sentido positivo ante la vida, una sana autoestima y confianza en sí mismo, basada en el conocimiento personal.',
  },
  {
    id: 'oat-09',
    code: 'OAT 04',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Afectiva: comprender y apreciar la importancia de las dimensiones afectiva, espiritual, ética y social para un sano desarrollo sexual.',
  },
  {
    id: 'oat-02',
    code: 'OAT 05',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Afectiva: apreciar la importancia social, afectiva y espiritual de la familia para el desarrollo integral de cada persona y toda sociedad.',
  },

  // 3. Dimensión Cognitiva
  {
    id: 'oat-10',
    code: 'OAT 06',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Cognitiva: identificar, procesar y sintetizar información de diversas fuentes y organizar la información relevante acerca de un tópico o problema.',
  },
  {
    id: 'oat-11',
    code: 'OAT 07',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Cognitiva: organizar, clasificar, analizar, interpretar y sintetizar la información y establecer relaciones entre las distintas asignaturas del aprendizaje.',
  },
  {
    id: 'oat-03',
    code: 'OAT 08',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Cognitiva: exponer ideas, opiniones, convicciones, sentimientos y experiencias de manera coherente y fundamentada, haciendo uso de diversas formas de expresión.',
  },
  {
    id: 'oat-12',
    code: 'OAT 09',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Cognitiva: resolver problemas de manera reflexiva en el ámbito escolar, familiar y social, tanto utilizando modelos y rutinas como aplicando de manera creativa conceptos y criterios.',
  },
  {
    id: 'oat-13',
    code: 'OAT 10',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Cognitiva: diseñar, planificar y realizar proyectos proponiendo alternativas, seleccionando estrategias y evaluando resultados.',
  },

  // 4. Dimensión Sociocultural y Ciudadana
  {
    id: 'oat-14',
    code: 'OAT 11',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Sociocultural: valorar la vida en sociedad como una dimensión esencial del crecimiento de la persona y actuar de acuerdo con valores y normas de convivencia cívica y pacífica.',
  },
  {
    id: 'oat-15',
    code: 'OAT 12',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Sociocultural: valorar el compromiso en las relaciones entre las personas y al acordar contratos: en la amistad, en el amor, en el trabajo y en la ciudadanía.',
  },
  {
    id: 'oat-04',
    code: 'OAT 13',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Sociocultural y Ciudadana: participar solidaria y responsablemente en las actividades y proyectos de la familia, del establecimiento y de la comunidad, valorando el patrimonio de La Araucanía.',
  },
  {
    id: 'oat-16',
    code: 'OAT 14',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Sociocultural y Ciudadana: conocer y valorar la historia y sus actores, las tradiciones, los símbolos y el patrimonio territorial y cultural de la nación y de los pueblos originarios.',
  },
  {
    id: 'oat-17',
    code: 'OAT 15',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Sociocultural y Ciudadana: reconocer y respetar la igualdad de derechos entre hombres y mujeres y apreciar la importancia de desarrollar relaciones equitativas y libres de violencia.',
  },
  {
    id: 'oat-18',
    code: 'OAT 16',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Sociocultural y Ciudadana: proteger el entorno natural y sus recursos como contexto de desarrollo humano, promoviendo la conciencia socioambiental.',
  },

  // 5. Dimensión Moral
  {
    id: 'oat-19',
    code: 'OAT 17',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Moral: ejercer de modo responsable grados crecientes de libertad y autonomía personal, de acuerdo con valores como la justicia, la verdad, la solidaridad y la honestidad.',
  },
  {
    id: 'oat-20',
    code: 'OAT 18',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Moral: conocer, respetar y defender la igualdad de derechos esenciales de todas las personas, sin distinción de sexo, edad, condición física, etnia, religión o situación económica.',
  },

  // 6. Dimensión Proactividad y Trabajo
  {
    id: 'oat-05',
    code: 'OAT 19',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Proactividad y Trabajo: demostrar interés por conocer la realidad y utilizar el conocimiento, practicando la iniciativa personal, la creatividad y el espíritu emprendedor.',
  },
  {
    id: 'oat-21',
    code: 'OAT 20',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Proactividad y Trabajo: trabajar en equipo de manera responsable, construyendo relaciones basadas en la confianza mutua y gestionando constructivamente las discrepancias.',
  },

  // 7. Dimensión Tecnologías de la Información y Comunicación (TIC)
  {
    id: 'oat-06',
    code: 'OAT 21',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión TIC: buscar, acceder y evaluar la calidad y pertinencia de la información de diversas fuentes virtuales, respetando los derechos de autor y la privacidad.',
  },
  {
    id: 'oat-22',
    code: 'OAT 22',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión TIC: utilizar aplicaciones para presentar, representar, analizar y modelar información y situaciones, comunicar ideas y argumentos y resolver problemas de manera eficiente.',
  },
  {
    id: 'oat-23',
    code: 'OAT 23',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión TIC: participar en redes virtuales de comunicación y en redes ciudadanas de participación e información, con aportes creativos y pertinentes, cuidando la seguridad digital.',
  },

  // 8. Dimensión Espiritual y Planes/Proyectos Personales
  {
    id: 'oat-24',
    code: 'OAT 24',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Espiritual: reconocer la finitud humana, reflexionar sobre las grandes preguntas de la existencia y valorar la búsqueda de sentido y trascendencia en la vida personal.',
  },
  {
    id: 'oat-25',
    code: 'OAT 25',
    group: 'OAT',
    groupLabel: 'Objetivos de Aprendizaje Transversales (OAT)',
    description:
      'Dimensión Planes y Proyectos Personales: elaborar planes y proyectos personales considerando intereses, habilidades, valores y metas vocacionales realistas.',
  },

  // =========================================================================
  // Educación Diferencial / NEE (Decreto 83 / Decreto 170 / PIE / PACI)
  // =========================================================================
  {
    id: 'nee-act-01',
    code: 'OAT NEE 1',
    group: 'NEE',
    groupLabel: 'Educación Diferencial (NEE / PIE)',
    description:
      'Autodeterminación y autoconcepto positivo: reconocer capacidades personales, solicitar apoyos oportunamente y valorar los propios avances.',
  },
  {
    id: 'nee-act-02',
    code: 'OAT NEE 2',
    group: 'NEE',
    groupLabel: 'Educación Diferencial (NEE / PIE)',
    description:
      'Autorregulación emocional y sensorial: emplear estrategias de calma, pausas activas y mediación frente a situaciones de sobrecarga o frustración.',
  },
  {
    id: 'nee-act-03',
    code: 'OAT NEE 3',
    group: 'NEE',
    groupLabel: 'Educación Diferencial (NEE / PIE)',
    description:
      'Participación inclusiva y convivencia: interactuar con respeto y empatía en el grupo curso fortaleciendo el sentido de pertenencia escolar.',
  },
  {
    id: 'nee-act-04',
    code: 'OAT NEE 4',
    group: 'NEE',
    groupLabel: 'Educación Diferencial (NEE / PIE)',
    description:
      'Autonomía progresiva en la vida diaria y aprendizaje: organizar tareas cotidianas, rutinas escolares y metas de transición a la vida activa.',
  },
  {
    id: 'nee-act-05',
    code: 'OAT NEE 5',
    group: 'NEE',
    groupLabel: 'Educación Diferencial (NEE / PIE)',
    description:
      'Comunicación funcional y multimodal: expresar necesidades, opiniones y aprendizajes mediante múltiples formas de representación y apoyo visual o tecnológico.',
  },
  {
    id: 'nee-act-06',
    code: 'OAT NEE 6',
    group: 'NEE',
    groupLabel: 'Educación Diferencial (NEE / PIE)',
    description:
      'Funciones ejecutivas y organización: planificar pasos secuenciales de trabajo con apoyos visuales, agendas y monitoreo acompañado.',
  },
];

const ATTITUDINAL_BY_ID = new Map<string, AttitudinalObjective>(
  ATTITUDINAL_OBJECTIVES.map((item) => [item.id, item])
);

export function getAttitudinalObjectiveById(id: string): AttitudinalObjective | undefined {
  return ATTITUDINAL_BY_ID.get(id);
}

export function getOatObjectives(): AttitudinalObjective[] {
  return ATTITUDINAL_OBJECTIVES.filter((item) => item.group === 'OAT');
}

export function getAttitudinalPoolForLevel(
  gradeLevel: GradeLevelId,
  subjectId?: SubjectId
): AttitudinalObjective[] {
  if (subjectId === 'educacion_diferencial') {
    const levelGroup = gradeLevel === '3M' || gradeLevel === '4M' ? '3M_4M' : '7B_2M';
    return ATTITUDINAL_OBJECTIVES.filter(
      (item) => item.group === 'NEE' || item.group === levelGroup
    );
  }
  const primaryGroup = gradeLevel === '3M' || gradeLevel === '4M' ? '3M_4M' : '7B_2M';
  return ATTITUDINAL_OBJECTIVES.filter(
    (item) => item.group === primaryGroup || item.group === 'NEE'
  );
}

export function getDefaultAttitudinalSelection(
  gradeLevel: GradeLevelId,
  subjectId: SubjectId,
  unitNumber: number,
  weekNumber = 1
): { oatIds: string[]; attitudinalIds: string[] } {
  const oats = getOatObjectives();
  const unitIdx = Math.max(0, unitNumber - 1);
  const pickedOat = oats[(unitIdx * 3 + (weekNumber % 2)) % oats.length];

  if (subjectId === 'educacion_diferencial') {
    const neePool = ATTITUDINAL_OBJECTIVES.filter((o) => o.group === 'NEE');
    const act = neePool[unitIdx % neePool.length];
    return {
      oatIds: pickedOat ? [pickedOat.id] : [],
      attitudinalIds: act ? [act.id] : [],
    };
  }

  const group = gradeLevel === '3M' || gradeLevel === '4M' ? '3M_4M' : '7B_2M';
  const pool = ATTITUDINAL_OBJECTIVES.filter((o) => o.group === group);
  const pickedAct = pool[(unitIdx * 2 + (weekNumber % 2)) % pool.length];

  return {
    oatIds: pickedOat ? [pickedOat.id] : [],
    attitudinalIds: pickedAct ? [pickedAct.id] : [],
  };
}

export function formatOatAndAttitudinalLines(
  oatIds?: string[],
  attitudinalIds?: string[],
  customOatText?: string
): string[] {
  const lines: string[] = [];
  if (oatIds && oatIds.length > 0) {
    for (const id of oatIds) {
      const item = ATTITUDINAL_BY_ID.get(id);
      if (item) lines.push(`[OT] ${item.code}: ${item.description}`);
    }
  }
  if (attitudinalIds && attitudinalIds.length > 0) {
    for (const id of attitudinalIds) {
      const item = ATTITUDINAL_BY_ID.get(id);
      if (item) lines.push(`[Actitudinal] ${item.code}: ${item.description}`);
    }
  }
  if (customOatText && customOatText.trim()) {
    lines.push(`[OT/Actitudinal] ${customOatText.trim()}`);
  }
  return lines;
}
