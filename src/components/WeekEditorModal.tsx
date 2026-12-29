import React, { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Search, Trash2, X } from 'lucide-react';
import {
  ClassSessionPlan,
  EvaluationType,
  GradeLevelId,
  LearningObjective,
  PlanningColumnConfig,
  PlanningWeekEntry,
  SchoolWeek,
  SubjectActivity,
  SubjectId,
} from '../types/planning';
import {
  getAttitudinalPoolForLevel,
  getOatObjectives,
} from '../data/attitudinalObjectives';
import {
  EVALUATION_INSTRUMENTS,
  EVALUATION_PERCENTAGES,
  buildSchoolWeekFromDates,
  getNormalizedClasses,
} from '../utils/calendar';

export interface WeekSavePayload {
  entry: PlanningWeekEntry;
  startDate: string;
  endDate: string;
  cascadeDates: boolean;
  resetDateOverride: boolean;
  customUnitTitle?: string;
}

interface WeekEditorModalProps {
  week: SchoolWeek;
  officialWeek?: { startDate: string; endDate: string };
  gradeLevel: GradeLevelId;
  subjectId: SubjectId;
  isDateCustomized?: boolean;
  customUnitName?: string;
  entry: PlanningWeekEntry;
  oas: LearningObjective[];
  subjectActivities: SubjectActivity[];
  extraColumns?: PlanningColumnConfig[];
  onSave: (payload: WeekSavePayload) => void;
  onClose: () => void;
}

const EVAL_TYPES: EvaluationType[] = [
  'Sin evaluación',
  'Acumulativa',
  'Sumativa',
  'Acumulativa por Porcentaje',
];

export const WeekEditorModal: React.FC<WeekEditorModalProps> = ({
  week,
  officialWeek,
  gradeLevel,
  subjectId,
  isDateCustomized = false,
  customUnitName = '',
  entry,
  oas,
  subjectActivities,
  extraColumns = [],
  onSave,
  onClose,
}) => {
  const [unitNumber, setUnitNumber] = useState<number>(entry.unitNumber);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);
  const [customUnitTitle, setCustomUnitTitle] = useState<string>(customUnitName);
  const [startDate, setStartDate] = useState<string>(week.startDate);
  const [endDate, setEndDate] = useState<string>(week.endDate);
  const [cascadeDates, setCascadeDates] = useState<boolean>(false);
  const [resetDateOverride, setResetDateOverride] = useState<boolean>(false);

  const [oaFilterUnit, setOaFilterUnit] = useState<'all' | number>('all');
  const [oaIds, setOaIds] = useState<string[]>(entry.oaIds);
  const [customOaText, setCustomOaText] = useState<string>(entry.customOaText ?? '');
  const [oatIds, setOatIds] = useState<string[]>(entry.oatIds ?? []);
  const [attitudinalIds, setAttitudinalIds] = useState<string[]>(entry.attitudinalIds ?? []);
  const [customOatText, setCustomOatText] = useState<string>(entry.customOatText ?? '');
  const [oatSearch, setOatSearch] = useState<string>('');
  const [customColumns, setCustomColumns] = useState<Record<string, string>>(
    entry.customColumns ?? {}
  );

  const [classes, setClasses] = useState<ClassSessionPlan[]>(() => getNormalizedClasses(entry));
  const [activeClassIdx, setActiveClassIdx] = useState<number>(0);

  const [topicFilter, setTopicFilter] = useState<'all' | 1 | 2 | 3 | 4>(
    (entry.unitNumber >= 1 && entry.unitNumber <= 4 ? entry.unitNumber : 1) as 1 | 2 | 3 | 4
  );
  const [activitySearch, setActivitySearch] = useState<string>('');
  const [customActivity, setCustomActivity] = useState<string>('');

  const allOats = useMemo(() => getOatObjectives(), []);
  const levelAttitudinals = useMemo(
    () => getAttitudinalPoolForLevel(gradeLevel, subjectId),
    [gradeLevel, subjectId]
  );
  const filteredOats = useMemo(() => {
    const q = oatSearch.trim().toLowerCase();
    if (!q) return allOats;
    return allOats.filter(
      (o) =>
        o.code.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.groupLabel.toLowerCase().includes(q)
    );
  }, [allOats, oatSearch]);

  const previewWeek = useMemo(
    () => buildSchoolWeekFromDates(week.weekNumber, startDate, endDate, week),
    [week, startDate, endDate]
  );

  const visibleOas = useMemo(() => {
    if (oaFilterUnit === 'all') return oas;
    return oas.filter((o) => o.unit === oaFilterUnit);
  }, [oas, oaFilterUnit]);

  const filteredActivities = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    return subjectActivities.filter((a) => {
      if (topicFilter !== 'all' && a.unit !== topicFilter) return false;
      if (q && !a.text.toLowerCase().includes(q) && !a.topic.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activitySearch, subjectActivities, topicFilter]);

  const currentClass = classes[activeClassIdx] ?? classes[0];
  const totalHours = classes.reduce((sum, c) => sum + (Number(c.hours) || 1), 0);

  const updateCurrentClass = (updater: (c: ClassSessionPlan) => ClassSessionPlan) => {
    setClasses((prev) => prev.map((c, idx) => (idx === activeClassIdx ? updater(c) : c)));
  };

  const addClassSession = () => {
    const nextNum = classes.length + 1;
    const newCls: ClassSessionPlan = {
      id: `cls-${week.weekNumber}-${Date.now()}`,
      classNumber: nextNum,
      label: `Clase ${nextNum}`,
      hours: 1,
      activities: [],
      evaluationType: 'Sin evaluación',
      evaluationInstrument: '',
    };
    setClasses((prev) => [...prev, newCls]);
    setActiveClassIdx(classes.length);
  };

  const removeClassSession = (idx: number) => {
    if (classes.length <= 1) return;
    setClasses((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((c, i) => ({
          ...c,
          classNumber: i + 1,
          label: `Clase ${i + 1}`,
        }))
    );
    setActiveClassIdx((prevIdx) => Math.max(0, Math.min(prevIdx, classes.length - 2)));
  };

  const toggleOa = (id: string) => {
    const willSelect = !oaIds.includes(id);
    setOaIds((prev) => (willSelect ? [...prev, id] : prev.filter((x) => x !== id)));
    const found = oas.find((o) => o.id === id);
    if (found && willSelect && found.unit >= 1 && found.unit <= 4) {
      setUnitNumber(found.unit);
      setTopicFilter(found.unit as 1 | 2 | 3 | 4);
    }
  };

  const toggleOat = (id: string) => {
    setOatIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAttitudinal = (id: string) => {
    setAttitudinalIds((prev) =>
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedClasses = classes.map((c, idx) => ({
      ...c,
      classNumber: idx + 1,
      label: `Clase ${idx + 1}`,
      hours: Math.max(1, Number(c.hours) || 1),
      evaluationPercentage:
        c.evaluationType === 'Acumulativa por Porcentaje'
          ? c.evaluationPercentage ?? 10
          : undefined,
      evaluationInstrument:
        c.evaluationType === 'Sin evaluación' ? '' : c.evaluationInstrument.trim(),
    }));

    onSave({
      entry: {
        weekNumber: week.weekNumber,
        unitNumber,
        hours: cleanedClasses.reduce((s, c) => s + c.hours, 0),
        oaIds,
        oatIds,
        attitudinalIds,
        customOaText: customOaText.trim() || undefined,
        customOatText: customOatText.trim() || undefined,
        customColumns: Object.keys(customColumns).length > 0 ? customColumns : undefined,
        classes: cleanedClasses,
      },
      startDate,
      endDate,
      cascadeDates,
      resetDateOverride,
      customUnitTitle: customUnitTitle.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="week-editor-title"
    >
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="week-editor-title" className="text-lg font-bold text-slate-900">
              Editar Semana {week.weekNumber} · {previewWeek.labelLong}
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              Semestre {previewWeek.semester} · {previewWeek.monthName} · {totalHours} horas totales en {classes.length}{' '}
              {classes.length === 1 ? 'clase' : 'clases'}
              {(isDateCustomized || startDate !== week.startDate || endDate !== week.endDate) &&
                ' · Fecha adaptada'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Cerrar editor de semana"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Modificar Fechas y Nombre Adaptado de la Unidad */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-900">
                Fechas de la Semana y Unidad Adaptada
              </div>
              {(isDateCustomized ||
                (officialWeek &&
                  (startDate !== officialWeek.startDate ||
                    endDate !== officialWeek.endDate))) && (
                <button
                  type="button"
                  onClick={() => {
                    setResetDateOverride(true);
                    if (officialWeek) {
                      setStartDate(officialWeek.startDate);
                      setEndDate(officialWeek.endDate);
                    }
                    setCascadeDates(false);
                  }}
                  className="text-[11px] font-semibold text-red-800 hover:underline"
                >
                  Restaurar fechas oficiales del calendario
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end">
              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Fecha de Inicio
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setResetDateOverride(false);
                    setStartDate(e.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Fecha de Término
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setResetDateOverride(false);
                    setEndDate(e.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-6">
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Nombre Adaptado de la Unidad {unitNumber} (Opcional)
                </label>
                <input
                  type="text"
                  value={customUnitTitle}
                  onChange={(e) => setCustomUnitTitle(e.target.value)}
                  placeholder={`Ej: Unidad ${unitNumber} — Nombre personalizado para la planificación...`}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                />
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] text-slate-700">
              <input
                type="checkbox"
                checked={cascadeDates}
                onChange={(e) => setCascadeDates(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-red-700 focus:ring-red-700"
              />
              <span>
                Correr proporcionalmente las fechas de las semanas siguientes al guardar
              </span>
            </label>
          </div>

          {/* Unidad + OAs MINEDUC */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-slate-800">Unidad N°:</label>
                <select
                  value={unitNumber}
                  onChange={(e) => {
                    const u = Number(e.target.value);
                    setUnitNumber(u);
                    if (u >= 1 && u <= 4) setTopicFilter(u as 1 | 2 | 3 | 4);
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
                >
                  <option value={1}>Unidad 1</option>
                  <option value={2}>Unidad 2</option>
                  <option value={3}>Unidad 3</option>
                  <option value={4}>Unidad 4</option>
                </select>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setOaFilterUnit('all')}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    oaFilterUnit === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Todos ({oas.length})
                </button>
                {[1, 2, 3, 4].map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setOaFilterUnit(u)}
                    className={`rounded-md px-2.5 py-1 font-medium ${
                      oaFilterUnit === u ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    U{u}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-44 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
              {visibleOas.map((oa) => {
                const selected = oaIds.includes(oa.id);
                return (
                  <label
                    key={oa.id}
                    className={`flex cursor-pointer items-start gap-3 px-3.5 py-2 text-xs transition-colors ${
                      selected ? 'bg-red-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleOa(oa.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-red-700 focus:ring-red-700"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 font-semibold text-slate-800">
                        <span>{oa.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-normal text-slate-500">Unidad {oa.unit}</span>
                        {oa.prioritized && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-red-700">Priorizado MINEDUC</span>
                          </>
                        )}
                      </div>
                      <p className="mt-0.5 leading-relaxed text-slate-600">{oa.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <input
              type="text"
              value={customOaText}
              onChange={(e) => setCustomOaText(e.target.value)}
              placeholder="Objetivo complementario o indicador específico (opcional)..."
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-red-700 focus:outline-none"
            />
          </div>

          {/* OAT (OT) y Objetivos Actitudinales MINEDUC */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-900">
                  Objetivos Transversales (OAT / OT) y Actitudinales MINEDUC
                </h3>
                <p className="text-[11px] text-slate-500">
                  Integrados directamente en la semana, Vista Previa UTP y exportación Word / PDF
                </p>
              </div>
              <span className="text-[11px] font-semibold text-slate-700 tabular-nums">
                {oatIds.length} OT · {attitudinalIds.length} Actitudinales
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* OAT / OT */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-bold text-slate-800">
                    Objetivos de Aprendizaje Transversales (OAT 01 – OAT 25)
                  </label>
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={oatSearch}
                    onChange={(e) => setOatSearch(e.target.value)}
                    placeholder="Buscar OAT por código o dimensión..."
                    className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-2.5 py-1 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                  />
                </div>
                <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
                  {filteredOats.map((oat) => {
                    const checked = oatIds.includes(oat.id);
                    return (
                      <label
                        key={oat.id}
                        className={`flex cursor-pointer items-start gap-2.5 px-3 py-1.5 text-xs transition-colors ${
                          checked ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOat(oat.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-900">
                            {oat.code}
                          </div>
                          <p className="text-[11px] leading-snug text-slate-700">
                            {oat.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Actitudinales / Siglo XXI / NEE */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-bold text-slate-800">
                    Objetivos Actitudinales ({gradeLevel === '3M' || gradeLevel === '4M' ? 'Habilidades Siglo XXI' : 'OA A – OA H'} + NEE)
                  </label>
                </div>
                <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
                  {levelAttitudinals.map((att) => {
                    const checked = attitudinalIds.includes(att.id);
                    return (
                      <label
                        key={att.id}
                        className={`flex cursor-pointer items-start gap-2.5 px-3 py-1.5 text-xs transition-colors ${
                          checked ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAttitudinal(att.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-900">
                            {att.code} ·{' '}
                            <span className="font-normal text-slate-500">
                              {att.group === 'NEE'
                                ? 'Ed. Diferencial NEE'
                                : att.group === '3M_4M'
                                ? 'Siglo XXI'
                                : 'Actitudinal'}
                            </span>
                          </div>
                          <p className="text-[11px] leading-snug text-slate-700">
                            {att.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <input
              type="text"
              value={customOatText}
              onChange={(e) => setCustomOatText(e.target.value)}
              placeholder="OAT o actitud contextualizada adicional (opcional)..."
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-red-700 focus:outline-none"
            />
          </div>

          {/* Clases de la Semana: Tabs + Configuración por clase */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {classes.map((cls, idx) => {
                  const isActive = idx === activeClassIdx;
                  return (
                    <div key={cls.id} className="inline-flex items-center">
                      <button
                        type="button"
                        onClick={() => setActiveClassIdx(idx)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isActive
                            ? 'border-red-800 bg-red-800 text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {cls.label} ({cls.hours}h)
                        {cls.evaluationType !== 'Sin evaluación' && ' · Eval'}
                      </button>
                      {classes.length > 1 && isActive && (
                        <button
                          type="button"
                          onClick={() => removeClassSession(idx)}
                          className="ml-1 rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-700"
                          title="Eliminar esta clase"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={addClassSession}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar Clase
              </button>
            </div>

            {currentClass && (
              <div className="space-y-4">
                {/* Horas y Evaluación por Clase */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Horas {currentClass.label}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={currentClass.hours}
                      onChange={(e) =>
                        updateCurrentClass((c) => ({
                          ...c,
                          hours: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Tipo de Evaluación ({currentClass.label})
                    </label>
                    <select
                      value={currentClass.evaluationType}
                      onChange={(e) =>
                        updateCurrentClass((c) => ({
                          ...c,
                          evaluationType: e.target.value as EvaluationType,
                          evaluationPercentage:
                            e.target.value === 'Acumulativa por Porcentaje'
                              ? c.evaluationPercentage ?? 10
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

                  {/* Conditional 5% increment box */}
                  <div className="sm:col-span-2">
                    <label
                      className={`mb-1 block text-xs font-semibold ${
                        currentClass.evaluationType === 'Acumulativa por Porcentaje'
                          ? 'text-red-800'
                          : 'text-slate-400'
                      }`}
                    >
                      Porcentaje (5%)
                    </label>
                    <select
                      disabled={currentClass.evaluationType !== 'Acumulativa por Porcentaje'}
                      value={currentClass.evaluationPercentage ?? 10}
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

                  <div className="sm:col-span-4">
                    <label
                      className={`mb-1 block text-xs font-semibold ${
                        currentClass.evaluationType === 'Sin evaluación'
                          ? 'text-slate-400'
                          : 'text-slate-700'
                      }`}
                    >
                      Instrumento ({currentClass.label})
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

                {/* Actividades de la clase filtradas por Tema */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-800">
                      Actividades para {currentClass.label} ({currentClass.activities.length} seleccionadas)
                    </label>

                    <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-0.5 text-[11px]">
                      {([1, 2, 3, 4] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setTopicFilter(u)}
                          className={`rounded-md px-2 py-0.5 font-medium ${
                            topicFilter === u
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Tema U{u}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setTopicFilter('all')}
                        className={`rounded-md px-2 py-0.5 font-medium ${
                          topicFilter === 'all'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Todas ({subjectActivities.length})
                      </button>
                    </div>
                  </div>

                  {currentClass.activities.length > 0 && (
                    <div className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1">
                      {currentClass.activities.map((act, i) => (
                        <div
                          key={i}
                          className="flex items-start justify-between gap-2 text-xs text-slate-800"
                        >
                          <span>- {act}</span>
                          <button
                            type="button"
                            onClick={() => toggleActivity(act)}
                            className="shrink-0 text-slate-400 hover:text-red-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={activitySearch}
                      onChange={(e) => setActivitySearch(e.target.value)}
                      placeholder="Buscar actividad relacionada al tema o en toda la asignatura..."
                      className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                    />
                  </div>

                  <div className="max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
                    {filteredActivities.map((act, index) => {
                      const checked = currentClass.activities.includes(act.text);
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => toggleActivity(act.text)}
                          className={`flex w-full items-start gap-2.5 px-3 py-2 text-left text-xs transition-colors ${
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
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <div className="flex-1">
                            <div>{act.text}</div>
                            <div className="text-[10px] text-slate-400">{act.topic}</div>
                          </div>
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
                      placeholder={`Agregar actividad propia para ${currentClass.label}...`}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addCustomActivity}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Agregar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Extra Custom Columns from Uploaded Planning Model */}
          {extraColumns.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="text-xs font-bold text-slate-900">
                Campos Adicionales del Modelo Activo
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {extraColumns.map((col) => (
                  <div key={col.id}>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {col.header}
                    </label>
                    <textarea
                      rows={2}
                      value={customColumns[col.mappedField] ?? ''}
                      onChange={(e) =>
                        setCustomColumns((prev) => ({
                          ...prev,
                          [col.mappedField]: e.target.value,
                        }))
                      }
                      placeholder={`Completar ${col.header.toLowerCase()}...`}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="rounded-lg bg-red-800 px-5 py-2 text-xs font-semibold text-white hover:bg-red-900 whitespace-nowrap shrink-0"
          >
            Guardar Semana {week.weekNumber}
          </button>
        </div>
      </div>
    </div>
  );
};
