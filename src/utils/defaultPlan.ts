import {
  AnnualPlanState,
  CourseSection,
  GradeLevelId,
  PlanningWeekEntry,
  SubjectId,
} from '../types/planning';
import {
  buildDefaultClassesForWeek,
  generateSchoolYearWeeks,
  getDefaultVacationsForYear,
  getSubjectById,
  getWeekVacationLabel,
} from './calendar';
import { getCurriculumOAs } from '../data/curriculum';
import { getTaggedActivitiesForSubject } from '../data/activities';
import { getDefaultAttitudinalSelection } from '../data/attitudinalObjectives';

export function createSampleQuimica1MPlan(year = 2026): AnnualPlanState {
  const weeks = generateSchoolYearWeeks(year);
  const vacations = getDefaultVacationsForYear(year, weeks);
  const oas = getCurriculumOAs('quimica', '1M');
  const taggedActs = getTaggedActivitiesForSubject('quimica');

  const entries: Record<number, PlanningWeekEntry> = {};

  const teachingWeeks = weeks.filter(
    (w) => !getWeekVacationLabel(w.weekNumber, vacations)
  );
  const totalTeaching = teachingWeeks.length;

  teachingWeeks.forEach((wk, teachingWeekIdx) => {
    let unitNum: 1 | 2 | 3 | 4 = 1;
    if (teachingWeekIdx >= Math.floor(totalTeaching * 0.75)) unitNum = 4;
    else if (teachingWeekIdx >= Math.floor(totalTeaching * 0.5)) unitNum = 3;
    else if (teachingWeekIdx >= Math.floor(totalTeaching * 0.25)) unitNum = 2;

    const unitOas = oas.filter((o) => o.unit === unitNum);
    const primaryOa = unitOas[0] ?? oas[0];
    const unitActs = taggedActs.filter((a) => a.unit === unitNum);
    const pool = unitActs.length >= 2 ? unitActs : taggedActs;

    const act1 = pool[(teachingWeekIdx * 2) % pool.length]?.text ?? '';
    const act2 = pool[(teachingWeekIdx * 2 + 1) % pool.length]?.text ?? '';

    let c1Eval: PlanningWeekEntry['classes'][0]['evaluationType'] = 'Acumulativa';
    let c1Pct: number | undefined = undefined;
    let c1Inst = 'Lista de cotejo';

    let c2Eval: PlanningWeekEntry['classes'][0]['evaluationType'] = 'Sin evaluación';
    let c2Pct: number | undefined = undefined;
    let c2Inst = '';

    if (teachingWeekIdx % 9 === 4) {
      c2Eval = 'Acumulativa por Porcentaje';
      c2Pct = 15;
      c2Inst = 'Informe de laboratorio';
    } else if (teachingWeekIdx % 9 === 7) {
      c2Eval = 'Acumulativa por Porcentaje';
      c2Pct = 20;
      c2Inst = 'Guía de trabajo evaluada';
    } else if (teachingWeekIdx % 9 === 8) {
      c2Eval = 'Sumativa';
      c2Inst = 'Prueba escrita';
    } else {
      c2Eval = 'Acumulativa';
      c2Inst = 'Ticket de salida / Control breve';
    }

    const defAtt = getDefaultAttitudinalSelection('1M', 'quimica', unitNum, wk.weekNumber);

    entries[wk.weekNumber] = {
      weekNumber: wk.weekNumber,
      unitNumber: unitNum,
      hours: 2,
      oaIds: primaryOa ? [primaryOa.id] : [],
      oatIds: defAtt.oatIds,
      attitudinalIds: defAtt.attitudinalIds,
      classes: [
        {
          id: `cls-${wk.weekNumber}-1`,
          classNumber: 1,
          label: 'Clase 1',
          hours: 1,
          activities: act1 ? [act1] : [],
          evaluationType: c1Eval,
          evaluationPercentage: c1Pct,
          evaluationInstrument: c1Inst,
        },
        {
          id: `cls-${wk.weekNumber}-2`,
          classNumber: 2,
          label: 'Clase 2',
          hours: 1,
          activities: act2 ? [act2] : [],
          evaluationType: c2Eval,
          evaluationPercentage: c2Pct,
          evaluationInstrument: c2Inst,
        },
      ],
    };
  });

  return {
    year,
    gradeLevel: '1M',
    sections: ['A', 'B'],
    subjectId: 'quimica',
    teachers: 'Departamento de Ciencias',
    defaultHoursPerWeek: 2,
    classesPerWeek: 2,
    vacations,
    entries,
  };
}

export function createEmptyPlan(
  year: number,
  gradeLevel: GradeLevelId,
  sections: CourseSection[],
  subjectId: SubjectId,
  teachers = '',
  customHours?: number,
  customClassesPerWeek?: number
): AnnualPlanState {
  const weeks = generateSchoolYearWeeks(year);
  const vacations = getDefaultVacationsForYear(year, weeks);
  const subject = getSubjectById(subjectId);
  const hours = customHours ?? subject.defaultHours;
  const classesPerWeek = customClassesPerWeek ?? subject.defaultClassesPerWeek;

  const entries: Record<number, PlanningWeekEntry> = {};
  for (const wk of weeks) {
    entries[wk.weekNumber] = {
      weekNumber: wk.weekNumber,
      unitNumber: wk.semester === 1 ? 1 : 3,
      hours,
      oaIds: [],
      oatIds: [],
      attitudinalIds: [],
      classes: buildDefaultClassesForWeek(wk.weekNumber, hours, classesPerWeek),
    };
  }

  return {
    year,
    gradeLevel,
    sections,
    subjectId,
    teachers,
    defaultHoursPerWeek: hours,
    classesPerWeek,
    vacations,
    entries,
  };
}
