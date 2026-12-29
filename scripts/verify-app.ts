/**
 * Automated verification suite for core offline domain modules of Planificador Curricular LBA.
 * Run with: npx tsx scripts/verify-app.ts
 */

import {
  buildFullBackupPayload,
  computeBackupCounts,
  mergeBackupData,
  parseAndValidateBackup,
  type FullBackupData,
} from '../src/utils/backupStorage';
import {
  duplicatePlanToTarget,
  extractPriorityPendingOas,
  projectCurricularReportToNextYearPlan,
  swapWeekEntryContents,
} from '../src/utils/curricularProjection';
import {
  DEFAULT_LOCAL_NODE_CONFIG,
  executeLocalNodePipeline,
} from '../src/utils/localThinkingNodes';
import {
  buildCurricularContextKey,
  createDefaultCurricularReport,
  getEffectiveOasForCurricular,
} from '../src/utils/curricularAnalysisHelpers';
import { createEmptyPlan } from '../src/utils/defaultPlan';
import {
  generateSchoolYearWeeks,
  getDefaultVacationsForYear,
  getWeekVacationLabel,
  isDifferentiatedSubject,
} from '../src/utils/calendar';
import { getTaggedActivitiesForSubject } from '../src/data/activities';
import { getDifferentiatedOptionById } from '../src/data/differentiated';
import type { GradeLevelId, SubjectActivity, SubjectId } from '../src/types/planning';

let passed = 0;
let failed = 0;

function assert(condition: unknown, label: string): void {
  if (condition) {
    passed += 1;
    console.log(`  [PASS] ${label}`);
  } else {
    failed += 1;
    console.error(`  [FAIL] ${label}`);
  }
}

function getActivitiesForContext(
  subjectId: SubjectId,
  diffOptionId?: string
): SubjectActivity[] {
  if (isDifferentiatedSubject(subjectId) && diffOptionId) {
    const opt = getDifferentiatedOptionById(diffOptionId);
    if (opt && opt.suggestedActivities.length > 0) {
      return opt.suggestedActivities.map((text, idx) => {
        const unitMatch = /^\[U([1-4])\]/i.exec(text.trim());
        const unit = (unitMatch ? Number(unitMatch[1]) : (idx % 4) + 1) as 1 | 2 | 3 | 4;
        return {
          id: `${diffOptionId}-act-${idx + 1}`,
          text,
          unit,
          topic: opt.name,
        };
      });
    }
  }
  return getTaggedActivitiesForSubject(subjectId);
}

console.log('\n=== 1. Respaldo y Restauración Offline ===');
{
  const plan2026 = createEmptyPlan(2026, '3M', ['A'], 'fd_1', 'Prof. A');
  plan2026.differentiatedOptionId = 'fd-filosofia-politica';
  const reportKey = buildCurricularContextKey(2026, '3M', 'fd_1', 'fd-filosofia-politica');
  const report2026 = createDefaultCurricularReport(2026, {
    gradeLevel: '3M',
    subjectId: 'fd_1',
    differentiatedOptionId: 'fd-filosofia-politica',
    sections: ['A'],
    teacherName: 'Prof. A',
  });

  const sampleData: FullBackupData = {
    plansStore: {
      activeKey: '2026|3M|fd_1',
      plans: { '2026|3M|fd_1': plan2026 },
    },
    authorities: {
      directorName: 'Dirección LBA',
      utpHeadName: 'UTP LBA',
    },
    curricularStore: {
      activeSelectionByYear: {
        2026: {
          gradeLevel: '3M',
          subjectId: 'fd_1',
          differentiatedOptionId: 'fd-filosofia-politica',
        },
      },
      reportsByContext: { [reportKey]: report2026 },
    },
    curricularTeachers: [
      { id: 't-1', name: 'Docente Uno', role: 'Docente', specialty: 'Filosofía Política' },
    ],
    subjectOverrides: {},
    templates: {
      activeTemplateId: 'default-lba',
      customTemplates: [{ id: 'tpl-1', name: 'Modelo Custom', headerColor: '#000', sections: [] } as never],
    },
    localNodePresets: [
      {
        id: 'builtin-1',
        name: 'Integrado',
        description: 'Built-in should be excluded',
        isBuiltin: true,
        config: { ...DEFAULT_LOCAL_NODE_CONFIG },
      },
      {
        id: 'custom-1',
        name: 'Mi Preset',
        description: 'Custom preset',
        isBuiltin: false,
        config: { ...DEFAULT_LOCAL_NODE_CONFIG, evalDensity: 'intensivo' },
      },
    ],
  };

  const payload = buildFullBackupPayload(sampleData);
  assert(payload.schema === 'lba-planificador-backup', 'Schema correcto');
  assert(payload.version === 1, 'Versión correcta (1)');
  assert(payload.counts.localNodePresets === 1, 'Excluye presets built-in del respaldo');
  assert(computeBackupCounts(payload.data).plans === 1, 'Cuenta planes correctamente');

  const validParsed = parseAndValidateBackup(JSON.stringify(payload));
  assert(validParsed.ok === true, 'parseAndValidateBackup acepta respaldo válido');

  const invalidJson = parseAndValidateBackup('{json-roto');
  assert(invalidJson.ok === false, 'parseAndValidateBackup rechaza JSON inválido');

  const wrongSchema = parseAndValidateBackup(
    JSON.stringify({ schema: 'otro', version: 1, data: {} })
  );
  assert(wrongSchema.ok === false, 'parseAndValidateBackup rechaza schema incompatible');

  const wrongVersion = parseAndValidateBackup(
    JSON.stringify({ ...payload, version: 99 })
  );
  assert(wrongVersion.ok === false, 'parseAndValidateBackup rechaza versión incompatible');

  const incomingData: FullBackupData = {
    ...sampleData,
    plansStore: {
      activeKey: '2027|1M|lenguaje',
      plans: {
        '2027|1M|lenguaje': createEmptyPlan(2027, '1M', ['B'], 'lenguaje', 'Prof. B'),
      },
    },
    curricularTeachers: [
      { id: 't-1', name: 'Docente Uno Actualizado', role: 'Docente', specialty: 'Filosofía' },
      { id: 't-2', name: 'Docente Dos', role: 'Docente', specialty: 'Lengua y Literatura' },
    ],
    localNodePresets: [
      {
        id: 'custom-2',
        name: 'Preset Dos',
        description: 'Extra',
        isBuiltin: false,
        config: { ...DEFAULT_LOCAL_NODE_CONFIG },
      },
    ],
  };

  const merged = mergeBackupData(sampleData, incomingData);
  assert(
    Object.keys(merged.plansStore.plans).length === 2,
    'mergeBackupData conserva plan existente y suma plan entrante'
  );
  assert(
    merged.curricularTeachers.length === 2 &&
      merged.curricularTeachers.find((t) => t.id === 't-1')?.name === 'Docente Uno Actualizado',
    'mergeBackupData deduplica docentes por id'
  );
  assert(
    merged.localNodePresets.length === 2 &&
      merged.localNodePresets.every((p) => !p.isBuiltin),
    'mergeBackupData conserva solo presets personalizados sin duplicados'
  );
}

console.log('\n=== 2. Proyección Pedagógica 2026 -> 2027, Intercambio y Duplicación ===');
{
  const oasFp = getEffectiveOasForCurricular('fd_1', '3M', 'fd-filosofia-politica', {});
  const report = createDefaultCurricularReport(2026, {
    gradeLevel: '3M',
    subjectId: 'fd_1',
    differentiatedOptionId: 'fd-filosofia-politica',
    sections: ['A'],
    teacherName: 'Prof. Mauricio',
  });
  assert(oasFp.length === 10, `Filosofía Política tiene 10 OA oficiales (recibidos: ${oasFp.length})`);

  report.oaParcialmenteLogradosIds = [oasFp[0].id];
  report.oaSinEvidenciaIds = [oasFp[1].id];
  report.oaNoLogradosIds = [oasFp[2].id];
  report.oaNoAbordadosIds = [oasFp[3].id];

  const priority = extractPriorityPendingOas(report, oasFp);
  assert(priority.length === 4, 'extractPriorityPendingOas detecta 4 OA pendientes');
  assert(
    priority[0].category === 'no_abordado' &&
      priority[1].category === 'no_logrado' &&
      priority[2].category === 'sin_evidencia' &&
      priority[3].category === 'parcialmente_logrado',
    'Orden pedagógico de prioridad: no_abordado -> no_logrado -> sin_evidencia -> parcialmente_logrado'
  );

  const sourcePlan = createEmptyPlan(2026, '3M', ['A'], 'fd_1', 'Prof. Mauricio');
  sourcePlan.differentiatedOptionId = 'fd-filosofia-politica';
  const projection = projectCurricularReportToNextYearPlan(
    report,
    oasFp,
    getActivitiesForContext('fd_1', 'fd-filosofia-politica'),
    sourcePlan,
    'Director',
    'Jefe UTP'
  );

  const weeks2027 = generateSchoolYearWeeks(2027);
  const vacs2027 = getDefaultVacationsForYear(2027, weeks2027);
  const activeWeeks2027 = weeks2027.filter((w) => !getWeekVacationLabel(w.weekNumber, vacs2027));

  assert(projection.targetYear === 2027, 'Proyección genera año objetivo 2027');
  assert(
    projection.priorityWeeksCount >= 2 && projection.priorityWeeksCount <= 8,
    `Semanas de nivelación en rango [2..8] (${projection.priorityWeeksCount})`
  );

  const firstActiveNum = activeWeeks2027[0].weekNumber;
  assert(
    (projection.plan.entries[firstActiveNum]?.customOaText ?? '').includes('Nivelación 2026'),
    'Primera semana activa de 2027 contiene bloque de nivelación 2026 -> 2027'
  );

  const vacationWithLeveling = weeks2027.some((w) => {
    const isVac = Boolean(getWeekVacationLabel(w.weekNumber, projection.plan.vacations));
    return isVac && (projection.plan.entries[w.weekNumber]?.customOaText ?? '').includes('Nivelación');
  });
  assert(!vacationWithLeveling, 'Ninguna semana de vacaciones recibe nivelación');

  // Swap week contents
  const wA = activeWeeks2027[0].weekNumber;
  const wB = activeWeeks2027[1].weekNumber;
  const origAOas = [...(projection.plan.entries[wA]?.oaIds ?? [])];
  const origBOas = [...(projection.plan.entries[wB]?.oaIds ?? [])];
  const swapped = swapWeekEntryContents(projection.plan.entries, wA, wB, 6, 3);
  assert(swapped[wA].weekNumber === wA && swapped[wB].weekNumber === wB, 'swapWeekEntryContents preserva weekNumber');
  assert(
    JSON.stringify(swapped[wA].oaIds) === JSON.stringify(origBOas) &&
      JSON.stringify(swapped[wB].oaIds) === JSON.stringify(origAOas),
    'swapWeekEntryContents intercambia correctamente los OA entre semanas'
  );
  assert(
    (swapped[wA].classes ?? []).every((c) => c.id.startsWith(`cls-${wA}-`)),
    'swapWeekEntryContents re-etiqueta IDs de clases al número de semana destino'
  );

  // Duplicate plan
  const dupSameYear = duplicatePlanToTarget(sourcePlan, {
    year: 2026,
    gradeLevel: '3M',
    sections: ['B', 'C'],
    subjectId: 'fd_1',
    teachers: 'Prof. Reemplazo',
    clearOasIfDifferentSubject: true,
  });
  assert(
    dupSameYear.sections.join(',') === 'B,C' && dupSameYear.teachers === 'Prof. Reemplazo',
    'duplicatePlanToTarget actualiza cursos y docente en el mismo año'
  );

  const planWithOa = {
    ...projection.plan,
    year: 2026,
  };
  const dupDiffSubject = duplicatePlanToTarget(planWithOa, {
    year: 2027,
    gradeLevel: '1M',
    sections: ['A'],
    subjectId: 'lenguaje',
    teachers: 'Prof. Lengua',
    clearOasIfDifferentSubject: true,
  });
  const anyOaLeft = Object.values(dupDiffSubject.entries).some((e) => e.oaIds.length > 0);
  assert(!anyOaLeft, 'duplicatePlanToTarget limpia oaIds al cambiar de asignatura');
  assert(
    dupDiffSubject.differentiatedOptionId === undefined,
    'duplicatePlanToTarget limpia differentiatedOptionId en asignatura no electiva'
  );
}

console.log('\n=== 3. Nodos de Pensamiento Local (100% Offline) ===');
{
  const cases: Array<{
    name: string;
    grade: GradeLevelId;
    subject: SubjectId;
    diff?: string;
    expectMinOas: number;
    expectOctAnchor: boolean;
  }> = [
    {
      name: 'Filosofía Política (3M)',
      grade: '3M',
      subject: 'fd_1',
      diff: 'fd-filosofia-politica',
      expectMinOas: 10,
      expectOctAnchor: true,
    },
    {
      name: 'Estética (3M)',
      grade: '3M',
      subject: 'fd_1',
      diff: 'fd-estetica',
      expectMinOas: 6,
      expectOctAnchor: false,
    },
    {
      name: 'Lengua y Literatura (1M)',
      grade: '1M',
      subject: 'lenguaje',
      expectMinOas: 5,
      expectOctAnchor: true,
    },
    {
      name: 'Educación Diferencial PIE (2M)',
      grade: '2M',
      subject: 'educacion_diferencial',
      expectMinOas: 1,
      expectOctAnchor: false,
    },
  ];

  for (const tc of cases) {
    const weeks = generateSchoolYearWeeks(2026);
    const oas = getEffectiveOasForCurricular(tc.subject, tc.grade, tc.diff, {});
    const acts = getActivitiesForContext(tc.subject, tc.diff);
    const plan = createEmptyPlan(2026, tc.grade, ['A'], tc.subject, 'Docente Prueba');
    if (tc.diff) plan.differentiatedOptionId = tc.diff;
    const report = createDefaultCurricularReport(2026, {
      gradeLevel: tc.grade,
      subjectId: tc.subject,
      differentiatedOptionId: tc.diff,
      sections: ['A'],
      teacherName: 'Docente Prueba',
    });

    const exec = executeLocalNodePipeline({
      plan,
      weeks,
      oas,
      subjectActivities: acts,
      planSubjectName: tc.name,
      report,
      reportWeeks: weeks,
      reportOas: oas,
      reportSubjectName: tc.name,
      config: { ...DEFAULT_LOCAL_NODE_CONFIG },
    });

    assert(oas.length >= tc.expectMinOas, `${tc.name}: al menos ${tc.expectMinOas} OA (${oas.length})`);
    assert(exec.nodes.length === 7, `${tc.name}: ejecuta los 7 nodos deterministas`);
    const passedChecks = exec.coherenceChecks.filter((c) => c.passed).length;
    assert(
      passedChecks >= Math.max(1, exec.coherenceChecks.length - 1),
      `${tc.name}: coherencia alta (${passedChecks}/${exec.coherenceChecks.length})`
    );
    const octCheck = exec.nodes.find((s) => s.id === 'calendario');
    if (tc.expectOctAnchor) {
      assert(
        typeof exec.stats.octoberAnchorWeek === 'number' &&
          Boolean(exec.stats.octoberAnchorOaCode),
        `${tc.name}: aplica ancla de octubre (${exec.stats.octoberAnchorOaCode} -> sem. ${exec.stats.octoberAnchorWeek})`
      );
    } else {
      assert(Boolean(octCheck), `${tc.name}: nodo calendario ejecutado sin ancla forzada`);
    }
  }
}

console.log(`\nResultado final: ${passed} OK, ${failed} FALLOS.`);
if (failed > 0) {
  process.exit(1);
}
console.log('ALL INVARIANTS PASSED');
