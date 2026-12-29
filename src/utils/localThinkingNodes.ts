import {
  AnnualPlanState,
  CurricularAnalysisReport,
  EvaluationType,
  LearningObjective,
  PlanningWeekEntry,
  SchoolWeek,
  SubjectActivity,
} from '../types/planning';
import { getDefaultAttitudinalSelection } from '../data/attitudinalObjectives';
import { getCurricularProfile } from '../data/curricularProfiles';
import { PEDAGOGICAL_STRATEGIES } from '../data/strategies';
import { autoDistributePlanEntries } from './autoDistribute';
import {
  buildDefaultClassesForWeek,
  formatCoursesLabel,
  getNormalizedClasses,
  getWeekVacationLabel,
} from './calendar';
import {
  computePlanTriangulationSummary,
  triangulateCurricularReport,
} from './curricularAnalysisHelpers';

export type LocalNodeId =
  | 'diagnostico'
  | 'calendario'
  | 'actividades_oat'
  | 'evaluaciones'
  | 'planificacion'
  | 'triangulacion'
  | 'verificacion';

export type LocalEvalDensity = 'ligero' | 'equilibrado' | 'intensivo';
export type LocalTargetMode = 'both' | 'plan_only' | 'curricular_only';
export type LocalNodeStatus = 'idle' | 'ready' | 'done' | 'skipped' | 'warning';

export interface LocalNodeConfig {
  useOctoberAnchor: boolean;
  includeMultiUnitOas: boolean;
  rotateOat: boolean;
  rotateAttitudinal: boolean;
  preserveCustomColumns: boolean;
  prioritizeDuaPie: boolean;
  syncTeacherToAnalysis: boolean;
  evalDensity: LocalEvalDensity;
  targetMode: LocalTargetMode;
}

export interface LocalNodePreset {
  id: string;
  name: string;
  description: string;
  isBuiltin?: boolean;
  config: LocalNodeConfig;
}

export interface LocalNodeTraceItem {
  label: string;
  detail: string;
  tone?: 'neutral' | 'ok' | 'warn';
}

export interface LocalNodeStepResult {
  id: LocalNodeId;
  order: number;
  title: string;
  shortTitle: string;
  roleLabel: string;
  dependsOn: LocalNodeId[];
  status: LocalNodeStatus;
  premise: string;
  ruleApplied: string;
  conclusion: string;
  keyMetric: string;
  traces: LocalNodeTraceItem[];
}

export interface CoherenceCheckItem {
  id: string;
  label: string;
  detail: string;
  passed: boolean;
}

export interface LocalPipelineInput {
  plan: AnnualPlanState;
  weeks: SchoolWeek[];
  oas: LearningObjective[];
  subjectActivities: SubjectActivity[];
  planSubjectName: string;
  report: CurricularAnalysisReport;
  reportWeeks: SchoolWeek[];
  reportOas: LearningObjective[];
  reportSubjectName: string;
  config: LocalNodeConfig;
}

export interface LocalPipelineExecution {
  executedAtLabel: string;
  config: LocalNodeConfig;
  nodes: LocalNodeStepResult[];
  coherenceChecks: CoherenceCheckItem[];
  proposedEntries: Record<number, PlanningWeekEntry>;
  proposedReport: CurricularAnalysisReport;
  stats: {
    activeWeeks: number;
    vacationWeeks: number;
    totalHours: number;
    totalEvaluations: number;
    sumativeCount: number;
    uniqueActivitiesCount: number;
    assignedOasCount: number;
    totalOasCount: number;
    octoberAnchorOaCode?: string;
    octoberAnchorWeek?: number;
    multiUnitOaCodes: string[];
    reportMatchesPlanContext: boolean;
    warningsCount: number;
  };
}

export const LOCAL_NODE_ORDER: LocalNodeId[] = [
  'diagnostico',
  'calendario',
  'actividades_oat',
  'evaluaciones',
  'planificacion',
  'triangulacion',
  'verificacion',
];

export const DEFAULT_LOCAL_NODE_CONFIG: LocalNodeConfig = {
  useOctoberAnchor: true,
  includeMultiUnitOas: true,
  rotateOat: true,
  rotateAttitudinal: true,
  preserveCustomColumns: true,
  prioritizeDuaPie: false,
  syncTeacherToAnalysis: true,
  evalDensity: 'equilibrado',
  targetMode: 'both',
};

export const BUILTIN_LOCAL_NODE_PRESETS: LocalNodePreset[] = [
  {
    id: 'builtin-equitativo',
    name: 'Estándar equitativo anual',
    description:
      'Reparte todos los OA sin vacaciones, aplica anclaje de octubre (>6 OA), propaga OA multiunidad y triangula el análisis DAEM.',
    isBuiltin: true,
    config: {
      ...DEFAULT_LOCAL_NODE_CONFIG,
    },
  },
  {
    id: 'builtin-intensivo',
    name: 'Foco evaluativo intensivo',
    description:
      'Suma instancias diagnósticas y formativas al inicio de unidades extensas junto con controles acumulativos y cierre sumativo.',
    isBuiltin: true,
    config: {
      ...DEFAULT_LOCAL_NODE_CONFIG,
      evalDensity: 'intensivo',
    },
  },
  {
    id: 'builtin-dua-pie',
    name: 'Andamiaje DUA y PIE',
    description:
      'Aligera la carga evaluativa y prioriza estrategias Decreto 83/170 y PACI en la proyección pedagógica del análisis DAEM.',
    isBuiltin: true,
    config: {
      ...DEFAULT_LOCAL_NODE_CONFIG,
      evalDensity: 'ligero',
      prioritizeDuaPie: true,
    },
  },
  {
    id: 'builtin-solo-daem',
    name: 'Solo triangulación DAEM',
    description:
      'Conserva intacta tu planificación semanal actual y recalcula únicamente la ficha de análisis curricular a partir de ella.',
    isBuiltin: true,
    config: {
      ...DEFAULT_LOCAL_NODE_CONFIG,
      targetMode: 'curricular_only',
    },
  },
];

const PRESETS_STORAGE_KEY = 'lba-local-node-presets-v1';

export function loadCustomLocalPresets(): LocalNodePreset[] {
  try {
    const raw = window.localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is LocalNodePreset =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.config === 'object' &&
          item.config !== null
      )
      .map((item) => ({
        ...item,
        isBuiltin: false,
        config: {
          ...DEFAULT_LOCAL_NODE_CONFIG,
          ...item.config,
        },
      }));
  } catch {
    return [];
  }
}

export function saveCustomLocalPresets(presets: LocalNodePreset[]): void {
  try {
    const customOnly = presets.filter((p) => !p.isBuiltin);
    window.localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(customOnly));
  } catch {
    // Ignore storage quota errors offline
  }
}

function formatTimeNow(): string {
  try {
    return new Date().toLocaleTimeString('es-CL', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function sortUniqueOas(oas: LearningObjective[]): LearningObjective[] {
  const deduped: LearningObjective[] = [];
  const seen = new Set<string>();
  for (const oa of oas) {
    if (!seen.has(oa.id)) {
      seen.add(oa.id);
      deduped.push(oa);
    }
  }
  return deduped
    .map((oa, idx) => ({ oa, idx }))
    .sort((a, b) => {
      const ua = a.oa.unit >= 1 && a.oa.unit <= 4 ? a.oa.unit : 5;
      const ub = b.oa.unit >= 1 && b.oa.unit <= 4 ? b.oa.unit : 5;
      if (ua !== ub) return ua - ub;
      return a.idx - b.idx;
    })
    .map((x) => x.oa);
}

function distributeEquitablyIntoWeeks(
  segmentWeeks: SchoolWeek[],
  segmentOas: LearningObjective[],
  assignedOaByWeek: Map<number, LearningObjective[]>,
  globalAssignedOaIds: Set<string>
): void {
  if (segmentWeeks.length === 0 || segmentOas.length === 0) return;

  if (segmentWeeks.length >= segmentOas.length) {
    for (let wIdx = 0; wIdx < segmentWeeks.length; wIdx++) {
      const oaIdx = Math.min(
        segmentOas.length - 1,
        Math.floor((wIdx * segmentOas.length) / segmentWeeks.length)
      );
      const oa = segmentOas[oaIdx];
      const wkNum = segmentWeeks[wIdx].weekNumber;
      const existing = assignedOaByWeek.get(wkNum) ?? [];
      if (!existing.some((x) => x.id === oa.id)) {
        assignedOaByWeek.set(wkNum, [...existing, oa]);
      }
      globalAssignedOaIds.add(oa.id);
    }
    return;
  }

  for (let i = 0; i < segmentOas.length; i++) {
    const oa = segmentOas[i];
    const targetIdx = Math.min(
      segmentWeeks.length - 1,
      Math.floor((i * segmentWeeks.length) / segmentOas.length)
    );
    const wkNum = segmentWeeks[targetIdx].weekNumber;
    const existing = assignedOaByWeek.get(wkNum) ?? [];
    if (!existing.some((x) => x.id === oa.id)) {
      assignedOaByWeek.set(wkNum, [...existing, oa]);
    }
    globalAssignedOaIds.add(oa.id);
  }
}

function buildEvalDecisionForWeek(
  density: LocalEvalDensity,
  unit: 1 | 2 | 3 | 4,
  idxInRun: number,
  uLen: number
): { evaluationType: EvaluationType; evaluationPercentage?: number; evaluationInstrument: string } {
  const isUnitEnd = idxInRun === uLen - 1;
  const isUnitMid = uLen >= 4 && idxInRun === Math.floor((uLen - 1) / 2);
  const isUnitEarlyCheck = uLen >= 7 && idxInRun === Math.floor(uLen / 4);
  const isUnitDiagStart = uLen >= 5 && idxInRun === 0;

  if (density === 'equilibrado') {
    if (isUnitEnd) {
      return {
        evaluationType: 'Sumativa',
        evaluationInstrument: unit % 2 === 1 ? 'Prueba escrita' : 'Rúbrica de desempeño',
      };
    }
    if (isUnitMid) {
      return {
        evaluationType: 'Acumulativa por Porcentaje',
        evaluationPercentage: 25,
        evaluationInstrument:
          unit % 2 === 1 ? 'Guía de trabajo evaluada' : 'Exposición oral / Disertación',
      };
    }
    if (isUnitEarlyCheck) {
      return {
        evaluationType: 'Acumulativa',
        evaluationInstrument: 'Lista de cotejo',
      };
    }
    return { evaluationType: 'Sin evaluación', evaluationInstrument: '' };
  }

  if (density === 'ligero') {
    if (isUnitEnd) {
      return {
        evaluationType: 'Sumativa',
        evaluationInstrument:
          unit % 2 === 1
            ? 'Producto diversificado / Rúbrica DUA'
            : 'Portafolio de evidencias',
      };
    }
    if (uLen >= 6 && idxInRun === Math.floor((uLen - 1) / 2)) {
      return {
        evaluationType: 'Acumulativa',
        evaluationInstrument: 'Retroalimentación formativa guiada',
      };
    }
    return { evaluationType: 'Sin evaluación', evaluationInstrument: '' };
  }

  // intensivo
  if (isUnitEnd) {
    return {
      evaluationType: 'Sumativa',
      evaluationInstrument:
        unit % 2 === 1 ? 'Prueba escrita de unidad' : 'Rúbrica de desempeño integral',
    };
  }
  if (isUnitMid) {
    return {
      evaluationType: 'Acumulativa por Porcentaje',
      evaluationPercentage: 25,
      evaluationInstrument:
        unit % 2 === 1 ? 'Taller / Guía evaluada' : 'Presentación oral evaluada',
    };
  }
  if (isUnitEarlyCheck) {
    return {
      evaluationType: 'Acumulativa',
      evaluationInstrument: 'Lista de cotejo de avance',
    };
  }
  if (isUnitDiagStart) {
    return {
      evaluationType: 'Acumulativa',
      evaluationInstrument: 'Evaluación diagnóstica de entrada',
    };
  }
  return { evaluationType: 'Sin evaluación', evaluationInstrument: '' };
}

/**
 * Ejecuta en forma 100% local, determinista y sin internet una cadena de 7 nodos
 * de pensamiento pedagógico básico que produce una Planificación Anual, una
 * triangulación DAEM y un informe de coherencia verificable.
 */
export function executeLocalNodePipeline(
  input: LocalPipelineInput
): LocalPipelineExecution {
  const {
    plan,
    weeks,
    oas,
    subjectActivities,
    planSubjectName,
    report,
    reportWeeks,
    reportOas,
    reportSubjectName,
    config,
  } = input;

  const uniqueOas = sortUniqueOas(oas);
  const knowledgeOas = uniqueOas.filter((o) => o.kind !== 'habilidad');
  const skillOas = uniqueOas.filter((o) => o.kind === 'habilidad');
  const multiUnitOas = uniqueOas.filter(
    (o) => Array.isArray(o.units) && o.units.length > 1
  );

  const activeWeeks = weeks.filter(
    (wk) => !getWeekVacationLabel(wk.weekNumber, plan.vacations)
  );
  const vacationWeeks = weeks.filter(
    (wk) => Boolean(getWeekVacationLabel(wk.weekNumber, plan.vacations))
  );

  const courseLabel = formatCoursesLabel(plan.gradeLevel, plan.sections);
  const reportMatchesPlanContext =
    report.year === plan.year &&
    report.gradeLevel === plan.gradeLevel &&
    report.subjectId === plan.subjectId &&
    (report.differentiatedOptionId ?? '') === (plan.differentiatedOptionId ?? '');

  // =========================================================================
  // NODO 1: Diagnóstico de entrada
  // =========================================================================
  const node1Traces: LocalNodeTraceItem[] = [
    {
      label: 'Contexto activo',
      detail: `${planSubjectName} · ${courseLabel} · Año ${plan.year}`,
      tone: 'neutral',
    },
    {
      label: 'Objetivos de aprendizaje',
      detail: `${uniqueOas.length} OA únicos (${knowledgeOas.length} conocimiento · ${skillOas.length} habilidad)`,
      tone: uniqueOas.length > 0 ? 'ok' : 'warn',
    },
    {
      label: 'Calendario base',
      detail: `${weeks.length} semanas totales · ${activeWeeks.length} lectivas · ${vacationWeeks.length} en receso`,
      tone: activeWeeks.length > 0 ? 'ok' : 'warn',
    },
    {
      label: 'Carga semanal',
      detail: `${plan.defaultHoursPerWeek} hrs/sem · ${plan.classesPerWeek} ${plan.classesPerWeek === 1 ? 'clase' : 'clases'}/sem`,
      tone: 'neutral',
    },
    {
      label: 'OA multiunidad',
      detail:
        multiUnitOas.length > 0
          ? multiUnitOas.map((o) => `${o.code} (U${o.units?.join(', U')})`).join(' · ')
          : 'Sin OA declarados en múltiples unidades',
      tone: 'neutral',
    },
    {
      label: 'Vínculo con Análisis DAEM',
      detail: reportMatchesPlanContext
        ? `Misma asignatura y nivel (${reportSubjectName} ${report.year})`
        : `Ficha DAEM en contexto distinto: ${reportSubjectName} (${report.year})`,
      tone: reportMatchesPlanContext ? 'ok' : 'warn',
    },
  ];

  const node1Status: LocalNodeStatus =
    uniqueOas.length === 0 || activeWeeks.length === 0
      ? 'warning'
      : !plan.teachers.trim()
      ? 'warning'
      : 'done';

  const node1: LocalNodeStepResult = {
    id: 'diagnostico',
    order: 1,
    title: 'Diagnóstico de Entrada',
    shortTitle: 'Diagnóstico',
    roleLabel: 'Inspección',
    dependsOn: [],
    status: node1Status,
    premise: `Se leen los metadatos locales de ${planSubjectName} (${courseLabel}, ${plan.year}) y el catálogo curricular sin conexión.`,
    ruleApplied:
      'Inventariar OA únicos por tipo (conocimiento vs habilidad), contar semanas lectivas/recesos y verificar vínculo con la ficha DAEM.',
    conclusion:
      node1Status === 'done'
        ? `Datos listos: ${uniqueOas.length} OA y ${activeWeeks.length} semanas lectivas disponibles.`
        : !plan.teachers.trim()
        ? 'Datos curriculares válidos, pero falta registrar el nombre del docente.'
        : 'Revisa que existan OA y semanas lectivas antes de aplicar cambios.',
    keyMetric: `${uniqueOas.length} OA · ${activeWeeks.length} sem.`,
    traces: node1Traces,
  };

  // =========================================================================
  // NODO 2: Calendario y equidad anual
  // =========================================================================
  const octIdx = activeWeeks.findIndex((w) => w.monthIndex === 9);
  const canUseOctAnchor =
    config.useOctoberAnchor &&
    uniqueOas.length > 6 &&
    octIdx > 0 &&
    octIdx < activeWeeks.length;

  const assignedOaByWeek = new Map<number, LearningObjective[]>();
  const globalAssignedOaIds = new Set<string>();
  let octoberAnchorOaCode: string | undefined;
  let octoberAnchorWeek: number | undefined;

  if (activeWeeks.length > 0 && uniqueOas.length > 0) {
    if (canUseOctAnchor) {
      const anchorOaIdx = uniqueOas.length === 7 ? 5 : 6;
      const preOas = uniqueOas.slice(0, anchorOaIdx);
      const postOas = uniqueOas.slice(anchorOaIdx);
      const preWeeks = activeWeeks.slice(0, octIdx);
      const postWeeks = activeWeeks.slice(octIdx);

      distributeEquitablyIntoWeeks(
        preWeeks,
        preOas,
        assignedOaByWeek,
        globalAssignedOaIds
      );
      distributeEquitablyIntoWeeks(
        postWeeks,
        postOas,
        assignedOaByWeek,
        globalAssignedOaIds
      );

      octoberAnchorOaCode = postOas[0]?.code;
      octoberAnchorWeek = postWeeks[0]?.weekNumber;
    } else {
      distributeEquitablyIntoWeeks(
        activeWeeks,
        uniqueOas,
        assignedOaByWeek,
        globalAssignedOaIds
      );
    }
  }

  const weekUnits: (1 | 2 | 3 | 4)[] = activeWeeks.map((wk, idx) => {
    const weekOas = assignedOaByWeek.get(wk.weekNumber) ?? [];
    const primaryUnit = weekOas[0]?.unit;
    if (primaryUnit && primaryUnit >= 1 && primaryUnit <= 4) {
      return primaryUnit as 1 | 2 | 3 | 4;
    }
    const fallback = Math.min(
      4,
      Math.max(1, Math.floor((idx * 4) / Math.max(1, activeWeeks.length)) + 1)
    );
    return fallback as 1 | 2 | 3 | 4;
  });

  if (config.includeMultiUnitOas) {
    for (let activeIdx = 0; activeIdx < activeWeeks.length; activeIdx++) {
      const wkNum = activeWeeks[activeIdx].weekNumber;
      const u = weekUnits[activeIdx];
      const secondaryOas = uniqueOas.filter(
        (oa) =>
          Array.isArray(oa.units) && oa.units.includes(u) && oa.unit !== u
      );
      if (secondaryOas.length > 0) {
        const existing = assignedOaByWeek.get(wkNum) ?? [];
        const merged = [...existing];
        for (const secOa of secondaryOas) {
          if (!merged.some((x) => x.id === secOa.id)) {
            merged.push(secOa);
          }
          globalAssignedOaIds.add(secOa.id);
        }
        assignedOaByWeek.set(wkNum, merged);
      }
    }
  }

  const unitRuns: { unit: 1 | 2 | 3 | 4; weekIndices: number[] }[] = [];
  weekUnits.forEach((u, idx) => {
    const lastRun = unitRuns[unitRuns.length - 1];
    if (lastRun && lastRun.unit === u) {
      lastRun.weekIndices.push(idx);
    } else {
      unitRuns.push({ unit: u, weekIndices: [idx] });
    }
  });

  const node2Traces: LocalNodeTraceItem[] = [];
  if (vacationWeeks.length > 0) {
    node2Traces.push({
      label: 'Recesos excluidos',
      detail: `Semanas ${vacationWeeks.map((w) => w.weekNumber).join(', ')} omitidas de asignación`,
      tone: 'ok',
    });
  }
  node2Traces.push({
    label: 'Anclaje de octubre',
    detail: canUseOctAnchor
      ? `Activo: ${octoberAnchorOaCode} inicia en octubre (Sem. ${octoberAnchorWeek})`
      : uniqueOas.length <= 6
      ? `No aplica (${uniqueOas.length} OA ≤ 6); reparto uniforme en todo el año`
      : 'Desactivado manualmente por configuración',
    tone: canUseOctAnchor ? 'ok' : 'neutral',
  });
  node2Traces.push({
    label: 'Propagación multiunidad',
    detail:
      config.includeMultiUnitOas && multiUnitOas.length > 0
        ? `Propagados en sus unidades secundarias: ${multiUnitOas.map((o) => o.code).join(', ')}`
        : config.includeMultiUnitOas
        ? 'Esta asignatura no posee OA multiunidad secundarios'
        : 'Desactivada manualmente',
    tone: 'neutral',
  });
  unitRuns.forEach((run) => {
    const firstWk = activeWeeks[run.weekIndices[0]]?.weekNumber;
    const lastWk = activeWeeks[run.weekIndices[run.weekIndices.length - 1]]?.weekNumber;
    node2Traces.push({
      label: `Bloque Unidad ${run.unit}`,
      detail: `${run.weekIndices.length} ${run.weekIndices.length === 1 ? 'semana' : 'semanas'} (Sem. ${firstWk}–${lastWk})`,
      tone: 'neutral',
    });
  });

  const skipPlanNodes = config.targetMode === 'curricular_only';

  const node2: LocalNodeStepResult = {
    id: 'calendario',
    order: 2,
    title: 'Calendario y Equidad Anual',
    shortTitle: 'Calendario',
    roleLabel: 'Temporalización',
    dependsOn: ['diagnostico'],
    status: skipPlanNodes ? 'skipped' : 'done',
    premise: `Se tienen ${activeWeeks.length} semanas lectivas y ${uniqueOas.length} OA ordenados por unidad.`,
    ruleApplied: canUseOctAnchor
      ? `Regla de equidad (>6 OA): dividir tramo marzo–septiembre y anclar ${uniqueOas.length === 7 ? '6° OA' : '7° OA'} en la primera semana de octubre.`
      : 'Reparto proporcional equitativo a lo largo de las semanas lectivas respetando el orden curricular.',
    conclusion: skipPlanNodes
      ? 'Omitido porque el modo actual solo triangula el Análisis Curricular DAEM.'
      : `Se conformaron ${unitRuns.length} bloques de unidad con cobertura de ${globalAssignedOaIds.size}/${uniqueOas.length} OA.`,
    keyMetric: skipPlanNodes
      ? 'Omitido'
      : canUseOctAnchor
      ? `Oct: ${octoberAnchorOaCode}`
      : `${unitRuns.length} bloques`,
    traces: node2Traces,
  };

  // =========================================================================
  // NODO 3: Actividades, OAT y Actitudinales
  // =========================================================================
  const uniquePool: SubjectActivity[] = [];
  const seenActTexts = new Set<string>();
  for (const act of subjectActivities) {
    const key = act.text.trim();
    if (key && !seenActTexts.has(key)) {
      seenActTexts.add(key);
      uniquePool.push(act);
    }
  }
  const unitActCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  uniquePool.forEach((a) => {
    unitActCounts[a.unit] = (unitActCounts[a.unit] ?? 0) + 1;
  });

  const node3Traces: LocalNodeTraceItem[] = [
    {
      label: 'Banco de actividades únicas',
      detail: `${uniquePool.length} actividades (U1: ${unitActCounts[1]}, U2: ${unitActCounts[2]}, U3: ${unitActCounts[3]}, U4: ${unitActCounts[4]})`,
      tone: uniquePool.length > 0 ? 'ok' : 'warn',
    },
    {
      label: 'Rotación OAT (OAT 01–25)',
      detail: config.rotateOat
        ? 'Activada: asigna un OAT distinto por unidad y semana'
        : 'Desactivada: mantiene OAT vacíos o previos',
      tone: 'neutral',
    },
    {
      label: 'Objetivos actitudinales',
      detail: config.rotateAttitudinal
        ? `Activada para nivel ${plan.gradeLevel}${plan.subjectId === 'educacion_diferencial' ? ' (enfoque NEE)' : ''}`
        : 'Desactivada: conserva selección previa',
      tone: 'neutral',
    },
    {
      label: 'Columnas personalizadas',
      detail: config.preserveCustomColumns
        ? 'Se conservan intactas las notas en columnas propias de la plantilla'
        : 'Se reinician columnas personalizadas',
      tone: 'neutral',
    },
  ];
  if (uniquePool.length > 0) {
    node3Traces.push({
      label: 'Ejemplo de actividad U1',
      detail: uniquePool.find((a) => a.unit === 1)?.text.slice(0, 110) ?? uniquePool[0].text.slice(0, 110),
      tone: 'neutral',
    });
  }

  const node3: LocalNodeStepResult = {
    id: 'actividades_oat',
    order: 3,
    title: 'Actividades, OAT y Actitudinales',
    shortTitle: 'Actividades / OAT',
    roleLabel: 'Didáctica',
    dependsOn: ['calendario'],
    status: skipPlanNodes ? 'skipped' : uniquePool.length === 0 ? 'warning' : 'done',
    premise: `Se vincula cada bloque semanal con experiencias de aula del banco local (${uniquePool.length} actividades sin duplicados).`,
    ruleApplied:
      'Priorizar actividades etiquetadas para la unidad activa sin repetirlas; rotar OAT y actitudinales según nivel.',
    conclusion: skipPlanNodes
      ? 'Omitido en modo solo triangulación.'
      : `Pool listo con ${uniquePool.length} actividades y rotación ${config.rotateOat ? 'OAT + ' : ''}${config.rotateAttitudinal ? 'Actitudinales' : 'básica'}.`,
    keyMetric: skipPlanNodes ? 'Omitido' : `${uniquePool.length} act.`,
    traces: node3Traces,
  };

  // =========================================================================
  // NODO 4: Diseño Evaluativo
  // =========================================================================
  const plannedEvalSlots: { weekNumber: number; unit: number; type: EvaluationType; instrument: string }[] = [];
  for (const run of unitRuns) {
    const u = run.unit;
    const uLen = run.weekIndices.length;
    run.weekIndices.forEach((activeIdx, idxInRun) => {
      const wk = activeWeeks[activeIdx];
      const dec = buildEvalDecisionForWeek(config.evalDensity, u, idxInRun, uLen);
      if (dec.evaluationType !== 'Sin evaluación') {
        plannedEvalSlots.push({
          weekNumber: wk.weekNumber,
          unit: u,
          type: dec.evaluationType,
          instrument: dec.evaluationInstrument,
        });
      }
    });
  }

  const plannedSumatives = plannedEvalSlots.filter((e) => e.type === 'Sumativa').length;
  const plannedAccum = plannedEvalSlots.filter((e) => e.type !== 'Sumativa').length;

  const densityLabelMap: Record<LocalEvalDensity, string> = {
    ligero: 'Ligero (cierre + apoyo DUA)',
    equilibrado: 'Equilibrado (estándar anual)',
    intensivo: 'Intensivo (diagnóstica + avance + cierre)',
  };

  const node4Traces: LocalNodeTraceItem[] = [
    {
      label: 'Perfil evaluativo',
      detail: densityLabelMap[config.evalDensity],
      tone: 'neutral',
    },
    {
      label: 'Evaluaciones planificadas',
      detail: `${plannedEvalSlots.length} hitos (${plannedSumatives} sumativas · ${plannedAccum} acumulativas/proceso)`,
      tone: plannedSumatives > 0 ? 'ok' : 'warn',
    },
    ...plannedEvalSlots.slice(0, 4).map((slot) => ({
      label: `Sem. ${slot.weekNumber} · U${slot.unit}`,
      detail: `${slot.type} — ${slot.instrument}`,
      tone: 'neutral' as const,
    })),
  ];
  if (plannedEvalSlots.length > 4) {
    node4Traces.push({
      label: 'Hitos adicionales',
      detail: `+${plannedEvalSlots.length - 4} evaluaciones distribuidas en el resto del año`,
      tone: 'neutral',
    });
  }

  const node4: LocalNodeStepResult = {
    id: 'evaluaciones',
    order: 4,
    title: 'Diseño Evaluativo',
    shortTitle: 'Evaluaciones',
    roleLabel: 'Evaluación',
    dependsOn: ['calendario'],
    status: skipPlanNodes ? 'skipped' : 'done',
    premise: `Se definen hitos coherentes con la duración real de cada bloque de unidad en perfil "${config.evalDensity}".`,
    ruleApplied:
      config.evalDensity === 'ligero'
        ? 'Ubicar evaluación sumativa al cierre de cada bloque y una instancia formativa intermedia en bloques de 6+ semanas.'
        : config.evalDensity === 'intensivo'
        ? 'Incorporar diagnóstica al inicio de bloques de 5+ semanas, seguimiento intermedio y cierre sumativo.'
        : 'Ubicar sumativa al cierre, acumulativa por porcentaje (25%) al punto medio y lista de cotejo temprana en bloques extensos.',
    conclusion: skipPlanNodes
      ? 'Omitido en modo solo triangulación.'
      : `${plannedEvalSlots.length} evaluaciones distribuidas equilibradamente (${plannedSumatives} sumativas).`,
    keyMetric: skipPlanNodes ? 'Omitido' : `${plannedEvalSlots.length} hitos`,
    traces: node4Traces,
  };

  // =========================================================================
  // NODO 5: Generador de Planificación y Gantt
  // =========================================================================
  let proposedEntries: Record<number, PlanningWeekEntry> = { ...plan.entries };
  let totalHours = 0;
  let totalEvaluations = 0;
  let sumativeCount = 0;
  let uniqueActivitiesUsed = new Set<string>();
  let assignedOasCount = 0;

  if (!skipPlanNodes) {
    // Baseline through official autoDistributePlanEntries when using standard toggles
    const useFastBaseline =
      config.useOctoberAnchor &&
      config.includeMultiUnitOas &&
      config.rotateOat &&
      config.rotateAttitudinal &&
      config.preserveCustomColumns &&
      config.evalDensity === 'equilibrado';

    if (useFastBaseline) {
      const baseResult = autoDistributePlanEntries(
        plan,
        weeks,
        oas,
        subjectActivities
      );
      proposedEntries = baseResult.entries;
      assignedOasCount = baseResult.assignedOasCount;
      octoberAnchorOaCode = baseResult.octoberAnchorOaCode;
      octoberAnchorWeek = baseResult.octoberAnchorWeek;
    } else {
      const usedActivities = new Set<string>();
      const pickUniqueActivity = (preferredUnit: 1 | 2 | 3 | 4): string | null => {
        const inUnit = uniquePool.find(
          (a) => a.unit === preferredUnit && !usedActivities.has(a.text)
        );
        if (inUnit) {
          usedActivities.add(inUnit.text);
          return inUnit.text;
        }
        const anyUnused = uniquePool.find((a) => !usedActivities.has(a.text));
        if (anyUnused) {
          usedActivities.add(anyUnused.text);
          return anyUnused.text;
        }
        return null;
      };

      const totalSlotsNeeded = activeWeeks.length * Math.max(1, plan.classesPerWeek);
      const canGiveTwoPerSingleClass =
        plan.classesPerWeek === 1 && uniquePool.length >= activeWeeks.length * 2;

      for (const run of unitRuns) {
        const u = run.unit;
        const uLen = run.weekIndices.length;

        run.weekIndices.forEach((activeIdx, idxInRun) => {
          const wk = activeWeeks[activeIdx];
          const prevEntry = plan.entries[wk.weekNumber];
          const baseClasses = buildDefaultClassesForWeek(
            wk.weekNumber,
            plan.defaultHoursPerWeek,
            plan.classesPerWeek,
            'Sin evaluación'
          );
          const weekOas = assignedOaByWeek.get(wk.weekNumber) ?? [];
          const evalDecision = buildEvalDecisionForWeek(
            config.evalDensity,
            u,
            idxInRun,
            uLen
          );

          const classes = baseClasses.map((cls, cIdx) => {
            const acts: string[] = [];
            const act1 = pickUniqueActivity(u);
            if (act1) {
              acts.push(act1);
            } else if (uniquePool.length > 0 && totalSlotsNeeded > uniquePool.length) {
              const fallbackIdx =
                (wk.weekNumber * baseClasses.length + cIdx) % uniquePool.length;
              acts.push(uniquePool[fallbackIdx].text);
            }
            if (canGiveTwoPerSingleClass) {
              const act2 = pickUniqueActivity(u);
              if (act2) acts.push(act2);
            }

            const isLastClassOfWeek = cIdx === baseClasses.length - 1;
            if (isLastClassOfWeek && evalDecision.evaluationType !== 'Sin evaluación') {
              return {
                ...cls,
                activities: acts,
                evaluationType: evalDecision.evaluationType,
                evaluationPercentage: evalDecision.evaluationPercentage,
                evaluationInstrument: evalDecision.evaluationInstrument,
              };
            }
            return {
              ...cls,
              activities: acts,
              evaluationType: 'Sin evaluación' as const,
              evaluationInstrument: '',
            };
          });

          const defAtt = getDefaultAttitudinalSelection(
            plan.gradeLevel,
            plan.subjectId,
            u,
            wk.weekNumber
          );

          proposedEntries[wk.weekNumber] = {
            weekNumber: wk.weekNumber,
            unitNumber: u,
            hours: plan.defaultHoursPerWeek,
            oaIds: weekOas.map((o) => o.id),
            oatIds: config.rotateOat ? defAtt.oatIds : prevEntry?.oatIds,
            attitudinalIds: config.rotateAttitudinal
              ? defAtt.attitudinalIds
              : prevEntry?.attitudinalIds,
            customOaText: undefined,
            customOatText: undefined,
            classes,
            customColumns: config.preserveCustomColumns
              ? prevEntry?.customColumns
              : undefined,
          };
        });
      }
      assignedOasCount = globalAssignedOaIds.size;
    }
  } else {
    const existingAssigned = new Set<string>();
    for (const wk of activeWeeks) {
      const ent = plan.entries[wk.weekNumber];
      ent?.oaIds.forEach((id) => existingAssigned.add(id));
    }
    assignedOasCount = existingAssigned.size;
  }

  // Compute exact statistics from proposedEntries
  for (const wk of activeWeeks) {
    const ent = proposedEntries[wk.weekNumber];
    if (!ent) continue;
    totalHours += ent.hours || plan.defaultHoursPerWeek;
    const classes = getNormalizedClasses(ent);
    for (const cls of classes) {
      cls.activities.forEach((txt) => {
        if (txt.trim()) uniqueActivitiesUsed.add(txt.trim());
      });
      if (cls.evaluationType !== 'Sin evaluación') {
        totalEvaluations += 1;
        if (cls.evaluationType === 'Sumativa') sumativeCount += 1;
      }
    }
  }

  const node5: LocalNodeStepResult = {
    id: 'planificacion',
    order: 5,
    title: 'Generador de Planificación y Gantt',
    shortTitle: 'Planificación',
    roleLabel: 'Ensamblaje',
    dependsOn: ['calendario', 'actividades_oat', 'evaluaciones'],
    status: skipPlanNodes ? 'skipped' : 'done',
    premise: 'Se combinan los bloques temporales, el pool didáctico y los hitos evaluativos en cada semana lectiva.',
    ruleApplied:
      'Construir entradas semanales compatibles simultáneamente con Planificación Anual, Vista Previa UTP y Carta Gantt.',
    conclusion: skipPlanNodes
      ? 'Planificación semanal conservada sin modificaciones.'
      : `Materializadas ${activeWeeks.length} semanas (${totalHours} hrs pedagógicas, ${assignedOasCount}/${uniqueOas.length} OA, ${uniqueActivitiesUsed.size} act. únicas).`,
    keyMetric: skipPlanNodes ? 'Sin cambios' : `${totalHours} hrs`,
    traces: [
      {
        label: 'Cobertura de OA',
        detail: `${assignedOasCount} de ${uniqueOas.length} OA asignados en semanas lectivas`,
        tone: assignedOasCount === uniqueOas.length ? 'ok' : 'warn',
      },
      {
        label: 'Horas anuales',
        detail: `${totalHours} horas pedagógicas en ${activeWeeks.length} semanas activas`,
        tone: 'neutral',
      },
      {
        label: 'Actividades distintas',
        detail: `${uniqueActivitiesUsed.size} experiencias únicas distribuidas en el año`,
        tone: 'neutral',
      },
      {
        label: 'Evaluaciones activas',
        detail: `${totalEvaluations} totales (${sumativeCount} sumativas)`,
        tone: totalEvaluations > 0 ? 'ok' : 'warn',
      },
    ],
  };

  // =========================================================================
  // NODO 6: Triangulador Curricular DAEM
  // =========================================================================
  const skipCurricularNodes = config.targetMode === 'plan_only';
  const syntheticPlanForReport: AnnualPlanState = reportMatchesPlanContext
    ? { ...plan, entries: proposedEntries }
    : plan;

  let proposedReport: CurricularAnalysisReport = report;
  const node6Traces: LocalNodeTraceItem[] = [];

  if (!skipCurricularNodes) {
    const planToTriangulate = reportMatchesPlanContext
      ? syntheticPlanForReport
      : undefined;

    if (planToTriangulate) {
      const triSummary = computePlanTriangulationSummary(
        planToTriangulate,
        reportWeeks,
        reportOas
      );
      proposedReport = triangulateCurricularReport(
        report,
        planToTriangulate,
        reportWeeks,
        reportOas,
        reportSubjectName
      );
      node6Traces.push({
        label: 'Fuente de triangulación',
        detail: `Planificación ${plan.year} de ${planSubjectName} (${triSummary.scheduledWeeksCount} sem. planificadas)`,
        tone: 'ok',
      });
      node6Traces.push({
        label: 'Tabla A.1 resultante',
        detail: `Total: ${proposedReport.totalOas} · Abordados: ${proposedReport.oaAbordados} · No abordados: ${proposedReport.oaNoAbordados}`,
        tone: 'ok',
      });
      node6Traces.push({
        label: 'Tabla B resultante',
        detail: `L: ${proposedReport.oaLogrados} · P: ${proposedReport.oaParcialmenteLogrados} · NL: ${proposedReport.oaNoLogrados} · SE: ${proposedReport.sinEvidenciaSuficiente}`,
        tone: 'neutral',
      });
    } else {
      // Different context: still produce consistent reconciliation warning
      proposedReport = { ...report };
      node6Traces.push({
        label: 'Contextos desalineados',
        detail: `Planificación en ${planSubjectName} (${plan.year}) vs Ficha DAEM en ${reportSubjectName} (${report.year}). Cambia al mismo ramo o triangula desde la pestaña Análisis Curricular.`,
        tone: 'warn',
      });
    }

    if (config.syncTeacherToAnalysis && plan.teachers.trim()) {
      proposedReport = {
        ...proposedReport,
        teacherName: plan.teachers.trim(),
      };
      node6Traces.push({
        label: 'Docente sincronizado',
        detail: `Nombre actualizado en Ficha DAEM: ${plan.teachers.trim()}`,
        tone: 'ok',
      });
    }

    if (config.prioritizeDuaPie) {
      const profile = getCurricularProfile(
        proposedReport.subjectId,
        proposedReport.differentiatedOptionId
      );
      const duaStrategies = PEDAGOGICAL_STRATEGIES.filter(
        (s) =>
          s.category === 'Inclusión y Diversificación' ||
          s.category === 'Andamiaje y Nivelación'
      ).slice(0, 3);
      const duaBlock = duaStrategies
        .map((s) => `• [E${s.number} · DUA/PIE] ${s.title}: ${s.description}`)
        .join('\n');
      const existingStrats = proposedReport.estrategiasPendientes.trim();
      const hasDuaTag = existingStrats.includes('DUA/PIE');
      proposedReport = {
        ...proposedReport,
        estrategiasPendientes: hasDuaTag
          ? existingStrats
          : `${existingStrats}\n\nPriorización DUA y apoyos Decreto 83/170 (${profile.pedagogicalFocus}):\n${duaBlock}`.trim(),
        monitoreoAvances: proposedReport.monitoreoAvances.includes('PACI')
          ? proposedReport.monitoreoAvances
          : `${proposedReport.monitoreoAvances} Seguimiento quincenal de adecuaciones PACI en co-docencia con equipo PIE.`.trim(),
      };
      node6Traces.push({
        label: 'Refuerzo DUA / PIE',
        detail: `Se integraron ${duaStrategies.length} estrategias Decreto 83/170 y seguimiento PACI en Sección D`,
        tone: 'ok',
      });
    }
  }

  const node6: LocalNodeStepResult = {
    id: 'triangulacion',
    order: 6,
    title: 'Triangulador Curricular DAEM',
    shortTitle: 'Triangulación',
    roleLabel: 'Análisis',
    dependsOn: ['planificacion'],
    status: skipCurricularNodes
      ? 'skipped'
      : !reportMatchesPlanContext
      ? 'warning'
      : 'done',
    premise: `Se contrastan los OA realmente cubiertos en la planificación con el catálogo oficial de ${reportSubjectName} (${reportOas.length} OA).`,
    ruleApplied:
      'Calcular Tabla A.1 (abordados/no abordados), distribuir Tabla B y redactar Secciones C y D acordes a la asignatura.',
    conclusion: skipCurricularNodes
      ? 'Omitido porque el modo actual solo actualiza la Planificación Anual.'
      : !reportMatchesPlanContext
      ? 'El análisis DAEM apunta a otra asignatura o año; alinea el contexto para triangular automáticamente.'
      : `Ficha DAEM lista: ${proposedReport.oaAbordados}/${proposedReport.totalOas} OA abordados y proyección ${proposedReport.year + 1} actualizada.`,
    keyMetric: skipCurricularNodes
      ? 'Omitido'
      : `${proposedReport.oaAbordados}/${proposedReport.totalOas} OA`,
    traces: node6Traces,
  };

  // =========================================================================
  // NODO 7: Verificador de Coherencia
  // =========================================================================
  const sumA1 = proposedReport.oaAbordados + proposedReport.oaNoAbordados;
  const sumB =
    proposedReport.oaLogrados +
    proposedReport.oaParcialmenteLogrados +
    proposedReport.oaNoLogrados +
    proposedReport.sinEvidenciaSuficiente;

  let vacationOverlapCount = 0;
  for (const wk of vacationWeeks) {
    const ent = proposedEntries[wk.weekNumber];
    if (ent && (ent.oaIds.length > 0 || ent.classes.some((c) => c.activities.length > 0))) {
      vacationOverlapCount += 1;
    }
  }

  const unitsCovered = new Set<number>();
  for (const wk of activeWeeks) {
    const ent = proposedEntries[wk.weekNumber];
    if (ent && ent.unitNumber >= 1 && ent.unitNumber <= 4) {
      unitsCovered.add(ent.unitNumber);
    }
  }

  const coherenceChecks: CoherenceCheckItem[] = [
    {
      id: 'chk-a1-sum',
      label: 'Cuadratura Tabla A.1',
      detail: `${proposedReport.oaAbordados} abordados + ${proposedReport.oaNoAbordados} no abordados = ${sumA1} (Total: ${proposedReport.totalOas})`,
      passed: skipCurricularNodes || sumA1 === proposedReport.totalOas,
    },
    {
      id: 'chk-b-sum',
      label: 'Cuadratura Tabla B vs A.1',
      detail: `Suma B = ${sumB} vs Abordados A.1 = ${proposedReport.oaAbordados}`,
      passed: skipCurricularNodes || sumB === proposedReport.oaAbordados,
    },
    {
      id: 'chk-vacations',
      label: 'Sin solapamiento con vacaciones',
      detail:
        vacationOverlapCount === 0
          ? `${vacationWeeks.length} semanas de receso respetadas`
          : `${vacationOverlapCount} semana(s) de receso tienen contenido previo`,
      passed: skipPlanNodes || vacationOverlapCount === 0,
    },
    {
      id: 'chk-units',
      label: 'Progresión en las 4 unidades',
      detail: `Unidades cubiertas: ${Array.from(unitsCovered).sort().map((u) => `U${u}`).join(', ') || 'ninguna'}`,
      passed: skipPlanNodes || unitsCovered.size === 4 || activeWeeks.length < 4,
    },
    {
      id: 'chk-october',
      label: 'Regla de anclaje de octubre (>6 OA)',
      detail:
        uniqueOas.length <= 6
          ? `No requerida (${uniqueOas.length} OA ≤ 6)`
          : !config.useOctoberAnchor
          ? 'Desactivada manualmente por el usuario'
          : octoberAnchorOaCode
          ? `${octoberAnchorOaCode} inicia en Sem. ${octoberAnchorWeek} (octubre)`
          : 'Sin semana de octubre disponible en el calendario',
      passed:
        skipPlanNodes ||
        uniqueOas.length <= 6 ||
        !config.useOctoberAnchor ||
        Boolean(octoberAnchorOaCode),
    },
    {
      id: 'chk-teacher',
      label: 'Identificación docente',
      detail:
        (config.syncTeacherToAnalysis ? proposedReport.teacherName : plan.teachers).trim() ||
        'Pendiente registrar nombre del docente',
      passed: Boolean(plan.teachers.trim() || proposedReport.teacherName.trim()),
    },
  ];

  const failedChecks = coherenceChecks.filter((c) => !c.passed).length;

  const node7: LocalNodeStepResult = {
    id: 'verificacion',
    order: 7,
    title: 'Verificador de Coherencia',
    shortTitle: 'Verificación',
    roleLabel: 'Control final',
    dependsOn: ['planificacion', 'triangulacion'],
    status: failedChecks === 0 ? 'done' : 'warning',
    premise: 'Se auditan las invariantes curriculares y aritméticas antes de permitir la aplicación.',
    ruleApplied:
      'Comprobar A.1, B vs A.1, recesos, cobertura de las 4 unidades, anclaje de octubre y datos docentes.',
    conclusion:
      failedChecks === 0
        ? `Las ${coherenceChecks.length} verificaciones locales fueron aprobadas. Listo para aplicar.`
        : `${coherenceChecks.length - failedChecks}/${coherenceChecks.length} verificaciones OK · ${failedChecks} observación(es) para revisar.`,
    keyMetric: `${coherenceChecks.length - failedChecks}/${coherenceChecks.length} OK`,
    traces: coherenceChecks.map((c) => ({
      label: c.label,
      detail: c.detail,
      tone: c.passed ? 'ok' : 'warn',
    })),
  };

  const nodes = [node1, node2, node3, node4, node5, node6, node7];
  const warningsCount = nodes.filter((n) => n.status === 'warning').length;

  return {
    executedAtLabel: formatTimeNow(),
    config,
    nodes,
    coherenceChecks,
    proposedEntries,
    proposedReport,
    stats: {
      activeWeeks: activeWeeks.length,
      vacationWeeks: vacationWeeks.length,
      totalHours,
      totalEvaluations,
      sumativeCount,
      uniqueActivitiesCount: uniqueActivitiesUsed.size,
      assignedOasCount,
      totalOasCount: uniqueOas.length,
      octoberAnchorOaCode,
      octoberAnchorWeek,
      multiUnitOaCodes: multiUnitOas.map((o) => o.code),
      reportMatchesPlanContext,
      warningsCount,
    },
  };
}
