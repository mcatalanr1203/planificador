import {
  AnnualPlanState,
  ClassSessionPlan,
  CourseSection,
  EvaluationType,
  GradeLevelDefinition,
  GradeLevelId,
  PlanningWeekEntry,
  SchoolWeek,
  SubjectDefinition,
  SubjectId,
  VacationConfig,
  WeekDateOverride,
} from '../types/planning';

export const INSTITUTION_INFO = {
  name: 'Liceo Bicentenario Araucanía',
  department: 'Unidad Técnico Pedagógica',
  email: 'utplba@educacionvillarrica.cl',
  logoPath: '/logo-lba.jpg',
};

export const GRADE_LEVELS: GradeLevelDefinition[] = [
  { id: '7B', label: '7° Básico', shortLabel: '7° Básico', romanLabel: '7° Básico', cycle: 'Básica' },
  { id: '8B', label: '8° Básico', shortLabel: '8° Básico', romanLabel: '8° Básico', cycle: 'Básica' },
  { id: '1M', label: '1° Medio', shortLabel: '1° Medio', romanLabel: 'I° Medio', cycle: 'Media' },
  { id: '2M', label: '2° Medio', shortLabel: '2° Medio', romanLabel: 'II° Medio', cycle: 'Media' },
  { id: '3M', label: '3° Medio', shortLabel: '3° Medio', romanLabel: 'III° Medio', cycle: 'Media' },
  { id: '4M', label: '4° Medio', shortLabel: '4° Medio', romanLabel: 'IV° Medio', cycle: 'Media' },
];

export const COURSE_SECTIONS: CourseSection[] = ['A', 'B', 'C', 'D'];

export const SUBJECTS: SubjectDefinition[] = [
  {
    id: 'lenguaje',
    name: 'Lengua y Literatura',
    shortName: 'Lengua y Lit.',
    defaultHours: 6,
    defaultClassesPerWeek: 3,
    levels: ['7B', '8B', '1M', '2M', '3M', '4M'],
  },
  {
    id: 'matematica',
    name: 'Matemática',
    shortName: 'Matemática',
    defaultHours: 6,
    defaultClassesPerWeek: 3,
    levels: ['7B', '8B', '1M', '2M', '3M', '4M'],
  },
  {
    id: 'historia',
    name: 'Historia, Geografía y Ciencias Sociales',
    shortName: 'Historia y Geog.',
    defaultHours: 4,
    defaultClassesPerWeek: 2,
    levels: ['7B', '8B', '1M', '2M', '3M', '4M'],
  },
  {
    id: 'ciencias_naturales',
    name: 'Ciencias Naturales',
    shortName: 'Cs. Naturales',
    defaultHours: 4,
    defaultClassesPerWeek: 2,
    levels: ['7B', '8B'],
  },
  {
    id: 'biologia',
    name: 'Biología',
    shortName: 'Biología',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['1M', '2M', '3M', '4M'],
  },
  {
    id: 'fisica',
    name: 'Física',
    shortName: 'Física',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['1M', '2M', '3M', '4M'],
  },
  {
    id: 'quimica',
    name: 'Química',
    shortName: 'Química',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['1M', '2M', '3M', '4M'],
  },
  {
    id: 'ciencias_ciudadania',
    name: 'Ciencias para la Ciudadanía',
    shortName: 'Cs. Ciudadanía',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['3M', '4M'],
  },
  {
    id: 'educacion_ciudadana',
    name: 'Educación Ciudadana (Formación Ciudadana)',
    shortName: 'Ed. / Form. Ciudadana',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['3M', '4M'],
  },
  {
    id: 'filosofia',
    name: 'Filosofía',
    shortName: 'Filosofía',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['3M', '4M'],
  },
  {
    id: 'ingles',
    name: 'Inglés',
    shortName: 'Inglés',
    defaultHours: 3,
    defaultClassesPerWeek: 2,
    levels: ['7B', '8B', '1M', '2M', '3M', '4M'],
  },
  {
    id: 'artes_visuales',
    name: 'Artes Visuales',
    shortName: 'Artes Visuales',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['7B', '8B', '1M', '2M', '3M', '4M'],
  },
  {
    id: 'musica',
    name: 'Música',
    shortName: 'Música',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['7B', '8B', '1M', '2M', '3M', '4M'],
  },
  {
    id: 'educacion_fisica',
    name: 'Educación Física y Salud',
    shortName: 'Ed. Física',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['7B', '8B', '1M', '2M', '3M', '4M'],
  },
  {
    id: 'tecnologia',
    name: 'Tecnología',
    shortName: 'Tecnología',
    defaultHours: 2,
    defaultClassesPerWeek: 1,
    levels: ['7B', '8B', '1M', '2M'],
  },
  {
    id: 'orientacion',
    name: 'Orientación',
    shortName: 'Orientación',
    defaultHours: 1,
    defaultClassesPerWeek: 1,
    levels: ['7B', '8B', '1M', '2M', '3M', '4M'],
  },
  {
    id: 'educacion_diferencial',
    name: 'Educación Diferencial (Programa NEE / PIE)',
    shortName: 'Ed. Diferencial NEE',
    defaultHours: 4,
    defaultClassesPerWeek: 2,
    levels: ['7B', '8B', '1M', '2M', '3M', '4M'],
  },
  {
    id: 'fd_1',
    name: 'FD 1 — Formación Diferenciada 1 (Profundización HC)',
    shortName: 'FD 1',
    defaultHours: 6,
    defaultClassesPerWeek: 3,
    levels: ['3M', '4M'],
  },
  {
    id: 'fd_2',
    name: 'FD 2 — Formación Diferenciada 2 (Profundización HC)',
    shortName: 'FD 2',
    defaultHours: 6,
    defaultClassesPerWeek: 3,
    levels: ['3M', '4M'],
  },
  {
    id: 'fd_3',
    name: 'FD 3 — Formación Diferenciada 3 (Profundización HC)',
    shortName: 'FD 3',
    defaultHours: 6,
    defaultClassesPerWeek: 3,
    levels: ['3M', '4M'],
  },
];

export const EVALUATION_PERCENTAGES: number[] = Array.from({ length: 20 }, (_, i) => (i + 1) * 5);

export const EVALUATION_INSTRUMENTS: string[] = [
  'Prueba escrita',
  'Rúbrica de desempeño',
  'Lista de cotejo',
  'Escala de apreciación',
  'Guía de trabajo evaluada',
  'Informe de laboratorio',
  'Exposición oral / Disertación',
  'Portafolio de evidencias',
  'Ticket de salida / Control breve',
  'Proyecto / Maqueta',
  'Trabajo colaborativo',
  'Bitácora / Cuaderno de proceso',
];

const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function generateSchoolYearWeeks(year: number): SchoolWeek[] {
  const marchStart = new Date(year, 2, 2);
  const day = marchStart.getDay();
  const diffToMonday = day === 0 ? 1 : day === 1 ? 0 : -(day - 1);
  const firstMonday = new Date(year, 2, 2 + diffToMonday);
  if (firstMonday.getMonth() === 1 && firstMonday.getDate() < 26) {
    firstMonday.setDate(firstMonday.getDate() + 7);
  }

  const weeks: SchoolWeek[] = [];
  const cursor = new Date(firstMonday);
  let weekNum = 1;

  while (cursor.getFullYear() <= year && weekNum <= 52) {
    const mon = new Date(cursor);
    const fri = new Date(cursor);
    fri.setDate(fri.getDate() + 4);

    const wed = new Date(cursor);
    wed.setDate(wed.getDate() + 2);
    const monthIdx = wed.getMonth();
    const monthName = MONTHS_ES[monthIdx] || 'Marzo';

    const labelShort = `${pad2(mon.getDate())}/${pad2(mon.getMonth() + 1)} - ${pad2(fri.getDate())}/${pad2(fri.getMonth() + 1)}`;
    const labelLong =
      mon.getMonth() === fri.getMonth()
        ? `${pad2(mon.getDate())} al ${pad2(fri.getDate())} de ${MONTHS_ES[mon.getMonth()]}`
        : `${pad2(mon.getDate())} ${MONTHS_ES[mon.getMonth()].slice(0, 3)} al ${pad2(fri.getDate())} ${MONTHS_ES[fri.getMonth()].slice(0, 3)}`;

    weeks.push({
      weekNumber: weekNum,
      startDate: toIsoDate(mon),
      endDate: toIsoDate(fri),
      labelShort,
      labelLong,
      monthIndex: monthIdx,
      monthName,
      semester: monthIdx <= 6 ? 1 : 2,
    });

    // Terminar en la primera semana de diciembre
    if (monthIdx === 11) {
      break;
    }

    cursor.setDate(cursor.getDate() + 7);
    weekNum++;
  }

  return weeks;
}

export function parseIsoDateLocal(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(y, mo, d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

export function buildSchoolWeekFromDates(
  weekNumber: number,
  startIso: string,
  endIso: string,
  fallback?: SchoolWeek
): SchoolWeek {
  const startDt = parseIsoDateLocal(startIso);
  const endDt = parseIsoDateLocal(endIso);

  if (!startDt || !endDt) {
    return (
      fallback ?? {
        weekNumber,
        startDate: startIso,
        endDate: endIso,
        labelShort: `${startIso} - ${endIso}`,
        labelLong: `${startIso} al ${endIso}`,
        monthIndex: 2,
        monthName: 'Marzo',
        semester: 1,
      }
    );
  }

  const orderedStart = startDt.getTime() <= endDt.getTime() ? startDt : endDt;
  const orderedEnd = startDt.getTime() <= endDt.getTime() ? endDt : startDt;

  const mid = new Date((orderedStart.getTime() + orderedEnd.getTime()) / 2);
  const monthIdx = mid.getMonth();
  const monthName = MONTHS_ES[monthIdx] || fallback?.monthName || 'Marzo';

  const labelShort = `${pad2(orderedStart.getDate())}/${pad2(orderedStart.getMonth() + 1)} - ${pad2(orderedEnd.getDate())}/${pad2(orderedEnd.getMonth() + 1)}`;
  const labelLong =
    orderedStart.getMonth() === orderedEnd.getMonth()
      ? `${pad2(orderedStart.getDate())} al ${pad2(orderedEnd.getDate())} de ${MONTHS_ES[orderedStart.getMonth()]}`
      : `${pad2(orderedStart.getDate())} ${MONTHS_ES[orderedStart.getMonth()].slice(0, 3)} al ${pad2(orderedEnd.getDate())} ${MONTHS_ES[orderedEnd.getMonth()].slice(0, 3)}`;

  return {
    weekNumber,
    startDate: toIsoDate(orderedStart),
    endDate: toIsoDate(orderedEnd),
    labelShort,
    labelLong,
    monthIndex: monthIdx,
    monthName,
    semester: monthIdx <= 6 ? 1 : 2,
  };
}

export function getEffectiveWeeksForPlan(plan: AnnualPlanState): SchoolWeek[] {
  const baseWeeks = generateSchoolYearWeeks(plan.year);
  const overrides = plan.customWeekDates;
  if (!overrides || Object.keys(overrides).length === 0) {
    return baseWeeks;
  }
  return baseWeeks.map((wk) => {
    const ov = overrides[wk.weekNumber];
    if (!ov || !ov.startDate || !ov.endDate) return wk;
    return buildSchoolWeekFromDates(wk.weekNumber, ov.startDate, ov.endDate, wk);
  });
}

export function buildShiftedWeekDates(
  baseWeeks: SchoolWeek[],
  existingOverrides: Record<number, WeekDateOverride> | undefined,
  changedWeekNumber: number,
  newStartDate: string,
  newEndDate: string,
  cascadeFollowing: boolean
): Record<number, WeekDateOverride> {
  const next: Record<number, WeekDateOverride> = { ...(existingOverrides ?? {}) };
  const targetIdx = baseWeeks.findIndex((w) => w.weekNumber === changedWeekNumber);
  if (targetIdx === -1) return next;

  const prevWeek = baseWeeks[targetIdx];
  const oldStart = parseIsoDateLocal(prevWeek.startDate);
  const newStart = parseIsoDateLocal(newStartDate);
  next[changedWeekNumber] = { startDate: newStartDate, endDate: newEndDate };

  if (cascadeFollowing && oldStart && newStart) {
    const deltaDays = Math.round((newStart.getTime() - oldStart.getTime()) / (1000 * 60 * 60 * 24));
    const spanDays = (() => {
      const e = parseIsoDateLocal(newEndDate);
      if (!e) return 4;
      return Math.max(0, Math.round((e.getTime() - newStart.getTime()) / (1000 * 60 * 60 * 24)));
    })();

    for (let i = targetIdx + 1; i < baseWeeks.length; i++) {
      const wk = baseWeeks[i];
      const baseStart = parseIsoDateLocal(wk.startDate);
      if (!baseStart) continue;
      const shiftedStart = new Date(baseStart);
      shiftedStart.setDate(shiftedStart.getDate() + deltaDays);
      const shiftedEnd = new Date(shiftedStart);
      shiftedEnd.setDate(shiftedEnd.getDate() + spanDays);
      next[wk.weekNumber] = {
        startDate: toIsoDate(shiftedStart),
        endDate: toIsoDate(shiftedEnd),
      };
    }
  }

  return next;
}

export function getSuggestedHolidaysForYear(
  year: number,
  weeks: SchoolWeek[]
): { winterStartWeek: number; winterWeeksCount: number; fiestasPatriasWeek: number } {
  let winterStartWeek = 17;
  const juneLast = weeks.find((w) => w.monthIndex === 5 && Number(w.startDate.slice(8, 10)) >= 20);
  const julyFirst = weeks.find((w) => w.monthIndex === 6);
  if (juneLast) {
    winterStartWeek = juneLast.weekNumber;
  } else if (julyFirst) {
    winterStartWeek = julyFirst.weekNumber;
  }

  const sep18Iso = `${year}-09-18`;
  const sep18Week =
    weeks.find((w) => w.startDate <= sep18Iso && w.endDate >= sep18Iso)?.weekNumber ??
    weeks.find((w) => w.monthIndex === 8 && Number(w.startDate.slice(8, 10)) >= 14)?.weekNumber ??
    29;

  return {
    winterStartWeek,
    winterWeeksCount: 2,
    fiestasPatriasWeek: sep18Week,
  };
}

export function getDefaultVacationsForYear(year: number, weeks: SchoolWeek[]): VacationConfig {
  const suggested = getSuggestedHolidaysForYear(year, weeks);
  return {
    winterEnabled: false,
    winterStartWeek: suggested.winterStartWeek,
    winterWeeksCount: suggested.winterWeeksCount,
    fiestasPatriasEnabled: false,
    fiestasPatriasWeek: suggested.fiestasPatriasWeek,
    customVacationWeeks: {},
  };
}

export function getWeekVacationLabel(
  weekNumber: number,
  vacations: VacationConfig
): string | null {
  if (vacations.customVacationWeeks[weekNumber]) {
    return vacations.customVacationWeeks[weekNumber];
  }
  if (
    vacations.winterEnabled &&
    weekNumber >= vacations.winterStartWeek &&
    weekNumber < vacations.winterStartWeek + vacations.winterWeeksCount
  ) {
    return 'VACACIONES DE INVIERNO';
  }
  if (vacations.fiestasPatriasEnabled && weekNumber === vacations.fiestasPatriasWeek) {
    return 'RECESO FIESTAS PATRIAS';
  }
  return null;
}

export function materializeAndToggleVacationWeek(
  weekNumber: number,
  vacations: VacationConfig,
  weeks: SchoolWeek[],
  defaultLabel = 'VACACIONES / RECESO ESCOLAR'
): VacationConfig {
  const merged: Record<number, string> = { ...vacations.customVacationWeeks };
  for (const w of weeks) {
    const lbl = getWeekVacationLabel(w.weekNumber, vacations);
    if (lbl && !merged[w.weekNumber]) {
      merged[w.weekNumber] = lbl;
    }
  }
  if (merged[weekNumber]) {
    delete merged[weekNumber];
  } else {
    merged[weekNumber] = defaultLabel;
  }
  return {
    ...vacations,
    winterEnabled: false,
    fiestasPatriasEnabled: false,
    customVacationWeeks: merged,
  };
}

export function formatCoursesLabel(gradeLevel: GradeLevelId, sections: CourseSection[]): string {
  const grade = GRADE_LEVELS.find((g) => g.id === gradeLevel);
  const gradeLabel = grade?.label ?? gradeLevel;
  if (sections.length === 0) return gradeLabel;
  return `${gradeLabel} ${sections.join(', ')}`;
}

export function formatClassEvaluation(cls: ClassSessionPlan): string {
  if (cls.evaluationType === 'Sin evaluación') {
    return cls.evaluationInstrument ? `Formativa (${cls.evaluationInstrument})` : 'Formativa / Sin calificación';
  }
  const typeText =
    cls.evaluationType === 'Acumulativa por Porcentaje'
      ? `Acumulativa (${cls.evaluationPercentage ?? 10}%)`
      : cls.evaluationType;

  return cls.evaluationInstrument ? `${typeText} / ${cls.evaluationInstrument}` : typeText;
}

export function getNormalizedClasses(entry: PlanningWeekEntry): ClassSessionPlan[] {
  if (entry.classes && entry.classes.length > 0) {
    return entry.classes;
  }
  return [
    {
      id: `cls-${entry.weekNumber}-1`,
      classNumber: 1,
      label: 'Clase 1',
      hours: entry.hours,
      activities: entry.activities ?? [],
      evaluationType: entry.evaluationType ?? 'Sin evaluación',
      evaluationPercentage: entry.evaluationPercentage,
      evaluationInstrument: entry.evaluationInstrument ?? '',
    },
  ];
}

export function formatEvaluationCell(entry: PlanningWeekEntry): string {
  const classes = getNormalizedClasses(entry);
  if (classes.length === 1) {
    const cls = classes[0];
    if (cls.evaluationType === 'Sin evaluación' && !cls.evaluationInstrument) {
      return '';
    }
    return `${cls.label}: ${formatClassEvaluation(cls)}`;
  }

  return classes
    .map((cls) => `${cls.label}: ${formatClassEvaluation(cls)}`)
    .join('\n');
}

export function getAllActivitiesFromEntry(entry: PlanningWeekEntry): string[] {
  const classes = getNormalizedClasses(entry);
  return classes.flatMap((c) => c.activities);
}

export function buildDefaultClassesForWeek(
  weekNumber: number,
  totalHours: number,
  classesCount: number,
  defaultEvalType: EvaluationType = 'Sin evaluación'
): ClassSessionPlan[] {
  const count = Math.max(1, Math.min(6, classesCount));
  const baseHours = Math.max(1, Math.floor(totalHours / count));
  const remainder = Math.max(0, totalHours - baseHours * count);

  return Array.from({ length: count }, (_, idx) => ({
    id: `cls-${weekNumber}-${idx + 1}`,
    classNumber: idx + 1,
    label: `Clase ${idx + 1}`,
    hours: baseHours + (idx < remainder ? 1 : 0),
    activities: [],
    evaluationType: defaultEvalType,
    evaluationInstrument: defaultEvalType === 'Sin evaluación' ? '' : 'Lista de cotejo',
  }));
}

export function getSubjectsForLevel(gradeLevel: GradeLevelId): SubjectDefinition[] {
  return SUBJECTS.filter((s) => s.levels.includes(gradeLevel));
}

export function getSubjectById(id: SubjectId): SubjectDefinition {
  return SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];
}

export function isDifferentiatedSubject(id: SubjectId): boolean {
  return id === 'fd_1' || id === 'fd_2' || id === 'fd_3';
}

