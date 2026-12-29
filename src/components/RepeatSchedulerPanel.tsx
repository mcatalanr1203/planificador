import React, { useEffect, useMemo, useState } from 'react';
import { CalendarRange, Check, Plus, Repeat, Search, X } from 'lucide-react';
import {
  ClassSessionPlan,
  EvaluationType,
  GradeLevelId,
  LearningObjective,
  PlanningWeekEntry,
  SchoolWeek,
  SubjectActivity,
  SubjectId,
  VacationConfig,
} from '../types/planning';
import {
  getAttitudinalPoolForLevel,
  getOatObjectives,
} from '../data/attitudinalObjectives';
import {
  EVALUATION_INSTRUMENTS,
  EVALUATION_PERCENTAGES,
  buildDefaultClassesForWeek,
  getWeekVacationLabel,
} from '../utils/calendar';

interface RepeatSchedulerPanelProps {
  weeks: SchoolWeek[];
  vacations: VacationConfig;
  gradeLevel: GradeLevelId;
  subjectId: SubjectId;
  oas: LearningObjective[];
  subjectActivities: SubjectActivity[];
  defaultHours: number;
  defaultClassesPerWeek: number;
  onApplyBlock: (updates: Record<number, PlanningWeekEntry>) => void;
  onClose?: () => void;
}

const EVAL_TYPES: EvaluationType[] = [
  'Sin evaluación',
  'Acumulativa',
  'Sumativa',
  'Acumulativa por Porcentaje',
];

export const RepeatSchedulerPanel: React.FC<RepeatSchedulerPanelProps> = ({
  weeks,
  vacations,
  gradeLevel,
  subjectId,
  oas,
  subjectActivities,
  defaultHours,
  defaultClassesPerWeek,
  onApplyBlock,
  onClose,
}) => {
  const nonVacationWeeks = useMemo(
    () => weeks.filter((w) => !getWeekVacationLabel(w.weekNumber, vacations)),
    [weeks, vacations]
  );

  const [unitNumber, setUnitNumber] = useState<number>(1);
  const [showAllOas, setShowAllOas] = useState<boolean>(false);
  const [selectedOaIds, setSelectedOaIds] = useState<string[]>(oas[0] ? [oas[0].id] : []);
  const [selectedOatIds, setSelectedOatIds] = useState<string[]>([]);
  const [selectedAttitudinalIds, setSelectedAttitudinalIds] = useState<string[]>([]);
  const [startWeek, setStartWeek] = useState<number>(nonVacationWeeks[0]?.weekNumber ?? 1);
  const [repeatWeekly, setRepeatWeekly] = useState<boolean>(true);
  const [endWeek, setEndWeek] = useState<number>(
    nonVacationWeeks[Math.min(3, nonVacationWeeks.length - 1)]?.weekNumber ?? 4
  );
  const [skipVacations, setSkipVacations] = useState<boolean>(true);

  useEffect(() => {
    const firstValid = nonVacationWeeks[0]?.weekNumber ?? 1;
    const maxWeek = weeks[weeks.length - 1]?.weekNumber ?? 40;
    setStartWeek((prev) => (prev >= 1 && prev <= maxWeek ? prev : firstValid));
    setEndWeek((prev) => (prev >= 1 && prev <= maxWeek ? prev : Math.min(maxWeek, firstValid + 3)));
  }, [weeks, nonVacationWeeks]);

  const allOats = useMemo(() => getOatObjectives(), []);
  const levelAttitudinals = useMemo(
    () => getAttitudinalPoolForLevel(gradeLevel, subjectId),
    [gradeLevel, subjectId]
  );

  const [hours, setHours] = useState<number>(defaultHours);
  const [classesCount, setClassesCount] = useState<number>(defaultClassesPerWeek);
  const [classTemplates, setClassTemplates] = useState<ClassSessionPlan[]>(() =>
    buildDefaultClassesForWeek(0, defaultHours, defaultClassesPerWeek, 'Acumulativa')
  );
  const [activeClassIdx, setActiveClassIdx] = useState<number>(0);

  const [topicFilter, setTopicFilter] = useState<'all' | 1 | 2 | 3 | 4>(1);
  const [activitySearch, setActivitySearch] = useState<string>('');
  const [customActivity, setCustomActivity] = useState<string>('');
  const [evalApplicationMode, setEvalApplicationMode] = useState<'last' | 'all'>('all');

  const unitOas = useMemo(() => {
    if (showAllOas) return oas;
    const filtered = oas.filter((o) => o.unit === unitNumber);
    return filtered.length > 0 ? filtered : oas;
  }, [oas, unitNumber, showAllOas]);

  const filteredActivities = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    return subjectActivities.filter((a) => {
      if (topicFilter !== 'all' && a.unit !== topicFilter) return false;
      if (q && !a.text.toLowerCase().includes(q) && !a.topic.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activitySearch, subjectActivities, topicFilter]);

  const targetWeeks = useMemo(() => {
    const effectiveEnd = repeatWeekly ? Math.max(startWeek, endWeek) : startWeek;
    return weeks.filter((w) => {
      if (w.weekNumber < startWeek || w.weekNumber > effectiveEnd) return false;
      if (skipVacations && getWeekVacationLabel(w.weekNumber, vacations)) return false;
      return true;
    });
  }, [weeks, startWeek, endWeek, repeatWeekly, skipVacations, vacations]);

  const handleHoursOrClassesChange = (nextHours: number, nextClassesCount: number) => {
    setHours(nextHours);
    setClassesCount(nextClassesCount);
    setClassTemplates((prev) => {
      const base = buildDefaultClassesForWeek(0, nextHours, nextClassesCount, 'Acumulativa');
      return base.map((b, i) =>
        prev[i]
          ? {
              ...prev[i],
              hours: b.hours,
              classNumber: i + 1,
              label: `Clase ${i + 1}`,
            }
          : b
      );
    });
    setActiveClassIdx((idx) => Math.min(idx, Math.max(0, nextClassesCount - 1)));
  };

  const currentClass = classTemplates[activeClassIdx] ?? classTemplates[0];

  const updateCurrentClass = (updater: (c: ClassSessionPlan) => ClassSessionPlan) => {
    setClassTemplates((prev) => prev.map((c, i) => (i === activeClassIdx ? updater(c) : c)));
  };

  const toggleOa = (id: string) => {
    setSelectedOaIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleOat = (id: string) => {
    setSelectedOatIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAttitudinal = (id: string) => {
    setSelectedAttitudinalIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleActivity = (actText: string) => {
    updateCurrentClass((c) => ({
      ...c,
      activities: c.activities.includes(actText)
        ? c.activities.filter((x) => x !== actText)
        : [...c.activities, actText],
    }));
  };

  const addCustomActivity = () => {
    const clean = customActivity.trim();
    if (!clean) return;
    updateCurrentClass((c) => ({
      ...c,
      activities: c.activities.includes(clean) ? c.activities : [...c.activities, clean],
    }));
    setCustomActivity('');
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (targetWeeks.length === 0) return;

    const updates: Record<number, PlanningWeekEntry> = {};
    targetWeeks.forEach((wk, idx) => {
      const isLast = idx === targetWeeks.length - 1;
      const applyEvalHere = evalApplicationMode === 'all' || isLast;

      const weekClasses: ClassSessionPlan[] = classTemplates.map((tpl, cIdx) => {
        const evalType: EvaluationType = applyEvalHere ? tpl.evaluationType : 'Sin evaluación';
        return {
          ...tpl,
          id: `cls-${wk.weekNumber}-${cIdx + 1}`,
          evaluationType: evalType,
          evaluationPercentage:
            evalType === 'Acumulativa por Porcentaje'
              ? tpl.evaluationPercentage ?? 10
              : undefined,
          evaluationInstrument:
            evalType === 'Sin evaluación' ? '' : tpl.evaluationInstrument,
        };
      });

      updates[wk.weekNumber] = {
        weekNumber: wk.weekNumber,
        unitNumber,
        hours: weekClasses.reduce((s, c) => s + c.hours, 0),
        oaIds: selectedOaIds,
        oatIds: selectedOatIds,
        attitudinalIds: selectedAttitudinalIds,
        classes: weekClasses,
      };
    });

    onApplyBlock(updates);
    if (onClose) onClose();
  };

  return (
    <form
      onSubmit={handleApply}
      className="rounded-xl border border-slate-200 bg-white p-5 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-800">
            <Repeat className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Programador de Fechas, Clases y Repetición Semanal
            </h3>
            <p className="text-xs text-slate-500">
              Programe OAs, horas semanales, actividades por tema y tipo de evaluación por clase repitiendo cada 1 semana
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar programador"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Step 1: Unidad, Horas, Clases/sem, Fechas y Repetición */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">Unidad N°</label>
          <select
            value={unitNumber}
            onChange={(e) => {
              const u = Number(e.target.value);
              setUnitNumber(u);
              if (u >= 1 && u <= 4) setTopicFilter(u as 1 | 2 | 3 | 4);
              const firstOa = oas.find((o) => o.unit === u);
              if (firstOa) setSelectedOaIds([firstOa.id]);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-red-700 focus:outline-none"
          >
            <option value={1}>Unidad 1</option>
            <option value={2}>Unidad 2</option>
            <option value={3}>Unidad 3</option>
            <option value={4}>Unidad 4</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">Horas / Sem.</label>
          <input
            type="number"
            min={1}
            max={20}
            value={hours}
            onChange={(e) =>
              handleHoursOrClassesChange(Math.max(1, Number(e.target.value) || 1), classesCount)
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">Clases / Sem.</label>
          <select
            value={classesCount}
            onChange={(e) => handleHoursOrClassesChange(hours, Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'clase' : 'clases'}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="mb-1 block text-xs font-semibold text-slate-700">Semana de inicio</label>
          <select
            value={startWeek}
            onChange={(e) => {
              const s = Number(e.target.value);
              setStartWeek(s);
              if (endWeek < s) setEndWeek(s);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
          >
            {weeks.map((w) => {
              const vac = getWeekVacationLabel(w.weekNumber, vacations);
              return (
                <option key={w.weekNumber} value={w.weekNumber} disabled={Boolean(vac)}>
                  Sem. {w.weekNumber} ({w.labelShort}) {vac ? `— ${vac}` : ''}
                </option>
              );
            })}
          </select>
        </div>

        <div className="md:col-span-3">
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">Repetir hasta:</label>
            <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-red-800">
              <input
                type="checkbox"
                checked={repeatWeekly}
                onChange={(e) => setRepeatWeekly(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-red-700 focus:ring-red-700"
              />
              Cada 1 sem.
            </label>
          </div>
          <select
            disabled={!repeatWeekly}
            value={endWeek}
            onChange={(e) => setEndWeek(Number(e.target.value))}
            className={`w-full rounded-lg border px-2.5 py-2 text-xs tabular-nums focus:outline-none ${
              repeatWeekly
                ? 'border-slate-300 bg-white text-slate-900 focus:border-red-700'
                : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
            }`}
          >
            {weeks
              .filter((w) => w.weekNumber >= startWeek)
              .map((w) => {
                const vac = getWeekVacationLabel(w.weekNumber, vacations);
                return (
                  <option key={w.weekNumber} value={w.weekNumber}>
                    Sem. {w.weekNumber} ({w.labelShort}) {vac ? `— ${vac}` : ''}
                  </option>
                );
              })}
          </select>
        </div>
      </div>

      {/* Skip vacations strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 px-3.5 py-2 text-xs">
        <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700">
          <input
            type="checkbox"
            checked={skipVacations}
            onChange={(e) => setSkipVacations(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-red-700 focus:ring-red-700"
          />
          Saltar semanas de vacaciones y recesos automáticamente
        </label>
        <div className="flex items-center gap-2 font-medium text-slate-800 tabular-nums">
          <CalendarRange className="h-3.5 w-3.5 text-red-700" />
          <span>
            {targetWeeks.length} {targetWeeks.length === 1 ? 'semana' : 'semanas'} · {targetWeeks.length * hours} hrs totales
          </span>
        </div>
      </div>

      {/* Step 2: OAs + Clases (Actividades por Tema & Evaluación por Clase) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* OAs */}
        <div className="lg:col-span-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-700">
              Objetivos de Aprendizaje MINEDUC ({selectedOaIds.length} sel.)
            </label>
            <button
              type="button"
              onClick={() => setShowAllOas((v) => !v)}
              className="text-[11px] font-semibold text-red-800 hover:underline"
            >
              {showAllOas ? `Solo Unidad ${unitNumber}` : `Ver todos (${oas.length})`}
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
            {unitOas.map((oa) => {
              const checked = selectedOaIds.includes(oa.id);
              return (
                <label
                  key={oa.id}
                  className={`flex cursor-pointer items-start gap-2.5 px-3 py-2 text-xs transition-colors ${
                    checked ? 'bg-red-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOa(oa.id)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-red-700 focus:ring-red-700"
                  />
                  <div>
                    <span className="font-bold text-slate-900">
                      {oa.code} (U{oa.unit}):{' '}
                    </span>
                    <span className="text-slate-700">{oa.description}</span>
                  </div>
                </label>
              );
            })}
          </div>

          {/* OAT (OT) y Actitudinales rápidos para el bloque repetido */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-1">
            <div>
              <div className="mb-1 text-[11px] font-semibold text-slate-700">
                OAT / OT ({selectedOatIds.length} sel.)
              </div>
              <div className="max-h-28 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
                {allOats.map((oat) => {
                  const checked = selectedOatIds.includes(oat.id);
                  return (
                    <label
                      key={oat.id}
                      className={`flex cursor-pointer items-start gap-1.5 px-2 py-1 text-[11px] ${
                        checked ? 'bg-emerald-50/70 font-medium' : 'hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOat(oat.id)}
                        className="mt-0.5 h-3 w-3 rounded border-slate-300 text-emerald-700"
                      />
                      <span className="truncate" title={oat.description}>
                        <strong>{oat.code}:</strong> {oat.description}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="mb-1 text-[11px] font-semibold text-slate-700">
                Actitudinales ({selectedAttitudinalIds.length} sel.)
              </div>
              <div className="max-h-28 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
                {levelAttitudinals.map((att) => {
                  const checked = selectedAttitudinalIds.includes(att.id);
                  return (
                    <label
                      key={att.id}
                      className={`flex cursor-pointer items-start gap-1.5 px-2 py-1 text-[11px] ${
                        checked ? 'bg-blue-50/70 font-medium' : 'hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAttitudinal(att.id)}
                        className="mt-0.5 h-3 w-3 rounded border-slate-300 text-blue-700"
                      />
                      <span className="truncate" title={att.description}>
                        <strong>{att.code}:</strong> {att.description}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Clases de la semana: selector de Clase 1, Clase 2... + Actividades por Tema + Evaluación por Clase */}
        <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {classTemplates.map((cls, idx) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setActiveClassIdx(idx)}
                  className={`rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
                    idx === activeClassIdx
                      ? 'border-red-800 bg-red-800 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cls.label} ({cls.hours}h)
                </button>
              ))}
            </div>

            <select
              value={evalApplicationMode}
              onChange={(e) => setEvalApplicationMode(e.target.value as 'last' | 'all')}
              className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-700 focus:border-red-700 focus:outline-none"
              title="Cuándo aplicar las evaluaciones en el bloque repetido"
            >
              <option value="all">Evaluar en todas las semanas</option>
              <option value="last">Evaluar solo en última semana</option>
            </select>
          </div>

          {currentClass && (
            <>
              {/* Evaluación de la clase */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Evaluación {currentClass.label}
                  </label>
                  <select
                    value={currentClass.evaluationType}
                    onChange={(e) =>
                      updateCurrentClass((c) => ({
                        ...c,
                        evaluationType: e.target.value as EvaluationType,
                        evaluationPercentage:
                          e.target.value === 'Acumulativa por Porcentaje'
                            ? c.evaluationPercentage ?? 15
                            : undefined,
                        evaluationInstrument:
                          e.target.value === 'Sin evaluación'
                            ? ''
                            : c.evaluationInstrument || 'Lista de cotejo',
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                  >
                    {EVAL_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Casilla 5% en 5% */}
                <div className="sm:col-span-3">
                  <label
                    className={`mb-1 block text-[11px] font-semibold ${
                      currentClass.evaluationType === 'Acumulativa por Porcentaje'
                        ? 'text-red-800'
                        : 'text-slate-400'
                    }`}
                  >
                    Porcentaje (5%)
                  </label>
                  <select
                    disabled={currentClass.evaluationType !== 'Acumulativa por Porcentaje'}
                    value={currentClass.evaluationPercentage ?? 15}
                    onChange={(e) =>
                      updateCurrentClass((c) => ({
                        ...c,
                        evaluationPercentage: Number(e.target.value),
                      }))
                    }
                    className={`w-full rounded-lg border px-2.5 py-1.5 text-xs tabular-nums focus:outline-none ${
                      currentClass.evaluationType === 'Acumulativa por Porcentaje'
                        ? 'border-red-400 bg-white font-semibold text-red-900 focus:border-red-700'
                        : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                    }`}
                  >
                    {EVALUATION_PERCENTAGES.map((pct) => (
                      <option key={pct} value={pct}>
                        {pct}%
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-5">
                  <label
                    className={`mb-1 block text-[11px] font-semibold ${
                      currentClass.evaluationType === 'Sin evaluación'
                        ? 'text-slate-400'
                        : 'text-slate-700'
                    }`}
                  >
                    Instrumento {currentClass.label}
                  </label>
                  <select
                    disabled={currentClass.evaluationType === 'Sin evaluación'}
                    value={
                      EVALUATION_INSTRUMENTS.includes(currentClass.evaluationInstrument)
                        ? currentClass.evaluationInstrument
                        : EVALUATION_INSTRUMENTS[0]
                    }
                    onChange={(e) =>
                      updateCurrentClass((c) => ({
                        ...c,
                        evaluationInstrument: e.target.value,
                      }))
                    }
                    className={`w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none ${
                      currentClass.evaluationType === 'Sin evaluación'
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                        : 'border-slate-300 bg-white text-slate-900 focus:border-red-700'
                    }`}
                  >
                    {EVALUATION_INSTRUMENTS.map((inst) => (
                      <option key={inst} value={inst}>
                        {inst}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Actividades filtradas por Tema */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Actividades {currentClass.label} ({currentClass.activities.length} sel.)
                  </span>
                  <div className="flex items-center gap-1 rounded bg-slate-200/70 p-0.5 text-[11px]">
                    {([1, 2, 3, 4] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setTopicFilter(u)}
                        className={`rounded px-2 py-0.5 font-medium ${
                          topicFilter === u ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                        }`}
                      >
                        Tema U{u}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setTopicFilter('all')}
                      className={`rounded px-2 py-0.5 font-medium ${
                        topicFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Todas ({subjectActivities.length})
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={activitySearch}
                    onChange={(e) => setActivitySearch(e.target.value)}
                    placeholder="Filtrar actividades del tema..."
                    className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                  />
                </div>

                <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
                  {filteredActivities.map((act, idx) => {
                    const checked = currentClass.activities.includes(act.text);
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => toggleActivity(act.text)}
                        className={`flex w-full items-start gap-2 px-3 py-1.5 text-left text-xs ${
                          checked
                            ? 'bg-red-50/70 font-medium text-slate-900'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? 'border-red-700 bg-red-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="h-2.5 w-2.5" />}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums w-5 shrink-0 mt-0.5">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="flex-1">{act.text}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customActivity}
                    onChange={(e) => setCustomActivity(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomActivity();
                      }
                    }}
                    placeholder={`O escriba actividad propia para ${currentClass.label}...`}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs focus:border-red-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCustomActivity}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3 w-3" />
                    Agregar
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={targetWeeks.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-900 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Repeat className="h-3.5 w-3.5" />
          Aplicar a {targetWeeks.length} {targetWeeks.length === 1 ? 'semana' : 'semanas'}
        </button>
      </div>
    </form>
  );
};
