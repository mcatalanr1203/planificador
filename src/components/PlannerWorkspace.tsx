import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Calendar,
  Check,
  Copy,
  CopyCheck,
  Download,
  Edit3,
  FileText,
  GitBranch,
  GripVertical,
  Palmtree,
  Plus,
  Redo2,
  Repeat,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  Undo2,
  UserPlus,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import {
  AnnualPlanState,
  ClassSessionPlan,
  CurricularTeacherEntry,
  EvaluationType,
  LearningObjective,
  PlanningTemplateModel,
  PlanningWeekEntry,
  SchoolWeek,
  SubjectActivity,
  SubjectModificationOverride,
  VacationConfig,
} from '../types/planning';
import {
  getAttitudinalObjectiveById,
  getAttitudinalPoolForLevel,
  getOatObjectives,
} from '../data/attitudinalObjectives';
import {
  EVALUATION_INSTRUMENTS,
  EVALUATION_PERCENTAGES,
  buildDefaultClassesForWeek,
  generateSchoolYearWeeks,
  getNormalizedClasses,
  getSuggestedHolidaysForYear,
  getWeekVacationLabel,
  materializeAndToggleVacationWeek,
} from '../utils/calendar';
import { formatOaUnitTag, formatUnitSpan } from '../utils/exportGanttDoc';
import { getEffectiveTemplate } from '../utils/templateUtils';
import { RepeatSchedulerPanel } from './RepeatSchedulerPanel';
import { WeekEditorModal, WeekSavePayload } from './WeekEditorModal';

interface PlannerWorkspaceProps {
  plan: AnnualPlanState;
  weeks: SchoolWeek[];
  oas: LearningObjective[];
  subjectActivities: SubjectActivity[];
  template?: PlanningTemplateModel;
  subjectName: string;
  overrideKey?: string;
  subjectOverride?: SubjectModificationOverride;
  onUpdateSubjectOverride?: (
    key: string,
    override: SubjectModificationOverride | null
  ) => void;
  directorName?: string;
  utpHeadName?: string;
  teachersDirectory?: CurricularTeacherEntry[];
  onAddTeacherToDirectory?: (teacher: {
    name: string;
    role: 'Docente' | 'Educadora Diferencial' | 'Equipo de Apoyo';
    specialty?: string;
  }) => void;
  onUpdatePlanMeta: (updater: (prev: AnnualPlanState) => AnnualPlanState) => void;
  onUpdateEntry: (weekNumber: number, entry: PlanningWeekEntry) => void;
  onApplyBatch: (updates: Record<number, PlanningWeekEntry>) => void;
  onClearWeek: (weekNumber: number) => void;
  onUpdateVacations: (vacations: VacationConfig) => void;
  onUpdateWeekDates: (
    weekNumber: number,
    startDate: string,
    endDate: string,
    cascadeFollowing?: boolean,
    resetOverride?: boolean
  ) => void;
  onResetAllWeekDates: () => void;
  onAutoDistribute?: () => void;
  autoDistributeFlash?: string | null;
  onOpenLocalNodes?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onOpenDuplicate?: () => void;
  onSwapWeeks?: (weekA: number, weekB: number) => void;
}

const EVAL_TYPES: EvaluationType[] = [
  'Sin evaluación',
  'Acumulativa',
  'Sumativa',
  'Acumulativa por Porcentaje',
];

export const PlannerWorkspace: React.FC<PlannerWorkspaceProps> = ({
  plan,
  weeks,
  oas,
  subjectActivities,
  template,
  subjectName,
  overrideKey,
  subjectOverride,
  onUpdateSubjectOverride,
  directorName = '',
  utpHeadName = '',
  teachersDirectory = [],
  onAddTeacherToDirectory,
  onUpdatePlanMeta,
  onUpdateEntry,
  onApplyBatch,
  onClearWeek,
  onUpdateVacations,
  onUpdateWeekDates,
  onResetAllWeekDates,
  onAutoDistribute,
  autoDistributeFlash,
  onOpenLocalNodes,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  onOpenDuplicate,
  onSwapWeeks,
}) => {
  const tpl = getEffectiveTemplate(template);
  const isCustomTemplate = tpl.id !== 'default-lba';
  const extraColumns = useMemo(
    () =>
      tpl.columns.filter(
        (c) =>
          c.visible &&
          (c.mappedField === 'custom_1' || c.mappedField === 'custom_2')
      ),
    [tpl.columns]
  );
  const headerForField = (
    field: 'week' | 'hours' | 'oa' | 'activities' | 'evaluation',
    fallback: string
  ) => {
    if (!isCustomTemplate) return fallback;
    return tpl.columns.find((c) => c.mappedField === field)?.header || fallback;
  };

  const [showScheduler, setShowScheduler] = useState<boolean>(false);
  const [showOaCatalog, setShowOaCatalog] = useState<boolean>(false);
  const [showVacationAssigner, setShowVacationAssigner] = useState<boolean>(false);
  const [showAdaptedPanel, setShowAdaptedPanel] = useState<boolean>(false);
  const [inlineDateEditing, setInlineDateEditing] = useState<boolean>(false);
  const [editingWeek, setEditingWeek] = useState<SchoolWeek | null>(null);
  const [repeatSourceWeek, setRepeatSourceWeek] = useState<SchoolWeek | null>(null);

  useEffect(() => {
    if (!repeatSourceWeek) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRepeatSourceWeek(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [repeatSourceWeek]);
  const [repeatTargetEndWeek, setRepeatTargetEndWeek] = useState<number>(
    weeks[weeks.length - 1]?.weekNumber ?? 40
  );
  const [semesterFilter, setSemesterFilter] = useState<'all' | 1 | 2>('all');
  const [unitFilter, setUnitFilter] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [rowStatusFilter, setRowStatusFilter] = useState<
    'all' | 'eval' | 'sumativa' | 'sin_oa' | 'vacaciones'
  >('all');
  const [weekSearch, setWeekSearch] = useState<string>('');
  const [draggedWeekNumber, setDraggedWeekNumber] = useState<number | null>(null);
  const [dragOverWeekNumber, setDragOverWeekNumber] = useState<number | null>(null);
  const [quickCustomActByWeek, setQuickCustomActByWeek] = useState<Record<number, string>>({});
  const [targetClassIdxByWeek, setTargetClassIdxByWeek] = useState<Record<number, number>>({});
  const [newTeacherInput, setNewTeacherInput] = useState<string>('');
  const [showNewTeacherBox, setShowNewTeacherBox] = useState<boolean>(false);

  // Collapsible OA / OAT / Actitudinales Explorer tabs & custom OA creator
  const [catalogTab, setCatalogTab] = useState<'oas' | 'oat' | 'act'>('oas');
  const [newCatalogOaCode, setNewCatalogOaCode] = useState<string>('');
  const [newCatalogOaUnit, setNewCatalogOaUnit] = useState<number>(1);
  const [newCatalogOaDesc, setNewCatalogOaDesc] = useState<string>('');

  const suggestedHolidays = useMemo(
    () => getSuggestedHolidaysForYear(plan.year, weeks),
    [plan.year, weeks]
  );
  const [vacStart, setVacStart] = useState<number>(suggestedHolidays.winterStartWeek);
  const [vacEnd, setVacEnd] = useState<number>(
    Math.min(weeks.length, suggestedHolidays.winterStartWeek + 1)
  );
  const [vacLabel, setVacLabel] = useState<string>('VACACIONES DE INVIERNO');

  useEffect(() => {
    setVacStart(suggestedHolidays.winterStartWeek);
    setVacEnd(Math.min(weeks.length, suggestedHolidays.winterStartWeek + 1));
    setRepeatTargetEndWeek(weeks[weeks.length - 1]?.weekNumber ?? 40);
  }, [plan.year, weeks.length, suggestedHolidays.winterStartWeek]);

  const allOats = useMemo(() => getOatObjectives(), []);
  const levelAttPool = useMemo(
    () => getAttitudinalPoolForLevel(plan.gradeLevel, plan.subjectId),
    [plan.gradeLevel, plan.subjectId]
  );
  const baseWeekMap = useMemo(() => {
    const map: Record<number, { startDate: string; endDate: string }> = {};
    for (const bw of generateSchoolYearWeeks(plan.year)) {
      map[bw.weekNumber] = { startDate: bw.startDate, endDate: bw.endDate };
    }
    return map;
  }, [plan.year]);

  const customDatesCount = Object.keys(plan.customWeekDates ?? {}).length;
  const isAdaptedPlan = Boolean(
    plan.adaptedPlanTitle?.trim() ||
      plan.adaptedPlanNotes?.trim() ||
      customDatesCount > 0 ||
      Object.values(plan.customUnitNames ?? {}).some((v) => Boolean(v?.trim()))
  );

  const handleAssignVacationRange = () => {
    const from = Math.min(vacStart, vacEnd);
    const to = Math.max(vacStart, vacEnd);
    const label = vacLabel.trim() || 'VACACIONES / RECESO ESCOLAR';
    const nextMap: Record<number, string> = { ...plan.vacations.customVacationWeeks };
    for (const w of weeks) {
      const existingLbl = getWeekVacationLabel(w.weekNumber, plan.vacations);
      if (existingLbl && !nextMap[w.weekNumber]) {
        nextMap[w.weekNumber] = existingLbl;
      }
    }
    for (let w = from; w <= to; w++) {
      nextMap[w] = label;
    }
    onUpdateVacations({
      ...plan.vacations,
      winterEnabled: false,
      fiestasPatriasEnabled: false,
      customVacationWeeks: nextMap,
    });
    setShowVacationAssigner(false);
  };

  const activeWeekNumbers = useMemo(
    () =>
      weeks
        .filter((w) => !getWeekVacationLabel(w.weekNumber, plan.vacations))
        .map((w) => w.weekNumber),
    [weeks, plan.vacations]
  );

  const visibleWeeks = useMemo(() => {
    const q = weekSearch.trim().toLowerCase();
    return weeks.filter((w) => {
      if (semesterFilter !== 'all' && w.semester !== semesterFilter) return false;
      const vacLabel = getWeekVacationLabel(w.weekNumber, plan.vacations);
      if (rowStatusFilter === 'vacaciones') return Boolean(vacLabel);

      const entry = plan.entries[w.weekNumber];
      if (unitFilter !== 'all') {
        if (vacLabel || (entry?.unitNumber ?? (w.semester === 1 ? 1 : 3)) !== unitFilter) {
          return false;
        }
      }
      if (rowStatusFilter !== 'all') {
        if (vacLabel) return false;
        const classes = entry ? getNormalizedClasses(entry) : [];
        if (rowStatusFilter === 'eval') {
          if (!classes.some((c) => c.evaluationType !== 'Sin evaluación')) return false;
        } else if (rowStatusFilter === 'sumativa') {
          if (!classes.some((c) => c.evaluationType === 'Sumativa')) return false;
        } else if (rowStatusFilter === 'sin_oa') {
          if ((entry?.oaIds.length ?? 0) > 0 || entry?.customOaText?.trim()) return false;
        }
      }
      if (q) {
        if (vacLabel) return vacLabel.toLowerCase().includes(q) || `semana ${w.weekNumber}`.includes(q);
        const oaCodes = (entry?.oaIds ?? [])
          .map((id) => {
            const found = oas.find((o) => o.id === id);
            return found ? `${found.code} ${found.description}` : id;
          })
          .join(' ');
        const actsText = entry
          ? getNormalizedClasses(entry)
              .map((c) => `${c.activities.join(' ')} ${c.evaluationType} ${c.evaluationInstrument ?? ''}`)
              .join(' ')
          : '';
        const unitLabel = `unidad ${entry?.unitNumber ?? 1} u${entry?.unitNumber ?? 1}`;
        const hay = `semana ${w.weekNumber} ${w.labelShort} ${unitLabel} ${oaCodes} ${entry?.customOaText ?? ''} ${actsText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [weeks, semesterFilter, unitFilter, rowStatusFilter, weekSearch, plan.vacations, plan.entries, oas]);

  const hasActiveFilters =
    unitFilter !== 'all' || rowStatusFilter !== 'all' || weekSearch.trim().length > 0;

  const stats = useMemo(() => {
    let plannedWeeks = 0;
    let totalHours = 0;
    let sumPercent = 0;
    let evalCount = 0;

    for (const wk of weeks) {
      if (getWeekVacationLabel(wk.weekNumber, plan.vacations)) continue;
      const entry = plan.entries[wk.weekNumber];
      if (!entry) continue;
      const classes = getNormalizedClasses(entry);
      const hasContent =
        entry.oaIds.length > 0 ||
        (entry.oatIds?.length ?? 0) > 0 ||
        (entry.attitudinalIds?.length ?? 0) > 0 ||
        Boolean(entry.customOaText?.trim()) ||
        Boolean(entry.customOatText?.trim()) ||
        classes.some((c) => c.activities.length > 0);
      if (hasContent) {
        plannedWeeks += 1;
        totalHours += entry.hours;
      }
      for (const c of classes) {
        if (c.evaluationType !== 'Sin evaluación') {
          evalCount += 1;
        }
        if (c.evaluationType === 'Acumulativa por Porcentaje' && c.evaluationPercentage) {
          sumPercent += c.evaluationPercentage;
        }
      }
    }
    return { plannedWeeks, totalHours, sumPercent, evalCount };
  }, [weeks, plan.entries, plan.vacations]);

  const ensureEntryForWeek = (wk: SchoolWeek): PlanningWeekEntry => {
    return (
      plan.entries[wk.weekNumber] ?? {
        weekNumber: wk.weekNumber,
        unitNumber: wk.semester === 1 ? 1 : 3,
        hours: plan.defaultHoursPerWeek,
        oaIds: [],
        classes: buildDefaultClassesForWeek(
          wk.weekNumber,
          plan.defaultHoursPerWeek,
          plan.classesPerWeek
        ),
      }
    );
  };

  const handleQuickAddOa = (wk: SchoolWeek, oaId: string) => {
    if (!oaId) return;
    const entry = ensureEntryForWeek(wk);
    if (entry.oaIds.includes(oaId)) return;
    const oaObj = oas.find((o) => o.id === oaId);
    const classes = getNormalizedClasses(entry);
    onUpdateEntry(wk.weekNumber, {
      ...entry,
      unitNumber:
        entry.oaIds.length === 0 && oaObj && oaObj.unit >= 1 && oaObj.unit <= 4
          ? oaObj.unit
          : entry.unitNumber,
      oaIds: [...entry.oaIds, oaId],
      classes,
    });
  };

  const handleQuickRemoveOa = (wk: SchoolWeek, oaId: string) => {
    const entry = ensureEntryForWeek(wk);
    const classes = getNormalizedClasses(entry);
    onUpdateEntry(wk.weekNumber, {
      ...entry,
      oaIds: entry.oaIds.filter((id) => id !== oaId),
      classes,
    });
  };

  const handleQuickAddOat = (wk: SchoolWeek, oatId: string) => {
    if (!oatId) return;
    const entry = ensureEntryForWeek(wk);
    const current = entry.oatIds ?? [];
    if (current.includes(oatId)) return;
    const classes = getNormalizedClasses(entry);
    onUpdateEntry(wk.weekNumber, {
      ...entry,
      oatIds: [...current, oatId],
      classes,
    });
  };

  const handleQuickRemoveOat = (wk: SchoolWeek, oatId: string) => {
    const entry = ensureEntryForWeek(wk);
    const classes = getNormalizedClasses(entry);
    onUpdateEntry(wk.weekNumber, {
      ...entry,
      oatIds: (entry.oatIds ?? []).filter((id) => id !== oatId),
      classes,
    });
  };

  const handleQuickAddAttitudinal = (wk: SchoolWeek, attId: string) => {
    if (!attId) return;
    const entry = ensureEntryForWeek(wk);
    const current = entry.attitudinalIds ?? [];
    if (current.includes(attId)) return;
    const classes = getNormalizedClasses(entry);
    onUpdateEntry(wk.weekNumber, {
      ...entry,
      attitudinalIds: [...current, attId],
      classes,
    });
  };

  const handleQuickRemoveAttitudinal = (wk: SchoolWeek, attId: string) => {
    const entry = ensureEntryForWeek(wk);
    const classes = getNormalizedClasses(entry);
    onUpdateEntry(wk.weekNumber, {
      ...entry,
      attitudinalIds: (entry.attitudinalIds ?? []).filter((id) => id !== attId),
      classes,
    });
  };

  const handleQuickAddActivity = (wk: SchoolWeek, text: string, targetClassIdx = 0) => {
    const clean = text.trim();
    if (!clean) return;
    const entry = ensureEntryForWeek(wk);
    const classes = getNormalizedClasses(entry);
    const safeIdx = Math.max(0, Math.min(targetClassIdx, classes.length - 1));
    if (classes.length === 0) return;
    const nextClasses = classes.map((c, idx) =>
      idx === safeIdx
        ? {
            ...c,
            activities: c.activities.includes(clean)
              ? c.activities
              : [...c.activities, clean],
          }
        : c
    );
    onUpdateEntry(wk.weekNumber, {
      ...entry,
      classes: nextClasses,
    });
  };

  const scaleClassesToTotalHours = (
    classes: ClassSessionPlan[],
    nextTotalHours: number
  ): ClassSessionPlan[] => {
    if (classes.length === 0) return classes;
    if (classes.length === 1) {
      return [{ ...classes[0], hours: nextTotalHours }];
    }
    const base = Math.max(1, Math.floor(nextTotalHours / classes.length));
    let rem = Math.max(0, nextTotalHours - base * classes.length);
    return classes.map((c) => {
      const extra = rem > 0 ? 1 : 0;
      if (rem > 0) rem -= 1;
      return {
        ...c,
        hours: Math.max(1, base + extra),
      };
    });
  };

  const handleEditCatalogOa = (oaId: string, patch: Partial<LearningObjective>) => {
    if (!overrideKey || !onUpdateSubjectOverride) return;
    const nextList = oas.map((o) => (o.id === oaId ? { ...o, ...patch } : o));
    onUpdateSubjectOverride(overrideKey, {
      ...(subjectOverride ?? {}),
      editedOas: nextList,
    });
  };

  const handleDeleteCatalogOa = (oaId: string) => {
    if (!overrideKey || !onUpdateSubjectOverride || oas.length <= 1) return;
    const nextList = oas.filter((o) => o.id !== oaId);
    onUpdateSubjectOverride(overrideKey, {
      ...(subjectOverride ?? {}),
      editedOas: nextList,
    });
  };

  const handleAddCatalogOa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideKey || !onUpdateSubjectOverride) return;
    const cleanCode = newCatalogOaCode.trim();
    const cleanDesc = newCatalogOaDesc.trim();
    if (!cleanCode || !cleanDesc) return;
    const created: LearningObjective = {
      id: `custom-oa-${Date.now()}`,
      code: cleanCode,
      unit: newCatalogOaUnit,
      unitName: plan.customUnitNames?.[newCatalogOaUnit] || getDefaultUnitName(newCatalogOaUnit),
      description: cleanDesc,
      prioritized: true,
    };
    onUpdateSubjectOverride(overrideKey, {
      ...(subjectOverride ?? {}),
      editedOas: [...oas, created],
    });
    setNewCatalogOaCode('');
    setNewCatalogOaDesc('');
  };

  const handleRotateOatAndAttAcrossWeeks = (mode: 'oat' | 'act') => {
    const activeWeeks = weeks.filter(
      (w) => !getWeekVacationLabel(w.weekNumber, plan.vacations)
    );
    if (activeWeeks.length === 0) return;
    const updates: Record<number, PlanningWeekEntry> = {};
    activeWeeks.forEach((wk, idx) => {
      const entry = ensureEntryForWeek(wk);
      const classes = getNormalizedClasses(entry);
      if (mode === 'oat') {
        const oatObj = allOats[idx % allOats.length];
        if (!oatObj) return;
        const current = entry.oatIds ?? [];
        updates[wk.weekNumber] = {
          ...entry,
          classes,
          oatIds: current.includes(oatObj.id) ? current : [...current, oatObj.id],
        };
      } else {
        const attObj = levelAttPool[idx % levelAttPool.length];
        if (!attObj) return;
        const current = entry.attitudinalIds ?? [];
        updates[wk.weekNumber] = {
          ...entry,
          classes,
          attitudinalIds: current.includes(attObj.id) ? current : [...current, attObj.id],
        };
      }
    });
    onApplyBatch(updates);
  };

  const handleQuickRemoveActivity = (wk: SchoolWeek, classIdx: number, actIdx: number) => {
    const entry = ensureEntryForWeek(wk);
    const classes = getNormalizedClasses(entry);
    const nextClasses = classes.map((c, idx) =>
      idx === classIdx
        ? {
            ...c,
            activities: c.activities.filter((_, j) => j !== actIdx),
          }
        : c
    );
    onUpdateEntry(wk.weekNumber, {
      ...entry,
      classes: nextClasses,
    });
  };

  const handleQuickUpdateClassEval = (
    wk: SchoolWeek,
    classIdx: number,
    patch: Partial<{
      evaluationType: EvaluationType;
      evaluationPercentage: number;
      evaluationInstrument: string;
    }>
  ) => {
    const entry = ensureEntryForWeek(wk);
    const classes = getNormalizedClasses(entry);
    const nextClasses = classes.map((c, idx) => {
      if (idx !== classIdx) return c;
      const nextType = patch.evaluationType ?? c.evaluationType;
      return {
        ...c,
        evaluationType: nextType,
        evaluationPercentage:
          nextType === 'Acumulativa por Porcentaje'
            ? patch.evaluationPercentage ?? c.evaluationPercentage ?? 10
            : undefined,
        evaluationInstrument:
          nextType === 'Sin evaluación'
            ? ''
            : patch.evaluationInstrument ?? (c.evaluationInstrument || 'Lista de cotejo'),
      };
    });
    onUpdateEntry(wk.weekNumber, {
      ...entry,
      classes: nextClasses,
    });
  };

  const handleRepeatRowForward = () => {
    if (!repeatSourceWeek) return;
    const sourceEntry = plan.entries[repeatSourceWeek.weekNumber];
    if (!sourceEntry) return;

    const updates: Record<number, PlanningWeekEntry> = {};
    const sourceClasses = getNormalizedClasses(sourceEntry);

    for (const wk of weeks) {
      if (wk.weekNumber <= repeatSourceWeek.weekNumber || wk.weekNumber > repeatTargetEndWeek) {
        continue;
      }
      if (getWeekVacationLabel(wk.weekNumber, plan.vacations)) continue;
      updates[wk.weekNumber] = {
        ...sourceEntry,
        weekNumber: wk.weekNumber,
        classes: sourceClasses.map((c, idx) => ({
          ...c,
          id: `cls-${wk.weekNumber}-${idx + 1}`,
        })),
      };
    }
    onApplyBatch(updates);
    setRepeatSourceWeek(null);
  };

  const handleModalSave = (payload: WeekSavePayload) => {
    onUpdateEntry(payload.entry.weekNumber, payload.entry);

    if (
      payload.resetDateOverride ||
      payload.startDate !== editingWeek?.startDate ||
      payload.endDate !== editingWeek?.endDate ||
      payload.cascadeDates
    ) {
      onUpdateWeekDates(
        payload.entry.weekNumber,
        payload.startDate,
        payload.endDate,
        payload.cascadeDates,
        payload.resetDateOverride
      );
    }

    if (payload.customUnitTitle !== undefined) {
      onUpdatePlanMeta((prev) => {
        const nextNames = { ...(prev.customUnitNames ?? {}) };
        if (payload.customUnitTitle) {
          nextNames[payload.entry.unitNumber] = payload.customUnitTitle;
        } else {
          delete nextNames[payload.entry.unitNumber];
        }
        return {
          ...prev,
          customUnitNames: nextNames,
        };
      });
    }

    setEditingWeek(null);
  };

  const getDefaultUnitName = (unitNum: number) =>
    oas.find((o) =>
      o.units?.length ? o.units[0] === unitNum : o.unit === unitNum
    )?.unitName ??
    oas.find((o) => o.units?.includes(unitNum))?.unitName ??
    `Unidad ${unitNum}`;

  const handlePickTeacherFromDirectory = (name: string) => {
    if (!name) return;
    onUpdatePlanMeta((prev) => {
      const current = prev.teachers.trim();
      if (!current) return { ...prev, teachers: name };
      const existingList = current.split(/[,/]/).map((s) => s.trim());
      if (existingList.includes(name)) return prev;
      return { ...prev, teachers: `${current} / ${name}` };
    });
  };

  const handleAddInlineTeacher = () => {
    const clean = newTeacherInput.trim();
    if (!clean) return;
    onAddTeacherToDirectory?.({
      name: clean,
      role: 'Docente',
      specialty: subjectName,
    });
    handlePickTeacherFromDirectory(clean);
    setNewTeacherInput('');
    setShowNewTeacherBox(false);
  };

  return (
    <div className="space-y-4">
      {/* Real-time Teacher Sync & Direct Adapted Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Users className="h-4 w-4 text-red-800 shrink-0" />
            <span>Docente(s) en Planificación:</span>
          </div>

          <input
            type="text"
            value={plan.teachers}
            onChange={(e) =>
              onUpdatePlanMeta((prev) => ({ ...prev, teachers: e.target.value }))
            }
            placeholder="Nombre del docente (se actualiza en tiempo real)..."
            className="w-60 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-red-700 focus:outline-none"
          />

          {teachersDirectory.length > 0 && (
            <select
              value=""
              onChange={(e) => handlePickTeacherFromDirectory(e.target.value)}
              className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 focus:border-red-700 focus:outline-none"
            >
              <option value="">+ Elegir del equipo docente...</option>
              {teachersDirectory.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name} ({t.role})
                </option>
              ))}
            </select>
          )}

          {onAddTeacherToDirectory && (
            <button
              type="button"
              onClick={() => setShowNewTeacherBox((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <UserPlus className="h-3.5 w-3.5 text-red-800" />
              Nuevo docente
            </button>
          )}

          {isAdaptedPlan && (
            <span className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              Planificación Adaptada Activa
            </span>
          )}
        </div>

        {/* Immediate Live Exports */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              const { exportPlanificacionDocx } = await import('../utils/exportPlanDoc');
              await exportPlanificacionDocx(
                plan,
                weeks,
                oas,
                tpl,
                subjectName,
                directorName,
                utpHeadName
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <FileText className="h-3.5 w-3.5 text-red-800" />
            Exportar Word ({isAdaptedPlan ? 'Adaptada' : 'UTP'})
          </button>
          <button
            type="button"
            onClick={async () => {
              const { exportPlanificacionPdf } = await import('../utils/exportPlanDoc');
              await exportPlanificacionPdf(
                plan,
                weeks,
                oas,
                tpl,
                subjectName,
                directorName,
                utpHeadName
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-900 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar PDF ({isAdaptedPlan ? 'Adaptada' : 'UTP'})
          </button>
        </div>
      </div>

      {showNewTeacherBox && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
          <span className="font-semibold text-slate-700">Agregar docente y asignar al plan:</span>
          <input
            type="text"
            value={newTeacherInput}
            onChange={(e) => setNewTeacherInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddInlineTeacher();
              }
            }}
            placeholder="Nombre completo del docente..."
            className="w-64 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddInlineTeacher}
            className="rounded-lg bg-red-800 px-3 py-1 text-xs font-semibold text-white hover:bg-red-900"
          >
            Agregar
          </button>
          <button
            type="button"
            onClick={() => setShowNewTeacherBox(false)}
            className="text-xs text-slate-500 hover:text-slate-800"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Summary & Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums">
          <div>
            <span className="font-semibold text-slate-900">{oas.length}</span> OAs MINEDUC
          </div>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <div>
            <span className="font-semibold text-slate-900">{stats.plannedWeeks}</span> semanas planificadas
          </div>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <div>
            <span className="font-semibold text-slate-900">{stats.totalHours}</span> horas pedagógicas
          </div>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <div>
            <span className="font-semibold text-slate-900">{stats.evalCount}</span> evaluaciones por clase
          </div>
          {stats.sumPercent > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <div>
                Acumulativa por %:{' '}
                <span className="font-semibold text-red-800">{stats.sumPercent}%</span>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSemesterFilter('all')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                semesterFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Año Completo
            </button>
            <button
              type="button"
              onClick={() => setSemesterFilter(1)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                semesterFilter === 1
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1° Semestre
            </button>
            <button
              type="button"
              onClick={() => setSemesterFilter(2)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                semesterFilter === 2
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2° Semestre
            </button>
          </div>

          <button
            type="button"
            onClick={() => setInlineDateEditing((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              inlineDateEditing
                ? 'border-red-800 bg-red-800 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            {inlineDateEditing ? 'Ocultar Fechas en Línea' : 'Modificar Fechas'}
          </button>

          <button
            type="button"
            onClick={() => setShowAdaptedPanel((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showAdaptedPanel
                ? 'border-slate-800 bg-slate-900 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Adaptar Unidades / Título
          </button>

          <button
            type="button"
            onClick={() => setShowOaCatalog((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showOaCatalog
                ? 'border-slate-800 bg-slate-900 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            OA / OAT / Act. ({oas.length})
          </button>

          <button
            type="button"
            onClick={() => setShowVacationAssigner((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showVacationAssigner
                ? 'border-[#C06C64] bg-[#F5D6D2] text-[#4A1515]'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Palmtree className="h-3.5 w-3.5" />
            Vacaciones
          </button>

          {onAutoDistribute && (
            <button
              type="button"
              onClick={onAutoDistribute}
              title="Distribuye equitativamente todos los OAs (si hay >6 OAs, el 6°/7° OA inicia en octubre) y actividades por clase, saltando vacaciones"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                autoDistributeFlash
                  ? 'border border-emerald-700 bg-emerald-50 text-emerald-800'
                  : 'bg-red-800 text-white hover:bg-red-900'
              }`}
            >
              {autoDistributeFlash ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Wand2 className="h-3.5 w-3.5" />
              )}
              {autoDistributeFlash
                ? 'Distribución equitativa lista'
                : 'Distribución Equitativa OAs'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowScheduler((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showScheduler
                ? 'border-red-800 bg-red-50 text-red-900'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Repeat className="h-3.5 w-3.5" />
            Repetir
          </button>

          {onOpenDuplicate && (
            <button
              type="button"
              onClick={onOpenDuplicate}
              title="Duplicar esta planificación hacia otro curso, docente o año"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Copy className="h-3.5 w-3.5" />
              Duplicar
            </button>
          )}

          {(onUndo || onRedo) && (
            <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden shrink-0">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                title="Deshacer último cambio (Ctrl+Z)"
                aria-label="Deshacer"
                className="px-2 py-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-white transition-colors"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <div className="h-4 w-px bg-slate-200" />
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                title="Rehacer cambio (Ctrl+Y)"
                aria-label="Rehacer"
                className="px-2 py-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-white transition-colors"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {onOpenLocalNodes && (
            <button
              type="button"
              onClick={onOpenLocalNodes}
              title="Abrir los nodos de pensamiento básico local (100% offline) para razonar y llenar planificación y análisis DAEM"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-red-800 hover:text-red-900 transition-colors whitespace-nowrap shrink-0"
            >
              <GitBranch className="h-3.5 w-3.5 text-red-800" />
              Nodos Locales
            </button>
          )}
        </div>
      </div>

      {/* Adapted Planning & Unit Customization Panel */}
      {showAdaptedPanel && (
        <div className="rounded-xl border border-slate-300 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Personalizar Planificación Adaptada (Título, Nombres de Unidades y Fechas)
              </h3>
              <p className="text-xs text-slate-500">
                Todos los cambios se reflejan en tiempo real en Vista Previa UTP, Carta Gantt y exportación Word / PDF
              </p>
            </div>
            <div className="flex items-center gap-2">
              {customDatesCount > 0 && (
                <button
                  type="button"
                  onClick={onResetAllWeekDates}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  Restaurar {customDatesCount} fecha(s)
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowAdaptedPanel(false)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cerrar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Título del Documento Adaptado
              </label>
              <input
                type="text"
                value={plan.adaptedPlanTitle ?? ''}
                onChange={(e) =>
                  onUpdatePlanMeta((prev) => ({
                    ...prev,
                    adaptedPlanTitle: e.target.value,
                  }))
                }
                placeholder={`Ej: PLANIFICACIÓN ANUAL ADAPTADA ${plan.year} — ${subjectName.toUpperCase()}`}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Criterios / Notas de Adaptación Pedagógica (se exporta en PDF y Word)
              </label>
              <input
                type="text"
                value={plan.adaptedPlanNotes ?? ''}
                onChange={(e) =>
                  onUpdatePlanMeta((prev) => ({
                    ...prev,
                    adaptedPlanNotes: e.target.value,
                  }))
                }
                placeholder="Ej: Adecuación de tiempos con anclaje de 6°/7° OA en octubre y apoyo DUA..."
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((uNum) => (
              <div key={uNum}>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Nombre Unidad {uNum}
                </label>
                <input
                  type="text"
                  value={plan.customUnitNames?.[uNum] ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdatePlanMeta((prev) => {
                      const nextNames = { ...(prev.customUnitNames ?? {}) };
                      if (val) nextNames[uNum] = val;
                      else delete nextNames[uNum];
                      return { ...prev, customUnitNames: nextNames };
                    });
                  }}
                  placeholder={getDefaultUnitName(uNum)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inline Teacher Vacation Assigner Panel */}
      {showVacationAssigner && (
        <div className="rounded-xl border border-[#D98880] bg-[#FDF2F2] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-[#4A1515]">
                Asignación de Vacaciones / Recesos por el Profesor
              </h3>
              <p className="text-[11px] text-[#7F1D1D]">
                Seleccione un rango de semanas o haga clic en «Vacaciones» en cualquier fila de la tabla
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowVacationAssigner(false)}
              className="text-xs font-semibold text-[#7F1D1D] hover:underline"
            >
              Cerrar
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end">
            <div className="sm:col-span-3">
              <label className="mb-1 block text-[11px] font-semibold text-[#4A1515]">
                Desde semana
              </label>
              <select
                value={vacStart}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVacStart(val);
                  if (vacEnd < val) setVacEnd(val);
                }}
                className="w-full rounded-lg border border-[#D98880] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:outline-none"
              >
                {weeks.map((w) => (
                  <option key={w.weekNumber} value={w.weekNumber}>
                    Sem. {w.weekNumber} ({w.labelShort})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-[11px] font-semibold text-[#4A1515]">
                Hasta semana
              </label>
              <select
                value={vacEnd}
                onChange={(e) => setVacEnd(Number(e.target.value))}
                className="w-full rounded-lg border border-[#D98880] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:outline-none"
              >
                {weeks
                  .filter((w) => w.weekNumber >= vacStart)
                  .map((w) => (
                    <option key={w.weekNumber} value={w.weekNumber}>
                      Sem. {w.weekNumber} ({w.labelShort})
                    </option>
                  ))}
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="mb-1 block text-[11px] font-semibold text-[#4A1515]">
                Nombre del receso
              </label>
              <input
                type="text"
                value={vacLabel}
                onChange={(e) => setVacLabel(e.target.value)}
                placeholder="Ej: VACACIONES DE INVIERNO"
                className="w-full rounded-lg border border-[#D98880] bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={handleAssignVacationRange}
                className="w-full rounded-lg bg-red-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-900 whitespace-nowrap"
              >
                Aplicar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Editable OA, OAT (OT) & Attitudinal Explorer (Real-time sync) */}
      {showOaCatalog && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Catálogo Completo MINEDUC: OA, Objetivos Transversales (OAT) y Actitudinales
              </h3>
              <p className="text-xs text-slate-500">
                Edita o agrega OAs en tiempo real (sincronizados con Carta Gantt, Vista Previa y Análisis Curricular) o aplica OAT y Actitudinales al año lectivo.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setCatalogTab('oas')}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    catalogTab === 'oas' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  OAs ({oas.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogTab('oat')}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    catalogTab === 'oat' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  OAT / OT ({allOats.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogTab('act')}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    catalogTab === 'act' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Actitudinales ({levelAttPool.length})
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowOaCatalog(false)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cerrar
              </button>
            </div>
          </div>

          {catalogTab === 'oas' && (
            <div className="space-y-3">
              {overrideKey && onUpdateSubjectOverride && subjectOverride?.editedOas && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  <span>
                    Estás usando una lista personalizada de OAs para {subjectName} ({oas.length} OAs).
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateSubjectOverride(overrideKey, null)}
                    className="inline-flex items-center gap-1 rounded border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Restaurar OAs MINEDUC originales
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 max-h-96 overflow-y-auto pr-1">
                {oas.map((oa) => (
                  <div
                    key={oa.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {overrideKey && onUpdateSubjectOverride ? (
                          <>
                            <input
                              type="text"
                              value={oa.code}
                              onChange={(e) =>
                                handleEditCatalogOa(oa.id, { code: e.target.value })
                              }
                              className="w-24 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-bold text-slate-900 focus:border-red-700 focus:outline-none"
                            />
                            <select
                              value={oa.unit}
                              onChange={(e) =>
                                handleEditCatalogOa(oa.id, { unit: Number(e.target.value) })
                              }
                              className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-800"
                            >
                              {[1, 2, 3, 4].map((u) => (
                                <option key={u} value={u}>
                                  U{u}
                                </option>
                              ))}
                            </select>
                            {oa.units && oa.units.length > 1 && (
                              <span className="border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                {formatUnitSpan(oa.unit, oa.units)}
                              </span>
                            )}
                            {oa.kind && (
                              <span
                                className={`border px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                  oa.kind === 'habilidad'
                                    ? 'border-amber-700/30 bg-amber-50 text-amber-900'
                                    : 'border-blue-700/30 bg-blue-50 text-blue-900'
                                }`}
                              >
                                {oa.kind === 'habilidad' ? 'Habilidad' : 'Conocimiento'}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                            <span>
                              {oa.code} · {formatUnitSpan(oa.unit, oa.units)}
                            </span>
                            {oa.kind && (
                              <span
                                className={`border px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                  oa.kind === 'habilidad'
                                    ? 'border-amber-700/30 bg-amber-50 text-amber-900'
                                    : 'border-blue-700/30 bg-blue-50 text-blue-900'
                                }`}
                              >
                                {oa.kind === 'habilidad' ? 'Habilidad' : 'Conocimiento'}
                              </span>
                            )}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {overrideKey && onUpdateSubjectOverride ? (
                          <>
                            <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-red-800">
                              <input
                                type="checkbox"
                                checked={Boolean(oa.prioritized)}
                                onChange={(e) =>
                                  handleEditCatalogOa(oa.id, {
                                    prioritized: e.target.checked,
                                  })
                                }
                                className="h-3 w-3 rounded border-slate-300 text-red-700"
                              />
                              Priorizado
                            </label>
                            <button
                              type="button"
                              onClick={() => handleDeleteCatalogOa(oa.id)}
                              disabled={oas.length <= 1}
                              title="Eliminar OA"
                              className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-700 disabled:opacity-30"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          oa.prioritized && (
                            <span className="text-[11px] font-semibold text-red-800">
                              Priorizado MINEDUC
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] font-medium text-slate-500">
                      {plan.customUnitNames?.[oa.unit] || oa.unitName}
                    </div>

                    {overrideKey && onUpdateSubjectOverride ? (
                      <textarea
                        rows={2}
                        value={oa.description}
                        onChange={(e) =>
                          handleEditCatalogOa(oa.id, { description: e.target.value })
                        }
                        className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs leading-relaxed text-slate-800 focus:border-red-700 focus:outline-none"
                      />
                    ) : (
                      <p className="leading-relaxed text-slate-700">{oa.description}</p>
                    )}
                  </div>
                ))}
              </div>

              {overrideKey && onUpdateSubjectOverride && (
                <form
                  onSubmit={handleAddCatalogOa}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-12 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3"
                >
                  <input
                    type="text"
                    value={newCatalogOaCode}
                    onChange={(e) => setNewCatalogOaCode(e.target.value)}
                    placeholder="Código (ej: OA 16)"
                    className="sm:col-span-2 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-red-700 focus:outline-none"
                  />
                  <select
                    value={newCatalogOaUnit}
                    onChange={(e) => setNewCatalogOaUnit(Number(e.target.value))}
                    className="sm:col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800 focus:border-red-700 focus:outline-none"
                  >
                    {[1, 2, 3, 4].map((u) => (
                      <option key={u} value={u}>
                        Unidad {u}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newCatalogOaDesc}
                    onChange={(e) => setNewCatalogOaDesc(e.target.value)}
                    placeholder="Descripción completa del nuevo Objetivo de Aprendizaje..."
                    className="sm:col-span-6 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Agregar OA
                  </button>
                </form>
              )}
            </div>
          )}

          {catalogTab === 'oat' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-600">
                  Los 25 Objetivos de Aprendizaje Transversales (OAT 01 – OAT 25) de las 9 dimensiones oficiales Bases Curriculares MINEDUC.
                </p>
                <button
                  type="button"
                  onClick={() => handleRotateOatAndAttAcrossWeeks('oat')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Rotar OAT en todas las semanas lectivas
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 max-h-80 overflow-y-auto pr-1">
                {allOats.map((oat) => (
                  <div
                    key={oat.id}
                    className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                      <span>{oat.code}</span>
                      <span className="text-[11px] font-semibold text-emerald-800">
                        Bases Curriculares OAT
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700 leading-snug">{oat.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {catalogTab === 'act' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-600">
                  Objetivos Actitudinales del nivel ({plan.gradeLevel === '3M' || plan.gradeLevel === '4M' ? 'Habilidades Siglo XXI' : 'OA A – OA H'}) y Objetivos NEE / PIE.
                </p>
                <button
                  type="button"
                  onClick={() => handleRotateOatAndAttAcrossWeeks('act')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Rotar Actitudinales en todas las semanas lectivas
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 max-h-80 overflow-y-auto pr-1">
                {levelAttPool.map((att) => (
                  <div
                    key={att.id}
                    className="rounded-lg border border-blue-200 bg-blue-50/40 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                      <span>{att.code}</span>
                      <span className="text-[11px] font-semibold text-blue-800">
                        {att.group === 'NEE'
                          ? 'Ed. Diferencial NEE'
                          : att.group === '3M_4M'
                          ? 'Habilidades Siglo XXI'
                          : 'Actitudinal Bases Curriculares'}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700 leading-snug">{att.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Collapsible Weekly Repeat Scheduler */}
      {showScheduler && (
        <RepeatSchedulerPanel
          key={`${plan.subjectId}-${plan.gradeLevel}-${plan.year}-${plan.defaultHoursPerWeek}-${plan.classesPerWeek}`}
          weeks={weeks}
          vacations={plan.vacations}
          gradeLevel={plan.gradeLevel}
          subjectId={plan.subjectId}
          oas={oas}
          subjectActivities={subjectActivities}
          defaultHours={plan.defaultHoursPerWeek}
          defaultClassesPerWeek={plan.classesPerWeek}
          onApplyBlock={onApplyBatch}
          onClose={() => setShowScheduler(false)}
        />
      )}

      {/* Search & Filter Strip */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={weekSearch}
            onChange={(e) => setWeekSearch(e.target.value)}
            placeholder="Buscar OA, actividad, semana o evaluación..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-red-700 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={unitFilter}
          onChange={(e) =>
            setUnitFilter(e.target.value === 'all' ? 'all' : (Number(e.target.value) as 1 | 2 | 3 | 4))
          }
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-red-700 focus:outline-none"
        >
          <option value="all">Todas las unidades</option>
          <option value={1}>Unidad 1</option>
          <option value={2}>Unidad 2</option>
          <option value={3}>Unidad 3</option>
          <option value={4}>Unidad 4</option>
        </select>

        <select
          value={rowStatusFilter}
          onChange={(e) =>
            setRowStatusFilter(
              e.target.value as 'all' | 'eval' | 'sumativa' | 'sin_oa' | 'vacaciones'
            )
          }
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-red-700 focus:outline-none"
        >
          <option value="all">Todo estado</option>
          <option value="eval">Con evaluación</option>
          <option value="sumativa">Solo sumativas</option>
          <option value="sin_oa">Sin OA asignado</option>
          <option value="vacaciones">Solo vacaciones</option>
        </select>

        <span className="text-[11px] font-medium text-slate-500 tabular-nums whitespace-nowrap">
          {visibleWeeks.length} / {weeks.length} sem.
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setWeekSearch('');
              setUnitFilter('all');
              setRowStatusFilter('all');
            }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-red-800 hover:bg-red-50 whitespace-nowrap"
          >
            <X className="h-3 w-3" />
            Limpiar filtros
          </button>
        )}

        {onSwapWeeks && (
          <span className="hidden xl:inline text-[11px] text-slate-400 whitespace-nowrap ml-auto">
            Arrastra una fila o usa las flechas para intercambiar semanas
          </span>
        )}
      </div>

      {/* 5-Column Institutional Planning Grid with Live Inline Editing */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1060px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-slate-800">
                <th className="w-40 border-r border-slate-200 px-3 py-3 font-bold">
                  {headerForField('week', 'Semana y Fechas')}
                </th>
                <th className="w-16 border-r border-slate-200 px-2 py-3 text-center font-bold">
                  {headerForField('hours', 'Horas')}
                </th>
                <th className="w-[27%] border-r border-slate-200 px-3 py-3 font-bold">
                  {headerForField('oa', 'Objetivo de Aprendizaje, OAT y Actitudinales')}
                </th>
                <th className="w-[29%] border-r border-slate-200 px-3 py-3 font-bold">
                  {headerForField(
                    'activities',
                    `Actividades Fundamentales (${subjectActivities.length} disponibles)`
                  )}
                </th>
                <th className="w-56 border-r border-slate-200 px-3 py-3 font-bold">
                  {headerForField('evaluation', 'Evaluación por Clase / Instrumento')}
                </th>
                {extraColumns.map((col) => (
                  <th
                    key={col.id}
                    className="w-44 border-r border-slate-200 px-3 py-3 font-bold"
                  >
                    {col.header}
                  </th>
                ))}
                <th className="w-28 px-3 py-3 text-center font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visibleWeeks.map((wk) => {
                const vacLabel = getWeekVacationLabel(wk.weekNumber, plan.vacations);
                const entry = ensureEntryForWeek(wk);
                const isDateModified = Boolean(plan.customWeekDates?.[wk.weekNumber]);

                if (vacLabel) {
                  return (
                    <tr key={wk.weekNumber} className="bg-[#E6B0AA]/70 text-[#4A1515]">
                      <td className="border-r border-[#D98880] px-3 py-3 align-middle">
                        <div className="font-bold tabular-nums">Semana {wk.weekNumber}</div>
                        <div className="font-mono text-[11px] tabular-nums opacity-85">
                          {wk.labelShort}
                        </div>
                      </td>
                      <td
                        colSpan={4 + extraColumns.length}
                        className="border-r border-[#D98880] px-4 py-3 text-center text-xs font-bold tracking-wide"
                      >
                        {vacLabel}
                      </td>
                      <td className="px-2.5 py-2.5 text-center align-middle">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateVacations(
                              materializeAndToggleVacationWeek(
                                wk.weekNumber,
                                plan.vacations,
                                weeks
                              )
                            )
                          }
                          className="rounded border border-[#C06C64] bg-white/80 px-2 py-1 text-[11px] font-semibold text-[#4A1515] hover:bg-white whitespace-nowrap"
                        >
                          Quitar vac.
                        </button>
                      </td>
                    </tr>
                  );
                }

                const classes = getNormalizedClasses(entry);
                const matchedOas = entry.oaIds
                  .map((id) => oas.find((o) => o.id === id))
                  .filter((o): o is LearningObjective => Boolean(o));

                const matchedOats = (entry.oatIds ?? [])
                  .map((id) => getAttitudinalObjectiveById(id))
                  .filter((o): o is NonNullable<typeof o> => Boolean(o));
                const matchedAttitudinals = (entry.attitudinalIds ?? [])
                  .map((id) => getAttitudinalObjectiveById(id))
                  .filter((o): o is NonNullable<typeof o> => Boolean(o));

                const unselectedOas = oas.filter((o) => !entry.oaIds.includes(o.id));
                const unselectedOats = allOats.filter(
                  (o) => !(entry.oatIds ?? []).includes(o.id)
                );
                const unselectedAttitudinals = levelAttPool.filter(
                  (o) => !(entry.attitudinalIds ?? []).includes(o.id)
                );
                const unitActivities = subjectActivities.filter(
                  (a) => a.unit === entry.unitNumber
                );
                const otherActivities = subjectActivities.filter(
                  (a) => a.unit !== entry.unitNumber
                );
                const selectedTargetClassIdx = Math.max(
                  0,
                  Math.min(
                    targetClassIdxByWeek[wk.weekNumber] ?? 0,
                    Math.max(0, classes.length - 1)
                  )
                );

                const hasAnyActivities = classes.some((c) => c.activities.length > 0);
                const isEmpty =
                  matchedOas.length === 0 &&
                  matchedOats.length === 0 &&
                  matchedAttitudinals.length === 0 &&
                  !entry.customOaText?.trim() &&
                  !entry.customOatText?.trim() &&
                  !hasAnyActivities;

                const activeIdx = activeWeekNumbers.indexOf(wk.weekNumber);
                const prevActiveWeek = activeIdx > 0 ? activeWeekNumbers[activeIdx - 1] : null;
                const nextActiveWeek =
                  activeIdx >= 0 && activeIdx < activeWeekNumbers.length - 1
                    ? activeWeekNumbers[activeIdx + 1]
                    : null;
                const isDragTarget =
                  dragOverWeekNumber === wk.weekNumber && draggedWeekNumber !== wk.weekNumber;

                return (
                  <tr
                    key={wk.weekNumber}
                    draggable={Boolean(onSwapWeeks)}
                    onDragStart={(e) => {
                      if (!onSwapWeeks) return;
                      setDraggedWeekNumber(wk.weekNumber);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', String(wk.weekNumber));
                    }}
                    onDragOver={(e) => {
                      if (!onSwapWeeks || draggedWeekNumber === null) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverWeekNumber !== wk.weekNumber) {
                        setDragOverWeekNumber(wk.weekNumber);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverWeekNumber === wk.weekNumber) {
                        setDragOverWeekNumber(null);
                      }
                    }}
                    onDrop={(e) => {
                      if (!onSwapWeeks) return;
                      e.preventDefault();
                      const src =
                        draggedWeekNumber ?? Number(e.dataTransfer.getData('text/plain'));
                      setDraggedWeekNumber(null);
                      setDragOverWeekNumber(null);
                      if (src && src !== wk.weekNumber) {
                        onSwapWeeks(src, wk.weekNumber);
                      }
                    }}
                    onDragEnd={() => {
                      setDraggedWeekNumber(null);
                      setDragOverWeekNumber(null);
                    }}
                    className={`transition-colors ${
                      isDragTarget
                        ? 'bg-red-50/70 outline-2 outline-red-600 -outline-offset-2'
                        : draggedWeekNumber === wk.weekNumber
                        ? 'bg-slate-100 opacity-60'
                        : 'bg-white hover:bg-slate-50/80'
                    }`}
                  >
                    {/* Col 1: Semana, Fechas Editables en Línea y Unidad */}
                    <td className="border-r border-slate-200 px-3 py-2.5 align-top space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1">
                          {onSwapWeeks && (
                            <span
                              title="Arrastrar para intercambiar esta semana con otra"
                              className="cursor-grab text-slate-300 hover:text-slate-600 active:cursor-grabbing"
                            >
                              <GripVertical className="h-3.5 w-3.5" />
                            </span>
                          )}
                          <span className="font-bold text-slate-900 tabular-nums">
                            Semana {wk.weekNumber}
                          </span>
                        </div>
                        {isDateModified && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-900">
                            Modificada
                          </span>
                        )}
                      </div>

                      {onSwapWeeks && (prevActiveWeek !== null || nextActiveWeek !== null) && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={prevActiveWeek === null}
                            onClick={() => prevActiveWeek !== null && onSwapWeeks(wk.weekNumber, prevActiveWeek)}
                            title={
                              prevActiveWeek !== null
                                ? `Intercambiar contenido con Semana ${prevActiveWeek}`
                                : 'Primera semana lectiva'
                            }
                            aria-label="Subir contenido a semana anterior"
                            className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={nextActiveWeek === null}
                            onClick={() => nextActiveWeek !== null && onSwapWeeks(wk.weekNumber, nextActiveWeek)}
                            title={
                              nextActiveWeek !== null
                                ? `Intercambiar contenido con Semana ${nextActiveWeek}`
                                : 'Última semana lectiva'
                            }
                            aria-label="Bajar contenido a semana siguiente"
                            className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        </div>
                      )}

                      {inlineDateEditing ? (
                        <div className="space-y-1 rounded border border-slate-200 bg-slate-50 p-1.5">
                          <label className="block text-[9px] font-semibold text-slate-500">
                            Inicio
                          </label>
                          <input
                            type="date"
                            value={wk.startDate}
                            onChange={(e) =>
                              onUpdateWeekDates(
                                wk.weekNumber,
                                e.target.value,
                                wk.endDate,
                                false,
                                false
                              )
                            }
                            className="w-full rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] text-slate-900"
                          />
                          <label className="block text-[9px] font-semibold text-slate-500">
                            Término
                          </label>
                          <input
                            type="date"
                            value={wk.endDate}
                            onChange={(e) =>
                              onUpdateWeekDates(
                                wk.weekNumber,
                                wk.startDate,
                                e.target.value,
                                false,
                                false
                              )
                            }
                            className="w-full rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] text-slate-900"
                          />
                          {isDateModified && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateWeekDates(wk.weekNumber, wk.startDate, wk.endDate, false, true)
                              }
                              className="text-[10px] font-semibold text-red-700 hover:underline"
                            >
                              Restaurar fecha
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="font-mono text-[11px] text-slate-600 tabular-nums">
                          {wk.labelShort}
                        </div>
                      )}

                      <div className="flex items-center gap-1 pt-0.5">
                        <select
                          aria-label={`Unidad semana ${wk.weekNumber}`}
                          value={entry.unitNumber}
                          onChange={(e) =>
                            onUpdateEntry(wk.weekNumber, {
                              ...entry,
                              unitNumber: Number(e.target.value),
                              classes,
                            })
                          }
                          className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 focus:border-red-700 focus:outline-none"
                        >
                          {[1, 2, 3, 4].map((u) => (
                            <option key={u} value={u}>
                              U{u}
                            </option>
                          ))}
                        </select>
                        <span className="text-[10px] font-medium text-slate-500">
                          {wk.monthName}
                        </span>
                      </div>
                    </td>

                    {/* Col 2: Horas */}
                    <td className="border-r border-slate-200 px-2 py-2.5 text-center align-top">
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={entry.hours}
                        onChange={(e) => {
                          const nextH = Math.max(1, Number(e.target.value) || 1);
                          onUpdateEntry(wk.weekNumber, {
                            ...entry,
                            hours: nextH,
                            classes: scaleClassesToTotalHours(classes, nextH),
                          });
                        }}
                        aria-label={`Horas semana ${wk.weekNumber}`}
                        className="w-12 rounded border border-slate-200 bg-white px-1.5 py-1 text-center font-mono text-xs font-semibold text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
                      />
                    </td>

                    {/* Col 3: Objetivo de Aprendizaje + OAT + Actitudinales (Real-time Add & Remove) */}
                    <td className="border-r border-slate-200 px-3 py-2.5 align-top space-y-2">
                      {matchedOas.length > 0 && (
                        <div className="space-y-1.5">
                          {matchedOas.map((oa) => (
                            <div
                              key={oa.id}
                              className="group flex items-start justify-between gap-1.5 rounded border border-slate-100 bg-slate-50/70 px-2 py-1 leading-relaxed text-slate-700"
                            >
                              <div>
                                <span className="font-bold text-slate-900">{oa.code}: </span>
                                <span>{oa.description}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleQuickRemoveOa(wk, oa.id)}
                                title={`Quitar ${oa.code}`}
                                className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-red-100 hover:text-red-800"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {entry.customOaText && (
                        <div className="flex items-start justify-between gap-1.5 rounded border border-slate-100 bg-amber-50/50 px-2 py-1 italic text-slate-700">
                          <span>{entry.customOaText}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateEntry(wk.weekNumber, {
                                ...entry,
                                customOaText: undefined,
                                classes,
                              })
                            }
                            title="Quitar texto OA complementario"
                            className="shrink-0 text-slate-400 hover:text-red-700"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      )}

                      {(matchedOats.length > 0 || matchedAttitudinals.length > 0 || entry.customOatText) && (
                        <div className="space-y-1 border-t border-slate-100 pt-1.5">
                          {matchedOats.map((oat) => (
                            <div
                              key={oat.id}
                              className="flex items-start justify-between gap-1.5 rounded border border-emerald-200/70 bg-emerald-50/50 px-2 py-1 text-[11px] leading-snug text-slate-800"
                            >
                              <div>
                                <span className="font-bold text-emerald-900">
                                  [OT] {oat.code}:{' '}
                                </span>
                                <span>{oat.description}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleQuickRemoveOat(wk, oat.id)}
                                title={`Quitar ${oat.code}`}
                                className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-red-100 hover:text-red-800"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                          {matchedAttitudinals.map((att) => (
                            <div
                              key={att.id}
                              className="flex items-start justify-between gap-1.5 rounded border border-blue-200/70 bg-blue-50/50 px-2 py-1 text-[11px] leading-snug text-slate-800"
                            >
                              <div>
                                <span className="font-bold text-blue-900">
                                  [Actitudinal] {att.code}:{' '}
                                </span>
                                <span>{att.description}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleQuickRemoveAttitudinal(wk, att.id)}
                                title={`Quitar ${att.code}`}
                                className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-red-100 hover:text-red-800"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                          {entry.customOatText && (
                            <div className="flex items-start justify-between gap-1.5 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] italic text-slate-700">
                              <span>[OT / Act.] {entry.customOatText}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateEntry(wk.weekNumber, {
                                    ...entry,
                                    customOatText: undefined,
                                    classes,
                                  })
                                }
                                title="Quitar OAT adicional"
                                className="shrink-0 text-slate-400 hover:text-red-700"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {unselectedOas.length > 0 && (
                        <select
                          value=""
                          onChange={(e) => handleQuickAddOa(wk, e.target.value)}
                          aria-label={`Agregar OA en semana ${wk.weekNumber}`}
                          className="w-full rounded border border-dashed border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-red-700 focus:border-red-700 focus:outline-none"
                        >
                          <option value="">+ Agregar OA MINEDUC en tiempo real...</option>
                          {unselectedOas.map((o) => (
                            <option key={o.id} value={o.id}>
                              {formatOaUnitTag(o)}: {o.description.slice(0, 72)}
                              {o.description.length > 72 ? '...' : ''}
                            </option>
                          ))}
                        </select>
                      )}

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {unselectedOats.length > 0 && (
                          <select
                            value=""
                            onChange={(e) => handleQuickAddOat(wk, e.target.value)}
                            aria-label={`Agregar OAT en semana ${wk.weekNumber}`}
                            className="w-full rounded border border-dashed border-emerald-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-emerald-900 hover:border-emerald-600 focus:outline-none"
                          >
                            <option value="">+ OAT (OT)...</option>
                            {unselectedOats.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.code}: {o.description.slice(0, 62)}...
                              </option>
                            ))}
                          </select>
                        )}
                        {unselectedAttitudinals.length > 0 && (
                          <select
                            value=""
                            onChange={(e) => handleQuickAddAttitudinal(wk, e.target.value)}
                            aria-label={`Agregar Actitudinal en semana ${wk.weekNumber}`}
                            className="w-full rounded border border-dashed border-blue-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-blue-900 hover:border-blue-600 focus:outline-none"
                          >
                            <option value="">+ Actitudinal...</option>
                            {unselectedAttitudinals.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.code}: {o.description.slice(0, 55)}...
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>

                    {/* Col 4: Actividades Fundamentales por Clase (Real-time Add & Remove) */}
                    <td className="border-r border-slate-200 px-3 py-2.5 align-top space-y-2">
                      {hasAnyActivities && (
                        <div className="space-y-2">
                          {classes.map((cls, cIdx) =>
                            cls.activities.length > 0 ? (
                              <div key={cls.id}>
                                {classes.length > 1 && (
                                  <div className="font-semibold text-slate-900 text-[11px]">
                                    {cls.label} ({cls.hours}h):
                                  </div>
                                )}
                                <ul className="space-y-1 text-slate-700">
                                  {cls.activities.map((act, aIdx) => (
                                    <li
                                      key={aIdx}
                                      className="flex items-start justify-between gap-1.5 leading-snug"
                                    >
                                      <span>- {act}</span>
                                      <button
                                        type="button"
                                        onClick={() => handleQuickRemoveActivity(wk, cIdx, aIdx)}
                                        title="Quitar actividad"
                                        className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-red-100 hover:text-red-800"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : null
                          )}
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-center gap-1">
                          {classes.length > 1 && (
                            <select
                              aria-label={`Clase destino semana ${wk.weekNumber}`}
                              value={selectedTargetClassIdx}
                              onChange={(e) =>
                                setTargetClassIdxByWeek((prev) => ({
                                  ...prev,
                                  [wk.weekNumber]: Number(e.target.value),
                                }))
                              }
                              className="rounded border border-slate-300 bg-slate-50 px-1.5 py-1 text-[10px] font-bold text-slate-700 focus:border-red-700 focus:outline-none shrink-0"
                            >
                              {classes.map((c, idx) => (
                                <option key={c.id} value={idx}>
                                  C{idx + 1}
                                </option>
                              ))}
                            </select>
                          )}
                          <select
                            value=""
                            onChange={(e) =>
                              handleQuickAddActivity(
                                wk,
                                e.target.value,
                                selectedTargetClassIdx
                              )
                            }
                            aria-label={`Agregar actividad en semana ${wk.weekNumber}`}
                            className="flex-1 min-w-0 rounded border border-dashed border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-red-700 focus:border-red-700 focus:outline-none"
                          >
                            <option value="">
                              + Agregar actividad{' '}
                              {classes.length > 1
                                ? `(Clase ${selectedTargetClassIdx + 1}) `
                                : ''}
                              U{entry.unitNumber}...
                            </option>
                            {unitActivities.map((a) => (
                              <option key={a.id} value={a.text}>
                                {a.text.slice(0, 82)}
                                {a.text.length > 82 ? '...' : ''}
                              </option>
                            ))}
                            {otherActivities.length > 0 && (
                              <optgroup label="Otras unidades">
                                {otherActivities.map((a) => (
                                  <option key={a.id} value={a.text}>
                                    [U{a.unit}] {a.text.slice(0, 76)}
                                    {a.text.length > 76 ? '...' : ''}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                          </select>
                        </div>

                        <div className="flex gap-1">
                          <input
                            type="text"
                            value={quickCustomActByWeek[wk.weekNumber] ?? ''}
                            onChange={(e) =>
                              setQuickCustomActByWeek((prev) => ({
                                ...prev,
                                [wk.weekNumber]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const txt = quickCustomActByWeek[wk.weekNumber] ?? '';
                                if (txt.trim()) {
                                  handleQuickAddActivity(wk, txt, selectedTargetClassIdx);
                                  setQuickCustomActByWeek((prev) => ({
                                    ...prev,
                                    [wk.weekNumber]: '',
                                  }));
                                }
                              }
                            }}
                            placeholder={`Actividad propia${classes.length > 1 ? ` (Clase ${selectedTargetClassIdx + 1})` : ''} + Enter...`}
                            className="flex-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-red-700 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const txt = quickCustomActByWeek[wk.weekNumber] ?? '';
                              if (txt.trim()) {
                                handleQuickAddActivity(wk, txt, selectedTargetClassIdx);
                                setQuickCustomActByWeek((prev) => ({
                                  ...prev,
                                  [wk.weekNumber]: '',
                                }));
                              }
                            }}
                            title="Agregar actividad"
                            className="rounded border border-slate-200 bg-slate-50 px-1.5 text-slate-600 hover:bg-slate-100"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Col 5: Tipo de Evaluación por Clase / Instrumento (Inline Real-time) */}
                    <td className="border-r border-slate-200 px-2.5 py-2.5 align-top space-y-2">
                      {classes.map((cls, cIdx) => (
                        <div
                          key={cls.id}
                          className="rounded border border-slate-100 bg-slate-50/60 p-1.5 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-slate-700">
                            <span>{cls.label}</span>
                            <select
                              aria-label={`Tipo evaluación ${cls.label} semana ${wk.weekNumber}`}
                              value={cls.evaluationType}
                              onChange={(e) =>
                                handleQuickUpdateClassEval(wk, cIdx, {
                                  evaluationType: e.target.value as EvaluationType,
                                })
                              }
                              className="max-w-[140px] rounded border border-slate-200 bg-white px-1 py-0.5 text-[10px] font-semibold text-slate-800 focus:border-red-700 focus:outline-none"
                            >
                              {EVAL_TYPES.map((t) => (
                                <option key={t} value={t}>
                                  {t}
                                </option>
                              ))}
                            </select>
                          </div>

                          {cls.evaluationType === 'Acumulativa por Porcentaje' && (
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-semibold text-red-800">
                                Ponderación:
                              </span>
                              <select
                                aria-label={`Porcentaje ${cls.label} semana ${wk.weekNumber}`}
                                value={cls.evaluationPercentage ?? 10}
                                onChange={(e) =>
                                  handleQuickUpdateClassEval(wk, cIdx, {
                                    evaluationPercentage: Number(e.target.value),
                                  })
                                }
                                className="rounded border border-red-300 bg-white px-1.5 py-0.5 text-[10px] font-bold text-red-900 tabular-nums focus:outline-none"
                              >
                                {EVALUATION_PERCENTAGES.map((pct) => (
                                  <option key={pct} value={pct}>
                                    {pct}%
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                          {cls.evaluationType !== 'Sin evaluación' && (
                            <select
                              aria-label={`Instrumento ${cls.label} semana ${wk.weekNumber}`}
                              value={
                                EVALUATION_INSTRUMENTS.includes(cls.evaluationInstrument)
                                  ? cls.evaluationInstrument
                                  : EVALUATION_INSTRUMENTS[0]
                              }
                              onChange={(e) =>
                                handleQuickUpdateClassEval(wk, cIdx, {
                                  evaluationInstrument: e.target.value,
                                })
                              }
                              className="w-full rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-700 focus:border-red-700 focus:outline-none"
                            >
                              {EVALUATION_INSTRUMENTS.map((inst) => (
                                <option key={inst} value={inst}>
                                  {inst}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      ))}
                    </td>

                    {/* Col 6..N: Extra Custom Columns from Custom Model */}
                    {extraColumns.map((col) => (
                      <td
                        key={col.id}
                        className="border-r border-slate-200 px-2.5 py-2.5 align-top"
                      >
                        <textarea
                          rows={2}
                          value={entry.customColumns?.[col.mappedField] ?? ''}
                          onChange={(e) =>
                            onUpdateEntry(wk.weekNumber, {
                              ...entry,
                              classes,
                              customColumns: {
                                ...(entry.customColumns ?? {}),
                                [col.mappedField]: e.target.value,
                              },
                            })
                          }
                          placeholder={`${col.header}...`}
                          className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-red-700 focus:outline-none"
                        />
                      </td>
                    ))}

                    {/* Col Acciones */}
                    <td className="px-2.5 py-2.5 align-top">
                      <div className="flex flex-col items-stretch gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingWeek(wk)}
                          className="inline-flex items-center justify-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          <Edit3 className="h-3 w-3" />
                          Editar todo
                        </button>
                        {!isEmpty && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setRepeatSourceWeek(wk);
                                setRepeatTargetEndWeek(
                                  Math.min(
                                    weeks[weeks.length - 1]?.weekNumber ?? wk.weekNumber,
                                    wk.weekNumber + 3
                                  )
                                );
                              }}
                              className="inline-flex items-center justify-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                              title="Repetir esta semana cada 1 semana hacia abajo"
                            >
                              <CopyCheck className="h-3 w-3" />
                              Repetir
                            </button>
                            <button
                              type="button"
                              onClick={() => onClearWeek(wk.weekNumber)}
                              className="inline-flex items-center justify-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-slate-400 hover:bg-red-50 hover:text-red-700 whitespace-nowrap"
                              title="Limpiar semana"
                            >
                              <Trash2 className="h-3 w-3" />
                              Limpiar
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateVacations(
                              materializeAndToggleVacationWeek(
                                wk.weekNumber,
                                plan.vacations,
                                weeks
                              )
                            )
                          }
                          className="inline-flex items-center justify-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-[#F5D6D2] hover:text-[#4A1515] whitespace-nowrap"
                          title="Marcar esta semana como vacaciones"
                        >
                          <Palmtree className="h-3 w-3" />
                          Vacaciones
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visibleWeeks.length === 0 && (
                <tr>
                  <td
                    colSpan={6 + extraColumns.length}
                    className="px-6 py-10 text-center text-xs text-slate-500"
                  >
                    No hay semanas que coincidan con el filtro actual.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Repeat Forward Modal */}
      {repeatSourceWeek && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setRepeatSourceWeek(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold text-slate-900">
              Repetir Semana {repeatSourceWeek.weekNumber} cada 1 semana
            </h3>
            <p className="text-xs text-slate-600">
              Se copiarán el Objetivo de Aprendizaje, las Clases, Actividades Fundamentales, Horas y Evaluaciones desde la Semana {repeatSourceWeek.weekNumber} ({repeatSourceWeek.labelShort}) hasta la semana que elija (saltando vacaciones).
            </p>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Repetir hasta la semana:
              </label>
              <select
                value={repeatTargetEndWeek}
                onChange={(e) => setRepeatTargetEndWeek(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
              >
                {weeks
                  .filter((w) => w.weekNumber > repeatSourceWeek.weekNumber)
                  .map((w) => {
                    const vac = getWeekVacationLabel(w.weekNumber, plan.vacations);
                    return (
                      <option key={w.weekNumber} value={w.weekNumber}>
                        Semana {w.weekNumber} ({w.labelShort}) {vac ? `— ${vac}` : ''}
                      </option>
                    );
                  })}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRepeatSourceWeek(null)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleRepeatRowForward}
                className="rounded-lg bg-red-800 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-900"
              >
                Aplicar Repetición
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Week Editor Modal */}
      {editingWeek && (
        <WeekEditorModal
          week={editingWeek}
          officialWeek={baseWeekMap[editingWeek.weekNumber]}
          gradeLevel={plan.gradeLevel}
          subjectId={plan.subjectId}
          isDateCustomized={Boolean(plan.customWeekDates?.[editingWeek.weekNumber])}
          customUnitName={
            plan.customUnitNames?.[
              plan.entries[editingWeek.weekNumber]?.unitNumber ??
                (editingWeek.semester === 1 ? 1 : 3)
            ] ?? ''
          }
          entry={ensureEntryForWeek(editingWeek)}
          oas={oas}
          subjectActivities={subjectActivities}
          extraColumns={extraColumns}
          onSave={handleModalSave}
          onClose={() => setEditingWeek(null)}
        />
      )}
    </div>
  );
};
