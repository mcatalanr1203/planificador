import {
  AnnualPlanState,
  CourseSection,
  CurricularAnalysisReport,
  GradeLevelId,
  LearningObjective,
  PlanningWeekEntry,
  SubjectActivity,
  SubjectId,
} from '../types/planning';
import { getDefaultAttitudinalSelection } from '../data/attitudinalObjectives';
import {
  buildDefaultClassesForWeek,
  generateSchoolYearWeeks,
  getDefaultVacationsForYear,
  getSubjectById,
  getWeekVacationLabel,
  isDifferentiatedSubject,
} from './calendar';
import { autoDistributePlanEntries } from './autoDistribute';

export interface ProjectedPendingItem {
  oa: LearningObjective;
  category: 'no_abordado' | 'no_logrado' | 'sin_evidencia' | 'parcialmente_logrado';
  label: string;
}

export interface ProjectionResult {
  targetYear: number;
  plan: AnnualPlanState;
  priorityItems: ProjectedPendingItem[];
  priorityWeeksCount: number;
  totalActiveWeeks: number;
  summary: string;
}

export function extractPriorityPendingOas(
  report: CurricularAnalysisReport,
  oas: LearningObjective[]
): ProjectedPendingItem[] {
  const byId = new Map(oas.map((o) => [o.id, o]));
  const seen = new Set<string>();
  const items: ProjectedPendingItem[] = [];

  const pushList = (
    ids: string[] | undefined,
    category: ProjectedPendingItem['category'],
    label: string
  ) => {
    for (const id of ids ?? []) {
      if (seen.has(id)) continue;
      const oa = byId.get(id);
      if (!oa) continue;
      seen.add(id);
      items.push({ oa, category, label });
    }
  };

  // Orden pedagógico de prioridad para nivelación del año siguiente
  pushList(report.oaNoAbordadosIds, 'no_abordado', 'No abordado');
  pushList(report.oaNoLogradosIds, 'no_logrado', 'No logrado');
  pushList(report.oaSinEvidenciaIds, 'sin_evidencia', 'Sin evidencia suficiente');
  pushList(report.oaParcialmenteLogradosIds, 'parcialmente_logrado', 'Parcialmente logrado');

  return items;
}

export function projectCurricularReportToNextYearPlan(
  report: CurricularAnalysisReport,
  oas: LearningObjective[],
  subjectActivities: SubjectActivity[],
  sourcePlan?: AnnualPlanState,
  directorName?: string,
  utpHeadName?: string
): ProjectionResult {
  const targetYear = Math.min(2030, report.year + 1);
  const subjectDef = getSubjectById(report.subjectId);
  const targetWeeks = generateSchoolYearWeeks(targetYear);
  const targetVacations = getDefaultVacationsForYear(targetYear, targetWeeks);
  const activeWeeks = targetWeeks.filter(
    (w) => !getWeekVacationLabel(w.weekNumber, targetVacations)
  );

  const defaultHours = sourcePlan?.defaultHoursPerWeek || subjectDef.defaultHours || 4;
  const defaultClasses =
    sourcePlan?.classesPerWeek || subjectDef.defaultClassesPerWeek || 2;
  const sections: CourseSection[] =
    report.sections && report.sections.length > 0
      ? [...report.sections]
      : sourcePlan?.sections && sourcePlan.sections.length > 0
      ? [...sourcePlan.sections]
      : ['A'];

  const priorityItems = extractPriorityPendingOas(report, oas);
  const priorityOaIds = priorityItems.map((i) => i.oa.id);
  const priorityCodes = priorityItems.map((i) => i.oa.code).join(', ');

  const basePlan: AnnualPlanState = {
    year: targetYear,
    gradeLevel: report.gradeLevel,
    sections,
    subjectId: report.subjectId,
    differentiatedOptionId: isDifferentiatedSubject(report.subjectId)
      ? report.differentiatedOptionId ?? sourcePlan?.differentiatedOptionId
      : undefined,
    teachers: report.teacherName.trim() || sourcePlan?.teachers || '',
    directorName: directorName ?? sourcePlan?.directorName ?? report.directorName,
    utpHeadName: utpHeadName ?? sourcePlan?.utpHeadName,
    defaultHoursPerWeek: defaultHours,
    classesPerWeek: defaultClasses,
    vacations: targetVacations,
    entries: {},
    adaptedPlanTitle:
      priorityItems.length > 0
        ? `Planificación Anual ${targetYear} — Con Proyección de Pendientes ${report.year}`
        : `Planificación Anual ${targetYear}`,
    adaptedPlanNotes:
      priorityItems.length > 0
        ? `Proyección generada desde Análisis Curricular DAEM ${report.year}. OA priorizados en nivelación inicial: ${priorityCodes}.`
        : `Proyección generada desde Análisis Curricular DAEM ${report.year} sin OA pendientes registrados.`,
  };

  // Paso 1: Generar distribución anual equilibrada para el año objetivo
  const distributed = autoDistributePlanEntries(
    basePlan,
    targetWeeks,
    oas,
    subjectActivities
  );
  const entries: Record<number, PlanningWeekEntry> = { ...distributed.entries };

  // Paso 2: Anteponer bloque de refuerzo/nivelación en las primeras semanas activas si hay OA pendientes
  let priorityWeeksCount = 0;
  if (priorityItems.length > 0 && activeWeeks.length > 0) {
    // Máximo 25% del año (entre 2 y 8 semanas) para nivelación sin ahogar la progresión anual
    const maxLevelingWeeks = Math.min(
      Math.max(2, Math.min(8, Math.ceil(priorityItems.length * 0.8))),
      Math.max(2, Math.floor(activeWeeks.length * 0.25))
    );
    priorityWeeksCount = Math.min(maxLevelingWeeks, activeWeeks.length);
    const defaultAtt = getDefaultAttitudinalSelection(report.gradeLevel, report.subjectId, 1, 1);
    const strengthenOats = (report.selectedAttitudinalStrengthenIds ?? []).filter((id) =>
      id.startsWith('OAT-')
    );
    const strengthenAtts = (report.selectedAttitudinalStrengthenIds ?? []).filter(
      (id) => !id.startsWith('OAT-')
    );

    for (let i = 0; i < priorityWeeksCount; i++) {
      const wk = activeWeeks[i];
      const startIdx = Math.floor((i * priorityItems.length) / priorityWeeksCount);
      const endIdx = Math.max(
        startIdx + 1,
        Math.floor(((i + 1) * priorityItems.length) / priorityWeeksCount)
      );
      const slice = priorityItems.slice(startIdx, endIdx);
      const existing = entries[wk.weekNumber];
      const baseClasses = buildDefaultClassesForWeek(
        wk.weekNumber,
        defaultHours,
        defaultClasses
      );

      const isFirst = i === 0;
      const isLast = i === priorityWeeksCount - 1;
      const codesLabel = slice.map((it) => `${it.oa.code} (${it.label})`).join(', ');

      const updatedClasses = baseClasses.map((cls, cIdx) => {
        const activities: string[] = [];
        if (isFirst && cIdx === 0) {
          activities.push(
            `Evaluación diagnóstica y activación de conocimientos previos ${report.year} sobre: ${codesLabel}.`
          );
        } else if (isLast && cIdx === baseClasses.length - 1) {
          activities.push(
            `Síntesis y verificación formativa de nivelación de los objetivos priorizados: ${codesLabel}.`
          );
        } else {
          activities.push(
            `Taller guiado de nivelación y práctica escalonada focalizada en ${codesLabel}.`
          );
        }
        return {
          ...cls,
          activities,
          evaluationType:
            isFirst && cIdx === 0
              ? ('Acumulativa' as const)
              : isLast && cIdx === baseClasses.length - 1
              ? ('Acumulativa por Porcentaje' as const)
              : ('Sin evaluación' as const),
          evaluationInstrument:
            isFirst && cIdx === 0
              ? 'Pauta de Diagnóstico / Ticket de Salida'
              : isLast && cIdx === baseClasses.length - 1
              ? 'Rúbrica de Progreso / Control Formativo'
              : '',
        };
      });

      const mergedOaIds = Array.from(new Set(slice.map((s) => s.oa.id)));
      entries[wk.weekNumber] = {
        weekNumber: wk.weekNumber,
        unitNumber: existing?.unitNumber ?? 1,
        hours: defaultHours,
        oaIds: mergedOaIds.length > 0 ? mergedOaIds : priorityOaIds.slice(0, 2),
        oatIds:
          strengthenOats.length > 0
            ? strengthenOats.slice(0, 2)
            : existing?.oatIds ?? defaultAtt.oatIds,
        attitudinalIds:
          strengthenAtts.length > 0
            ? strengthenAtts.slice(0, 2)
            : existing?.attitudinalIds ?? defaultAtt.attitudinalIds,
        customOaText: `Nivelación ${report.year} → ${targetYear}: ${codesLabel}`,
        classes: updatedClasses,
      };
    }
  }

  const finalPlan: AnnualPlanState = {
    ...basePlan,
    entries,
    customUnitNames:
      priorityWeeksCount > 0
        ? {
            ...(sourcePlan?.customUnitNames ?? {}),
            1: sourcePlan?.customUnitNames?.[1] || `Unidad 1 (con Nivelación ${report.year})`,
          }
        : sourcePlan?.customUnitNames,
  };

  const summary =
    priorityItems.length > 0
      ? `Proyectado a ${targetYear}: ${priorityItems.length} OA pendientes priorizados en las primeras ${priorityWeeksCount} semanas activas.`
      : `Planificación ${targetYear} generada con distribución equilibrada (sin OA pendientes en ${report.year}).`;

  return {
    targetYear,
    plan: finalPlan,
    priorityItems,
    priorityWeeksCount,
    totalActiveWeeks: activeWeeks.length,
    summary,
  };
}

export function swapWeekEntryContents(
  entries: Record<number, PlanningWeekEntry>,
  weekA: number,
  weekB: number,
  defaultHours: number,
  defaultClassesPerWeek: number
): Record<number, PlanningWeekEntry> {
  if (weekA === weekB) return entries;
  const entA = entries[weekA] ?? {
    weekNumber: weekA,
    unitNumber: 1,
    hours: defaultHours,
    oaIds: [],
    classes: buildDefaultClassesForWeek(weekA, defaultHours, defaultClassesPerWeek),
  };
  const entB = entries[weekB] ?? {
    weekNumber: weekB,
    unitNumber: 1,
    hours: defaultHours,
    oaIds: [],
    classes: buildDefaultClassesForWeek(weekB, defaultHours, defaultClassesPerWeek),
  };

  const retagClasses = (classes: PlanningWeekEntry['classes'], targetWeek: number) =>
    (classes ?? []).map((cls, idx) => ({
      ...cls,
      id: `cls-${targetWeek}-${idx + 1}`,
    }));

  return {
    ...entries,
    [weekA]: {
      ...entB,
      weekNumber: weekA,
      classes: retagClasses(entB.classes, weekA),
    },
    [weekB]: {
      ...entA,
      weekNumber: weekB,
      classes: retagClasses(entA.classes, weekB),
    },
  };
}

export function duplicatePlanToTarget(
  source: AnnualPlanState,
  target: {
    year: number;
    gradeLevel: GradeLevelId;
    sections: CourseSection[];
    subjectId: SubjectId;
    teachers: string;
    clearOasIfDifferentSubject: boolean;
  }
): AnnualPlanState {
  const nextWeeks = generateSchoolYearWeeks(target.year);
  const nextVacations =
    target.year === source.year
      ? structuredClone(source.vacations)
      : getDefaultVacationsForYear(target.year, nextWeeks);

  const sameSubject =
    target.subjectId === source.subjectId && target.gradeLevel === source.gradeLevel;
  const clearOas = target.clearOasIfDifferentSubject && !sameSubject;

  const clonedEntries: Record<number, PlanningWeekEntry> = {};
  for (const [wkStr, ent] of Object.entries(source.entries)) {
    const wkNum = Number(wkStr);
    clonedEntries[wkNum] = {
      ...structuredClone(ent),
      weekNumber: wkNum,
      oaIds: clearOas ? [] : [...ent.oaIds],
    };
  }

  return {
    ...structuredClone(source),
    year: target.year,
    gradeLevel: target.gradeLevel,
    sections: target.sections.length > 0 ? [...target.sections] : ['A'],
    subjectId: target.subjectId,
    differentiatedOptionId: isDifferentiatedSubject(target.subjectId)
      ? source.differentiatedOptionId
      : undefined,
    teachers: target.teachers.trim() || source.teachers,
    vacations: nextVacations,
    entries: clonedEntries,
    customWeekDates: target.year === source.year ? structuredClone(source.customWeekDates) : undefined,
  };
}
