import {
  AnnualPlanState,
  LearningObjective,
  PlanningWeekEntry,
  SchoolWeek,
  SubjectActivity,
} from '../types/planning';
import {
  buildDefaultClassesForWeek,
  getWeekVacationLabel,
} from './calendar';
import { getDefaultAttitudinalSelection } from '../data/attitudinalObjectives';

export interface AutoDistributeResult {
  entries: Record<number, PlanningWeekEntry>;
  assignedOasCount: number;
  activeWeeksCount: number;
  assignedActivitiesCount: number;
  octoberAnchorOaCode?: string;
  octoberAnchorWeek?: number;
}

function distributeEquitablyIntoWeeks(
  segmentWeeks: SchoolWeek[],
  segmentOas: LearningObjective[],
  assignedOaByWeek: Map<number, LearningObjective[]>,
  globalAssignedOaIds: Set<string>
) {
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

/**
 * Distribuye equitativamente todos los Objetivos de Aprendizaje a lo largo de TODAS
 * las semanas lectivas del año escolar (saltando estrictamente vacaciones y recesos).
 *
 * Regla curricular de equidad y anclaje en octubre:
 * - Todas las asignaturas distribuyen sus OAs en bloques equitativos de semanas
 *   para evitar que unidades extensas o cortas desbalanceen el año.
 * - Si la asignatura tiene más de 6 OAs (totalOas > 6), el 6° OA (cuando hay 7 OAs)
 *   o el 7° OA (cuando hay 8 o más OAs) comienza exactamente en la primera semana
 *   lectiva de octubre (mes índice 9), repartiendo los OAs previos equitativamente
 *   entre marzo y septiembre y los restantes desde octubre hasta diciembre.
 */
export function autoDistributePlanEntries(
  plan: AnnualPlanState,
  weeks: SchoolWeek[],
  oas: LearningObjective[],
  subjectActivities: SubjectActivity[]
): AutoDistributeResult {
  const nextEntries: Record<number, PlanningWeekEntry> = { ...plan.entries };

  // 1. Filtrar semanas activas (salvo vacaciones)
  const activeWeeks = weeks.filter(
    (wk) => !getWeekVacationLabel(wk.weekNumber, plan.vacations)
  );

  if (activeWeeks.length === 0) {
    return {
      entries: nextEntries,
      assignedOasCount: 0,
      activeWeeksCount: 0,
      assignedActivitiesCount: 0,
    };
  }

  // 2. Ordenar OAs únicos secuencialmente por Unidad (1..4) preservando orden curricular
  const deduped: LearningObjective[] = [];
  const seenOaIds = new Set<string>();
  for (const oa of oas) {
    if (!seenOaIds.has(oa.id)) {
      seenOaIds.add(oa.id);
      deduped.push(oa);
    }
  }
  const uniqueOas = deduped
    .map((oa, idx) => ({ oa, idx }))
    .sort((a, b) => {
      const ua = a.oa.unit >= 1 && a.oa.unit <= 4 ? a.oa.unit : 5;
      const ub = b.oa.unit >= 1 && b.oa.unit <= 4 ? b.oa.unit : 5;
      if (ua !== ub) return ua - ub;
      return a.idx - b.idx;
    })
    .map((x) => x.oa);

  const assignedOaByWeek = new Map<number, LearningObjective[]>();
  const globalAssignedOaIds = new Set<string>();
  let octoberAnchorOaCode: string | undefined;
  let octoberAnchorWeek: number | undefined;

  if (uniqueOas.length > 0) {
    // 3. Regla de equidad y anclaje de octubre para asignaturas con > 6 OAs
    const octIdx = activeWeeks.findIndex((w) => w.monthIndex === 9);
    const hasValidOctAnchor =
      uniqueOas.length > 6 && octIdx > 0 && octIdx < activeWeeks.length;

    if (hasValidOctAnchor) {
      // Para 7 OAs -> 6° OA (índice 5) comienza en octubre; para >=8 OAs -> 7° OA (índice 6) comienza en octubre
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

  // 4. Preparar pool de actividades únicas por unidad + respaldo global sin repetir
  const uniquePool: SubjectActivity[] = [];
  const seenActTexts = new Set<string>();
  for (const act of subjectActivities) {
    const key = act.text.trim();
    if (key && !seenActTexts.has(key)) {
      seenActTexts.add(key);
      uniquePool.push(act);
    }
  }

  const usedActivities = new Set<string>();
  let assignedActivitiesCount = 0;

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

  // 5. Determinar unidad efectiva de cada semana activa y propagar OAs multiunidad oficiales
  const weekUnits: (1 | 2 | 3 | 4)[] = activeWeeks.map((wk, idx) => {
    const weekOas = assignedOaByWeek.get(wk.weekNumber) ?? [];
    const primaryUnit = weekOas[0]?.unit;
    if (primaryUnit && primaryUnit >= 1 && primaryUnit <= 4) {
      return primaryUnit as 1 | 2 | 3 | 4;
    }
    const fallbackUnit = Math.min(
      4,
      Math.max(1, Math.floor((idx * 4) / activeWeeks.length) + 1)
    );
    return fallbackUnit as 1 | 2 | 3 | 4;
  });

  // Incorporar OAs cuyo campo `units` incluye unidades secundarias (sin duplicar conteo global ni mover el anclaje de octubre)
  for (let activeIdx = 0; activeIdx < activeWeeks.length; activeIdx++) {
    const wkNum = activeWeeks[activeIdx].weekNumber;
    const u = weekUnits[activeIdx];
    const secondaryOas = uniqueOas.filter(
      (oa) =>
        Array.isArray(oa.units) &&
        oa.units.includes(u) &&
        oa.unit !== u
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

  // Agrupar semanas contiguas con la misma unidad para ubicar hitos evaluativos coherentes
  const unitRuns: { unit: 1 | 2 | 3 | 4; weekIndices: number[] }[] = [];
  weekUnits.forEach((u, idx) => {
    const lastRun = unitRuns[unitRuns.length - 1];
    if (lastRun && lastRun.unit === u) {
      lastRun.weekIndices.push(idx);
    } else {
      unitRuns.push({ unit: u, weekIndices: [idx] });
    }
  });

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

      const isUnitEnd = idxInRun === uLen - 1;
      const isUnitMid = uLen >= 4 && idxInRun === Math.floor((uLen - 1) / 2);
      const isUnitEarlyCheck = uLen >= 7 && idxInRun === Math.floor(uLen / 4);

      const classes = baseClasses.map((cls, cIdx) => {
        const acts: string[] = [];
        const act1 = pickUniqueActivity(u);
        if (act1) {
          acts.push(act1);
          assignedActivitiesCount += 1;
        } else if (uniquePool.length > 0 && totalSlotsNeeded > uniquePool.length) {
          const fallbackIdx =
            (wk.weekNumber * baseClasses.length + cIdx) % uniquePool.length;
          acts.push(uniquePool[fallbackIdx].text);
          assignedActivitiesCount += 1;
        }

        if (canGiveTwoPerSingleClass) {
          const act2 = pickUniqueActivity(u);
          if (act2) {
            acts.push(act2);
            assignedActivitiesCount += 1;
          }
        }

        const isLastClassOfWeek = cIdx === baseClasses.length - 1;
        if (isLastClassOfWeek && isUnitEnd) {
          return {
            ...cls,
            activities: acts,
            evaluationType: 'Sumativa' as const,
            evaluationInstrument:
              u % 2 === 1 ? 'Prueba escrita' : 'Rúbrica de desempeño',
          };
        }

        if (isLastClassOfWeek && isUnitMid) {
          return {
            ...cls,
            activities: acts,
            evaluationType: 'Acumulativa por Porcentaje' as const,
            evaluationPercentage: 25,
            evaluationInstrument:
              u % 2 === 1 ? 'Guía de trabajo evaluada' : 'Exposición oral / Disertación',
          };
        }

        if (isLastClassOfWeek && isUnitEarlyCheck) {
          return {
            ...cls,
            activities: acts,
            evaluationType: 'Acumulativa' as const,
            evaluationInstrument: 'Lista de cotejo',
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

      nextEntries[wk.weekNumber] = {
        weekNumber: wk.weekNumber,
        unitNumber: u,
        hours: plan.defaultHoursPerWeek,
        oaIds: weekOas.map((o) => o.id),
        oatIds: defAtt.oatIds,
        attitudinalIds: defAtt.attitudinalIds,
        customOaText: undefined,
        customOatText: undefined,
        classes,
        customColumns: prevEntry?.customColumns,
      };
    });
  }

  return {
    entries: nextEntries,
    assignedOasCount: globalAssignedOaIds.size,
    activeWeeksCount: activeWeeks.length,
    assignedActivitiesCount,
    octoberAnchorOaCode,
    octoberAnchorWeek,
  };
}
