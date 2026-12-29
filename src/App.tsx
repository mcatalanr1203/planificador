import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  HardDrive,
  RotateCcw,
  Wand2,
} from 'lucide-react';
import {
  AnnualPlanState,
  CourseSection,
  CurricularAnalysisReport,
  CurricularTeacherEntry,
  DifferentiatedSubjectOption,
  GradeLevelId,
  PlanningTemplateModel,
  PlanningWeekEntry,
  SubjectActivity,
  SubjectId,
  SubjectModificationOverride,
  VacationConfig,
} from './types/planning';
import {
  GRADE_LEVELS,
  INSTITUTION_INFO,
  buildDefaultClassesForWeek,
  buildShiftedWeekDates,
  formatCoursesLabel,
  generateSchoolYearWeeks,
  getDefaultVacationsForYear,
  getEffectiveWeeksForPlan,
  getNormalizedClasses,
  getSubjectById,
  getSubjectsForLevel,
  getWeekVacationLabel,
  isDifferentiatedSubject,
} from './utils/calendar';
import { getTaggedActivitiesForSubject } from './data/activities';
import {
  getDifferentiatedOptionById,
} from './data/differentiated';
import { DEFAULT_LBA_TEMPLATE } from './utils/templateUtils';
import { createEmptyPlan, createSampleQuimica1MPlan } from './utils/defaultPlan';
import { autoDistributePlanEntries } from './utils/autoDistribute';
import {
  ALLOWED_CURRICULAR_YEARS,
  DEFAULT_CURRICULAR_TEACHERS,
  buildCurricularContextKey,
  buildSubjectOverrideKey,
  createDefaultCurricularReport,
  getEffectiveOasForCurricular,
  getEffectiveSubjectName,
  reconcileCurricularReport,
  reconcilePlanWithOfficialCurriculum,
  sanitizeSubjectOverrides,
  triangulateCurricularReport,
} from './utils/curricularAnalysisHelpers';
import { PlannerWorkspace } from './components/PlannerWorkspace';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ToastBanner, ToastItem, ToastKind } from './components/ToastBanner';
import { BackupRestoreModal } from './components/BackupRestoreModal';
import { DuplicatePlanModal } from './components/DuplicatePlanModal';
import {
  APP_STORAGE_KEYS,
  FullBackupData,
  mergeBackupData,
  safeSetLocalStorage,
} from './utils/backupStorage';
import {
  duplicatePlanToTarget,
  projectCurricularReportToNextYearPlan,
  swapWeekEntryContents,
} from './utils/curricularProjection';
import {
  loadCustomLocalPresets,
  saveCustomLocalPresets,
} from './utils/localThinkingNodes';

const CoursesCalendarTab = lazy(() =>
  import('./components/CoursesCalendarTab').then((m) => ({ default: m.CoursesCalendarTab }))
);
const GanttChartTab = lazy(() =>
  import('./components/GanttChartTab').then((m) => ({ default: m.GanttChartTab }))
);
const DocumentPreviewTab = lazy(() =>
  import('./components/DocumentPreviewTab').then((m) => ({ default: m.DocumentPreviewTab }))
);
const DifferentiatedOptionsTab = lazy(() =>
  import('./components/DifferentiatedOptionsTab').then((m) => ({
    default: m.DifferentiatedOptionsTab,
  }))
);
const TemplatesTab = lazy(() =>
  import('./components/TemplatesTab').then((m) => ({ default: m.TemplatesTab }))
);
const ImplementationAnalysisTab = lazy(() =>
  import('./components/ImplementationAnalysisTab').then((m) => ({
    default: m.ImplementationAnalysisTab,
  }))
);
const LocalThinkingNodesPanel = lazy(() =>
  import('./components/LocalThinkingNodesPanel').then((m) => ({
    default: m.LocalThinkingNodesPanel,
  }))
);
const UtpDashboardTab = lazy(() =>
  import('./components/UtpDashboardTab').then((m) => ({
    default: m.UtpDashboardTab,
  }))
);

type ActiveTab =
  | 'planner'
  | 'differentiated'
  | 'courses'
  | 'gantt'
  | 'preview'
  | 'nodes'
  | 'implementation'
  | 'utp'
  | 'templates';

const STORAGE_KEY = APP_STORAGE_KEYS.plans;
const AUTHORITIES_STORAGE_KEY = APP_STORAGE_KEYS.authorities;
const LEGACY_CURRICULAR_REPORTS_KEY = APP_STORAGE_KEYS.curricularLegacy;
const CURRICULAR_REPORTS_STORAGE_KEY = APP_STORAGE_KEYS.curricularReports;
const CURRICULAR_TEACHERS_STORAGE_KEY = APP_STORAGE_KEYS.curricularTeachers;
const CURRICULAR_SUBJECT_OVERRIDES_KEY = APP_STORAGE_KEYS.subjectOverrides;
const TEMPLATES_STORAGE_KEY = APP_STORAGE_KEYS.templates;
const MAX_HISTORY_STEPS = 25;

interface CurricularContextSelection {
  gradeLevel: GradeLevelId;
  subjectId: SubjectId;
  differentiatedOptionId?: string;
}

interface CurricularStoreState {
  activeSelectionByYear: Record<number, CurricularContextSelection>;
  reportsByContext: Record<string, CurricularAnalysisReport>;
}

function buildPlanKey(year: number, gradeLevel: GradeLevelId, subjectId: SubjectId): string {
  return `${year}__${gradeLevel}__${subjectId}`;
}

function normalizePlan(plan: AnnualPlanState): AnnualPlanState {
  const subject = getSubjectById(plan.subjectId);
  return {
    ...plan,
    defaultHoursPerWeek: plan.defaultHoursPerWeek || subject.defaultHours,
    classesPerWeek: plan.classesPerWeek || subject.defaultClassesPerWeek,
  };
}

function loadSanitizedSubjectOverrides(): Record<string, SubjectModificationOverride> {
  try {
    const raw = localStorage.getItem(CURRICULAR_SUBJECT_OVERRIDES_KEY);
    if (raw) {
      return sanitizeSubjectOverrides(
        JSON.parse(raw) as Record<string, SubjectModificationOverride>
      );
    }
  } catch {
    // ignore
  }
  return {};
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('planner');
  const [downloadMenuOpen, setDownloadMenuOpen] = useState<boolean>(false);
  const [appliedHoursFlash, setAppliedHoursFlash] = useState<boolean>(false);
  const [autoDistributeFlash, setAutoDistributeFlash] = useState<string | null>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);

  const [subjectOverrides, setSubjectOverrides] = useState<
    Record<string, SubjectModificationOverride>
  >(() => loadSanitizedSubjectOverrides());

  // Store plans dictionary in localStorage keyed by year__grade__subject
  const [plansStore, setPlansStore] = useState<Record<string, AnnualPlanState>>(() => {
    const initialOverrides = loadSanitizedSubjectOverrides();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          activeKey?: string;
          plans?: Record<string, AnnualPlanState>;
        };
        if (parsed.plans && Object.keys(parsed.plans).length > 0) {
          const normalized: Record<string, AnnualPlanState> = {};
          for (const [k, v] of Object.entries(parsed.plans)) {
            normalized[k] = reconcilePlanWithOfficialCurriculum(
              normalizePlan(v),
              initialOverrides
            );
          }
          return normalized;
        }
      }
    } catch {
      // Fallback to default sample
    }
    const sample = createSampleQuimica1MPlan(2026);
    return {
      [buildPlanKey(2026, '1M', 'quimica')]: sample,
    };
  });

  const [activeKey, setActiveKey] = useState<string>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { activeKey?: string };
        if (parsed.activeKey) return parsed.activeKey;
      }
    } catch {
      // ignore
    }
    return buildPlanKey(2026, '1M', 'quimica');
  });

  const [directorName, setDirectorName] = useState<string>(() => {
    try {
      const raw = localStorage.getItem(AUTHORITIES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { directorName?: string };
        return parsed.directorName ?? '';
      }
    } catch {
      // ignore
    }
    return '';
  });

  const [utpHeadName, setUtpHeadName] = useState<string>(() => {
    try {
      const raw = localStorage.getItem(AUTHORITIES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { utpHeadName?: string };
        return parsed.utpHeadName ?? '';
      }
    } catch {
      // ignore
    }
    return '';
  });

  const [activeCurricularYear, setActiveCurricularYear] = useState<number>(2026);
  const [backupModalOpen, setBackupModalOpen] = useState<boolean>(false);
  const [duplicateModalOpen, setDuplicateModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef<number>(1);
  const toastTimersRef = useRef<Map<number, number>>(new Map());
  const quotaWarnedRef = useRef<boolean>(false);
  const lastHistoryPushRef = useRef<{ key: string; ts: number }>({ key: '', ts: 0 });
  const [historyByKey, setHistoryByKey] = useState<
    Record<string, { past: AnnualPlanState[]; future: AnnualPlanState[] }>
  >({});
  const [lastPlanSnapshot, setLastPlanSnapshot] = useState<{
    key: string;
    label: string;
    state: AnnualPlanState;
  } | null>(null);
  const [lastCurricularSnapshot, setLastCurricularSnapshot] = useState<{
    key: string;
    label: string;
    state: CurricularAnalysisReport;
  } | null>(null);

  const dismissToast = (id: number) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (
    message: string,
    kind: ToastKind = 'info',
    actionLabel?: string,
    onAction?: () => void
  ) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, message, kind, actionLabel, onAction }]);
    const timer = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, actionLabel ? 7500 : 4200);
    toastTimersRef.current.set(id, timer);
  };

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  const runExport = async (label: string, fn: () => Promise<void>) => {
    setDownloadMenuOpen(false);
    try {
      await fn();
      notify(`${label} descargado correctamente.`, 'success');
    } catch {
      notify(`No se pudo generar ${label}. Intenta nuevamente.`, 'error');
    }
  };

  const [curricularStore, setCurricularStore] = useState<CurricularStoreState>(() => {
    const initialOverrides = loadSanitizedSubjectOverrides();
    try {
      const rawV3 = localStorage.getItem(CURRICULAR_REPORTS_STORAGE_KEY);
      if (rawV3) {
        const parsed = JSON.parse(rawV3) as Partial<CurricularStoreState>;
        const reports: Record<string, CurricularAnalysisReport> = {};
        if (parsed.reportsByContext) {
          for (const [ctxKey, rep] of Object.entries(parsed.reportsByContext)) {
            if (rep) {
              reports[ctxKey] = reconcileCurricularReport(rep, initialOverrides);
            }
          }
        }
        return {
          activeSelectionByYear: parsed.activeSelectionByYear ?? {},
          reportsByContext: reports,
        };
      }

      // Migrar formato antiguo v2 (por año) hacia diccionario por contexto compuesto (año + nivel + asignatura + electivo)
      const rawV2 = localStorage.getItem(LEGACY_CURRICULAR_REPORTS_KEY);
      if (rawV2) {
        const legacyByYear = JSON.parse(rawV2) as Record<
          string,
          CurricularAnalysisReport
        >;
        const activeSelectionByYear: Record<number, CurricularContextSelection> = {};
        const reportsByContext: Record<string, CurricularAnalysisReport> = {};
        for (const [yrStr, rep] of Object.entries(legacyByYear)) {
          if (!rep) continue;
          const yr = Number(yrStr) || rep.year || 2026;
          const reconciled = reconcileCurricularReport(rep, initialOverrides);
          const ctxKey = buildCurricularContextKey(
            yr,
            reconciled.gradeLevel,
            reconciled.subjectId,
            reconciled.differentiatedOptionId
          );
          reportsByContext[ctxKey] = reconciled;
          activeSelectionByYear[yr] = {
            gradeLevel: reconciled.gradeLevel,
            subjectId: reconciled.subjectId,
            differentiatedOptionId: reconciled.differentiatedOptionId,
          };
        }
        return { activeSelectionByYear, reportsByContext };
      }
    } catch {
      // ignore
    }
    return { activeSelectionByYear: {}, reportsByContext: {} };
  });

  const [curricularTeachers, setCurricularTeachers] = useState<CurricularTeacherEntry[]>(() => {
    try {
      const raw = localStorage.getItem(CURRICULAR_TEACHERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CurricularTeacherEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_CURRICULAR_TEACHERS;
  });

  const [customTemplates, setCustomTemplates] = useState<PlanningTemplateModel[]>(() => {
    try {
      const raw = localStorage.getItem(TEMPLATES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          customTemplates?: PlanningTemplateModel[];
        };
        return Array.isArray(parsed.customTemplates) ? parsed.customTemplates : [];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [activeTemplateId, setActiveTemplateId] = useState<string>(() => {
    try {
      const raw = localStorage.getItem(TEMPLATES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { activeTemplateId?: string };
        return parsed.activeTemplateId || DEFAULT_LBA_TEMPLATE.id;
      }
    } catch {
      // ignore
    }
    return DEFAULT_LBA_TEMPLATE.id;
  });

  const persistWithNotice = (key: string, value: string) => {
    const res = safeSetLocalStorage(key, value);
    if (res.ok) {
      quotaWarnedRef.current = false;
    } else if (!quotaWarnedRef.current) {
      quotaWarnedRef.current = true;
      notify(res.error || 'No se pudo guardar localmente.', 'error');
    }
  };

  useEffect(() => {
    persistWithNotice(
      STORAGE_KEY,
      JSON.stringify({ activeKey, plans: plansStore })
    );
  }, [activeKey, plansStore]);

  useEffect(() => {
    persistWithNotice(
      AUTHORITIES_STORAGE_KEY,
      JSON.stringify({ directorName, utpHeadName })
    );
  }, [directorName, utpHeadName]);

  useEffect(() => {
    persistWithNotice(
      CURRICULAR_REPORTS_STORAGE_KEY,
      JSON.stringify(curricularStore)
    );
  }, [curricularStore]);

  useEffect(() => {
    persistWithNotice(
      CURRICULAR_TEACHERS_STORAGE_KEY,
      JSON.stringify(curricularTeachers)
    );
  }, [curricularTeachers]);

  useEffect(() => {
    persistWithNotice(
      CURRICULAR_SUBJECT_OVERRIDES_KEY,
      JSON.stringify(subjectOverrides)
    );
  }, [subjectOverrides]);

  useEffect(() => {
    persistWithNotice(
      TEMPLATES_STORAGE_KEY,
      JSON.stringify({ activeTemplateId, customTemplates })
    );
  }, [activeTemplateId, customTemplates]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(e.target as Node)
      ) {
        setDownloadMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDownloadMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const currentPlan: AnnualPlanState = useMemo(() => {
    const found = plansStore[activeKey];
    return found ? normalizePlan(found) : createSampleQuimica1MPlan(2026);
  }, [plansStore, activeKey]);

  const activeTemplate: PlanningTemplateModel = useMemo(() => {
    if (activeTemplateId === DEFAULT_LBA_TEMPLATE.id) return DEFAULT_LBA_TEMPLATE;
    return (
      customTemplates.find((t) => t.id === activeTemplateId) ??
      DEFAULT_LBA_TEMPLATE
    );
  }, [activeTemplateId, customTemplates]);

  const isFdSubject = isDifferentiatedSubject(currentPlan.subjectId);

  useEffect(() => {
    if (!isFdSubject && activeTab === 'differentiated') {
      setActiveTab('planner');
    }
  }, [isFdSubject, activeTab]);

  const weeks = useMemo(
    () => getEffectiveWeeksForPlan(currentPlan),
    [currentPlan]
  );

  const availableSubjects = useMemo(
    () => getSubjectsForLevel(currentPlan.gradeLevel),
    [currentPlan.gradeLevel]
  );

  const selectedDiffOption = useMemo(
    () =>
      isFdSubject
        ? getDifferentiatedOptionById(currentPlan.differentiatedOptionId)
        : undefined,
    [isFdSubject, currentPlan.differentiatedOptionId]
  );

  const currentOverrideKey = useMemo(
    () =>
      buildSubjectOverrideKey(
        currentPlan.subjectId,
        currentPlan.gradeLevel,
        currentPlan.differentiatedOptionId
      ),
    [currentPlan.subjectId, currentPlan.gradeLevel, currentPlan.differentiatedOptionId]
  );

  const oas = useMemo(
    () =>
      getEffectiveOasForCurricular(
        currentPlan.subjectId,
        currentPlan.gradeLevel,
        currentPlan.differentiatedOptionId,
        subjectOverrides
      ),
    [
      currentPlan.subjectId,
      currentPlan.gradeLevel,
      currentPlan.differentiatedOptionId,
      subjectOverrides,
    ]
  );

  const subjectActivities: SubjectActivity[] = useMemo(() => {
    const base = getTaggedActivitiesForSubject(currentPlan.subjectId);
    if (!selectedDiffOption) return base;
    const specificActs: SubjectActivity[] = selectedDiffOption.suggestedActivities.map(
      (rawText, idx) => {
        const unitMatch = rawText.match(/^\s*\[U([1-4])\]\s*(.+)$/i);
        const unit = (unitMatch ? Number(unitMatch[1]) : (idx % 4) + 1) as 1 | 2 | 3 | 4;
        const text = unitMatch ? unitMatch[2].trim() : rawText;
        return {
          id: `${selectedDiffOption.id}-act-${idx + 1}`,
          text,
          unit,
          topic: `Específico: ${selectedDiffOption.name} (U${unit})`,
        };
      }
    );
    return [...specificActs, ...base];
  }, [currentPlan.subjectId, selectedDiffOption]);

  const subjectObj = getSubjectById(currentPlan.subjectId);

  const resolvedSubjectName = useMemo(
    () =>
      getEffectiveSubjectName(
        currentPlan.subjectId,
        currentPlan.gradeLevel,
        currentPlan.differentiatedOptionId,
        subjectOverrides
      ),
    [
      currentPlan.subjectId,
      currentPlan.gradeLevel,
      currentPlan.differentiatedOptionId,
      subjectOverrides,
    ]
  );

  const safeCurricularYear = ALLOWED_CURRICULAR_YEARS.includes(
    activeCurricularYear as (typeof ALLOWED_CURRICULAR_YEARS)[number]
  )
    ? activeCurricularYear
    : 2026;

  const activeCurricularSelection: CurricularContextSelection = useMemo(() => {
    const stored = curricularStore.activeSelectionByYear[safeCurricularYear];
    if (stored) return stored;
    return {
      gradeLevel: currentPlan.gradeLevel,
      subjectId: currentPlan.subjectId,
      differentiatedOptionId: isDifferentiatedSubject(currentPlan.subjectId)
        ? currentPlan.differentiatedOptionId
        : undefined,
    };
  }, [
    curricularStore.activeSelectionByYear,
    safeCurricularYear,
    currentPlan.gradeLevel,
    currentPlan.subjectId,
    currentPlan.differentiatedOptionId,
  ]);

  const matchedAnnualPlanForCurricular: AnnualPlanState | undefined = useMemo(() => {
    const { gradeLevel, subjectId, differentiatedOptionId } = activeCurricularSelection;
    const direct = plansStore[buildPlanKey(safeCurricularYear, gradeLevel, subjectId)];
    if (
      direct &&
      (!isDifferentiatedSubject(subjectId) ||
        !differentiatedOptionId ||
        direct.differentiatedOptionId === differentiatedOptionId)
    ) {
      return normalizePlan(direct);
    }
    if (isDifferentiatedSubject(subjectId) && differentiatedOptionId) {
      for (const candidateSubj of ['fd_1', 'fd_2', 'fd_3'] as SubjectId[]) {
        const cand = plansStore[buildPlanKey(safeCurricularYear, gradeLevel, candidateSubj)];
        if (cand && cand.differentiatedOptionId === differentiatedOptionId) {
          return normalizePlan(cand);
        }
      }
    }
    return direct ? normalizePlan(direct) : undefined;
  }, [plansStore, safeCurricularYear, activeCurricularSelection]);

  const matchedCurricularWeeks = useMemo(
    () =>
      matchedAnnualPlanForCurricular
        ? getEffectiveWeeksForPlan(matchedAnnualPlanForCurricular)
        : generateSchoolYearWeeks(safeCurricularYear),
    [matchedAnnualPlanForCurricular, safeCurricularYear]
  );

  const activeCurricularReport: CurricularAnalysisReport = useMemo(() => {
    const { gradeLevel, subjectId, differentiatedOptionId } = activeCurricularSelection;
    const ctxKey = buildCurricularContextKey(
      safeCurricularYear,
      gradeLevel,
      subjectId,
      differentiatedOptionId
    );
    const existing = curricularStore.reportsByContext[ctxKey];
    if (existing) {
      return reconcileCurricularReport(existing, subjectOverrides);
    }

    const base = createDefaultCurricularReport(safeCurricularYear, {
      directorName,
      teacherName: matchedAnnualPlanForCurricular?.teachers ?? '',
      gradeLevel,
      subjectId,
      differentiatedOptionId,
      sections: matchedAnnualPlanForCurricular?.sections,
      subjectOverrides,
    });

    if (matchedAnnualPlanForCurricular) {
      const oasForCtx = getEffectiveOasForCurricular(
        subjectId,
        gradeLevel,
        differentiatedOptionId,
        subjectOverrides
      );
      const resolvedNameForCtx = getEffectiveSubjectName(
        subjectId,
        gradeLevel,
        differentiatedOptionId,
        subjectOverrides
      );
      const triangulated = triangulateCurricularReport(
        base,
        matchedAnnualPlanForCurricular,
        matchedCurricularWeeks,
        oasForCtx,
        resolvedNameForCtx
      );
      if (triangulated.oaAbordados > 0) {
        return triangulated;
      }
    }

    return base;
  }, [
    curricularStore.reportsByContext,
    safeCurricularYear,
    activeCurricularSelection,
    subjectOverrides,
    directorName,
    matchedAnnualPlanForCurricular,
    matchedCurricularWeeks,
  ]);

  const activeCurricularSubjectName = useMemo(
    () =>
      activeCurricularReport.customSubjectName.trim() ||
      getEffectiveSubjectName(
        activeCurricularReport.subjectId,
        activeCurricularReport.gradeLevel,
        activeCurricularReport.differentiatedOptionId,
        subjectOverrides
      ),
    [activeCurricularReport, subjectOverrides]
  );

  const activeCurricularOas = useMemo(
    () =>
      getEffectiveOasForCurricular(
        activeCurricularReport.subjectId,
        activeCurricularReport.gradeLevel,
        activeCurricularReport.differentiatedOptionId,
        subjectOverrides
      ),
    [
      activeCurricularReport.subjectId,
      activeCurricularReport.gradeLevel,
      activeCurricularReport.differentiatedOptionId,
      subjectOverrides,
    ]
  );

  const activeHistory = historyByKey[activeKey] ?? { past: [], future: [] };
  const canUndoPlan = activeHistory.past.length > 0;
  const canRedoPlan = activeHistory.future.length > 0;

  const pushHistory = (key: string, snapshot: AnnualPlanState, force = false) => {
    const now = Date.now();
    if (
      !force &&
      lastHistoryPushRef.current.key === key &&
      now - lastHistoryPushRef.current.ts < 800
    ) {
      return;
    }
    lastHistoryPushRef.current = { key, ts: now };
    setHistoryByKey((prev) => {
      const curr = prev[key] ?? { past: [], future: [] };
      const nextPast = [...curr.past, snapshot].slice(-MAX_HISTORY_STEPS);
      return {
        ...prev,
        [key]: { past: nextPast, future: [] },
      };
    });
  };

  const handleUndoPlanHistory = () => {
    const currHist = historyByKey[activeKey];
    if (!currHist || currHist.past.length === 0) return;
    const previousState = currHist.past[currHist.past.length - 1];
    const currentSnapshot = plansStore[activeKey] ? normalizePlan(plansStore[activeKey]) : currentPlan;
    setHistoryByKey((prev) => ({
      ...prev,
      [activeKey]: {
        past: currHist.past.slice(0, -1),
        future: [currentSnapshot, ...currHist.future].slice(0, MAX_HISTORY_STEPS),
      },
    }));
    setPlansStore((prev) => ({
      ...prev,
      [activeKey]: previousState,
    }));
    notify('Cambio deshecho.', 'info');
  };

  const handleRedoPlanHistory = () => {
    const currHist = historyByKey[activeKey];
    if (!currHist || currHist.future.length === 0) return;
    const nextState = currHist.future[0];
    const currentSnapshot = plansStore[activeKey] ? normalizePlan(plansStore[activeKey]) : currentPlan;
    setHistoryByKey((prev) => ({
      ...prev,
      [activeKey]: {
        past: [...currHist.past, currentSnapshot].slice(-MAX_HISTORY_STEPS),
        future: currHist.future.slice(1),
      },
    }));
    setPlansStore((prev) => ({
      ...prev,
      [activeKey]: nextState,
    }));
    notify('Cambio rehecho.', 'info');
  };

  useEffect(() => {
    const handleUndoRedoKeys = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (activeTab !== 'planner' && activeTab !== 'gantt') return;
      const keyLower = e.key.toLowerCase();
      if (keyLower === 'z' && !e.shiftKey) {
        if (canUndoPlan) {
          e.preventDefault();
          handleUndoPlanHistory();
        }
      } else if ((keyLower === 'z' && e.shiftKey) || keyLower === 'y') {
        if (canRedoPlan) {
          e.preventDefault();
          handleRedoPlanHistory();
        }
      }
    };
    window.addEventListener('keydown', handleUndoRedoKeys);
    return () => window.removeEventListener('keydown', handleUndoRedoKeys);
  });

  const updateCurrentPlan = (
    updater: (prev: AnnualPlanState) => AnnualPlanState,
    forceHistorySnapshot = false
  ) => {
    const baseTarget = plansStore[activeKey]
      ? normalizePlan(plansStore[activeKey])
      : currentPlan;
    pushHistory(activeKey, baseTarget, forceHistorySnapshot);
    setPlansStore((prev) => {
      const target = prev[activeKey] ? normalizePlan(prev[activeKey]) : currentPlan;
      return {
        ...prev,
        [activeKey]: updater(target),
      };
    });
  };

  const switchContext = (
    nextYear: number,
    nextGrade: GradeLevelId,
    nextSubject: SubjectId,
    carrySections?: CourseSection[],
    carryTeachers?: string,
    applySectionsDirectly = false
  ) => {
    // Validate subject exists in nextGrade
    const validSubjects = getSubjectsForLevel(nextGrade);
    const resolvedSubject = validSubjects.some((s) => s.id === nextSubject)
      ? nextSubject
      : validSubjects[0].id;

    const nextKey = buildPlanKey(nextYear, nextGrade, resolvedSubject);
    setPlansStore((prev) => {
      if (prev[nextKey]) {
        if (applySectionsDirectly && carrySections && carrySections.length > 0) {
          return {
            ...prev,
            [nextKey]: {
              ...normalizePlan(prev[nextKey]),
              sections: carrySections,
            },
          };
        }
        return prev;
      }
      // If changing only year from an existing plan, migrate entries cleanly to new year's calendar
      const prevPlan = prev[activeKey];
      if (
        prevPlan &&
        prevPlan.gradeLevel === nextGrade &&
        prevPlan.subjectId === resolvedSubject &&
        prevPlan.year !== nextYear
      ) {
        const nextWeeks = generateSchoolYearWeeks(nextYear);
        const nextVacations = getDefaultVacationsForYear(nextYear, nextWeeks);
        return {
          ...prev,
          [nextKey]: {
            ...normalizePlan(prevPlan),
            year: nextYear,
            sections:
              applySectionsDirectly && carrySections && carrySections.length > 0
                ? carrySections
                : prevPlan.sections,
            vacations: nextVacations,
          },
        };
      }

      const fresh = createEmptyPlan(
        nextYear,
        nextGrade,
        carrySections ?? currentPlan.sections,
        resolvedSubject,
        carryTeachers ?? currentPlan.teachers
      );
      return {
        ...prev,
        [nextKey]: fresh,
      };
    });
    setActiveKey(nextKey);
  };

  const handleToggleSection = (sec: CourseSection) => {
    updateCurrentPlan((prev) => {
      const exists = prev.sections.includes(sec);
      const next = exists
        ? prev.sections.filter((s) => s !== sec)
        : [...prev.sections, sec].sort();
      return {
        ...prev,
        sections: next.length > 0 ? next : [sec],
      };
    });
  };

  const handleUpdateEntry = (weekNumber: number, entry: PlanningWeekEntry) => {
    updateCurrentPlan((prev) => ({
      ...prev,
      entries: {
        ...prev.entries,
        [weekNumber]: entry,
      },
    }));
  };

  const handleApplyBatch = (updates: Record<number, PlanningWeekEntry>) => {
    updateCurrentPlan((prev) => ({
      ...prev,
      entries: {
        ...prev.entries,
        ...updates,
      },
    }));
  };

  const handleClearWeek = (weekNumber: number) => {
    updateCurrentPlan((prev) => ({
      ...prev,
      entries: {
        ...prev.entries,
        [weekNumber]: {
          weekNumber,
          unitNumber: prev.entries[weekNumber]?.unitNumber ?? 1,
          hours: prev.defaultHoursPerWeek,
          oaIds: [],
          oatIds: [],
          attitudinalIds: [],
          customOaText: undefined,
          customOatText: undefined,
          customColumns: undefined,
          classes: buildDefaultClassesForWeek(
            weekNumber,
            prev.defaultHoursPerWeek,
            prev.classesPerWeek
          ),
        },
      },
    }));
  };

  const handleUpdateHoursAndClasses = (
    nextHours: number,
    nextClassesCount: number,
    applyToAllWeeks = false
  ) => {
    const safeHours = Math.max(1, Math.min(20, nextHours));
    const safeClasses = Math.max(1, Math.min(4, nextClassesCount));

    updateCurrentPlan((prev) => {
      const nextEntries: Record<number, PlanningWeekEntry> = { ...prev.entries };
      for (const wk of weeks) {
        const existing = nextEntries[wk.weekNumber];
        const existingClasses = existing ? getNormalizedClasses(existing) : [];
        const isEmpty =
          !existing ||
          (existing.oaIds.length === 0 &&
            !existing.customOaText?.trim() &&
            existingClasses.every(
              (c) =>
                c.activities.length === 0 && c.evaluationType === 'Sin evaluación'
            ));

        if (applyToAllWeeks || isEmpty) {
          const template = buildDefaultClassesForWeek(
            wk.weekNumber,
            safeHours,
            safeClasses
          );
          const mergedClasses = template.map((cls, idx) => {
            const oldCls = existingClasses[idx];
            if (!oldCls) return cls;
            return {
              ...cls,
              activities: oldCls.activities,
              evaluationType: oldCls.evaluationType,
              evaluationPercentage: oldCls.evaluationPercentage,
              evaluationInstrument: oldCls.evaluationInstrument,
            };
          });
          nextEntries[wk.weekNumber] = {
            ...(existing ?? {
              weekNumber: wk.weekNumber,
              unitNumber: wk.semester === 1 ? 1 : 3,
              oaIds: [],
            }),
            weekNumber: wk.weekNumber,
            hours: safeHours,
            classes: mergedClasses,
          };
        }
      }

      return {
        ...prev,
        defaultHoursPerWeek: safeHours,
        classesPerWeek: safeClasses,
        entries: nextEntries,
      };
    });

    if (applyToAllWeeks) {
      setAppliedHoursFlash(true);
      window.setTimeout(() => setAppliedHoursFlash(false), 1800);
    }
  };

  const handleToggleOaWeek = (oaId: string, weekNumber: number) => {
    const oaObj = oas.find((o) => o.id === oaId);
    const weekMeta = weeks.find((w) => w.weekNumber === weekNumber);
    if (!weekMeta || getWeekVacationLabel(weekNumber, currentPlan.vacations)) return;

    updateCurrentPlan((prev) => {
      const existing = prev.entries[weekNumber];
      const currentOas = existing?.oaIds ?? [];
      const exists = currentOas.includes(oaId);
      const nextOas = exists
        ? currentOas.filter((id) => id !== oaId)
        : [...currentOas, oaId];

      const nextEntry: PlanningWeekEntry = existing
        ? {
            ...existing,
            unitNumber:
              !exists && oaObj && oaObj.unit >= 1 && oaObj.unit <= 4 && currentOas.length === 0
                ? oaObj.unit
                : existing.unitNumber,
            oaIds: nextOas,
          }
        : {
            weekNumber,
            unitNumber: oaObj && oaObj.unit >= 1 && oaObj.unit <= 4 ? oaObj.unit : 1,
            hours: prev.defaultHoursPerWeek,
            oaIds: nextOas,
            classes: buildDefaultClassesForWeek(
              weekNumber,
              prev.defaultHoursPerWeek,
              prev.classesPerWeek
            ),
          };

      return {
        ...prev,
        entries: {
          ...prev.entries,
          [weekNumber]: nextEntry,
        },
      };
    });
  };

  const handleAssignOaRange = (
    oaId: string,
    startWeek: number,
    endWeek: number,
    mode: 'add' | 'clear'
  ) => {
    const oaObj = oas.find((o) => o.id === oaId);
    const from = Math.min(startWeek, endWeek);
    const to = Math.max(startWeek, endWeek);

    updateCurrentPlan((prev) => {
      const nextEntries = { ...prev.entries };
      for (const wk of weeks) {
        if (wk.weekNumber < from || wk.weekNumber > to) continue;
        if (getWeekVacationLabel(wk.weekNumber, prev.vacations)) continue;

        const existing = nextEntries[wk.weekNumber];
        const currentOas = existing?.oaIds ?? [];
        const nextOas =
          mode === 'add'
            ? currentOas.includes(oaId)
              ? currentOas
              : [...currentOas, oaId]
            : currentOas.filter((id) => id !== oaId);

        nextEntries[wk.weekNumber] = existing
          ? {
              ...existing,
              unitNumber:
                mode === 'add' &&
                oaObj &&
                oaObj.unit >= 1 &&
                oaObj.unit <= 4 &&
                currentOas.length === 0
                  ? oaObj.unit
                  : existing.unitNumber,
              oaIds: nextOas,
            }
          : {
              weekNumber: wk.weekNumber,
              unitNumber: oaObj && oaObj.unit >= 1 && oaObj.unit <= 4 ? oaObj.unit : 1,
              hours: prev.defaultHoursPerWeek,
              oaIds: nextOas,
              classes: buildDefaultClassesForWeek(
                wk.weekNumber,
                prev.defaultHoursPerWeek,
                prev.classesPerWeek
              ),
            };
      }

      return {
        ...prev,
        entries: nextEntries,
      };
    });
  };

  const restorePlanSnapshot = (snap: { key: string; state: AnnualPlanState }) => {
    setPlansStore((prev) => ({
      ...prev,
      [snap.key]: snap.state,
    }));
    setLastPlanSnapshot(null);
    notify('Planificación restaurada al estado anterior.', 'info');
  };

  const restoreCurricularSnapshot = (snap: {
    key: string;
    state: CurricularAnalysisReport;
  }) => {
    setCurricularStore((prev) => ({
      ...prev,
      reportsByContext: {
        ...prev.reportsByContext,
        [snap.key]: snap.state,
      },
    }));
    setLastCurricularSnapshot(null);
    notify('Ficha de Análisis Curricular restaurada al estado anterior.', 'info');
  };

  const handleResetPlan = () => {
    const snap = {
      key: activeKey,
      label: 'antes de restaurar',
      state: currentPlan,
    };
    setLastPlanSnapshot(snap);
    const isSample =
      currentPlan.year === 2026 &&
      currentPlan.gradeLevel === '1M' &&
      currentPlan.subjectId === 'quimica';
    const next = isSample
      ? createSampleQuimica1MPlan(2026)
      : createEmptyPlan(
          currentPlan.year,
          currentPlan.gradeLevel,
          currentPlan.sections,
          currentPlan.subjectId,
          currentPlan.teachers
        );
    setPlansStore((prev) => ({
      ...prev,
      [activeKey]: next,
    }));
    notify(
      'Semanas restauradas.',
      'info',
      'Deshacer',
      () => restorePlanSnapshot(snap)
    );
  };

  const handleAutoDistributeSubject = () => {
    const snap = {
      key: activeKey,
      label: 'antes de distribuir',
      state: currentPlan,
    };
    setLastPlanSnapshot(snap);
    const result = autoDistributePlanEntries(
      currentPlan,
      weeks,
      oas,
      subjectActivities
    );
    updateCurrentPlan((prev) => ({
      ...prev,
      entries: result.entries,
    }));
    const octMsg = result.octoberAnchorOaCode
      ? ` · ${result.octoberAnchorOaCode} inicia en octubre (Sem. ${result.octoberAnchorWeek})`
      : '';
    const msg = `Distribución equitativa lista: ${result.activeWeeksCount} semanas (${result.assignedOasCount} OAs)${octMsg}`;
    setAutoDistributeFlash(msg);
    notify(msg, 'success', 'Deshacer', () => restorePlanSnapshot(snap));
    window.setTimeout(() => setAutoDistributeFlash(null), 5000);
  };

  const handleUpdateWeekDates = (
    weekNumber: number,
    startDate: string,
    endDate: string,
    cascadeFollowing = false,
    resetOverride = false
  ) => {
    updateCurrentPlan((prev) => {
      const nextCustom = { ...(prev.customWeekDates ?? {}) };
      if (resetOverride) {
        delete nextCustom[weekNumber];
        return {
          ...prev,
          customWeekDates: Object.keys(nextCustom).length > 0 ? nextCustom : undefined,
        };
      }
      const baseWeeks = generateSchoolYearWeeks(prev.year);
      const updated = buildShiftedWeekDates(
        baseWeeks,
        prev.customWeekDates,
        weekNumber,
        startDate,
        endDate,
        cascadeFollowing
      );
      return {
        ...prev,
        customWeekDates: updated,
      };
    });
  };

  const handleResetAllWeekDates = () => {
    updateCurrentPlan((prev) => ({
      ...prev,
      customWeekDates: undefined,
    }));
  };

  const handleSelectDifferentiatedOption = (opt: DifferentiatedSubjectOption) => {
    const allowedOaIds = new Set(opt.oas.map((o) => o.id));
    updateCurrentPlan((prev) => {
      const switchingOption =
        prev.differentiatedOptionId && prev.differentiatedOptionId !== opt.id;
      if (!switchingOption) {
        return {
          ...prev,
          differentiatedOptionId: opt.id,
        };
      }
      const cleanedEntries: Record<number, PlanningWeekEntry> = {};
      for (const [wkStr, ent] of Object.entries(prev.entries)) {
        cleanedEntries[Number(wkStr)] = {
          ...ent,
          oaIds: ent.oaIds.filter(
            (id) => allowedOaIds.has(id) || id.startsWith('custom-')
          ),
        };
      }
      return {
        ...prev,
        differentiatedOptionId: opt.id,
        entries: cleanedEntries,
      };
    });
  };

  const handleDirectorNameChange = (nextDirector: string) => {
    setDirectorName(nextDirector);
    setCurricularStore((prev) => {
      if (Object.keys(prev.reportsByContext).length === 0) return prev;
      const nextReports: Record<string, CurricularAnalysisReport> = {};
      for (const [ctxKey, rep] of Object.entries(prev.reportsByContext)) {
        nextReports[ctxKey] = {
          ...rep,
          directorName: nextDirector,
        };
      }
      return {
        ...prev,
        reportsByContext: nextReports,
      };
    });
  };

  const handleAddAndActivateTemplate = (tpl: PlanningTemplateModel) => {
    setCustomTemplates((prev) => [...prev, tpl]);
    setActiveTemplateId(tpl.id);
  };

  const handleUpdateTemplate = (tpl: PlanningTemplateModel) => {
    setCustomTemplates((prev) => prev.map((t) => (t.id === tpl.id ? tpl : t)));
  };

  const handleDeleteTemplate = (tplId: string) => {
    setCustomTemplates((prev) => prev.filter((t) => t.id !== tplId));
    if (activeTemplateId === tplId) {
      setActiveTemplateId(DEFAULT_LBA_TEMPLATE.id);
    }
  };

  const coursesLabel = formatCoursesLabel(currentPlan.gradeLevel, currentPlan.sections);
  const displaySubjectTitle = isFdSubject ? resolvedSubjectName : subjectObj.name;

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'planner', label: 'Planificación' },
    ...(isFdSubject
      ? [{ id: 'differentiated' as ActiveTab, label: 'Diferenciados' }]
      : []),
    { id: 'courses', label: 'Calendario' },
    { id: 'gantt', label: 'Gantt' },
    { id: 'preview', label: 'Vista Previa' },
    { id: 'nodes', label: 'Nodos Locales' },
    { id: 'implementation', label: 'Análisis DAEM' },
    { id: 'utp', label: 'Resumen UTP' },
    { id: 'templates', label: 'Modelos' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-5 px-6 py-3.5">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('planner');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Planificador LBA
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-4 text-[13px] font-medium">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'border-red-800 text-red-900 font-semibold'
                    : item.id === 'differentiated'
                    ? 'border-transparent text-red-800 hover:text-red-900 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Backup + Install App + Primary Document Exporter */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setBackupModalOpen(true)}
              title="Descargar o restaurar respaldo local en formato JSON"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              <HardDrive className="h-3.5 w-3.5 text-red-800" />
              <span className="hidden sm:inline">Respaldo</span>
            </button>
            <PWAInstallButton />

            <div className="relative shrink-0" ref={downloadMenuRef}>
              <button
                type="button"
                onClick={() => setDownloadMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-900 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Descargar Documentos
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {downloadMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-500">
                    Documento 1: Planificación Anual {currentPlan.year}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      runExport('Planificación Word (.docx)', async () => {
                        const { exportPlanificacionDocx } = await import('./utils/exportPlanDoc');
                        await exportPlanificacionDocx(
                          currentPlan,
                          weeks,
                          oas,
                          activeTemplate,
                          displaySubjectTitle,
                          directorName,
                          utpHeadName
                        );
                      })
                    }
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <FileText className="h-4 w-4 text-red-800 shrink-0" />
                    <div>
                      <div className="font-semibold">Planificación en Word (.docx)</div>
                      <div className="text-[11px] text-slate-500">
                        {activeTemplate.id === DEFAULT_LBA_TEMPLATE.id
                          ? 'Formato oficial UTP / Adaptado editable'
                          : `Modelo: ${activeTemplate.name}`}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      runExport('Planificación PDF', async () => {
                        const { exportPlanificacionPdf } = await import('./utils/exportPlanDoc');
                        await exportPlanificacionPdf(
                          currentPlan,
                          weeks,
                          oas,
                          activeTemplate,
                          displaySubjectTitle,
                          directorName,
                          utpHeadName
                        );
                      })
                    }
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <Download className="h-4 w-4 text-slate-700 shrink-0" />
                    <div>
                      <div className="font-semibold">Planificación en PDF (.pdf)</div>
                      <div className="text-[11px] text-slate-500">Incluye fechas adaptadas y firmas</div>
                    </div>
                  </button>

                  <div className="my-1.5 border-t border-slate-100" />

                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-500">
                    Documento 2: Carta Gantt de Temporalización
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      runExport('Carta Gantt PDF', async () => {
                        const { exportCartaGanttPdf } = await import('./utils/exportGanttDoc');
                        await exportCartaGanttPdf(
                          currentPlan,
                          weeks,
                          oas,
                          activeTemplate,
                          displaySubjectTitle
                        );
                      })
                    }
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <Download className="h-4 w-4 text-red-800 shrink-0" />
                    <div>
                      <div className="font-semibold">Carta Gantt en PDF Horizontal</div>
                      <div className="text-[11px] text-slate-500">Temporalización anual por OA y mes</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      runExport('Carta Gantt Excel (.xlsx)', async () => {
                        const { exportCartaGanttExcel } = await import('./utils/exportGanttDoc');
                        await exportCartaGanttExcel(
                          currentPlan,
                          weeks,
                          oas,
                          activeTemplate,
                          displaySubjectTitle
                        );
                      })
                    }
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-emerald-700 shrink-0" />
                    <div>
                      <div className="font-semibold">Carta Gantt en Excel (.xlsx)</div>
                      <div className="text-[11px] text-slate-500">Matriz con barras coloreadas y horas</div>
                    </div>
                  </button>

                  <div className="my-1.5 border-t border-slate-100" />

                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-500">
                    Documento 3: Análisis Curricular DAEM ({activeCurricularReport.year})
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      runExport('Análisis Curricular PDF (DAEM)', async () => {
                        const { exportCurricularAnalysisPdf } = await import('./utils/exportImplementationPdf');
                        await exportCurricularAnalysisPdf(
                          activeCurricularReport,
                          activeCurricularSubjectName
                        );
                      })
                    }
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <Download className="h-4 w-4 text-red-800 shrink-0" />
                    <div>
                      <div className="font-semibold">Análisis Curricular Oficial (.pdf)</div>
                      <div className="text-[11px] text-slate-500">Formato DAEM Villarrica con logos y Anexo</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      runExport('Análisis Curricular Word (.docx)', async () => {
                        const { exportCurricularAnalysisDocx } = await import('./utils/exportImplementationPdf');
                        await exportCurricularAnalysisDocx(
                          activeCurricularReport,
                          activeCurricularSubjectName
                        );
                      })
                    }
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <FileText className="h-4 w-4 text-slate-700 shrink-0" />
                    <div>
                      <div className="font-semibold">Análisis Curricular Word (.docx)</div>
                      <div className="text-[11px] text-slate-500">Editable con logos municipales DAEM</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tablet/Mobile navigation row */}
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto border-t border-slate-100 px-4 py-2 text-xs font-medium">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`rounded-md px-3 py-1.5 whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'bg-red-800 text-white font-semibold'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Workspace */}
      <main id="top" className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
        {/* Institutional Context Strip ONLY for Planificación Anual tabs */}
        {activeTab !== 'implementation' && activeTab !== 'nodes' && activeTab !== 'utp' && (
        <section className="no-print rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
            <div className="flex items-center gap-3.5">
              <img
                src={activeTemplate.logoDataUrl || INSTITUTION_INFO.logoPath}
                alt={`Logo ${activeTemplate.institutionName}`}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded object-contain shrink-0"
              />
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  {activeTemplate.institutionName} — Planificación Anual {currentPlan.year}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{activeTemplate.department}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTemplate.email}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700 tabular-nums">
                    {displaySubjectTitle} ({coursesLabel}) · {currentPlan.defaultHoursPerWeek} hrs/sem · {currentPlan.classesPerWeek}{' '}
                    {currentPlan.classesPerWeek === 1 ? 'clase/sem' : 'clases/sem'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeTemplate.id !== DEFAULT_LBA_TEMPLATE.id && (
                <button
                  type="button"
                  onClick={() => setActiveTemplateId(DEFAULT_LBA_TEMPLATE.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-900 hover:bg-red-100 whitespace-nowrap shrink-0"
                >
                  Modelo: {activeTemplate.name} · Restaurar LBA
                </button>
              )}
              {isFdSubject && (
                <button
                  type="button"
                  onClick={() => setActiveTab('differentiated')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-50 whitespace-nowrap shrink-0"
                >
                  {selectedDiffOption
                    ? `Diferenciado: ${selectedDiffOption.name}`
                    : 'Elegir Diferenciado (27 áreas)'}
                </button>
              )}
              <button
                type="button"
                onClick={handleAutoDistributeSubject}
                title="Completa todas las semanas lectivas rellenando toda la columna de Objetivos (repitiendo OAs por unidad cuando sea necesario) y actividades por clase, saltando vacaciones. Actualiza Planificación Anual y Carta Gantt."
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
                  ? autoDistributeFlash
                  : 'Completar Planificación (OAs y Act.)'}
              </button>
              <button
                type="button"
                onClick={handleResetPlan}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restaurar semanas
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
            {/* Año */}
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Año Escolar
              </label>
              <select
                value={currentPlan.year}
                onChange={(e) =>
                  switchContext(
                    Number(e.target.value),
                    currentPlan.gradeLevel,
                    currentPlan.subjectId
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
              >
                {[2025, 2026, 2027, 2028, 2029, 2030].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* Nivel */}
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nivel
              </label>
              <select
                value={currentPlan.gradeLevel}
                onChange={(e) =>
                  switchContext(
                    currentPlan.year,
                    e.target.value as GradeLevelId,
                    currentPlan.subjectId
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
              >
                {GRADE_LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.label} ({lvl.romanLabel})
                  </option>
                ))}
              </select>
            </div>

            {/* Cursos A-D */}
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Curso(s)
              </label>
              <button
                type="button"
                onClick={() => setActiveTab('courses')}
                className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm font-semibold text-slate-900 hover:border-red-700"
              >
                <span className="truncate">{coursesLabel}</span>
                <span className="text-[11px] font-medium text-red-800">Elegir</span>
              </button>
            </div>

            {/* Asignatura */}
            <div className="lg:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Asignatura (MINEDUC)
              </label>
              <select
                value={currentPlan.subjectId}
                onChange={(e) =>
                  switchContext(
                    currentPlan.year,
                    currentPlan.gradeLevel,
                    e.target.value as SubjectId
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
              >
                {availableSubjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Docentes */}
            <div className="lg:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Docente(s)
              </label>
              <input
                type="text"
                value={currentPlan.teachers}
                onChange={(e) =>
                  updateCurrentPlan((prev) => ({
                    ...prev,
                    teachers: e.target.value,
                  }))
                }
                placeholder="Nombre del o los docentes..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-red-700 focus:outline-none"
              />
            </div>

            {/* Director/a */}
            <div className="lg:col-span-6">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Director/a del Establecimiento
              </label>
              <input
                type="text"
                value={directorName}
                onChange={(e) => handleDirectorNameChange(e.target.value)}
                placeholder="Nombre completo Director/a (se sincroniza en las firmas finales)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-red-700 focus:outline-none"
              />
            </div>

            {/* Jefe de UTP */}
            <div className="lg:col-span-6">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Jefe de UTP / Jefe Técnico
              </label>
              <input
                type="text"
                value={utpHeadName}
                onChange={(e) => setUtpHeadName(e.target.value)}
                placeholder="Nombre completo Jefe de UTP (se sincroniza en las firmas finales)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-red-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Weekly Hours & Classes per Week Scheduler Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Clock className="h-4 w-4 text-red-800 shrink-0" />
                <span>Carga Horaria de la Asignatura:</span>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="global-hours-week"
                  className="text-xs font-medium text-slate-600"
                >
                  Horas semanales
                </label>
                <select
                  id="global-hours-week"
                  value={currentPlan.defaultHoursPerWeek}
                  onChange={(e) =>
                    handleUpdateHoursAndClasses(
                      Number(e.target.value),
                      currentPlan.classesPerWeek,
                      false
                    )
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((h) => (
                    <option key={h} value={h}>
                      {h} {h === 1 ? 'hora' : 'horas'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="global-classes-week"
                  className="text-xs font-medium text-slate-600"
                >
                  Clases por semana
                </label>
                <select
                  id="global-classes-week"
                  value={currentPlan.classesPerWeek}
                  onChange={(e) =>
                    handleUpdateHoursAndClasses(
                      currentPlan.defaultHoursPerWeek,
                      Number(e.target.value),
                      false
                    )
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
                >
                  {[1, 2, 3, 4].map((c) => (
                    <option key={c} value={c}>
                      {c} {c === 1 ? 'clase' : 'clases'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                handleUpdateHoursAndClasses(
                  currentPlan.defaultHoursPerWeek,
                  currentPlan.classesPerWeek,
                  true
                )
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                appliedHoursFlash
                  ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                  : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
              }`}
            >
              {appliedHoursFlash && <Check className="h-3.5 w-3.5" />}
              {appliedHoursFlash
                ? 'Horas aplicadas a todo el año'
                : 'Aplicar horas y clases a todas las semanas'}
            </button>
          </div>
        </section>
        )}

        {/* Active Tab Viewport */}
        {activeTab === 'planner' && (
          <PlannerWorkspace
            plan={currentPlan}
            weeks={weeks}
            oas={oas}
            subjectActivities={subjectActivities}
            template={activeTemplate}
            subjectName={displaySubjectTitle}
            overrideKey={currentOverrideKey}
            subjectOverride={subjectOverrides[currentOverrideKey]}
            onUpdateSubjectOverride={(key, override) =>
              setSubjectOverrides((prev) => {
                const copy = { ...prev };
                if (!override) delete copy[key];
                else copy[key] = override;
                return copy;
              })
            }
            directorName={directorName}
            utpHeadName={utpHeadName}
            teachersDirectory={curricularTeachers}
            onAddTeacherToDirectory={(teacher) =>
              setCurricularTeachers((prev) => [
                ...prev,
                { ...teacher, id: `doc-${Date.now()}` },
              ])
            }
            onUpdatePlanMeta={updateCurrentPlan}
            onUpdateEntry={handleUpdateEntry}
            onApplyBatch={handleApplyBatch}
            onClearWeek={handleClearWeek}
            onUpdateVacations={(vacations: VacationConfig) =>
              updateCurrentPlan((prev) => ({ ...prev, vacations }))
            }
            onUpdateWeekDates={handleUpdateWeekDates}
            onResetAllWeekDates={handleResetAllWeekDates}
            onAutoDistribute={handleAutoDistributeSubject}
            autoDistributeFlash={autoDistributeFlash}
            onOpenLocalNodes={() => setActiveTab('nodes')}
            canUndo={canUndoPlan}
            canRedo={canRedoPlan}
            onUndo={handleUndoPlanHistory}
            onRedo={handleRedoPlanHistory}
            onOpenDuplicate={() => setDuplicateModalOpen(true)}
            onSwapWeeks={(weekA, weekB) => {
              updateCurrentPlan(
                (prev) => ({
                  ...prev,
                  entries: swapWeekEntryContents(
                    prev.entries,
                    weekA,
                    weekB,
                    prev.defaultHoursPerWeek,
                    prev.classesPerWeek
                  ),
                }),
                true
              );
              notify(
                `Contenido intercambiado entre Semana ${weekA} y Semana ${weekB}.`,
                'success'
              );
            }}
          />
        )}

        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs font-medium text-slate-500">
              Cargando módulo...
            </div>
          }
        >
          {activeTab === 'differentiated' && isFdSubject && (
            <DifferentiatedOptionsTab
              gradeLevel={currentPlan.gradeLevel}
              subjectId={currentPlan.subjectId}
              selectedOptionId={currentPlan.differentiatedOptionId}
              onSelectOption={handleSelectDifferentiatedOption}
              onGoToPlanner={() => setActiveTab('planner')}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesCalendarTab
              plan={currentPlan}
              weeks={weeks}
              onChangeYear={(yr) =>
                switchContext(yr, currentPlan.gradeLevel, currentPlan.subjectId)
              }
              onChangeGrade={(g) =>
                switchContext(currentPlan.year, g, currentPlan.subjectId)
              }
              onSelectGradeAndSections={(g, secs) =>
                switchContext(
                  currentPlan.year,
                  g,
                  currentPlan.subjectId,
                  secs,
                  currentPlan.teachers,
                  true
                )
              }
              onToggleSection={handleToggleSection}
              onSelectAllSections={(sections) =>
                updateCurrentPlan((prev) => ({ ...prev, sections }))
              }
              onUpdateVacations={(vacations: VacationConfig) =>
                updateCurrentPlan((prev) => ({ ...prev, vacations }))
              }
            />
          )}

          {activeTab === 'gantt' && (
            <GanttChartTab
              plan={currentPlan}
              weeks={weeks}
              oas={oas}
              template={activeTemplate}
              subjectNameOverride={displaySubjectTitle}
              onToggleOaWeek={handleToggleOaWeek}
              onAssignOaRange={handleAssignOaRange}
              onAutoDistribute={handleAutoDistributeSubject}
              autoDistributeFlash={autoDistributeFlash}
              onNotify={(msg, kind) => notify(msg, kind)}
            />
          )}

          {activeTab === 'preview' && (
            <DocumentPreviewTab
              plan={currentPlan}
              weeks={weeks}
              oas={oas}
              template={activeTemplate}
              subjectNameOverride={displaySubjectTitle}
              directorName={directorName}
              utpHeadName={utpHeadName}
              onNotify={(msg, kind) => notify(msg, kind)}
            />
          )}

          {activeTab === 'nodes' && (
            <LocalThinkingNodesPanel
              plan={currentPlan}
              weeks={weeks}
              oas={oas}
              subjectActivities={subjectActivities}
              planSubjectName={displaySubjectTitle}
              report={activeCurricularReport}
              reportWeeks={matchedCurricularWeeks}
              reportOas={activeCurricularOas}
              reportSubjectName={activeCurricularSubjectName}
              canUndoPlan={Boolean(lastPlanSnapshot)}
              canUndoCurricular={Boolean(lastCurricularSnapshot)}
              undoPlanLabel={lastPlanSnapshot?.label}
              undoCurricularLabel={lastCurricularSnapshot?.label}
              onUndoPlan={() => lastPlanSnapshot && restorePlanSnapshot(lastPlanSnapshot)}
              onUndoCurricular={() =>
                lastCurricularSnapshot && restoreCurricularSnapshot(lastCurricularSnapshot)
              }
              onAlignCurricularContext={() => {
                const targetYear = ALLOWED_CURRICULAR_YEARS.includes(
                  currentPlan.year as (typeof ALLOWED_CURRICULAR_YEARS)[number]
                )
                  ? currentPlan.year
                  : safeCurricularYear;
                setActiveCurricularYear(targetYear);
                setCurricularStore((prev) => ({
                  ...prev,
                  activeSelectionByYear: {
                    ...prev.activeSelectionByYear,
                    [targetYear]: {
                      gradeLevel: currentPlan.gradeLevel,
                      subjectId: currentPlan.subjectId,
                      differentiatedOptionId: isDifferentiatedSubject(currentPlan.subjectId)
                        ? currentPlan.differentiatedOptionId
                        : undefined,
                    },
                  },
                }));
                notify(
                  `Ficha DAEM alineada con ${displaySubjectTitle} (${targetYear}).`,
                  'info'
                );
              }}
              onApplyPlanEntries={(entries, summary) => {
                const snap = {
                  key: activeKey,
                  label: 'antes de nodos',
                  state: currentPlan,
                };
                setLastPlanSnapshot(snap);
                updateCurrentPlan((prev) => ({
                  ...prev,
                  entries,
                }));
                notify(summary, 'success', 'Deshacer', () => restorePlanSnapshot(snap));
              }}
              onApplyCurricularReport={(nextReport, summary) => {
                const ctxKey = buildCurricularContextKey(
                  nextReport.year,
                  nextReport.gradeLevel,
                  nextReport.subjectId,
                  nextReport.differentiatedOptionId
                );
                const snap = {
                  key: ctxKey,
                  label: 'antes de nodos',
                  state: activeCurricularReport,
                };
                setLastCurricularSnapshot(snap);
                setCurricularStore((prev) => ({
                  activeSelectionByYear: {
                    ...prev.activeSelectionByYear,
                    [nextReport.year]: {
                      gradeLevel: nextReport.gradeLevel,
                      subjectId: nextReport.subjectId,
                      differentiatedOptionId: nextReport.differentiatedOptionId,
                    },
                  },
                  reportsByContext: {
                    ...prev.reportsByContext,
                    [ctxKey]: nextReport,
                  },
                }));
                notify(summary, 'success', 'Deshacer', () =>
                  restoreCurricularSnapshot(snap)
                );
              }}
              onApplyBoth={(entries, nextReport, summary) => {
                const planSnap = {
                  key: activeKey,
                  label: 'antes de nodos',
                  state: currentPlan,
                };
                const ctxKey = buildCurricularContextKey(
                  nextReport.year,
                  nextReport.gradeLevel,
                  nextReport.subjectId,
                  nextReport.differentiatedOptionId
                );
                const currSnap = {
                  key: ctxKey,
                  label: 'antes de nodos',
                  state: activeCurricularReport,
                };
                setLastPlanSnapshot(planSnap);
                setLastCurricularSnapshot(currSnap);
                updateCurrentPlan((prev) => ({
                  ...prev,
                  entries,
                }));
                setCurricularStore((prev) => ({
                  activeSelectionByYear: {
                    ...prev.activeSelectionByYear,
                    [nextReport.year]: {
                      gradeLevel: nextReport.gradeLevel,
                      subjectId: nextReport.subjectId,
                      differentiatedOptionId: nextReport.differentiatedOptionId,
                    },
                  },
                  reportsByContext: {
                    ...prev.reportsByContext,
                    [ctxKey]: nextReport,
                  },
                }));
                notify(summary, 'success', 'Deshacer ambos', () => {
                  restorePlanSnapshot(planSnap);
                  restoreCurricularSnapshot(currSnap);
                });
              }}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onNotify={(msg, kind) => notify(msg, kind)}
            />
          )}

          {activeTab === 'implementation' && (
            <ImplementationAnalysisTab
              report={activeCurricularReport}
              matchedAnnualPlan={matchedAnnualPlanForCurricular}
              weeks={matchedCurricularWeeks}
              onChangeYear={(yr) => setActiveCurricularYear(yr)}
              onSelectContext={(year, gradeLevel, subjectId, differentiatedOptionId) => {
                // Si se selecciona un ramo FD sin electivo explícito, heredar electivo del plan si existe
                let resolvedDiff = isDifferentiatedSubject(subjectId)
                  ? differentiatedOptionId
                  : undefined;
                if (isDifferentiatedSubject(subjectId) && !resolvedDiff) {
                  const directPlan = plansStore[buildPlanKey(year, gradeLevel, subjectId)];
                  resolvedDiff = directPlan?.differentiatedOptionId;
                }
                setCurricularStore((prev) => ({
                  ...prev,
                  activeSelectionByYear: {
                    ...prev.activeSelectionByYear,
                    [year]: {
                      gradeLevel,
                      subjectId,
                      differentiatedOptionId: resolvedDiff,
                    },
                  },
                }));
              }}
              onUpdateReport={(nextReport) => {
                const ctxKey = buildCurricularContextKey(
                  nextReport.year,
                  nextReport.gradeLevel,
                  nextReport.subjectId,
                  nextReport.differentiatedOptionId
                );
                setCurricularStore((prev) => ({
                  activeSelectionByYear: {
                    ...prev.activeSelectionByYear,
                    [nextReport.year]: {
                      gradeLevel: nextReport.gradeLevel,
                      subjectId: nextReport.subjectId,
                      differentiatedOptionId: nextReport.differentiatedOptionId,
                    },
                  },
                  reportsByContext: {
                    ...prev.reportsByContext,
                    [ctxKey]: nextReport,
                  },
                }));
                if (nextReport.directorName !== directorName) {
                  setDirectorName(nextReport.directorName);
                }
              }}
              teachersDirectory={curricularTeachers}
              onAddTeacher={(teacher) =>
                setCurricularTeachers((prev) => [
                  ...prev,
                  { ...teacher, id: `doc-${Date.now()}` },
                ])
              }
              onDeleteTeacher={(id) =>
                setCurricularTeachers((prev) => prev.filter((t) => t.id !== id))
              }
              subjectOverrides={subjectOverrides}
              onUpdateSubjectOverride={(key, override) =>
                setSubjectOverrides((prev) => {
                  const copy = { ...prev };
                  if (!override) {
                    delete copy[key];
                  } else {
                    copy[key] = override;
                  }
                  return copy;
                })
              }
              onOpenLocalNodes={() => setActiveTab('nodes')}
              onProjectToNextYear={() => {
                if (activeCurricularReport.year >= 2030) return;
                const targetYear = activeCurricularReport.year + 1;
                const targetKey = buildPlanKey(
                  targetYear,
                  activeCurricularReport.gradeLevel,
                  activeCurricularReport.subjectId
                );
                const prevTargetPlan = plansStore[targetKey];
                const projActivities: SubjectActivity[] = (() => {
                  const base = getTaggedActivitiesForSubject(activeCurricularReport.subjectId);
                  const diffOpt = isDifferentiatedSubject(activeCurricularReport.subjectId)
                    ? getDifferentiatedOptionById(activeCurricularReport.differentiatedOptionId)
                    : undefined;
                  if (!diffOpt) return base;
                  const specific: SubjectActivity[] = diffOpt.suggestedActivities.map(
                    (rawText, idx) => {
                      const unitMatch = rawText.match(/^\s*\[U([1-4])\]\s*(.+)$/i);
                      const unit = (unitMatch ? Number(unitMatch[1]) : (idx % 4) + 1) as 1 | 2 | 3 | 4;
                      return {
                        id: `${diffOpt.id}-proj-${idx + 1}`,
                        text: unitMatch ? unitMatch[2].trim() : rawText,
                        unit,
                        topic: `Específico: ${diffOpt.name} (U${unit})`,
                      };
                    }
                  );
                  return [...specific, ...base];
                })();
                const result = projectCurricularReportToNextYearPlan(
                  activeCurricularReport,
                  activeCurricularOas,
                  projActivities,
                  matchedAnnualPlanForCurricular,
                  directorName,
                  utpHeadName
                );
                setPlansStore((prev) => ({
                  ...prev,
                  [targetKey]: result.plan,
                }));
                setActiveKey(targetKey);
                setActiveTab('planner');
                notify(
                  result.summary,
                  'success',
                  prevTargetPlan ? 'Restaurar previo' : undefined,
                  prevTargetPlan
                    ? () => {
                        setPlansStore((prev) => ({
                          ...prev,
                          [targetKey]: prevTargetPlan,
                        }));
                        notify(`Planificación ${targetYear} previa restaurada.`, 'info');
                      }
                    : undefined
                );
              }}
              onNotify={(msg, kind) => notify(msg, kind)}
            />
          )}

          {activeTab === 'utp' && (
            <UtpDashboardTab
              plansStore={plansStore}
              reportsByContext={curricularStore.reportsByContext}
              subjectOverrides={subjectOverrides}
              onOpenPlan={(yr, grade, subj) => {
                switchContext(yr, grade, subj);
                setActiveTab('planner');
              }}
              onOpenReport={(yr, grade, subj, diffId) => {
                setActiveCurricularYear(yr);
                setCurricularStore((prev) => ({
                  ...prev,
                  activeSelectionByYear: {
                    ...prev.activeSelectionByYear,
                    [yr]: {
                      gradeLevel: grade,
                      subjectId: subj,
                      differentiatedOptionId: diffId,
                    },
                  },
                }));
                setActiveTab('implementation');
              }}
            />
          )}

          {activeTab === 'templates' && (
            <TemplatesTab
              year={currentPlan.year}
              customTemplates={customTemplates}
              activeTemplateId={activeTemplateId}
              onSelectTemplate={setActiveTemplateId}
              onAddAndActivateTemplate={handleAddAndActivateTemplate}
              onUpdateTemplate={handleUpdateTemplate}
              onDeleteTemplate={handleDeleteTemplate}
              onNotify={(msg, kind) => notify(msg, kind)}
            />
          )}
        </Suspense>
      </main>

      <footer className="no-print border-t border-slate-200 bg-white py-4 mt-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-6 text-xs text-slate-500">
          <span>
            {INSTITUTION_INFO.name} · {INSTITUTION_INFO.department}
          </span>
          <span className="font-semibold text-slate-700">
            Desarrollado por Mauricio Catalán
          </span>
        </div>
      </footer>

      <OfflineIndicator />
      <ToastBanner toasts={toasts} onDismiss={dismissToast} />
      <BackupRestoreModal
        isOpen={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        currentData={{
          plansStore: { activeKey, plans: plansStore },
          authorities: { directorName, utpHeadName },
          curricularStore,
          curricularTeachers,
          subjectOverrides,
          templates: { activeTemplateId, customTemplates },
          localNodePresets: loadCustomLocalPresets(),
        }}
        onApplyRestore={(incoming, mode) => {
          const currentSnapshot: FullBackupData = {
            plansStore: { activeKey, plans: plansStore },
            authorities: { directorName, utpHeadName },
            curricularStore,
            curricularTeachers,
            subjectOverrides,
            templates: { activeTemplateId, customTemplates },
            localNodePresets: loadCustomLocalPresets(),
          };
          const resolved =
            mode === 'merge' ? mergeBackupData(currentSnapshot, incoming) : incoming;
          const reconciledOverrides = sanitizeSubjectOverrides(resolved.subjectOverrides);
          const reconciledPlans: Record<string, AnnualPlanState> = {};
          for (const [k, v] of Object.entries(resolved.plansStore.plans)) {
            reconciledPlans[k] = reconcilePlanWithOfficialCurriculum(
              normalizePlan(v),
              reconciledOverrides
            );
          }
          const reconciledReports: Record<string, CurricularAnalysisReport> = {};
          for (const [k, r] of Object.entries(resolved.curricularStore.reportsByContext)) {
            if (r) {
              reconciledReports[k] = reconcileCurricularReport(r, reconciledOverrides);
            }
          }
          setSubjectOverrides(reconciledOverrides);
          setPlansStore(
            Object.keys(reconciledPlans).length > 0
              ? reconciledPlans
              : { [buildPlanKey(2026, '1M', 'quimica')]: createSampleQuimica1MPlan(2026) }
          );
          const nextActiveKey =
            resolved.plansStore.activeKey && reconciledPlans[resolved.plansStore.activeKey]
              ? resolved.plansStore.activeKey
              : Object.keys(reconciledPlans)[0] || buildPlanKey(2026, '1M', 'quimica');
          setActiveKey(nextActiveKey);
          setDirectorName(resolved.authorities.directorName);
          setUtpHeadName(resolved.authorities.utpHeadName);
          setCurricularStore({
            activeSelectionByYear: resolved.curricularStore.activeSelectionByYear,
            reportsByContext: reconciledReports,
          });
          if (resolved.curricularTeachers.length > 0) {
            setCurricularTeachers(resolved.curricularTeachers);
          }
          setCustomTemplates(resolved.templates.customTemplates);
          setActiveTemplateId(resolved.templates.activeTemplateId || DEFAULT_LBA_TEMPLATE.id);
          saveCustomLocalPresets(resolved.localNodePresets);
          setHistoryByKey({});
          notify(
            mode === 'merge'
              ? 'Respaldo combinado correctamente con tus datos.'
              : 'Respaldo restaurado completamente.',
            'success'
          );
        }}
        onNotify={(msg, kind) => notify(msg, kind)}
      />
      <DuplicatePlanModal
        isOpen={duplicateModalOpen}
        sourcePlan={currentPlan}
        sourceSubjectName={displaySubjectTitle}
        onClose={() => setDuplicateModalOpen(false)}
        onDuplicate={(target) => {
          const targetKey = buildPlanKey(target.year, target.gradeLevel, target.subjectId);
          const copy = duplicatePlanToTarget(currentPlan, target);
          setPlansStore((prev) => ({
            ...prev,
            [targetKey]: copy,
          }));
          setActiveKey(targetKey);
          notify(
            `Planificación duplicada hacia ${formatCoursesLabel(target.gradeLevel, target.sections)} (${target.year}).`,
            'success'
          );
        }}
      />
    </div>
  );
}
