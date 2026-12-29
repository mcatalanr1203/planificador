import {
  AnnualPlanState,
  AttitudinalGroup,
  CourseSection,
  CurricularAnalysisReport,
  CurricularTeacherEntry,
  GradeLevelId,
  LearningObjective,
  SchoolWeek,
  SubjectId,
  SubjectModificationOverride,
} from '../types/planning';
import { ATTITUDINAL_OBJECTIVES } from '../data/attitudinalObjectives';
import { getCurriculumOAs } from '../data/curriculum';
import { getCurricularProfile } from '../data/curricularProfiles';
import {
  DIFFERENTIATED_OPTIONS,
  getDifferentiatedOptionById,
  getResolvedSubjectName,
} from '../data/differentiated';
import { PEDAGOGICAL_STRATEGIES } from '../data/strategies';
import {
  formatCoursesLabel,
  getNormalizedClasses,
  getSubjectById,
  getWeekVacationLabel,
  isDifferentiatedSubject,
} from './calendar';
import { formatUnitSpan } from './exportGanttDoc';

type PedagogicalStrategy = (typeof PEDAGOGICAL_STRATEGIES)[number];

export const ALLOWED_CURRICULAR_YEARS = [2026, 2027, 2028, 2029, 2030] as const;

export const DEFAULT_CURRICULAR_TEACHERS: CurricularTeacherEntry[] = [
  {
    id: 'doc-1',
    name: 'Docente de Asignatura',
    role: 'Docente',
    specialty: 'Enseñanza Media / Básica',
  },
  {
    id: 'doc-2',
    name: 'Educadora Diferencial PIE',
    role: 'Educadora Diferencial',
    specialty: 'Programa de Integración Escolar (NEE / DUA)',
  },
  {
    id: 'doc-3',
    name: 'Equipo Multiprofesional PIE',
    role: 'Equipo de Apoyo',
    specialty: 'Psicopedagogía / Fonoaudiología / Psicología',
  },
];

export function buildSubjectOverrideKey(
  subjectId: SubjectId,
  gradeLevel: GradeLevelId,
  differentiatedOptionId?: string
): string {
  return isDifferentiatedSubject(subjectId) && differentiatedOptionId
    ? `${subjectId}__${gradeLevel}__${differentiatedOptionId}`
    : `${subjectId}__${gradeLevel}`;
}

export function buildCurricularContextKey(
  year: number,
  gradeLevel: GradeLevelId,
  subjectId: SubjectId,
  differentiatedOptionId?: string
): string {
  const diffSegment = isDifferentiatedSubject(subjectId)
    ? differentiatedOptionId || 'generic'
    : 'base';
  return `${year}__${gradeLevel}__${subjectId}__${diffSegment}`;
}

export function getEffectiveSubjectName(
  subjectId: SubjectId,
  gradeLevel: GradeLevelId,
  differentiatedOptionId: string | undefined,
  subjectOverrides: Record<string, SubjectModificationOverride>
): string {
  const fullKey = buildSubjectOverrideKey(subjectId, gradeLevel, differentiatedOptionId);
  const byFull = subjectOverrides[fullKey]?.customName?.trim();
  if (byFull) return byFull;

  // Do not let a generic fd_1/fd_2/fd_3 override clobber a specific differentiated option title
  if (!(isDifferentiatedSubject(subjectId) && differentiatedOptionId)) {
    const bySubjectOnly = subjectOverrides[subjectId]?.customName?.trim();
    if (bySubjectOnly) return bySubjectOnly;
  }

  const base = getSubjectById(subjectId).name;
  return getResolvedSubjectName(base, subjectId, differentiatedOptionId);
}

export function getEffectiveOasForCurricular(
  subjectId: SubjectId,
  gradeLevel: GradeLevelId,
  differentiatedOptionId: string | undefined,
  subjectOverrides: Record<string, SubjectModificationOverride>
): LearningObjective[] {
  const fullKey = buildSubjectOverrideKey(subjectId, gradeLevel, differentiatedOptionId);
  const customList = subjectOverrides[fullKey]?.editedOas;
  if (customList && customList.length > 0) {
    return customList;
  }

  if (isDifferentiatedSubject(subjectId) && differentiatedOptionId) {
    const opt = getDifferentiatedOptionById(differentiatedOptionId);
    if (opt) return opt.oas;
  }

  return getCurriculumOAs(subjectId, gradeLevel);
}

function isLegacySyntheticOa(oa: LearningObjective): boolean {
  if (/^OA\s+\d+\.\d+$/i.test(oa.code.trim())) return true;
  if (/^ciu-.*-(oa[14567]b|u\d-hab)/.test(oa.id)) return true;
  if (/^cciu-.*-(bs|tc|sa|ae)-(oa4|hab)|^cciu-4m-pr-|^cciu-.*-oag|^cciu-.*-oae/.test(oa.id)) {
    return true;
  }
  if (/^fdo-.*-u\d-oa\d/.test(oa.id)) return true;
  return false;
}

/**
 * Limpia overrides heredados con listados antiguos sintéticos (e.g. 16 OA por electivo o códigos OA 1.1..4.4),
 * preservando nombres personalizados y OAs creados manualmente por el docente (`custom-oa-*`).
 */
export function sanitizeSubjectOverrides(
  rawOverrides: Record<string, SubjectModificationOverride>
): Record<string, SubjectModificationOverride> {
  const clean: Record<string, SubjectModificationOverride> = {};

  for (const [key, ov] of Object.entries(rawOverrides)) {
    if (!ov) continue;
    const parts = key.split('__');
    const subjId = parts[0] as SubjectId;
    const grade = (parts[1] || '3M') as GradeLevelId;
    const diffOptId = parts[2];

    const canonicalOas = getEffectiveOasForCurricular(subjId, grade, diffOptId, {});
    const customName = ov.customName?.trim();
    const editedOas = ov.editedOas;

    if (!editedOas || editedOas.length === 0) {
      if (customName) clean[key] = { customName };
      continue;
    }

    const hasLegacySynthetic =
      editedOas.some(isLegacySyntheticOa) ||
      ((isDifferentiatedSubject(subjId) ||
        subjId === 'educacion_ciudadana' ||
        subjId === 'ciencias_ciudadania') &&
        editedOas.length === 16 &&
        canonicalOas.length !== 16 &&
        !editedOas.some((o) => o.id.startsWith('custom-')));

    if (hasLegacySynthetic) {
      const userAdded = editedOas.filter((o) => o.id.startsWith('custom-'));
      if (userAdded.length > 0) {
        clean[key] = {
          ...(customName ? { customName } : {}),
          editedOas: [...canonicalOas, ...userAdded],
        };
      } else if (customName) {
        clean[key] = { customName };
      }
    } else {
      clean[key] = {
        ...(customName ? { customName } : {}),
        editedOas,
      };
    }
  }

  return clean;
}

/**
 * Mapea un ID de OA antiguo (e.g. `fdo-fpo-u2-oa1`) o inválido al OA canónico vigente cuando corresponde.
 */
export function remapLegacyOaIds(
  oaIds: string[],
  officialOas: LearningObjective[]
): string[] {
  const validSet = new Set(officialOas.map((o) => o.id));
  const result: string[] = [];

  for (const id of oaIds) {
    if (validSet.has(id) || id.startsWith('custom-')) {
      if (!result.includes(id)) result.push(id);
      continue;
    }

    const legacyFdMatch = id.match(/^fdo-.*-u(\d+)-oa(\d+)$/);
    if (legacyFdMatch && officialOas.length > 0) {
      const u = Math.max(1, Number(legacyFdMatch[1]));
      const k = Math.max(1, Number(legacyFdMatch[2]));
      const flatIdx = ((u - 1) * 4 + (k - 1)) % officialOas.length;
      const mappedId = officialOas[flatIdx]?.id;
      if (mappedId && !result.includes(mappedId)) {
        result.push(mappedId);
      }
    }
  }

  return result;
}

/**
 * Asegura que cada planificación guardada en localStorage tenga sus `oaIds` válidos y triangulados con los OA oficiales.
 */
export function reconcilePlanWithOfficialCurriculum(
  plan: AnnualPlanState,
  subjectOverrides: Record<string, SubjectModificationOverride>
): AnnualPlanState {
  const officialOas = getEffectiveOasForCurricular(
    plan.subjectId,
    plan.gradeLevel,
    plan.differentiatedOptionId,
    subjectOverrides
  );
  if (officialOas.length === 0) return plan;

  const validSet = new Set(officialOas.map((o) => o.id));
  let changed = false;
  const nextEntries: typeof plan.entries = {};

  for (const [wkKey, entry] of Object.entries(plan.entries)) {
    const needsFix = entry.oaIds.some(
      (id) => !validSet.has(id) && !id.startsWith('custom-')
    );
    if (needsFix) {
      changed = true;
      nextEntries[Number(wkKey)] = {
        ...entry,
        oaIds: remapLegacyOaIds(entry.oaIds, officialOas),
      };
    } else {
      nextEntries[Number(wkKey)] = entry;
    }
  }

  return changed ? { ...plan, entries: nextEntries } : plan;
}

/**
 * Reconcilia una ficha de Análisis Curricular guardada cuando los OA oficiales de un electivo o asignatura fueron corregidos.
 */
export function reconcileCurricularReport(
  report: CurricularAnalysisReport,
  subjectOverrides: Record<string, SubjectModificationOverride>
): CurricularAnalysisReport {
  const activeOas = getEffectiveOasForCurricular(
    report.subjectId,
    report.gradeLevel,
    report.differentiatedOptionId,
    subjectOverrides
  );
  const validSet = new Set(activeOas.map((o) => o.id));
  const resolvedName = getEffectiveSubjectName(
    report.subjectId,
    report.gradeLevel,
    report.differentiatedOptionId,
    subjectOverrides
  );

  const remappedNoAb = remapLegacyOaIds(report.oaNoAbordadosIds ?? [], activeOas);
  const remappedParc = remapLegacyOaIds(report.oaParcialmenteLogradosIds ?? [], activeOas);
  const remappedNoLog = remapLegacyOaIds(report.oaNoLogradosIds ?? [], activeOas);
  const remappedSinEv = remapLegacyOaIds(report.oaSinEvidenciaIds ?? [], activeOas);

  const idsChanged =
    remappedNoAb.length !== (report.oaNoAbordadosIds ?? []).length ||
    remappedParc.length !== (report.oaParcialmenteLogradosIds ?? []).length ||
    remappedNoLog.length !== (report.oaNoLogradosIds ?? []).length ||
    remappedSinEv.length !== (report.oaSinEvidenciaIds ?? []).length ||
    remappedNoAb.some((id, idx) => id !== report.oaNoAbordadosIds[idx]) ||
    remappedParc.some((id, idx) => id !== report.oaParcialmenteLogradosIds[idx]) ||
    remappedNoLog.some((id, idx) => id !== report.oaNoLogradosIds[idx]) ||
    remappedSinEv.some((id, idx) => id !== report.oaSinEvidenciaIds[idx]);

  const overrideKey = buildSubjectOverrideKey(
    report.subjectId,
    report.gradeLevel,
    report.differentiatedOptionId
  );
  const hasCustomOaCount = Boolean(subjectOverrides[overrideKey]?.editedOas?.length);
  const staleTotalMismatch =
    !hasCustomOaCount &&
    activeOas.length > 0 &&
    (report.totalOas === 0 || report.totalOas !== activeOas.length || idsChanged);

  if (!idsChanged && !staleTotalMismatch && report.customSubjectName.trim()) {
    return report;
  }

  const nextTotal = staleTotalMismatch
    ? activeOas.length
    : report.totalOas || activeOas.length;

  let nextNoAb: number;
  if (idsChanged) {
    const upwardDelta =
      report.totalOas > 0 && nextTotal > report.totalOas
        ? nextTotal - report.totalOas
        : 0;
    nextNoAb = Math.min(nextTotal, remappedNoAb.length + upwardDelta);
  } else if (report.totalOas > 0 && nextTotal > report.totalOas) {
    const upwardDelta = nextTotal - report.totalOas;
    nextNoAb = Math.min(nextTotal, Math.max(0, report.oaNoAbordados) + upwardDelta);
  } else {
    nextNoAb = Math.min(nextTotal, Math.max(0, report.oaNoAbordados));
  }
  const nextAb = Math.max(0, nextTotal - nextNoAb);

  // Mantener coherencia exacta de Tabla B cuando se ajustó el total oficial (ej. 6 -> 10 OA en Filosofía Política)
  let nextLog = report.oaLogrados;
  let nextParc = report.oaParcialmenteLogrados;
  let nextNoLog = report.oaNoLogrados;
  let nextSinEv = report.sinEvidenciaSuficiente;

  if (staleTotalMismatch) {
    nextParc = Math.min(nextAb, idsChanged ? remappedParc.length : report.oaParcialmenteLogrados);
    nextNoLog = Math.min(
      Math.max(0, nextAb - nextParc),
      idsChanged ? remappedNoLog.length : report.oaNoLogrados
    );
    nextSinEv = Math.min(
      Math.max(0, nextAb - nextParc - nextNoLog),
      idsChanged ? remappedSinEv.length : report.sinEvidenciaSuficiente
    );
    nextLog = Math.max(0, nextAb - nextParc - nextNoLog - nextSinEv);
  }

  const anyInvalid = [
    ...(report.oaNoAbordadosIds ?? []),
    ...(report.oaParcialmenteLogradosIds ?? []),
    ...(report.oaNoLogradosIds ?? []),
    ...(report.oaSinEvidenciaIds ?? []),
  ].some((id) => !validSet.has(id) && !id.startsWith('custom-'));

  return {
    ...report,
    customSubjectName: report.customSubjectName.trim() || resolvedName,
    totalOas: nextTotal,
    oaAbordados: nextAb,
    oaNoAbordados: nextNoAb,
    oaLogrados: nextLog,
    oaParcialmenteLogrados: nextParc,
    oaNoLogrados: nextNoLog,
    sinEvidenciaSuficiente: nextSinEv,
    oaNoAbordadosIds: remappedNoAb,
    oaNoAbordadosDesc:
      anyInvalid && remappedNoAb.length > 0
        ? formatOaListForSectionC(remappedNoAb, activeOas)
        : anyInvalid && remappedNoAb.length === 0
        ? ''
        : report.oaNoAbordadosDesc,
    oaParcialmenteLogradosIds: remappedParc,
    oaParcialmenteLogradosDesc:
      anyInvalid && remappedParc.length > 0
        ? formatOaListForSectionC(remappedParc, activeOas)
        : anyInvalid && remappedParc.length === 0
        ? ''
        : report.oaParcialmenteLogradosDesc,
    oaNoLogradosIds: remappedNoLog,
    oaNoLogradosDesc:
      anyInvalid && remappedNoLog.length > 0
        ? formatOaListForSectionC(remappedNoLog, activeOas)
        : anyInvalid && remappedNoLog.length === 0
        ? ''
        : report.oaNoLogradosDesc,
    oaSinEvidenciaIds: remappedSinEv,
    oaSinEvidenciaDesc:
      anyInvalid && remappedSinEv.length > 0
        ? formatOaListForSectionC(remappedSinEv, activeOas)
        : anyInvalid && remappedSinEv.length === 0
        ? ''
        : report.oaSinEvidenciaDesc,
  };
}

export interface PlanCoverageSnapshot {
  hasPlannedOas: boolean;
  totalOas: number;
  oaAbordados: number;
  oaNoAbordados: number;
  oaAbordadosIds: string[];
  oaNoAbordadosIds: string[];
  oaNoAbordadosDesc: string;
  teachers: string;
  sections: CourseSection[];
}

/**
 * Triangula directamente los OAs planificados en Planificación Anual / Carta Gantt con la cobertura A.1 y Sección C del Análisis Curricular.
 */
export function computeCoverageFromAnnualPlan(
  plan: AnnualPlanState | undefined,
  oas: LearningObjective[]
): PlanCoverageSnapshot {
  if (!plan) {
    return {
      hasPlannedOas: false,
      totalOas: oas.length,
      oaAbordados: 0,
      oaNoAbordados: oas.length,
      oaAbordadosIds: [],
      oaNoAbordadosIds: oas.map((o) => o.id),
      oaNoAbordadosDesc: '',
      teachers: '',
      sections: ['A', 'B', 'C', 'D'],
    };
  }

  const validById = new Map(oas.map((o) => [o.id, o]));
  const scheduledSet = new Set<string>();

  for (const entry of Object.values(plan.entries)) {
    for (const id of entry.oaIds ?? []) {
      if (validById.has(id)) {
        scheduledSet.add(id);
      }
    }
  }

  const abordados = oas.filter((o) => scheduledSet.has(o.id));
  const noAbordados = oas.filter((o) => !scheduledSet.has(o.id));

  return {
    hasPlannedOas: abordados.length > 0,
    totalOas: oas.length,
    oaAbordados: abordados.length,
    oaNoAbordados: noAbordados.length,
    oaAbordadosIds: abordados.map((o) => o.id),
    oaNoAbordadosIds: noAbordados.map((o) => o.id),
    oaNoAbordadosDesc: formatOaListForSectionC(
      noAbordados.map((o) => o.id),
      oas
    ),
    teachers: plan.teachers,
    sections: plan.sections,
  };
}

export interface PerOaPlanStats {
  oa: LearningObjective;
  weeksScheduled: number;
  hoursScheduled: number;
  summativeCount: number;
  accumulativeCount: number;
  percentEvalCount: number;
  totalEvalCount: number;
  instruments: string[];
  activitiesCount: number;
  unitsScheduled: number[];
  status: 'no_abordado' | 'logrado' | 'parcial' | 'no_logrado' | 'sin_evidencia';
}

export interface PlanTriangulationSummary {
  hasPlan: boolean;
  hasPlannedOas: boolean;
  totalOas: number;
  oaAbordados: number;
  oaNoAbordados: number;
  scheduledWeeksCount: number;
  activeWeeksCount: number;
  totalHoursScheduled: number;
  totalEvaluationsCount: number;
  summativeEvalsCount: number;
  accumulativeEvalsCount: number;
  oatIdsUsed: string[];
  attitudinalIdsUsed: string[];
  oaLogrados: number;
  oaParcialmenteLogrados: number;
  oaNoLogrados: number;
  sinEvidenciaSuficiente: number;
  abordadosCodes: string[];
  noAbordadosCodes: string[];
  parcialesCodes: string[];
  noLogradosCodes: string[];
  sinEvidenciaCodes: string[];
  perOaStats: PerOaPlanStats[];
  allInstruments: string[];
}

/**
 * Calcula estadísticas 100% deterministas por cada OA a partir de la Planificación Anual
 * y Carta Gantt reales (semanas lectivas sin vacaciones, horas, actividades, evaluaciones,
 * instrumentos, OAT y objetivos actitudinales).
 */
export function computePlanTriangulationSummary(
  plan: AnnualPlanState | undefined,
  weeks: SchoolWeek[],
  oas: LearningObjective[]
): PlanTriangulationSummary {
  if (!plan || oas.length === 0) {
    return {
      hasPlan: Boolean(plan),
      hasPlannedOas: false,
      totalOas: oas.length,
      oaAbordados: 0,
      oaNoAbordados: oas.length,
      scheduledWeeksCount: 0,
      activeWeeksCount: 0,
      totalHoursScheduled: 0,
      totalEvaluationsCount: 0,
      summativeEvalsCount: 0,
      accumulativeEvalsCount: 0,
      oatIdsUsed: [],
      attitudinalIdsUsed: [],
      oaLogrados: 0,
      oaParcialmenteLogrados: 0,
      oaNoLogrados: 0,
      sinEvidenciaSuficiente: 0,
      abordadosCodes: [],
      noAbordadosCodes: oas.map((o) => o.code),
      parcialesCodes: [],
      noLogradosCodes: [],
      sinEvidenciaCodes: [],
      perOaStats: oas.map((oa) => ({
        oa,
        weeksScheduled: 0,
        hoursScheduled: 0,
        summativeCount: 0,
        accumulativeCount: 0,
        percentEvalCount: 0,
        totalEvalCount: 0,
        instruments: [],
        activitiesCount: 0,
        unitsScheduled: [],
        status: 'no_abordado',
      })),
      allInstruments: [],
    };
  }

  const statsMap = new Map<string, PerOaPlanStats>();
  const instrumentSetByOa = new Map<string, Set<string>>();
  const unitSetByOa = new Map<string, Set<number>>();
  const validOaIds = new Set(oas.map((o) => o.id));

  for (const oa of oas) {
    statsMap.set(oa.id, {
      oa,
      weeksScheduled: 0,
      hoursScheduled: 0,
      summativeCount: 0,
      accumulativeCount: 0,
      percentEvalCount: 0,
      totalEvalCount: 0,
      instruments: [],
      activitiesCount: 0,
      unitsScheduled: [],
      status: 'no_abordado',
    });
    instrumentSetByOa.set(oa.id, new Set<string>());
    unitSetByOa.set(oa.id, new Set<number>());
  }

  let activeWeeksCount = 0;
  let scheduledWeeksCount = 0;
  let totalHoursScheduled = 0;
  let totalEvaluationsCount = 0;
  let summativeEvalsCount = 0;
  let accumulativeEvalsCount = 0;

  const oatUsageSet = new Set<string>();
  const attUsageSet = new Set<string>();
  const allInstrumentSet = new Set<string>();

  for (const wk of weeks) {
    if (getWeekVacationLabel(wk.weekNumber, plan.vacations)) continue;
    activeWeeksCount += 1;
    const entry = plan.entries[wk.weekNumber];
    if (!entry) continue;

    const validIdsInWeek = Array.from(
      new Set((entry.oaIds ?? []).filter((id) => validOaIds.has(id)))
    );
    if (validIdsInWeek.length === 0) continue;

    scheduledWeeksCount += 1;
    const wkHours = Number(entry.hours) || Number(plan.defaultHoursPerWeek) || 0;
    totalHoursScheduled += wkHours;
    const hoursShare = Math.round((wkHours / validIdsInWeek.length) * 10) / 10;

    const classes = getNormalizedClasses(entry);
    let wkActs = 0;
    let wkSum = 0;
    let wkAcc = 0;
    let wkPct = 0;
    const wkInstruments: string[] = [];

    for (const c of classes) {
      wkActs += c.activities.filter((a) => a.trim().length > 0).length;
      if (c.evaluationType === 'Sumativa') {
        wkSum += 1;
      } else if (c.evaluationType === 'Acumulativa') {
        wkAcc += 1;
      } else if (c.evaluationType === 'Acumulativa por Porcentaje') {
        wkPct += 1;
      }
      const inst = c.evaluationInstrument?.trim();
      if (inst && c.evaluationType !== 'Sin evaluación') {
        wkInstruments.push(inst);
        allInstrumentSet.add(inst);
      }
    }

    const wkEvalTotal = wkSum + wkAcc + wkPct;
    totalEvaluationsCount += wkEvalTotal;
    summativeEvalsCount += wkSum;
    accumulativeEvalsCount += wkAcc + wkPct;

    for (const oatId of entry.oatIds ?? []) {
      if (ATTITUDINAL_OBJECTIVES.some((o) => o.id === oatId)) {
        oatUsageSet.add(oatId);
      }
    }
    for (const attId of entry.attitudinalIds ?? []) {
      if (ATTITUDINAL_OBJECTIVES.some((o) => o.id === attId)) {
        attUsageSet.add(attId);
      }
    }

    for (const oaId of validIdsInWeek) {
      const st = statsMap.get(oaId)!;
      st.weeksScheduled += 1;
      st.hoursScheduled = Math.round((st.hoursScheduled + hoursShare) * 10) / 10;
      st.activitiesCount += wkActs;
      st.summativeCount += wkSum;
      st.accumulativeCount += wkAcc;
      st.percentEvalCount += wkPct;
      st.totalEvalCount += wkEvalTotal;
      const instSet = instrumentSetByOa.get(oaId)!;
      wkInstruments.forEach((inst) => instSet.add(inst));
      const uSet = unitSetByOa.get(oaId)!;
      if (entry.unitNumber >= 1 && entry.unitNumber <= 4) {
        uSet.add(entry.unitNumber);
      }
    }
  }

  const perOaStats: PerOaPlanStats[] = oas.map((oa) => {
    const st = statsMap.get(oa.id)!;
    st.instruments = Array.from(instrumentSetByOa.get(oa.id)!);
    st.unitsScheduled = Array.from(unitSetByOa.get(oa.id)!).sort((a, b) => a - b);

    if (st.weeksScheduled === 0) {
      st.status = 'no_abordado';
    } else if (st.totalEvalCount === 0) {
      st.status =
        st.weeksScheduled >= 2 && st.activitiesCount >= 2
          ? 'parcial'
          : 'sin_evidencia';
    } else if (
      (st.summativeCount >= 1 && (st.weeksScheduled >= 2 || st.hoursScheduled >= 4)) ||
      st.totalEvalCount >= 2
    ) {
      st.status = 'logrado';
    } else {
      st.status = 'parcial';
    }
    return st;
  });

  const abordados = perOaStats.filter((s) => s.status !== 'no_abordado');
  const noAbordados = perOaStats.filter((s) => s.status === 'no_abordado');
  const logrados = perOaStats.filter((s) => s.status === 'logrado');
  const parciales = perOaStats.filter((s) => s.status === 'parcial');
  const noLogrados = perOaStats.filter((s) => s.status === 'no_logrado');
  const sinEv = perOaStats.filter((s) => s.status === 'sin_evidencia');

  return {
    hasPlan: true,
    hasPlannedOas: abordados.length > 0,
    totalOas: oas.length,
    oaAbordados: abordados.length,
    oaNoAbordados: noAbordados.length,
    scheduledWeeksCount,
    activeWeeksCount,
    totalHoursScheduled: Math.round(totalHoursScheduled * 10) / 10,
    totalEvaluationsCount,
    summativeEvalsCount,
    accumulativeEvalsCount,
    oatIdsUsed: Array.from(oatUsageSet),
    attitudinalIdsUsed: Array.from(attUsageSet),
    oaLogrados: logrados.length,
    oaParcialmenteLogrados: parciales.length,
    oaNoLogrados: noLogrados.length,
    sinEvidenciaSuficiente: sinEv.length,
    abordadosCodes: abordados.map((s) => s.oa.code),
    noAbordadosCodes: noAbordados.map((s) => s.oa.code),
    parcialesCodes: parciales.map((s) => s.oa.code),
    noLogradosCodes: noLogrados.map((s) => s.oa.code),
    sinEvidenciaCodes: sinEv.map((s) => s.oa.code),
    perOaStats,
    allInstruments: Array.from(allInstrumentSet),
  };
}

function formatTriangulatedOaDetails(
  stats: PerOaPlanStats[],
  subjectName: string,
  nextYear: number,
  remedialHints: string[],
  includePlanEvidence: boolean
): string {
  if (stats.length === 0) return '';
  return stats
    .map((s, idx) => {
      const span = formatUnitSpan(s.oa.unit, s.oa.units);
      const kindLabel =
        s.oa.kind === 'habilidad'
          ? ' · Habilidad'
          : s.oa.kind === 'conocimiento'
          ? ' · Conocimiento'
          : '';
      const evidenceLine = includePlanEvidence
        ? ` [Planificado: ${s.weeksScheduled} sem., ${s.hoursScheduled} h, ${s.totalEvalCount} eval.${
            s.instruments.length > 0 ? ` (${s.instruments.slice(0, 2).join(', ')})` : ''
          }]`
        : '';
      const hint =
        remedialHints.length > 0
          ? remedialHints[idx % remedialHints.length]
          : `Consolidar mediante estrategias activas de ${subjectName}.`;
      return `${s.oa.code} (${span}${kindLabel}): ${s.oa.description}${evidenceLine}\n  → Enfoque ${nextYear} (${subjectName}): ${hint}`;
    })
    .join('\n');
}

/**
 * Triangula de forma 100% determinista (sin IA) una ficha de Análisis Curricular
 * completa a partir de la Planificación Anual / Carta Gantt y el perfil curricular
 * específico de la asignatura o electivo.
 */
export function triangulateCurricularReport(
  report: CurricularAnalysisReport,
  plan: AnnualPlanState | undefined,
  weeks: SchoolWeek[],
  oas: LearningObjective[],
  resolvedSubjectName: string
): CurricularAnalysisReport {
  const year = report.year;
  const nextYear = year + 1;
  const summary = computePlanTriangulationSummary(plan, weeks, oas);
  const profile = getCurricularProfile(
    report.subjectId,
    report.differentiatedOptionId
  );

  const courseLabel = plan
    ? formatCoursesLabel(report.gradeLevel, plan.sections)
    : report.courseCustomLabel.trim() ||
      formatCoursesLabel(report.gradeLevel, report.sections);

  const isNee = report.subjectId === 'educacion_diferencial';
  const isSenior = report.gradeLevel === '3M' || report.gradeLevel === '4M';
  const primaryGroup: AttitudinalGroup =
    profile.preferredAttitudinalGroup ??
    (isNee ? 'NEE' : isSenior ? '3M_4M' : '7B_2M');

  const normalizedKeywords = profile.attitudinalKeywords.map(normalizeForKeyword);
  const scoreAtt = (id: string): number => {
    const obj = ATTITUDINAL_OBJECTIVES.find((o) => o.id === id);
    if (!obj) return 0;
    const descNorm = normalizeForKeyword(`${obj.code} ${obj.description}`);
    let score = obj.group === primaryGroup ? 3 : obj.group === 'OAT' ? 2 : 1;
    for (const kw of normalizedKeywords) {
      if (descNorm.includes(kw)) score += 4;
    }
    return score;
  };

  // A.2: Derivar objetivos actitudinales y transversales directamente de lo planificado
  const usedAttCombined = Array.from(
    new Set([...summary.attitudinalIdsUsed, ...summary.oatIdsUsed])
  ).sort((a, b) => scoreAtt(b) - scoreAtt(a));

  const addressedIds =
    usedAttCombined.length > 0
      ? usedAttCombined.slice(0, 6)
      : ATTITUDINAL_OBJECTIVES.filter(
          (o) => o.group === primaryGroup || o.group === 'OAT'
        )
          .sort((a, b) => scoreAtt(b.id) - scoreAtt(a.id))
          .slice(0, 4)
          .map((o) => o.id);

  const addressedSet = new Set(addressedIds);
  const strengthenIds = ATTITUDINAL_OBJECTIVES.filter(
    (o) =>
      !addressedSet.has(o.id) &&
      (o.group === primaryGroup || o.group === 'OAT' || o.group === 'NEE')
  )
    .sort((a, b) => scoreAtt(b.id) - scoreAtt(a.id))
    .slice(0, 3)
    .map((o) => o.id);

  // Clasificación por estado desde summary
  const noAbordadosStats = summary.perOaStats.filter((s) => s.status === 'no_abordado');
  const parcialesStats = summary.perOaStats.filter((s) => s.status === 'parcial');
  const noLogradosStats = summary.perOaStats.filter((s) => s.status === 'no_logrado');
  const sinEvStats = summary.perOaStats.filter((s) => s.status === 'sin_evidencia');

  // Estrategias deterministas del perfil de la asignatura o electivo
  const selectedStrategies = profile.preferredStrategyIds
    .slice(0, 5)
    .map((id) => PEDAGOGICAL_STRATEGIES.find((s) => s.id === id))
    .filter((s): s is PedagogicalStrategy => Boolean(s));
  const selectedStrategyIds = selectedStrategies.map((s) => s.id);
  const strategyLines = selectedStrategies
    .map((s) => `• [E${s.number}] ${s.title}: ${s.description}`)
    .join('\n');

  const coveragePct =
    summary.totalOas > 0
      ? Math.round((summary.oaAbordados / summary.totalOas) * 100)
      : 0;
  const pendingCodes = [
    ...summary.noAbordadosCodes,
    ...summary.parcialesCodes,
    ...summary.noLogradosCodes,
    ...summary.sinEvidenciaCodes,
  ];
  const instrumentsText =
    summary.allInstruments.length > 0
      ? summary.allInstruments.slice(0, 5).join(', ')
      : profile.monitoringTools.slice(0, 2).join(' y ');

  const eduDiffClause = isNee
    ? ' bajo enfoque DUA, Decreto 83/170 y Planes de Adecuación Curricular Individual (PACI)'
    : ' en articulación DUA (Decreto 83) y co-docencia con equipo PIE';

  const factoresIncidieron = summary.hasPlannedOas
    ? `Triangulación ${year} en ${resolvedSubjectName} (${courseLabel}) —enfocada en ${profile.pedagogicalFocus}—: se planificaron ${summary.oaAbordados} de ${summary.totalOas} OA oficiales (${coveragePct}% de cobertura curricular) en ${summary.scheduledWeeksCount} de ${summary.activeWeeksCount} semanas lectivas (${summary.totalHoursScheduled} horas pedagógicas y ${summary.totalEvaluationsCount} evaluaciones registradas: ${summary.summativeEvalsCount} sumativas y ${summary.accumulativeEvalsCount} acumulativas). Resultan logrados con evidencia suficiente: ${summary.oaLogrados} OA; parcialmente logrados: ${summary.oaParcialmenteLogrados} OA${summary.parcialesCodes.length ? ` (${summary.parcialesCodes.join(', ')})` : ''}; sin evidencia suficiente: ${summary.sinEvidenciaSuficiente} OA${summary.sinEvidenciaCodes.length ? ` (${summary.sinEvidenciaCodes.join(', ')})` : ''}; y no abordados: ${summary.oaNoAbordados} OA${summary.noAbordadosCodes.length ? ` (${summary.noAbordadosCodes.join(', ')})` : ''}. Facilitaron el avance ${profile.positiveFactors.slice(0, 2).join(' y ')}${eduDiffClause}. Como factores obstaculizadores destacan ${profile.obstacleFactors.slice(0, 2).join('; ')}.`
    : `Aún no se registran OA asignados en la Planificación Anual ${year} de ${resolvedSubjectName} (${courseLabel}). Una vez distribuidos los ${summary.totalOas} OA oficiales en semanas lectivas, esta síntesis reflejará automáticamente la cobertura real, horas, evaluaciones e instrumentos aplicados.`;

  const estrategiasPendientes = `Plan de proyección ${nextYear} para ${resolvedSubjectName} (${courseLabel}) orientado a ${
    pendingCodes.length > 0
      ? `consolidar los OA pendientes (${pendingCodes.join(', ')})`
      : `profundizar los ${summary.totalOas} OA oficiales ya planificados`
  } resguardando ${profile.pedagogicalFocus}:\n${strategyLines}\n• ${
    isNee
      ? 'Revisión sistemática de PACI, apoyos sensoriales/cognitivos y adecuaciones de acceso y objetivos según Decreto 83 y 170.'
      : `Adecuaciones curriculares diversificadas (DUA / PACI) contextualizadas a ${resolvedSubjectName} en articulación continua con Equipo PIE.`
  }`;

  const monitoreoAvances = `El monitoreo en ${resolvedSubjectName} durante ${nextYear} articulará: (1) Evaluación diagnóstica en las dos primeras semanas de marzo ${nextYear}; (2) Continuidad de instrumentos verificados en planificación anual (${instrumentsText}) y ${profile.monitoringTools[0] ?? 'rúbricas disciplinares'}; (3) Análisis mensual de cobertura y logro en Departamento y UTP; y (4) Seguimiento colaborativo bimestral con Equipo PIE y entrevistas a apoderados.`;

  return {
    ...report,
    id: `curricular-${buildCurricularContextKey(
      year,
      report.gradeLevel,
      report.subjectId,
      report.differentiatedOptionId
    )}`,
    establishmentName:
      report.establishmentName.trim() || 'Liceo Bicentenario Araucanía',
    teacherName:
      plan?.teachers?.trim() || report.teacherName.trim() || '',
    sections: plan?.sections ?? report.sections,
    courseCustomLabel: courseLabel,
    customSubjectName: report.customSubjectName.trim() || resolvedSubjectName,
    placeAndDate: `Villarrica, 22 de diciembre de ${year}`,

    totalOas: summary.totalOas,
    oaAbordados: summary.oaAbordados,
    oaNoAbordados: summary.oaNoAbordados,

    selectedAttitudinalAddressedIds: addressedIds,
    selectedAttitudinalStrengthenIds: strengthenIds,
    attitudinalAddressedText: formatAttitudinalSelection(addressedIds),
    attitudinalStrengthenText: formatAttitudinalSelection(strengthenIds),

    oaLogrados: summary.oaLogrados,
    oaParcialmenteLogrados: summary.oaParcialmenteLogrados,
    oaNoLogrados: summary.oaNoLogrados,
    sinEvidenciaSuficiente: summary.sinEvidenciaSuficiente,

    oaNoAbordadosIds: noAbordadosStats.map((s) => s.oa.id),
    oaNoAbordadosDesc:
      formatTriangulatedOaDetails(
        noAbordadosStats,
        resolvedSubjectName,
        nextYear,
        profile.oaRemedialHints,
        false
      ) ||
      `Cobertura completa planificada en los ${summary.totalOas} OA oficiales de ${resolvedSubjectName} (${summary.scheduledWeeksCount} semanas lectivas, ${summary.totalHoursScheduled} h).`,

    oaParcialmenteLogradosIds: parcialesStats.map((s) => s.oa.id),
    oaParcialmenteLogradosDesc:
      formatTriangulatedOaDetails(
        parcialesStats,
        resolvedSubjectName,
        nextYear,
        profile.oaRemedialHints,
        true
      ) ||
      `Sin OA clasificados en logro parcial según la evidencia evaluativa registrada en ${resolvedSubjectName}.`,

    oaNoLogradosIds: noLogradosStats.map((s) => s.oa.id),
    oaNoLogradosDesc:
      formatTriangulatedOaDetails(
        noLogradosStats,
        resolvedSubjectName,
        nextYear,
        profile.oaRemedialHints,
        true
      ) ||
      `No se registran OA no logrados en ${resolvedSubjectName} a partir de la planificación vigente.`,

    oaSinEvidenciaIds: sinEvStats.map((s) => s.oa.id),
    oaSinEvidenciaDesc:
      formatTriangulatedOaDetails(
        sinEvStats,
        resolvedSubjectName,
        nextYear,
        profile.oaRemedialHints,
        true
      ) ||
      `Todos los OA abordados en ${resolvedSubjectName} cuentan con evidencia de actividades o evaluaciones en la planificación anual.`,

    selectedStrategyIds,
    factoresIncidieron,
    estrategiasPendientes,
    monitoreoAvances,
  };
}

export function formatOaListForSectionC(
  oaIds: string[],
  oas: LearningObjective[]
): string {
  const matched = oaIds
    .map((id) => oas.find((o) => o.id === id))
    .filter((o): o is LearningObjective => Boolean(o));
  if (matched.length === 0) return '';
  return matched.map((o) => `${o.code}: ${o.description}`).join('\n');
}

export function formatOaListForSectionCWithHints(
  oaIds: string[],
  oas: LearningObjective[],
  subjectName: string,
  nextYear: number,
  remedialHints: string[]
): string {
  const matched = oaIds
    .map((id) => oas.find((o) => o.id === id))
    .filter((o): o is LearningObjective => Boolean(o));
  if (matched.length === 0) return '';
  return matched
    .map((o, idx) => {
      const hint =
        remedialHints.length > 0
          ? remedialHints[idx % remedialHints.length]
          : `Consolidar mediante estrategias activas de ${subjectName}.`;
      return `${o.code}: ${o.description}\n  → Enfoque ${nextYear} (${subjectName}): ${hint}`;
    })
    .join('\n');
}

export function formatAttitudinalSelection(ids: string[]): string {
  const matched = ids
    .map((id) => ATTITUDINAL_OBJECTIVES.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));
  if (matched.length === 0) return '';
  return matched.map((o) => `${o.code}: ${o.description}`).join('\n');
}

export function getRecommendedAttitudinalGroups(
  gradeLevel: GradeLevelId,
  subjectId: SubjectId
): AttitudinalGroup[] {
  const groups: AttitudinalGroup[] = [];
  if (gradeLevel === '3M' || gradeLevel === '4M') {
    groups.push('3M_4M', 'OAT');
  } else {
    groups.push('7B_2M', 'OAT');
  }
  if (subjectId === 'educacion_diferencial') {
    groups.unshift('NEE');
  } else {
    groups.push('NEE');
  }
  return groups;
}

export function createDefaultCurricularReport(
  year: number,
  options?: {
    directorName?: string;
    teacherName?: string;
    supportTeam?: string;
    educadoraDiferencialName?: string;
    gradeLevel?: GradeLevelId;
    subjectId?: SubjectId;
    differentiatedOptionId?: string;
    sections?: CourseSection[];
    studentsEnrolled?: string;
    subjectOverrides?: Record<string, SubjectModificationOverride>;
  }
): CurricularAnalysisReport {
  const safeYear = ALLOWED_CURRICULAR_YEARS.includes(
    year as (typeof ALLOWED_CURRICULAR_YEARS)[number]
  )
    ? year
    : 2026;

  const gradeLevel: GradeLevelId = options?.gradeLevel ?? '1M';
  const subjectId: SubjectId = options?.subjectId ?? 'lenguaje';
  const resolvedDiff = isDifferentiatedSubject(subjectId)
    ? options?.differentiatedOptionId ?? DIFFERENTIATED_OPTIONS[0]?.id
    : undefined;
  const sections: CourseSection[] =
    options?.sections && options.sections.length > 0
      ? options.sections
      : ['A', 'B', 'C', 'D'];
  const overrides = options?.subjectOverrides ?? {};

  const activeOas = getEffectiveOasForCurricular(
    subjectId,
    gradeLevel,
    resolvedDiff,
    overrides
  );
  const resolvedName = getEffectiveSubjectName(
    subjectId,
    gradeLevel,
    resolvedDiff,
    overrides
  );
  const profile = getCurricularProfile(subjectId, resolvedDiff);

  return {
    id: `curricular-${buildCurricularContextKey(
      safeYear,
      gradeLevel,
      subjectId,
      resolvedDiff
    )}`,
    year: safeYear,
    establishmentName: 'Liceo Bicentenario Araucanía',
    teacherName: options?.teacherName ?? '',
    supportTeam: options?.supportTeam ?? '',
    educadoraDiferencialName: options?.educadoraDiferencialName ?? '',
    directorName: options?.directorName ?? '',
    gradeLevel,
    sections,
    courseCustomLabel: formatCoursesLabel(gradeLevel, sections),
    subjectId,
    differentiatedOptionId: resolvedDiff,
    customSubjectName: resolvedName,
    studentsEnrolled: options?.studentsEnrolled ?? '',
    placeAndDate: `Villarrica, 22 de diciembre de ${safeYear}`,

    totalOas: activeOas.length,
    oaAbordados: 0,
    oaNoAbordados: activeOas.length,

    attitudinalAddressedText: '',
    attitudinalStrengthenText: '',
    selectedAttitudinalAddressedIds: [],
    selectedAttitudinalStrengthenIds: [],

    oaLogrados: 0,
    oaParcialmenteLogrados: 0,
    oaNoLogrados: 0,
    sinEvidenciaSuficiente: 0,

    oaNoAbordadosIds: [],
    oaNoAbordadosDesc: '',
    oaParcialmenteLogradosIds: [],
    oaParcialmenteLogradosDesc: '',
    oaNoLogradosIds: [],
    oaNoLogradosDesc: '',
    oaSinEvidenciaIds: [],
    oaSinEvidenciaDesc: '',

    factoresIncidieron: '',
    estrategiasPendientes: '',
    monitoreoAvances: '',
    selectedStrategyIds: profile.preferredStrategyIds.slice(0, 5),
  };
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randInt(min: number, max: number): number {
  if (max <= min) return min;
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandomDistinct<T>(items: readonly T[], count: number): T[] {
  return shuffleArray(items).slice(0, Math.max(0, Math.min(count, items.length)));
}

function normalizeForKeyword(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const MONITORING_DIAGNOSTICS = [
  'Evaluación diagnóstica integral en las dos primeras semanas de marzo',
  'Aplicación de diagnóstico focalizado de habilidades y prerequisitos en marzo',
  'Levantamiento diagnóstico inicial con pauta estandarizada de entrada durante marzo',
];

const MONITORING_INSTITUTIONAL = [
  'análisis mensual de cobertura y tasas de logro en reuniones de Departamento y UTP',
  'jornadas bimensuales de reflexión técnico-pedagógica con Jefatura UTP y nivel paralelo',
  'seguimiento tabular por curso en consejos técnicos mensuales para ajustar remediales a tiempo',
];

const MONITORING_PIE_FAMILY = [
  'monitoreo colaborativo bimestral de avances PACI junto al Equipo PIE y entrevistas a apoderados',
  'revisión periódica de adecuaciones DUA con Educadora Diferencial y retroalimentación oportuna a familias',
  'registro compartido de trayectoria individual en aula común y aula de recursos con informe semestral',
];

export function autocompleteCurricularReport(
  report: CurricularAnalysisReport,
  oas: LearningObjective[],
  resolvedSubjectName: string,
  matchedAnnualPlan?: AnnualPlanState,
  weeks?: SchoolWeek[]
): CurricularAnalysisReport {
  const year = report.year;
  const nextYear = year + 1;
  const courseLabel =
    report.courseCustomLabel.trim() ||
    formatCoursesLabel(report.gradeLevel, report.sections);

  const profile = getCurricularProfile(
    report.subjectId,
    report.differentiatedOptionId
  );

  const totalOas = oas.length;
  const planSummary =
    matchedAnnualPlan && weeks && weeks.length > 0
      ? computePlanTriangulationSummary(matchedAnnualPlan, weeks, oas)
      : null;

  // 1. Si existe Planificación Anual con OAs asignados, respetar exactamente su cobertura A.1;
  // de lo contrario, aleatorizar de forma coherente con totalOas real.
  let noAbordadosOas: LearningObjective[];
  let abordadosOas: LearningObjective[];

  if (planSummary && planSummary.hasPlannedOas) {
    noAbordadosOas = planSummary.perOaStats
      .filter((s) => s.status === 'no_abordado')
      .map((s) => s.oa);
    abordadosOas = shuffleArray(
      planSummary.perOaStats
        .filter((s) => s.status !== 'no_abordado')
        .map((s) => s.oa)
    );
  } else {
    const shuffledOas = shuffleArray(oas);
    let noAbCount = 0;
    if (totalOas >= 8) {
      const maxNoAb = Math.max(1, Math.min(3, Math.floor(totalOas * 0.25)));
      noAbCount = randInt(0, maxNoAb);
      if (noAbCount === report.oaNoAbordados && maxNoAb >= 1) {
        noAbCount = (noAbCount + 1) % (maxNoAb + 1);
      }
    } else if (totalOas >= 4) {
      noAbCount = report.oaNoAbordados === 1 ? randInt(0, 1) : randInt(0, 1);
    } else if (totalOas === 3) {
      noAbCount = randInt(0, 1);
    }
    noAbordadosOas = shuffledOas.slice(0, noAbCount);
    abordadosOas = shuffledOas.slice(noAbCount);
  }

  const noAbCount = noAbordadosOas.length;
  const abCount = abordadosOas.length;

  // 2. Aleatorizar distribución de logro B (sumando exactamente oaAbordados)
  let logradosCount = 0;
  let parcOas: LearningObjective[] = [];
  let noLogOas: LearningObjective[] = [];
  let sinEvOas: LearningObjective[] = [];

  if (abCount === 1) {
    logradosCount = 1;
  } else if (abCount === 2) {
    const splitTwo = randInt(0, 1);
    logradosCount = splitTwo === 0 ? 2 : 1;
    if (logradosCount === 1) parcOas = [abordadosOas[1]];
  } else if (abCount === 3) {
    const pendingTotal = randInt(1, 2);
    logradosCount = abCount - pendingTotal;
    parcOas = abordadosOas.slice(logradosCount, logradosCount + 1);
    if (pendingTotal === 2) {
      noLogOas = [abordadosOas[logradosCount + 1]];
    }
  } else if (abCount >= 4 && abCount <= 6) {
    // Electivos FD típicos de 4, 5 o 6 OAs (e.g. Estética 6, Seminario 5, Límites 5, Probabilidades 4)
    const parcCount = randInt(1, Math.min(2, abCount - 1));
    const remAfterParc = Math.max(0, abCount - 1 - parcCount);
    const noLogCount = remAfterParc >= 1 ? randInt(0, 1) : 0;
    const remAfterNoLog = Math.max(0, remAfterParc - noLogCount);
    const sinEvCount = remAfterNoLog >= 1 && noAbCount === 0 ? randInt(0, 1) : 0;

    logradosCount = abCount - parcCount - noLogCount - sinEvCount;

    let cursor = logradosCount;
    parcOas = abordadosOas.slice(cursor, cursor + parcCount);
    cursor += parcCount;
    noLogOas = abordadosOas.slice(cursor, cursor + noLogCount);
    cursor += noLogCount;
    sinEvOas = abordadosOas.slice(cursor, cursor + sinEvCount);
  } else if (abCount > 6) {
    const maxPending = Math.max(2, Math.floor(abCount * 0.45));
    const parcCount = randInt(1, Math.max(1, Math.floor(maxPending * 0.6)));
    const remainingAfterParc = Math.max(0, abCount - 1 - parcCount);
    const noLogCount = randInt(
      0,
      Math.min(remainingAfterParc, Math.max(1, Math.floor(abCount * 0.16)))
    );
    const remainingAfterNoLog = Math.max(0, remainingAfterParc - noLogCount);
    const sinEvCount =
      abCount >= 8 ? randInt(0, Math.min(remainingAfterNoLog, 2)) : 0;

    logradosCount = Math.max(1, abCount - parcCount - noLogCount - sinEvCount);

    let cursor = logradosCount;
    parcOas = abordadosOas.slice(cursor, cursor + parcCount);
    cursor += parcCount;
    noLogOas = abordadosOas.slice(cursor, cursor + noLogCount);
    cursor += noLogCount;
    sinEvOas = abordadosOas.slice(cursor, cursor + sinEvCount);
  }

  // 3. Seleccionar Objetivos Actitudinales y Transversales (A.2) ponderados por afinidad disciplinar + aleatoriedad
  const isSenior = report.gradeLevel === '3M' || report.gradeLevel === '4M';
  const isNee = report.subjectId === 'educacion_diferencial';

  const primaryGroup: AttitudinalGroup =
    profile.preferredAttitudinalGroup ??
    (isNee ? 'NEE' : isSenior ? '3M_4M' : '7B_2M');
  const secondaryGroup: AttitudinalGroup = isNee ? 'OAT' : 'NEE';

  const normalizedKeywords = profile.attitudinalKeywords.map(normalizeForKeyword);
  const attPool = ATTITUDINAL_OBJECTIVES.filter(
    (o) =>
      o.group === primaryGroup ||
      o.group === 'OAT' ||
      o.group === secondaryGroup
  );

  // Ordenar con puntaje de afinidad temática + ruido aleatorio para evitar repetición idéntica
  const scoredAtt = [...attPool]
    .map((obj) => {
      const descNorm = normalizeForKeyword(`${obj.code} ${obj.description}`);
      let score = obj.group === primaryGroup ? 3 : obj.group === 'OAT' ? 1.5 : 0.5;
      for (const kw of normalizedKeywords) {
        if (descNorm.includes(kw)) score += 4;
      }
      if (report.selectedAttitudinalAddressedIds.includes(obj.id)) {
        score -= 1.2;
      }
      score += Math.random() * 2.5;
      return { obj, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.obj);

  const addressedCount = randInt(3, Math.min(4, scoredAtt.length));
  const addressedObjs = scoredAtt.slice(0, addressedCount);
  const remainingAtt = scoredAtt.slice(addressedCount);
  const strengthenCount = randInt(
    2,
    Math.min(4, Math.max(2, remainingAtt.length))
  );
  const strengthenObjs =
    remainingAtt.length >= 2
      ? remainingAtt.slice(0, strengthenCount)
      : shuffleArray(attPool).slice(0, 3);

  const addressedIds = addressedObjs.map((o) => o.id);
  const strengthenIds = strengthenObjs.map((o) => o.id);

  // 4. Seleccionar estrategias curadas exclusivamente del perfil de la asignatura o electivo
  const preferredPool = profile.preferredStrategyIds
    .map((id) => PEDAGOGICAL_STRATEGIES.find((s) => s.id === id))
    .filter((s): s is PedagogicalStrategy => Boolean(s));

  const freshPreferred = preferredPool.filter(
    (s) => !report.selectedStrategyIds.includes(s.id)
  );
  let chosenStrategies: PedagogicalStrategy[];
  const targetStratCount = randInt(4, Math.min(6, Math.max(4, preferredPool.length)));

  if (freshPreferred.length >= targetStratCount) {
    chosenStrategies = pickRandomDistinct(freshPreferred, targetStratCount);
  } else {
    const restPreferred = shuffleArray(
      preferredPool.filter((s) => !freshPreferred.some((f) => f.id === s.id))
    );
    chosenStrategies = [
      ...shuffleArray(freshPreferred),
      ...restPreferred,
    ].slice(0, targetStratCount);
  }

  const newStrategyIds = chosenStrategies.map((s) => s.id);
  const strategyLines = chosenStrategies
    .map((s) => `• [E${s.number}] ${s.title}: ${s.description}`)
    .join('\n');

  // 5. Redacción completamente diferenciada para Sección D por asignatura/electivo
  const posPicked = pickRandomDistinct(
    profile.positiveFactors,
    Math.min(2, profile.positiveFactors.length)
  );
  const obsPicked = pickRandomDistinct(
    profile.obstacleFactors,
    Math.min(2, profile.obstacleFactors.length)
  );
  const eduDiffClause = isNee
    ? ' bajo enfoque DUA, Decreto 83/170 y Planes de Adecuación Curricular Individual (PACI)'
    : ' en articulación DUA (Decreto 83) y co-docencia con equipo PIE';

  const factorTemplates = [
    `Durante el año escolar ${year}, en ${resolvedSubjectName} (${courseLabel}) —enfocado en ${profile.pedagogicalFocus}—, favorecieron el aprendizaje ${posPicked.join(' y ')}${eduDiffClause}. En contraste, incidieron como factores obstaculizadores ${obsPicked.join('; ')}.`,
    `En la implementación curricular ${year} de ${resolvedSubjectName} (${courseLabel}), orientado a ${profile.pedagogicalFocus}, destacaron como facilitadores ${posPicked.join(', ')}${eduDiffClause}. Como desafíos que condicionaron la cobertura y consolidación se identificaron ${obsPicked.join(' junto con ')}.`,
    `El balance pedagógico ${year} de ${resolvedSubjectName} (${courseLabel}) evidencia avances en ${profile.pedagogicalFocus} gracias a ${posPicked.join(' y ')}${eduDiffClause}; no obstante, la progresión se vio tensionada por ${obsPicked.join(' y ')}.`,
  ];
  const alternativeIdx = factorTemplates.findIndex(
    (t) => t !== report.factoresIncidieron
  );
  let factoresText = factorTemplates[randInt(0, factorTemplates.length - 1)];
  if (factoresText === report.factoresIncidieron && alternativeIdx >= 0) {
    factoresText = factorTemplates[alternativeIdx];
  }

  const pendingCodes = [...noAbordadosOas, ...parcOas, ...noLogOas, ...sinEvOas]
    .map((o) => o.code)
    .join(', ');

  const stratIntros = [
    `Para abordar durante ${nextYear} en ${resolvedSubjectName} los aprendizajes pendientes (${pendingCodes || 'OA priorizados'}) fortaleciendo ${profile.pedagogicalFocus} desde la Unidad 0, se implementarán:`,
    `Plan de consolidación ${nextYear} para ${resolvedSubjectName} orientado a nivelar los OA pendientes (${pendingCodes || 'eje disciplinar'}) y resguardar la progresión curricular mediante:`,
    `Con el propósito de consolidar en ${nextYear} el logro en ${resolvedSubjectName} (${pendingCodes || 'OA nucleares'}) resguardando ${profile.pedagogicalFocus}, se ejecutarán:`,
  ];

  const stratOutro = isNee
    ? '• Revisión sistemática de PACI, apoyos sensoriales/cognitivos y adecuaciones de acceso y objetivos según Decreto 83 y 170.'
    : `• Adecuaciones curriculares diversificadas (DUA / PACI) contextualizadas a ${resolvedSubjectName} en articulación continua con Equipo PIE.`;

  const diagPart = MONITORING_DIAGNOSTICS[randInt(0, MONITORING_DIAGNOSTICS.length - 1)];
  const monitorPicked = pickRandomDistinct(
    profile.monitoringTools,
    Math.min(2, profile.monitoringTools.length)
  );
  const instPart =
    MONITORING_INSTITUTIONAL[randInt(0, MONITORING_INSTITUTIONAL.length - 1)];
  const piePart = MONITORING_PIE_FAMILY[randInt(0, MONITORING_PIE_FAMILY.length - 1)];

  const noAbFallbacks = [
    `Cobertura completa alcanzada en los ${totalOas} OA oficiales de ${resolvedSubjectName}, asegurando el desarrollo de ${profile.pedagogicalFocus}.`,
    `Todos los objetivos del programa vigente de ${resolvedSubjectName} (${totalOas} OA) fueron abordados en las unidades del año escolar ${year}.`,
  ];
  const parcFallback = `Consolidación en proceso en habilidades nucleares de ${resolvedSubjectName} vinculadas a ${profile.pedagogicalFocus}.`;
  const noLogFallbacks = [
    `No se registran OA no logrados en ${resolvedSubjectName} tras las instancias de retroalimentación formativa y evaluación de proceso.`,
    `Sin OA en categoría no logrado en ${resolvedSubjectName}; las actividades de refuerzo permitieron avanzar hacia logros totales o parciales.`,
  ];
  const sinEvFallbacks = [
    `No se registran OA sin evidencia suficiente en ${resolvedSubjectName} durante el período evaluado.`,
    `Todo el estudiantado considerado en ${resolvedSubjectName} contó con evidencias evaluativas sistemáticas en ambos semestres.`,
  ];

  const enrolled = randInt(26, 38);
  const considered = Math.max(22, enrolled - randInt(0, 3));

  return {
    ...report,
    id: `curricular-${buildCurricularContextKey(
      year,
      report.gradeLevel,
      report.subjectId,
      report.differentiatedOptionId
    )}`,
    establishmentName:
      report.establishmentName.trim() || 'Liceo Bicentenario Araucanía',
    teacherName: report.teacherName.trim() || 'Docente Responsable de Asignatura',
    supportTeam:
      report.supportTeam.trim() ||
      (isNee
        ? 'Equipo Multiprofesional PIE (Educadora Diferencial, Psicopedagogía, Fonoaudiología, Asistente de Aula)'
        : 'Educadora Diferencial PIE y Asistente Técnico de Aula'),
    educadoraDiferencialName:
      report.educadoraDiferencialName.trim() || 'Educadora Diferencial PIE',
    courseCustomLabel: report.courseCustomLabel.trim() || courseLabel,
    customSubjectName: report.customSubjectName.trim() || resolvedSubjectName,
    studentsEnrolled:
      report.studentsEnrolled.trim() &&
      !/matriculados.*considerados/.test(report.studentsEnrolled)
        ? report.studentsEnrolled
        : `${enrolled} matriculados / ${considered} considerados con evidencia evaluativa`,
    placeAndDate: `Villarrica, 22 de diciembre de ${year}`,

    totalOas,
    oaAbordados: abCount,
    oaNoAbordados: noAbordadosOas.length,

    selectedAttitudinalAddressedIds: addressedIds,
    selectedAttitudinalStrengthenIds: strengthenIds,
    attitudinalAddressedText: formatAttitudinalSelection(addressedIds),
    attitudinalStrengthenText: formatAttitudinalSelection(strengthenIds),

    oaLogrados: logradosCount,
    oaParcialmenteLogrados: parcOas.length,
    oaNoLogrados: noLogOas.length,
    sinEvidenciaSuficiente: sinEvOas.length,

    oaNoAbordadosIds: noAbordadosOas.map((o) => o.id),
    oaNoAbordadosDesc:
      formatOaListForSectionCWithHints(
        noAbordadosOas.map((o) => o.id),
        oas,
        resolvedSubjectName,
        nextYear,
        profile.oaRemedialHints
      ) || noAbFallbacks[randInt(0, noAbFallbacks.length - 1)],

    oaParcialmenteLogradosIds: parcOas.map((o) => o.id),
    oaParcialmenteLogradosDesc:
      formatOaListForSectionCWithHints(
        parcOas.map((o) => o.id),
        oas,
        resolvedSubjectName,
        nextYear,
        profile.oaRemedialHints
      ) || parcFallback,

    oaNoLogradosIds: noLogOas.map((o) => o.id),
    oaNoLogradosDesc:
      formatOaListForSectionCWithHints(
        noLogOas.map((o) => o.id),
        oas,
        resolvedSubjectName,
        nextYear,
        profile.oaRemedialHints
      ) || noLogFallbacks[randInt(0, noLogFallbacks.length - 1)],

    oaSinEvidenciaIds: sinEvOas.map((o) => o.id),
    oaSinEvidenciaDesc:
      formatOaListForSectionCWithHints(
        sinEvOas.map((o) => o.id),
        oas,
        resolvedSubjectName,
        nextYear,
        profile.oaRemedialHints
      ) || sinEvFallbacks[randInt(0, sinEvFallbacks.length - 1)],

    selectedStrategyIds: newStrategyIds,
    factoresIncidieron: factoresText,
    estrategiasPendientes: `${stratIntros[randInt(0, stratIntros.length - 1)]}\n${strategyLines}\n${stratOutro}`,
    monitoreoAvances: `El monitoreo sistemático en ${resolvedSubjectName} durante ${nextYear} contemplará: (1) ${diagPart} ${nextYear}; (2) Seguimiento disciplinar mediante ${monitorPicked.join(' junto con ')}; (3) ${instPart}; y (4) ${piePart}.`,
  };
}
