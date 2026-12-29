import React, { useEffect, useState } from 'react';
import { Calendar, Check, Palmtree, Plus, Trash2, Users } from 'lucide-react';
import {
  AnnualPlanState,
  CourseSection,
  GradeLevelId,
  SchoolWeek,
  VacationConfig,
} from '../types/planning';
import {
  COURSE_SECTIONS,
  GRADE_LEVELS,
  formatCoursesLabel,
  getSuggestedHolidaysForYear,
  getWeekVacationLabel,
  materializeAndToggleVacationWeek,
} from '../utils/calendar';

interface CoursesCalendarTabProps {
  plan: AnnualPlanState;
  weeks: SchoolWeek[];
  onChangeYear: (year: number) => void;
  onChangeGrade: (grade: GradeLevelId) => void;
  onSelectGradeAndSections: (grade: GradeLevelId, sections: CourseSection[]) => void;
  onToggleSection: (section: CourseSection) => void;
  onSelectAllSections: (sections: CourseSection[]) => void;
  onUpdateVacations: (vacations: VacationConfig) => void;
}

const AVAILABLE_YEARS = [2025, 2026, 2027, 2028, 2029, 2030];

export const CoursesCalendarTab: React.FC<CoursesCalendarTabProps> = ({
  plan,
  weeks,
  onChangeYear,
  onChangeGrade,
  onSelectGradeAndSections,
  onToggleSection,
  onSelectAllSections,
  onUpdateVacations,
}) => {
  const { vacations } = plan;
  const suggested = getSuggestedHolidaysForYear(plan.year, weeks);

  const [vacStartWeek, setVacStartWeek] = useState<number>(suggested.winterStartWeek);
  const [vacEndWeek, setVacEndWeek] = useState<number>(
    Math.min(weeks.length, suggested.winterStartWeek + 1)
  );
  const [vacLabelInput, setVacLabelInput] = useState<string>('VACACIONES DE INVIERNO');

  useEffect(() => {
    setVacStartWeek(suggested.winterStartWeek);
    setVacEndWeek(Math.min(weeks.length, suggested.winterStartWeek + 1));
  }, [plan.year, weeks.length, suggested.winterStartWeek]);

  const getMergedCustomMap = (): Record<number, string> => {
    const merged: Record<number, string> = { ...vacations.customVacationWeeks };
    for (const w of weeks) {
      const lbl = getWeekVacationLabel(w.weekNumber, vacations);
      if (lbl && !merged[w.weekNumber]) {
        merged[w.weekNumber] = lbl;
      }
    }
    return merged;
  };

  const handleAssignVacationRange = () => {
    const from = Math.min(vacStartWeek, vacEndWeek);
    const to = Math.max(vacStartWeek, vacEndWeek);
    const label = vacLabelInput.trim() || 'VACACIONES / RECESO ESCOLAR';
    const nextMap = getMergedCustomMap();
    for (let w = from; w <= to; w++) {
      nextMap[w] = label;
    }
    onUpdateVacations({
      ...vacations,
      winterEnabled: false,
      fiestasPatriasEnabled: false,
      customVacationWeeks: nextMap,
    });
  };

  const handleApplySuggestedWinter = () => {
    const nextMap = getMergedCustomMap();
    for (let i = 0; i < suggested.winterWeeksCount; i++) {
      nextMap[suggested.winterStartWeek + i] = 'VACACIONES DE INVIERNO';
    }
    onUpdateVacations({
      ...vacations,
      winterEnabled: false,
      fiestasPatriasEnabled: false,
      customVacationWeeks: nextMap,
    });
  };

  const handleApplySuggestedFiestasPatrias = () => {
    const nextMap = getMergedCustomMap();
    nextMap[suggested.fiestasPatriasWeek] = 'RECESO FIESTAS PATRIAS';
    onUpdateVacations({
      ...vacations,
      winterEnabled: false,
      fiestasPatriasEnabled: false,
      customVacationWeeks: nextMap,
    });
  };

  const handleClearAllVacations = () => {
    onUpdateVacations({
      ...vacations,
      winterEnabled: false,
      fiestasPatriasEnabled: false,
      customVacationWeeks: {},
    });
  };

  const toggleSingleVacationWeek = (weekNumber: number) => {
    onUpdateVacations(materializeAndToggleVacationWeek(weekNumber, vacations, weeks));
  };

  const updateSingleVacationLabel = (weekNumber: number, label: string) => {
    const nextMap = getMergedCustomMap();
    nextMap[weekNumber] = label;
    onUpdateVacations({
      ...vacations,
      winterEnabled: false,
      fiestasPatriasEnabled: false,
      customVacationWeeks: nextMap,
    });
  };

  const vacationWeeksCount = weeks.filter((w) =>
    Boolean(getWeekVacationLabel(w.weekNumber, vacations))
  ).length;

  return (
    <div className="space-y-6">
      {/* Top 2-column configuration: Cursos (7° a IV° Medio + A,B,C,D) + Año y Vacaciones */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cursos y Niveles */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-800">
                <Users className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Selección de Nivel y Cursos (A, B, C, D)
                </h2>
                <p className="text-xs text-slate-500">
                  Niveles de 7° Básico a IV° Medio · Letras A, B, C y D desde 7° Básico a II° Medio y Media Superior
                </p>
              </div>
            </div>
          </div>

          {/* Nivel selector */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Nivel de Enseñanza (7° Básico a IV° Medio)
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {GRADE_LEVELS.map((lvl) => {
                const active = plan.gradeLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => onChangeGrade(lvl.id)}
                    className={`rounded-lg border px-2.5 py-2.5 text-center transition-colors whitespace-nowrap ${
                      active
                        ? 'border-red-800 bg-red-800 text-white font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{lvl.romanLabel}</div>
                    <div
                      className={`text-[10px] ${
                        active ? 'text-red-100' : 'text-slate-400'
                      }`}
                    >
                      {lvl.cycle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Letras A, B, C, D */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Cursos / Paralelos del Nivel ({formatCoursesLabel(plan.gradeLevel, plan.sections)})
              </label>
              <button
                type="button"
                onClick={() =>
                  onSelectAllSections(
                    plan.sections.length === 4 ? ['A'] : ['A', 'B', 'C', 'D']
                  )
                }
                className="text-xs font-medium text-red-800 hover:underline"
              >
                {plan.sections.length === 4 ? 'Dejar solo A' : 'Seleccionar A, B, C, D'}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {COURSE_SECTIONS.map((sec) => {
                const selected = plan.sections.includes(sec);
                const gradeLabel =
                  GRADE_LEVELS.find((g) => g.id === plan.gradeLevel)?.label ?? plan.gradeLevel;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onToggleSection(sec)}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left transition-colors ${
                      selected
                        ? 'border-red-800 bg-red-50/70 text-red-950 font-semibold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold">Curso {sec}</div>
                      <div className="text-[11px] text-slate-500">
                        {gradeLabel} {sec}
                      </div>
                    </div>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded border ${
                        selected
                          ? 'border-red-800 bg-red-800 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick matrix of 7° a IV° Medio A-D */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="mb-2 text-xs font-semibold text-slate-700">
              Acceso rápido a cursos (7° Básico a IV° Medio · A, B, C, D)
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {(['7B', '8B', '1M', '2M', '3M', '4M'] as GradeLevelId[]).map((gId) => {
                const label = GRADE_LEVELS.find((g) => g.id === gId)?.label ?? gId;
                return (
                  <div key={gId} className="space-y-1">
                    <div className="text-[11px] font-semibold text-slate-600">{label}</div>
                    <div className="flex gap-1">
                      {COURSE_SECTIONS.map((sec) => {
                        const isCurrent =
                          plan.gradeLevel === gId && plan.sections.includes(sec);
                        return (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => onSelectGradeAndSections(gId, [sec])}
                            className={`flex-1 rounded border py-1 text-xs font-semibold transition-colors ${
                              isCurrent
                                ? 'border-red-800 bg-red-800 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {sec}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Año Escolar y Vacaciones asignadas por el profesor */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-800">
                <Palmtree className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Año Escolar y Asignación de Vacaciones
                </h2>
                <p className="text-xs text-slate-500">
                  El docente asigna directamente sus semanas de vacaciones (calendario desde marzo hasta 1ª semana de diciembre)
                </p>
              </div>
            </div>
          </div>

          {/* Year selector */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Año Académico (Calendario Dinámico)
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {AVAILABLE_YEARS.map((yr) => {
                const active = plan.year === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => onChangeYear(yr)}
                    className={`rounded-lg border py-2 text-center text-sm font-bold tabular-nums transition-colors ${
                      active
                        ? 'border-red-800 bg-red-800 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Asignador directo de rango de vacaciones por el profesor */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="text-xs font-bold text-slate-900">
              Asignar Período de Vacaciones o Receso
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Desde semana
                </label>
                <select
                  value={vacStartWeek}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setVacStartWeek(val);
                    if (vacEndWeek < val) setVacEndWeek(val);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-red-700 focus:outline-none"
                >
                  {weeks.map((w) => (
                    <option key={w.weekNumber} value={w.weekNumber}>
                      Sem. {w.weekNumber} ({w.labelShort})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Hasta semana
                </label>
                <select
                  value={vacEndWeek}
                  onChange={(e) => setVacEndWeek(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-red-700 focus:outline-none"
                >
                  {weeks
                    .filter((w) => w.weekNumber >= vacStartWeek)
                    .map((w) => (
                      <option key={w.weekNumber} value={w.weekNumber}>
                        Sem. {w.weekNumber} ({w.labelShort})
                      </option>
                    ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Motivo / Etiqueta
                </label>
                <input
                  type="text"
                  value={vacLabelInput}
                  onChange={(e) => setVacLabelInput(e.target.value)}
                  placeholder="Ej: VACACIONES DE INVIERNO"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleApplySuggestedWinter}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                >
                  + Invierno sugerido (Sem. {suggested.winterStartWeek}–{suggested.winterStartWeek + 1})
                </button>
                <button
                  type="button"
                  onClick={handleApplySuggestedFiestasPatrias}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                >
                  + Fiestas Patrias (Sem. {suggested.fiestasPatriasWeek})
                </button>
                {vacationWeeksCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllVacations}
                    className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1 text-[11px] font-medium text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    Limpiar todo
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleAssignVacationRange}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-900 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Asignar vacaciones
              </button>
            </div>
          </div>

          <div className="text-xs text-slate-600 tabular-nums">
            Total asignado: <span className="font-bold text-red-800">{vacationWeeksCount}</span>{' '}
            {vacationWeeksCount === 1 ? 'semana de vacaciones' : 'semanas de vacaciones'} ·{' '}
            <span className="font-bold text-slate-900">{weeks.length - vacationWeeksCount}</span> semanas lectivas
            (hasta el {weeks[weeks.length - 1]?.labelLong})
          </div>
        </div>
      </div>

      {/* Interactive Full-Year Week Grid to toggle & edit any vacation week */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-red-800" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Calendario Escolar {plan.year} (Marzo a 1ª Semana de Diciembre)
              </h3>
              <p className="text-xs text-slate-500">
                El profesor puede asignar, editar el nombre o quitar vacaciones en cualquiera de las {weeks.length} semanas
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-600 tabular-nums">
            <span>{weeks.length - vacationWeeksCount} semanas lectivas</span>
            <span className="mx-2 text-slate-300">·</span>
            <span className="font-semibold text-red-800">
              {vacationWeeksCount} semanas de vacaciones/receso
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {weeks.map((wk) => {
            const vacLabel = getWeekVacationLabel(wk.weekNumber, vacations);
            return (
              <div
                key={wk.weekNumber}
                className={`rounded-lg border p-2.5 transition-colors ${
                  vacLabel
                    ? 'border-[#D98880] bg-[#F5D6D2] text-[#4A1515]'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold tabular-nums">Sem. {wk.weekNumber}</span>
                  <span className="text-[10px] font-medium opacity-75">{wk.monthName.slice(0, 3)}</span>
                </div>
                <div className="mt-0.5 font-mono text-[11px] tabular-nums">{wk.labelShort}</div>
                <div className="mt-2">
                  {vacLabel ? (
                    <div className="space-y-1">
                      <input
                        type="text"
                        value={vacLabel}
                        onChange={(e) => updateSingleVacationLabel(wk.weekNumber, e.target.value)}
                        className="w-full rounded border border-[#C06C64] bg-white/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#4A1515]"
                      />
                      <button
                        type="button"
                        onClick={() => toggleSingleVacationWeek(wk.weekNumber)}
                        className="text-[10px] font-semibold underline hover:text-red-950"
                      >
                        Quitar vacaciones
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleSingleVacationWeek(wk.weekNumber)}
                      className="text-[10px] font-medium text-slate-500 hover:text-red-800 hover:underline"
                    >
                      + Asignar vacaciones
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
