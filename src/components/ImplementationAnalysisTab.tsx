import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRightCircle,
  BookOpen,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  FileText,
  GitBranch,
  Lightbulb,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Square,
  Trash2,
  UserPlus,
  Users,
  Wand2,
} from 'lucide-react';
import {
  AnnualPlanState,
  AttitudinalGroup,
  CourseSection,
  CurricularAnalysisReport,
  CurricularTeacherEntry,
  GradeLevelId,
  LearningObjective,
  SchoolWeek,
  SubjectId,
  SubjectModificationOverride,
} from '../types/planning';
import { ATTITUDINAL_OBJECTIVES } from '../data/attitudinalObjectives';
import { getCurriculumOAs } from '../data/curriculum';
import { DIFFERENTIATED_OPTIONS } from '../data/differentiated';
import { PEDAGOGICAL_STRATEGIES } from '../data/strategies';
import {
  COURSE_SECTIONS,
  GRADE_LEVELS,
  SUBJECTS,
  formatCoursesLabel,
  generateSchoolYearWeeks,
  getSubjectsForLevel,
  isDifferentiatedSubject,
} from '../utils/calendar';
import {
  ALLOWED_CURRICULAR_YEARS,
  autocompleteCurricularReport,
  buildSubjectOverrideKey,
  computePlanTriangulationSummary,
  createDefaultCurricularReport,
  formatAttitudinalSelection,
  formatOaListForSectionC,
  getEffectiveOasForCurricular,
  getEffectiveSubjectName,
  triangulateCurricularReport,
} from '../utils/curricularAnalysisHelpers';
import { formatUnitSpan } from '../utils/exportGanttDoc';
import {
  DAEM_ANEXO_CRITERIA,
  exportCurricularAnalysisDocx,
  exportCurricularAnalysisPdf,
} from '../utils/exportImplementationPdf';

interface ImplementationAnalysisTabProps {
  report: CurricularAnalysisReport;
  matchedAnnualPlan?: AnnualPlanState;
  weeks?: SchoolWeek[];
  onChangeYear: (year: number) => void;
  onSelectContext: (
    year: number,
    gradeLevel: GradeLevelId,
    subjectId: SubjectId,
    differentiatedOptionId?: string
  ) => void;
  onUpdateReport: (next: CurricularAnalysisReport) => void;
  teachersDirectory: CurricularTeacherEntry[];
  onAddTeacher: (teacher: Omit<CurricularTeacherEntry, 'id'>) => void;
  onDeleteTeacher: (id: string) => void;
  subjectOverrides: Record<string, SubjectModificationOverride>;
  onUpdateSubjectOverride: (
    key: string,
    override: SubjectModificationOverride | null
  ) => void;
  onOpenLocalNodes?: () => void;
  onProjectToNextYear?: () => void;
  onNotify?: (message: string, kind: 'success' | 'error' | 'info') => void;
}

const ATTITUDINAL_GROUPS: { id: AttitudinalGroup; label: string }[] = [
  { id: '7B_2M', label: 'Actitudinales (7°B - 2°M)' },
  { id: '3M_4M', label: 'Habilidades Siglo XXI (3° - 4°M)' },
  { id: 'OAT', label: 'Transversales (OAT)' },
  { id: 'NEE', label: 'Ed. Diferencial (NEE / PIE)' },
];

const STRATEGY_CATEGORIES = [
  'Todas',
  'Andamiaje y Nivelación',
  'Metodologías Activas',
  'Indagación y Modelamiento',
  'Evaluación Formativa',
  'Inclusión y Diversificación',
] as const;

export const ImplementationAnalysisTab: React.FC<ImplementationAnalysisTabProps> = ({
  report,
  matchedAnnualPlan,
  weeks,
  onChangeYear,
  onSelectContext,
  onUpdateReport,
  teachersDirectory,
  onAddTeacher,
  onDeleteTeacher,
  subjectOverrides,
  onUpdateSubjectOverride,
  onOpenLocalNodes,
  onProjectToNextYear,
  onNotify,
}) => {
  const [showAllSubjects, setShowAllSubjects] = useState<boolean>(true);
  const [showTeacherPanel, setShowTeacherPanel] = useState<boolean>(false);
  const [showSubjectEditor, setShowSubjectEditor] = useState<boolean>(false);
  const [showAttitudinalPicker, setShowAttitudinalPicker] = useState<boolean>(false);
  const [showStrategiesBank, setShowStrategiesBank] = useState<boolean>(false);

  // Add new teacher state
  const [newTeacherName, setNewTeacherName] = useState<string>('');
  const [newTeacherRole, setNewTeacherRole] =
    useState<CurricularTeacherEntry['role']>('Docente');
  const [newTeacherSpecialty, setNewTeacherSpecialty] = useState<string>('');

  // Add new OA state (inside Subject/OA editor)
  const [newOaCode, setNewOaCode] = useState<string>('');
  const [newOaUnit, setNewOaUnit] = useState<number>(1);
  const [newOaUnitName, setNewOaUnitName] = useState<string>(
    'Unidad Personalizada / Priorización'
  );
  const [newOaDesc, setNewOaDesc] = useState<string>('');
  const [newOaPrioritized, setNewOaPrioritized] = useState<boolean>(true);

  // Attitudinal picker tab & target ("abordados" vs "fortalecimiento")
  const [attitudinalGroupFilter, setAttitudinalGroupFilter] =
    useState<AttitudinalGroup>(
      report.subjectId === 'educacion_diferencial'
        ? 'NEE'
        : report.gradeLevel === '3M' || report.gradeLevel === '4M'
        ? '3M_4M'
        : '7B_2M'
    );
  const [attitudinalTarget, setAttitudinalTarget] = useState<
    'addressed' | 'strengthen'
  >('addressed');

  useEffect(() => {
    if (report.subjectId === 'educacion_diferencial') {
      setAttitudinalGroupFilter('NEE');
    } else if (report.gradeLevel === '3M' || report.gradeLevel === '4M') {
      setAttitudinalGroupFilter('3M_4M');
    } else {
      setAttitudinalGroupFilter('7B_2M');
    }
  }, [report.subjectId, report.gradeLevel]);

  // Strategies search
  const [strategySearch, setStrategySearch] = useState<string>('');
  const [strategyCat, setStrategyCat] = useState<string>('Todas');

  // Flash & export states
  const [autocompleteFlash, setAutocompleteFlash] = useState<boolean>(false);
  const [planSyncFlash, setPlanSyncFlash] = useState<boolean>(false);
  const [strategyInsertedFlash, setStrategyInsertedFlash] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [exportingPdf, setExportingPdf] = useState<boolean>(false);
  const [exportingDocx, setExportingDocx] = useState<boolean>(false);

  const nextYear = report.year + 1;

  const subjectChoices = useMemo(() => {
    return showAllSubjects ? SUBJECTS : getSubjectsForLevel(report.gradeLevel);
  }, [showAllSubjects, report.gradeLevel]);

  const overrideKey = useMemo(
    () =>
      buildSubjectOverrideKey(
        report.subjectId,
        report.gradeLevel,
        report.differentiatedOptionId
      ),
    [report.subjectId, report.gradeLevel, report.differentiatedOptionId]
  );

  const resolvedSubjectName = useMemo(
    () =>
      getEffectiveSubjectName(
        report.subjectId,
        report.gradeLevel,
        report.differentiatedOptionId,
        subjectOverrides
      ),
    [
      report.subjectId,
      report.gradeLevel,
      report.differentiatedOptionId,
      subjectOverrides,
    ]
  );

  const activeOas = useMemo(
    () =>
      getEffectiveOasForCurricular(
        report.subjectId,
        report.gradeLevel,
        report.differentiatedOptionId,
        subjectOverrides
      ),
    [
      report.subjectId,
      report.gradeLevel,
      report.differentiatedOptionId,
      subjectOverrides,
    ]
  );

  const effectiveWeeks = useMemo(
    () => (weeks && weeks.length > 0 ? weeks : generateSchoolYearWeeks(report.year)),
    [weeks, report.year]
  );

  const triangulationSummary = useMemo(
    () =>
      matchedAnnualPlan
        ? computePlanTriangulationSummary(matchedAnnualPlan, effectiveWeeks, activeOas)
        : null,
    [matchedAnnualPlan, effectiveWeeks, activeOas]
  );

  const displayedCourse = useMemo(
    () =>
      report.courseCustomLabel.trim() ||
      formatCoursesLabel(report.gradeLevel, report.sections),
    [report.courseCustomLabel, report.gradeLevel, report.sections]
  );

  const displayedSubject = report.customSubjectName.trim() || resolvedSubjectName;

  const bSum =
    (Number(report.oaLogrados) || 0) +
    (Number(report.oaParcialmenteLogrados) || 0) +
    (Number(report.oaNoLogrados) || 0) +
    (Number(report.sinEvidenciaSuficiente) || 0);
  const bMatchesA1 = bSum === (Number(report.oaAbordados) || 0);

  const filteredStrategies = useMemo(() => {
    const q = strategySearch.toLowerCase().trim();
    return PEDAGOGICAL_STRATEGIES.filter((st) => {
      const catOk = strategyCat === 'Todas' || st.category === strategyCat;
      const qOk =
        !q ||
        st.title.toLowerCase().includes(q) ||
        st.description.toLowerCase().includes(q) ||
        String(st.number) === q;
      return catOk && qOk;
    });
  }, [strategySearch, strategyCat]);

  const handleToggleSection = (sec: CourseSection) => {
    const exists = report.sections.includes(sec);
    const nextSections = exists
      ? report.sections.filter((s) => s !== sec)
      : [...report.sections, sec].sort();
    const finalSections = nextSections.length > 0 ? nextSections : [sec];
    onUpdateReport({
      ...report,
      sections: finalSections,
      courseCustomLabel: formatCoursesLabel(report.gradeLevel, finalSections),
    });
  };

  const handleChangeGradeOrSubject = (
    nextGrade: GradeLevelId,
    nextSubject: SubjectId,
    nextDiffOptId?: string
  ) => {
    const keepingSameSubject = nextSubject === report.subjectId;
    const resolvedDiff = isDifferentiatedSubject(nextSubject)
      ? nextDiffOptId !== undefined
        ? nextDiffOptId || undefined
        : keepingSameSubject
        ? report.differentiatedOptionId
        : undefined
      : undefined;

    onSelectContext(report.year, nextGrade, nextSubject, resolvedDiff);
  };

  const handleSyncFromAnnualPlan = () => {
    if (!matchedAnnualPlan || !triangulationSummary) return;
    const nextTotal = triangulationSummary.totalOas;
    const nextAb = triangulationSummary.oaAbordados;
    const nextNoAb = triangulationSummary.oaNoAbordados;
    const nextNoAbIds = triangulationSummary.perOaStats
      .filter((s) => s.status === 'no_abordado')
      .map((s) => s.oa.id);
    const nextParc = Math.min(nextAb, Number(report.oaParcialmenteLogrados) || 0);
    const nextNoLog = Math.min(
      Math.max(0, nextAb - nextParc),
      Number(report.oaNoLogrados) || 0
    );
    const nextSinEv = Math.min(
      Math.max(0, nextAb - nextParc - nextNoLog),
      Number(report.sinEvidenciaSuficiente) || 0
    );
    const nextLog = Math.max(0, nextAb - nextParc - nextNoLog - nextSinEv);
    onUpdateReport({
      ...report,
      teacherName: matchedAnnualPlan.teachers.trim() || report.teacherName,
      sections: matchedAnnualPlan.sections,
      courseCustomLabel: formatCoursesLabel(
        report.gradeLevel,
        matchedAnnualPlan.sections
      ),
      totalOas: nextTotal,
      oaAbordados: nextAb,
      oaNoAbordados: nextNoAb,
      oaLogrados: nextLog,
      oaParcialmenteLogrados: nextParc,
      oaNoLogrados: nextNoLog,
      sinEvidenciaSuficiente: nextSinEv,
      oaNoAbordadosIds: nextNoAbIds,
      oaNoAbordadosDesc:
        formatOaListForSectionC(nextNoAbIds, activeOas) ||
        (triangulationSummary.hasPlannedOas
          ? `Cobertura total planificada (${nextTotal} OA) en ${displayedSubject}.`
          : ''),
    });
    setPlanSyncFlash(true);
    window.setTimeout(() => setPlanSyncFlash(false), 2400);
  };

  const handleTriangulateFromPlan = () => {
    if (!matchedAnnualPlan) return;
    const triangulated = triangulateCurricularReport(
      report,
      matchedAnnualPlan,
      effectiveWeeks,
      activeOas,
      displayedSubject
    );
    onUpdateReport(triangulated);
    setPlanSyncFlash(true);
    window.setTimeout(() => setPlanSyncFlash(false), 2600);
  };

  const handleAutocomplete = () => {
    const filled = autocompleteCurricularReport(
      report,
      activeOas,
      displayedSubject,
      matchedAnnualPlan,
      effectiveWeeks
    );
    onUpdateReport(filled);
    setAutocompleteFlash(true);
    window.setTimeout(() => setAutocompleteFlash(false), 2600);
  };

  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTeacherName.trim();
    if (!trimmed) return;
    onAddTeacher({
      name: trimmed,
      role: newTeacherRole,
      specialty: newTeacherSpecialty.trim() || undefined,
    });
    if (newTeacherRole === 'Docente' && !report.teacherName.trim()) {
      onUpdateReport({ ...report, teacherName: trimmed });
    } else if (
      newTeacherRole === 'Educadora Diferencial' &&
      !report.educadoraDiferencialName.trim()
    ) {
      onUpdateReport({ ...report, educadoraDiferencialName: trimmed });
    }
    setNewTeacherName('');
    setNewTeacherSpecialty('');
  };

  const handleAssignTeacherToRole = (
    teacher: CurricularTeacherEntry,
    target: 'docente' | 'educadora' | 'apoyo'
  ) => {
    if (target === 'docente') {
      onUpdateReport({ ...report, teacherName: teacher.name });
    } else if (target === 'educadora') {
      onUpdateReport({
        ...report,
        educadoraDiferencialName: teacher.name,
        supportTeam: report.supportTeam.trim()
          ? report.supportTeam
          : `${teacher.name} (Educadora Diferencial PIE)`,
      });
    } else {
      const current = report.supportTeam.trim();
      const nextSupport = current
        ? current.includes(teacher.name)
          ? current
          : `${current}, ${teacher.name}`
        : teacher.specialty
        ? `${teacher.name} (${teacher.specialty})`
        : teacher.name;
      onUpdateReport({ ...report, supportTeam: nextSupport });
    }
  };

  // Subject & OA Modification handlers
  const handleRenameSubject = (newName: string) => {
    const currentOv = subjectOverrides[overrideKey] ?? {};
    onUpdateSubjectOverride(overrideKey, {
      ...currentOv,
      customName: newName,
    });
    onUpdateReport({
      ...report,
      customSubjectName: newName,
    });
  };

  const handleUpdateSingleOa = (
    oaId: string,
    patch: Partial<LearningObjective>
  ) => {
    const currentOv = subjectOverrides[overrideKey] ?? {};
    const nextList = activeOas.map((o) => (o.id === oaId ? { ...o, ...patch } : o));
    onUpdateSubjectOverride(overrideKey, {
      ...currentOv,
      editedOas: nextList,
    });
  };

  const pruneStaleOaIds = (nextOas: LearningObjective[]) => {
    const validIds = new Set(nextOas.map((o) => o.id));
    const nextNoAbIds = report.oaNoAbordadosIds.filter((id) => validIds.has(id));
    const nextParcIds = report.oaParcialmenteLogradosIds.filter((id) => validIds.has(id));
    const nextNoLogIds = report.oaNoLogradosIds.filter((id) => validIds.has(id));
    const nextSinEvIds = report.oaSinEvidenciaIds.filter((id) => validIds.has(id));
    const clampedAb = Math.min(nextOas.length, Math.max(0, report.oaAbordados));
    return {
      totalOas: nextOas.length,
      oaAbordados: clampedAb,
      oaNoAbordados: Math.max(0, nextOas.length - clampedAb),
      oaNoAbordadosIds: nextNoAbIds,
      oaNoAbordadosDesc:
        nextNoAbIds.length !== report.oaNoAbordadosIds.length
          ? formatOaListForSectionC(nextNoAbIds, nextOas)
          : report.oaNoAbordadosDesc,
      oaParcialmenteLogradosIds: nextParcIds,
      oaParcialmenteLogradosDesc:
        nextParcIds.length !== report.oaParcialmenteLogradosIds.length
          ? formatOaListForSectionC(nextParcIds, nextOas)
          : report.oaParcialmenteLogradosDesc,
      oaNoLogradosIds: nextNoLogIds,
      oaNoLogradosDesc:
        nextNoLogIds.length !== report.oaNoLogradosIds.length
          ? formatOaListForSectionC(nextNoLogIds, nextOas)
          : report.oaNoLogradosDesc,
      oaSinEvidenciaIds: nextSinEvIds,
      oaSinEvidenciaDesc:
        nextSinEvIds.length !== report.oaSinEvidenciaIds.length
          ? formatOaListForSectionC(nextSinEvIds, nextOas)
          : report.oaSinEvidenciaDesc,
    };
  };

  const handleDeleteOa = (oaId: string) => {
    if (activeOas.length <= 1) return;
    const currentOv = subjectOverrides[overrideKey] ?? {};
    const nextList = activeOas.filter((o) => o.id !== oaId);
    onUpdateSubjectOverride(overrideKey, {
      ...currentOv,
      editedOas: nextList,
    });
    onUpdateReport({
      ...report,
      ...pruneStaleOaIds(nextList),
    });
  };

  const handleAddCustomOa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOaCode.trim() || !newOaDesc.trim()) return;
    const currentOv = subjectOverrides[overrideKey] ?? {};
    const newOa: LearningObjective = {
      id: `custom-oa-${Date.now()}`,
      code: newOaCode.trim(),
      unit: newOaUnit,
      unitName: newOaUnitName.trim() || 'Unidad Personalizada',
      description: newOaDesc.trim(),
      prioritized: newOaPrioritized,
    };
    const nextList = [...activeOas, newOa];
    onUpdateSubjectOverride(overrideKey, {
      ...currentOv,
      editedOas: nextList,
    });
    const clampedAb = Math.min(nextList.length, Math.max(0, report.oaAbordados));
    onUpdateReport({
      ...report,
      totalOas: nextList.length,
      oaAbordados: clampedAb,
      oaNoAbordados: Math.max(0, nextList.length - clampedAb),
    });
    setNewOaCode('');
    setNewOaDesc('');
  };

  const handleRestoreDefaultSubject = () => {
    onUpdateSubjectOverride(overrideKey, null);
    const defaultName = getEffectiveSubjectName(
      report.subjectId,
      report.gradeLevel,
      report.differentiatedOptionId,
      {}
    );
    const defaultOas = getEffectiveOasForCurricular(
      report.subjectId,
      report.gradeLevel,
      report.differentiatedOptionId,
      {}
    );
    onUpdateReport({
      ...report,
      customSubjectName: defaultName,
      ...pruneStaleOaIds(defaultOas),
    });
  };

  // Toggle Attitudinal / Transversal Objective
  const handleToggleAttitudinal = (objId: string) => {
    if (attitudinalTarget === 'addressed') {
      const exists = report.selectedAttitudinalAddressedIds.includes(objId);
      const nextIds = exists
        ? report.selectedAttitudinalAddressedIds.filter((id) => id !== objId)
        : [...report.selectedAttitudinalAddressedIds, objId];
      onUpdateReport({
        ...report,
        selectedAttitudinalAddressedIds: nextIds,
        attitudinalAddressedText: formatAttitudinalSelection(nextIds),
      });
    } else {
      const exists = report.selectedAttitudinalStrengthenIds.includes(objId);
      const nextIds = exists
        ? report.selectedAttitudinalStrengthenIds.filter((id) => id !== objId)
        : [...report.selectedAttitudinalStrengthenIds, objId];
      onUpdateReport({
        ...report,
        selectedAttitudinalStrengthenIds: nextIds,
        attitudinalStrengthenText: formatAttitudinalSelection(nextIds),
      });
    }
  };

  // Toggle Pending OA directly into Section C categories
  const togglePendingOaInCategory = (
    category: 'noAbordados' | 'parcialmente' | 'noLogrados' | 'sinEvidencia',
    oaId: string
  ) => {
    const idField =
      category === 'noAbordados'
        ? 'oaNoAbordadosIds'
        : category === 'parcialmente'
        ? 'oaParcialmenteLogradosIds'
        : category === 'noLogrados'
        ? 'oaNoLogradosIds'
        : 'oaSinEvidenciaIds';

    const descField =
      category === 'noAbordados'
        ? 'oaNoAbordadosDesc'
        : category === 'parcialmente'
        ? 'oaParcialmenteLogradosDesc'
        : category === 'noLogrados'
        ? 'oaNoLogradosDesc'
        : 'oaSinEvidenciaDesc';

    const currentIds = report[idField];
    const nextIds = currentIds.includes(oaId)
      ? currentIds.filter((id) => id !== oaId)
      : [...currentIds, oaId];

    onUpdateReport({
      ...report,
      [idField]: nextIds,
      [descField]: formatOaListForSectionC(nextIds, activeOas),
    });
  };

  const handleToggleStrategy = (strategyId: string) => {
    const exists = report.selectedStrategyIds.includes(strategyId);
    const nextIds = exists
      ? report.selectedStrategyIds.filter((id) => id !== strategyId)
      : [...report.selectedStrategyIds, strategyId];
    onUpdateReport({
      ...report,
      selectedStrategyIds: nextIds,
    });
  };

  const handleApplySelectedStrategiesToSectionD = () => {
    const chosen = report.selectedStrategyIds
      .map((id) => PEDAGOGICAL_STRATEGIES.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
    if (chosen.length === 0) return;
    const text = `Estrategias pedagógicas seleccionadas para abordar OA pendientes durante ${nextYear}:\n${chosen
      .map((s) => `• [E${s.number}] ${s.title}: ${s.description}`)
      .join('\n')}`;
    onUpdateReport({
      ...report,
      estrategiasPendientes: text,
    });
    setStrategyInsertedFlash(true);
    window.setTimeout(() => setStrategyInsertedFlash(false), 2200);
  };

  const handleReconcileA1ToB = () => {
    const nextTotal = Math.max(report.totalOas, activeOas.length, bSum);
    onUpdateReport({
      ...report,
      totalOas: nextTotal,
      oaAbordados: bSum,
      oaNoAbordados: Math.max(0, nextTotal - bSum),
    });
  };

  const handleSyncBAndA1FromSectionC = () => {
    const noAbC = report.oaNoAbordadosIds.length;
    const parcC = report.oaParcialmenteLogradosIds.length;
    const noLogC = report.oaNoLogradosIds.length;
    const sinEvC = report.oaSinEvidenciaIds.length;
    const baseTotal = Math.max(activeOas.length, report.totalOas, noAbC + parcC + noLogC + sinEvC);
    const nextAbordados = Math.max(0, baseTotal - noAbC);
    const nextLogrados = Math.max(0, nextAbordados - parcC - noLogC - sinEvC);
    onUpdateReport({
      ...report,
      totalOas: baseTotal,
      oaNoAbordados: noAbC,
      oaAbordados: nextAbordados,
      oaLogrados: nextLogrados,
      oaParcialmenteLogrados: parcC,
      oaNoLogrados: noLogC,
      sinEvidenciaSuficiente: sinEvC,
    });
  };

  const handleResetReport = () => {
    const fresh = createDefaultCurricularReport(report.year, {
      directorName: report.directorName,
      teacherName: report.teacherName,
      gradeLevel: report.gradeLevel,
      subjectId: report.subjectId,
      differentiatedOptionId: report.differentiatedOptionId,
      sections: report.sections,
      subjectOverrides,
    });
    onUpdateReport(fresh);
    setConfirmReset(false);
  };

  const handleDownloadPdf = async () => {
    setExportingPdf(true);
    try {
      await exportCurricularAnalysisPdf(report, displayedSubject);
      onNotify?.(
        `Análisis Curricular Oficial (.pdf) descargado: ${displayedSubject} ${report.year}.`,
        'success'
      );
    } catch {
      onNotify?.(
        'No se pudo generar el PDF de Análisis Curricular. Intenta nuevamente.',
        'error'
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadDocx = async () => {
    setExportingDocx(true);
    try {
      await exportCurricularAnalysisDocx(report, displayedSubject);
      onNotify?.(
        `Análisis Curricular Word (.docx) descargado: ${displayedSubject} ${report.year}.`,
        'success'
      );
    } catch {
      onNotify?.(
        'No se pudo generar el Word de Análisis Curricular. Intenta nuevamente.',
        'error'
      );
    } finally {
      setExportingDocx(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Independent Control Center for Análisis Curricular (Separated from Planificación) */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                Análisis de Implementación Curricular y Logro de Aprendizajes ({report.year})
              </h2>
              <span className="border border-emerald-700/30 bg-[#E2EFDA] px-2 py-0.5 text-[11px] font-bold text-slate-900">
                Formato Oficial DAEM Villarrica · Sección Independiente
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Incluye todas las asignaturas editables, Programa de Educación Diferencial (NEE / PIE / Decreto 83), Objetivos Actitudinales y Transversales (OAT), docentes nuevos, autocompletado y descarga exacta con logos DAEM.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {confirmReset ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs">
                <span className="font-semibold text-red-900">¿Reiniciar ficha {report.year}?</span>
                <button
                  type="button"
                  onClick={handleResetReport}
                  className="rounded bg-red-800 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-red-900"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                title="Reiniciar todos los campos de esta ficha curricular"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar ficha
              </button>
            )}

            {onOpenLocalNodes && (
              <button
                type="button"
                onClick={onOpenLocalNodes}
                title="Abrir los nodos de pensamiento básico local (100% offline) para triangular y llenar la ficha DAEM"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-red-800 hover:text-red-900 transition-colors whitespace-nowrap shrink-0"
              >
                <GitBranch className="h-3.5 w-3.5 text-red-800" />
                Nodos Locales
              </button>
            )}

            {onProjectToNextYear && report.year < 2030 && (
              <button
                type="button"
                onClick={onProjectToNextYear}
                title={`Envía los OA pendientes de ${report.year} como prioridad de nivelación al inicio de la Planificación ${report.year + 1}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowRightCircle className="h-3.5 w-3.5" />
                Proyectar a {report.year + 1}
              </button>
            )}

            <button
              type="button"
              onClick={handleAutocomplete}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                autocompleteFlash
                  ? 'border border-emerald-700 bg-emerald-50 text-emerald-900'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {autocompleteFlash ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Wand2 className="h-3.5 w-3.5" />
              )}
              {autocompleteFlash
                ? 'Análisis autocompletado'
                : 'Autocompletar Análisis'}
            </button>

            <button
              type="button"
              onClick={handleDownloadDocx}
              disabled={exportingDocx}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5 text-red-800" />
              {exportingDocx ? 'Generando Word...' : 'Descargar Word (.docx)'}
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exportingPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-900 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              {exportingPdf ? 'Generando PDF...' : 'Descargar PDF Oficial (DAEM)'}
            </button>
          </div>
        </div>

        {/* Independent Context Filters (2026-2030, Nivel, Curso, Asignatura, Ed. Diferencial, Docentes) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {/* Año 2026 - 2030 */}
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Año (2026 - 2030)
            </label>
            <select
              value={report.year}
              onChange={(e) => onChangeYear(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
            >
              {ALLOWED_CURRICULAR_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr} (Proy. {yr + 1})
                </option>
              ))}
            </select>
          </div>

          {/* Nivel */}
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nivel Educativo
            </label>
            <select
              value={report.gradeLevel}
              onChange={(e) =>
                handleChangeGradeOrSubject(
                  e.target.value as GradeLevelId,
                  report.subjectId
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

          {/* Letras de Curso A-D */}
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Cursos (A - D)
            </label>
            <div className="flex items-center gap-1">
              {COURSE_SECTIONS.map((sec) => {
                const active = report.sections.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleToggleSection(sec)}
                    className={`flex-1 rounded-lg border py-2 text-xs font-bold transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {sec}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Asignatura (Todas + Educación Diferencial NEE) */}
          <div className="lg:col-span-4">
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700">
                Asignatura / Programa (Editable)
              </label>
              <button
                type="button"
                onClick={() => setShowAllSubjects((v) => !v)}
                className="text-[11px] font-semibold text-red-800 hover:underline whitespace-nowrap shrink-0"
              >
                {showAllSubjects ? 'Filtrar por nivel' : `Mostrar todas (${SUBJECTS.length})`}
              </button>
            </div>
            <select
              value={report.subjectId}
              onChange={(e) =>
                handleChangeGradeOrSubject(
                  report.gradeLevel,
                  e.target.value as SubjectId
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
            >
              {subjectChoices.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quick NEE Button */}
          <div className="lg:col-span-2 flex flex-col justify-end">
            <button
              type="button"
              onClick={() =>
                handleChangeGradeOrSubject(
                  report.gradeLevel,
                  'educacion_diferencial'
                )
              }
              className={`w-full rounded-lg border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                report.subjectId === 'educacion_diferencial'
                  ? 'border-emerald-800 bg-[#E2EFDA] text-slate-900'
                  : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
              }`}
            >
              Programa Ed. Diferencial NEE
            </button>
          </div>
        </div>

        {/* If Differentiated Subject is active, let user choose which of the 27 HC Electives */}
        {isDifferentiatedSubject(report.subjectId) && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-800">
              Electivo Específico FD ({report.subjectId.toUpperCase()} · {activeOas.length} OA):
            </span>
            <select
              value={report.differentiatedOptionId ?? ''}
              onChange={(e) =>
                handleChangeGradeOrSubject(
                  report.gradeLevel,
                  report.subjectId,
                  e.target.value
                )
              }
              className="min-w-[280px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
            >
              <option value="">
                -- Plan genérico {report.subjectId.toUpperCase()} (
                {getCurriculumOAs(report.subjectId, report.gradeLevel).length} OA referenciales) --
              </option>
              {DIFFERENTIATED_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.areaLabel} — {opt.name} ({opt.oas.length} OA)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Triangulation bar with Planificación Anual / Carta Gantt when matching plan exists */}
        {matchedAnnualPlan && triangulationSummary && (
          <div className="rounded-lg border border-emerald-700/25 bg-[#E2EFDA]/45 px-3.5 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 text-xs text-slate-800 max-w-3xl">
              <div>
                <span className="font-bold text-slate-950">
                  Triangulación en tiempo real con Planificación y Gantt ({matchedAnnualPlan.year}):
                </span>{' '}
                {triangulationSummary.hasPlannedOas ? (
                  <span className="tabular-nums">
                    <strong>{triangulationSummary.oaAbordados}</strong> de{' '}
                    <strong>{triangulationSummary.totalOas}</strong> OA programados ·{' '}
                    {triangulationSummary.scheduledWeeksCount}/{triangulationSummary.activeWeeksCount} sem. ·{' '}
                    {triangulationSummary.totalHoursScheduled} h ·{' '}
                    {triangulationSummary.totalEvaluationsCount} eval. ({triangulationSummary.summativeEvalsCount} S / {triangulationSummary.accumulativeEvalsCount} A)
                    {triangulationSummary.oatIdsUsed.length + triangulationSummary.attitudinalIdsUsed.length > 0
                      ? ` · ${triangulationSummary.oatIdsUsed.length} OAT / ${triangulationSummary.attitudinalIdsUsed.length} Act.`
                      : ''}
                    {matchedAnnualPlan.teachers.trim() ? ` · Docente: ${matchedAnnualPlan.teachers}` : ''}
                  </span>
                ) : (
                  <span>
                    Planificación activa detectada sin OAs asignados todavía en semanas ({triangulationSummary.totalOas} OA oficiales).
                  </span>
                )}
              </div>
              {triangulationSummary.hasPlannedOas && (
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-700">
                  <span>
                    <strong>Abordados:</strong> {triangulationSummary.abordadosCodes.join(', ')}
                  </span>
                  {triangulationSummary.noAbordadosCodes.length > 0 && (
                    <span className="text-red-900">
                      <strong>No abordados:</strong> {triangulationSummary.noAbordadosCodes.join(', ')}
                    </span>
                  )}
                  {triangulationSummary.parcialesCodes.length > 0 && (
                    <span className="text-amber-900">
                      <strong>Parciales:</strong> {triangulationSummary.parcialesCodes.join(', ')}
                    </span>
                  )}
                  {triangulationSummary.sinEvidenciaCodes.length > 0 && (
                    <span className="text-slate-600">
                      <strong>Sin evidencia:</strong> {triangulationSummary.sinEvidenciaCodes.join(', ')}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSyncFromAnnualPlan}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                title="Sincroniza docente, cursos y cobertura A.1 manteniendo coherencia en Tabla B"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sincronizar OAs y Docente
              </button>
              <button
                type="button"
                onClick={handleTriangulateFromPlan}
                disabled={!triangulationSummary.hasPlannedOas}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 ${
                  planSyncFlash
                    ? 'border-emerald-800 bg-emerald-700 text-white'
                    : 'border-emerald-800 bg-emerald-800 text-white hover:bg-emerald-900'
                }`}
                title="Triangula determinísticamente Tablas A.1, A.2, B, C y D usando los OAs, horas, evaluaciones, instrumentos y OAT reales de la planificación anual"
              >
                {planSyncFlash ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                {planSyncFlash
                  ? 'Triangulación aplicada'
                  : 'Triangular Planificación → Análisis Completo'}
              </button>
            </div>
          </div>
        )}

        {/* 4 Modular Action Accordions: Docentes | Modificar Asignatura/OAs | OAT/Actitudinales | 50 Estrategias */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setShowTeacherPanel((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showTeacherPanel
                ? 'border-red-800 bg-red-50 text-red-900'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Docentes y Equipo PIE ({teachersDirectory.length})
            {showTeacherPanel ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSubjectEditor((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showSubjectEditor
                ? 'border-red-800 bg-red-50 text-red-900'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            Modificar Asignatura y OAs ({activeOas.length} OA)
            {showSubjectEditor ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowAttitudinalPicker((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showAttitudinalPicker
                ? 'border-red-800 bg-red-50 text-red-900'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Selector Actitudinales y OAT (A.2)
            {showAttitudinalPicker ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowStrategiesBank((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showStrategiesBank
                ? 'border-red-800 bg-red-50 text-red-900'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Banco 50 Estrategias para Sección D ({report.selectedStrategyIds.length})
            {showStrategiesBank ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Panel 1: Docentes Nuevos y Asignación */}
        {showTeacherPanel && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-red-800" />
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                  Registro de Docentes Nuevos y Equipo de Apoyo / Educadora Diferencial
                </h3>
              </div>
              <span className="text-[11px] text-slate-500">
                Los docentes agregados quedan guardados para futuros análisis
              </span>
            </div>

            <form
              onSubmit={handleCreateTeacher}
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
            >
              <input
                type="text"
                value={newTeacherName}
                onChange={(e) => setNewTeacherName(e.target.value)}
                placeholder="Nombre completo del nuevo docente o profesional..."
                className="sm:col-span-5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
              />
              <select
                value={newTeacherRole}
                onChange={(e) =>
                  setNewTeacherRole(
                    e.target.value as CurricularTeacherEntry['role']
                  )
                }
                className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
              >
                <option value="Docente">Docente de Asignatura</option>
                <option value="Educadora Diferencial">Educadora Diferencial</option>
                <option value="Equipo de Apoyo">Equipo de Apoyo PIE</option>
              </select>
              <input
                type="text"
                value={newTeacherSpecialty}
                onChange={(e) => setNewTeacherSpecialty(e.target.value)}
                placeholder="Especialidad / Mención (opcional)"
                className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
              />
              <button
                type="submit"
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar Docente
              </button>
            </form>

            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
              {teachersDirectory.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900">{t.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {t.role}
                        {t.specialty ? ` · ${t.specialty}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteTeacher(t.id)}
                      title="Eliminar docente de la lista"
                      className="text-slate-400 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleAssignTeacherToRole(t, 'docente')}
                      className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      → Docente
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAssignTeacherToRole(t, 'educadora')}
                      className="rounded border border-emerald-700/30 bg-[#E2EFDA] px-2 py-0.5 text-[11px] font-semibold text-slate-900 hover:brightness-95"
                    >
                      → Educ. Dif.
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAssignTeacherToRole(t, 'apoyo')}
                      className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      + Apoyo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Panel 2: Editor de Asignatura y Objetivos de Aprendizaje */}
        {showSubjectEditor && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                  Personalizar Asignatura y Objetivos de Aprendizaje ({report.gradeLevel})
                </h3>
                <p className="text-[11px] text-slate-600">
                  Renombra la asignatura, edita códigos/descripciones de OAs, agrega objetivos propios (incluso PACI o contextualizados) o restaura los planes MINEDUC originales.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRestoreDefaultSubject}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3 w-3" />
                Restaurar MINEDUC original
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-6">
                <label className="mb-1 block text-[11px] font-bold text-slate-700">
                  Nombre visible de la Asignatura en el Análisis
                </label>
                <input
                  type="text"
                  value={displayedSubject}
                  onChange={(e) => handleRenameSubject(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
                />
              </div>
              <div className="md:col-span-6 flex items-end justify-between gap-2">
                <div className="text-[11px] text-slate-600 tabular-nums">
                  Objetivos activos para cálculo de cobertura A.1 y listas C:{' '}
                  <strong className="text-slate-900">{activeOas.length} OA</strong>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateReport({
                      ...report,
                      totalOas: activeOas.length,
                      oaNoAbordados: Math.max(
                        0,
                        activeOas.length - (Number(report.oaAbordados) || 0)
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  Sincronizar Total OA ({activeOas.length}) con Tabla A.1
                </button>
              </div>
            </div>

            {/* Listado editable de OAs */}
            <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
              {activeOas.map((oa) => (
                <div
                  key={oa.id}
                  className="grid grid-cols-1 gap-2 p-2.5 sm:grid-cols-12 items-start"
                >
                  <div className="sm:col-span-2 space-y-1">
                    <input
                      type="text"
                      value={oa.code}
                      onChange={(e) =>
                        handleUpdateSingleOa(oa.id, { code: e.target.value })
                      }
                      className="w-full rounded border border-slate-300 px-2 py-1 text-xs font-bold text-slate-900 focus:border-red-700 focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="border border-slate-200 bg-slate-50 px-1 py-px text-[9px] font-semibold text-slate-600">
                        {formatUnitSpan(oa.unit, oa.units)}
                      </span>
                      {oa.kind && (
                        <span
                          className={`border px-1 py-px text-[9px] font-bold uppercase ${
                            oa.kind === 'habilidad'
                              ? 'border-amber-700/30 bg-amber-50 text-amber-900'
                              : 'border-blue-700/30 bg-blue-50 text-blue-900'
                          }`}
                        >
                          {oa.kind === 'habilidad' ? 'Hab.' : 'Con.'}
                        </span>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    value={oa.unitName}
                    onChange={(e) =>
                      handleUpdateSingleOa(oa.id, { unitName: e.target.value })
                    }
                    className="sm:col-span-3 rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-700 focus:border-red-700 focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={oa.description}
                    onChange={(e) =>
                      handleUpdateSingleOa(oa.id, { description: e.target.value })
                    }
                    className="sm:col-span-6 rounded border border-slate-300 px-2 py-1 text-xs text-slate-800 focus:border-red-700 focus:outline-none"
                  />
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleDeleteOa(oa.id)}
                      disabled={activeOas.length <= 1}
                      title="Eliminar OA"
                      className="rounded border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:text-red-700 disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Agregar nuevo OA */}
            <form
              onSubmit={handleAddCustomOa}
              className="grid grid-cols-1 gap-2 sm:grid-cols-12 rounded-lg border border-dashed border-slate-300 bg-white p-3 items-center"
            >
              <input
                type="text"
                value={newOaCode}
                onChange={(e) => setNewOaCode(e.target.value)}
                placeholder="Código (ej. OA 15)"
                className="sm:col-span-2 rounded border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-red-700 focus:outline-none"
              />
              <select
                value={newOaUnit}
                onChange={(e) => setNewOaUnit(Number(e.target.value))}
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
                value={newOaUnitName}
                onChange={(e) => setNewOaUnitName(e.target.value)}
                placeholder="Nombre Unidad / Eje"
                className="sm:col-span-2 rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 focus:border-red-700 focus:outline-none"
              />
              <input
                type="text"
                value={newOaDesc}
                onChange={(e) => setNewOaDesc(e.target.value)}
                placeholder="Descripción completa del nuevo Objetivo de Aprendizaje..."
                className="sm:col-span-4 rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
              />
              <div className="sm:col-span-2 flex items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={newOaPrioritized}
                    onChange={(e) => setNewOaPrioritized(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-red-700"
                  />
                  Prior.
                </label>
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Agregar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Panel 3: Selector de Objetivos Actitudinales, OAT, Siglo XXI y NEE */}
        {showAttitudinalPicker && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                  Selector Rápido de Objetivos Actitudinales y Transversales (Tabla A.2)
                </h3>
                <p className="text-[11px] text-slate-600">
                  Elige el destino ({report.year} Abordados o {nextYear} Fortalecimiento) y marca los objetivos según nivel (7°B-2°M, Habilidades Siglo XXI 3°-4°M, OAT Bases Curriculares o Ed. Diferencial NEE).
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAttitudinalTarget('addressed')}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    attitudinalTarget === 'addressed'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Cargar en Abordados {report.year} ({report.selectedAttitudinalAddressedIds.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAttitudinalTarget('strengthen')}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    attitudinalTarget === 'strengthen'
                      ? 'border-red-800 bg-red-800 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Cargar en Fortalecimiento {nextYear} ({report.selectedAttitudinalStrengthenIds.length})
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ATTITUDINAL_GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setAttitudinalGroupFilter(g.id)}
                  className={`rounded border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    attitudinalGroupFilter === g.id
                      ? 'border-emerald-800 bg-[#E2EFDA] text-slate-900'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {ATTITUDINAL_OBJECTIVES.filter(
                (o) => o.group === attitudinalGroupFilter
              ).map((obj) => {
                const activeIds =
                  attitudinalTarget === 'addressed'
                    ? report.selectedAttitudinalAddressedIds
                    : report.selectedAttitudinalStrengthenIds;
                const checked = activeIds.includes(obj.id);
                return (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => handleToggleAttitudinal(obj.id)}
                    className={`flex items-start gap-2 rounded-lg border p-2.5 text-left text-xs transition-colors ${
                      checked
                        ? 'border-emerald-800 bg-[#E2EFDA]/70 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 text-emerald-800 shrink-0" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <span className="font-bold text-slate-900">{obj.code}: </span>
                      <span>{obj.description}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Panel 4: Banco de 50 Estrategias conectado a Sección D */}
        {showStrategiesBank && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                  Banco de 50 Estrategias Pedagógicas ({report.selectedStrategyIds.length} seleccionadas)
                </h3>
                <p className="text-[11px] text-slate-600">
                  Selecciona estrategias concretas para la pregunta 2 de la Sección D (Proyección {nextYear}) y traspásalas al documento.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {report.selectedStrategyIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReport({ ...report, selectedStrategyIds: [] })
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
                  >
                    Limpiar selección
                  </button>
                )}
                <button
                  type="button"
                  disabled={report.selectedStrategyIds.length === 0}
                  onClick={handleApplySelectedStrategiesToSectionD}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-45 whitespace-nowrap shrink-0 ${
                    strategyInsertedFlash
                      ? 'border border-emerald-700 bg-emerald-50 text-emerald-900'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {strategyInsertedFlash ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  {strategyInsertedFlash
                    ? '¡Insertadas en Sección D!'
                    : 'Insertar seleccionadas en Sección D'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={strategySearch}
                  onChange={(e) => setStrategySearch(e.target.value)}
                  placeholder="Buscar entre las 50 estrategias..."
                  className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {STRATEGY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setStrategyCat(cat)}
                    className={`rounded border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      strategyCat === cat
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
              {filteredStrategies.map((st) => {
                const selected = report.selectedStrategyIds.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleToggleStrategy(st.id)}
                    className={`flex w-full items-start gap-2.5 px-3 py-2 text-left text-[11px] transition-colors ${
                      selected ? 'bg-[#E2EFDA]/55' : 'hover:bg-slate-50'
                    }`}
                  >
                    {selected ? (
                      <CheckSquare className="mt-0.5 h-3.5 w-3.5 text-emerald-800 shrink-0" />
                    ) : (
                      <Square className="mt-0.5 h-3.5 w-3.5 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {st.number}. {st.title}:{' '}
                      </span>
                      <span className="text-slate-700">{st.description}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* EXACT 4-PAGE DAEM VILLARRICA INSTRUMENT VISUAL REPLICA (EDITABLE)     */}
      {/* ===================================================================== */}
      <div className="space-y-8">
        {/* ----------------------- PÁGINA 1 ----------------------- */}
        <article className="mx-auto max-w-[920px] rounded-xl border border-slate-300 bg-white px-7 py-6 sm:px-12 sm:py-8 shadow-sm font-serif text-slate-950">
          {/* Running Header Logos (Page 1) */}
          <div className="flex items-start justify-between gap-4 pb-4">
            <img
              src="/logo-villarrica.jpg"
              alt="Ilustre Municipalidad de Villarrica"
              referrerPolicy="no-referrer"
              className="h-14 w-auto object-contain shrink-0"
            />
            <img
              src="/logo-daem.jpg"
              alt="Departamento de Administración Educación Municipal - DAEM Villarrica"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain shrink-0"
            />
          </div>

          {/* Centered Title Block */}
          <div className="text-center space-y-1 py-2">
            <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-950 uppercase">
              ANÁLISIS DE IMPLEMENTACIÓN CURRICULAR
              <br />
              Y LOGRO DE APRENDIZAJES {report.year}
            </h3>
            <p className="text-sm text-slate-900">
              Establecimientos educacionales municipales de Villarrica
            </p>
          </div>

          {/* I. Identificación */}
          <div className="mt-6 space-y-2">
            <h4 className="text-sm font-bold text-slate-950 pl-2">
              I. &nbsp;&nbsp;&nbsp;&nbsp; Identificación
            </h4>

            <div className="border border-slate-900">
              <table className="w-full border-collapse text-xs sm:text-[13px]">
                <tbody>
                  <tr className="border-b border-slate-900">
                    <td className="w-56 sm:w-72 border-r border-slate-900 bg-[#E2EFDA] px-3 py-2 font-bold text-slate-950">
                      Establecimiento
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        value={report.establishmentName}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            establishmentName: e.target.value,
                          })
                        }
                        className="w-full bg-transparent px-1 py-0.5 text-slate-950 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 bg-[#E2EFDA] px-3 py-2 font-bold text-slate-950">
                      Docente
                    </td>
                    <td className="px-3 py-1.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={report.teacherName}
                          onChange={(e) =>
                            onUpdateReport({ ...report, teacherName: e.target.value })
                          }
                          placeholder="Nombre del o los docentes (o elige de la lista)"
                          className="flex-1 bg-transparent px-1 py-0.5 text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                        />
                        {teachersDirectory.length > 0 && (
                          <select
                            value=""
                            onChange={(e) => {
                              const found = teachersDirectory.find(
                                (t) => t.id === e.target.value
                              );
                              if (found) handleAssignTeacherToRole(found, 'docente');
                            }}
                            aria-label="Seleccionar docente registrado"
                            className="no-print max-w-[165px] rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-sans text-[11px] text-slate-700"
                          >
                            <option value="">+ Elegir docente...</option>
                            {teachersDirectory.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 bg-[#E2EFDA] px-3 py-2 font-bold text-slate-950">
                      Equipo de apoyo
                    </td>
                    <td className="px-3 py-1.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={report.supportTeam}
                          onChange={(e) =>
                            onUpdateReport({ ...report, supportTeam: e.target.value })
                          }
                          placeholder="Educadora Diferencial PIE / Asistente de aula / Equipo multiprofesional"
                          className="flex-1 bg-transparent px-1 py-0.5 text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                        />
                        {teachersDirectory.length > 0 && (
                          <select
                            value=""
                            onChange={(e) => {
                              const found = teachersDirectory.find(
                                (t) => t.id === e.target.value
                              );
                              if (found) handleAssignTeacherToRole(found, 'apoyo');
                            }}
                            aria-label="Agregar integrante al equipo de apoyo"
                            className="no-print max-w-[165px] rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-sans text-[11px] text-slate-700"
                          >
                            <option value="">+ Sumar apoyo...</option>
                            {teachersDirectory.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name} ({t.role})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 bg-[#E2EFDA] px-3 py-2 font-bold text-slate-950">
                      Curso
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        value={displayedCourse}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            courseCustomLabel: e.target.value,
                          })
                        }
                        className="w-full bg-transparent px-1 py-0.5 text-slate-950 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 bg-[#E2EFDA] px-3 py-2 font-bold text-slate-950">
                      Asignatura
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        value={displayedSubject}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            customSubjectName: e.target.value,
                          })
                        }
                        className="w-full bg-transparent px-1 py-0.5 font-medium text-slate-950 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="border-r border-slate-900 bg-[#E2EFDA] px-3 py-2 font-bold text-slate-950 leading-snug">
                      N° de estudiantes matriculados / considerados
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        value={report.studentsEnrolled}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            studentsEnrolled: e.target.value,
                          })
                        }
                        placeholder="Ej.: 36 matriculados / 34 considerados"
                        className="w-full bg-transparent px-1 py-0.5 text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none tabular-nums"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* II. Implementación curricular {year} */}
          <div className="mt-6 space-y-4">
            <h4 className="text-sm font-bold text-slate-950 pl-2">
              II. &nbsp;&nbsp;&nbsp; Implementación curricular {report.year}
            </h4>

            {/* A.1. Cobertura curricular */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h5 className="text-sm font-bold text-slate-950">
                  A.1. Cobertura curricular
                </h5>
                <span className="font-sans text-[11px] text-slate-500 tabular-nums">
                  OAs vigentes cargados para esta asignatura: {activeOas.length}
                </span>
              </div>

              <div className="border border-slate-900">
                <table className="w-full border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-slate-900 bg-[#E2EFDA]">
                      <th className="border-r border-slate-900 px-3 py-2 text-center font-bold text-slate-950">
                        Indicador
                      </th>
                      <th className="w-28 sm:w-36 px-3 py-2 text-center font-bold text-slate-950">
                        N° OA
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-900">
                      <td className="border-r border-slate-900 px-3 py-2">
                        Total de OA del currículum vigente aplicable
                      </td>
                      <td className="px-2 py-1 text-center">
                        <input
                          type="number"
                          min={0}
                          max={99}
                          value={report.totalOas}
                          onChange={(e) => {
                            const total = Math.max(0, Number(e.target.value) || 0);
                            const abordados = Math.min(total, report.oaAbordados);
                            onUpdateReport({
                              ...report,
                              totalOas: total,
                              oaAbordados: abordados,
                              oaNoAbordados: Math.max(0, total - abordados),
                            });
                          }}
                          className="w-full bg-transparent text-center font-bold tabular-nums focus:bg-slate-50 focus:outline-none"
                        />
                      </td>
                    </tr>
                    <tr className="border-b border-slate-900">
                      <td className="border-r border-slate-900 px-3 py-2">
                        OA abordados
                      </td>
                      <td className="px-2 py-1 text-center">
                        <input
                          type="number"
                          min={0}
                          max={report.totalOas > 0 ? report.totalOas : 99}
                          value={report.oaAbordados}
                          onChange={(e) => {
                            const rawAb = Math.max(0, Number(e.target.value) || 0);
                            const abordados =
                              report.totalOas > 0
                                ? Math.min(report.totalOas, rawAb)
                                : rawAb;
                            onUpdateReport({
                              ...report,
                              oaAbordados: abordados,
                              oaNoAbordados: Math.max(0, report.totalOas - abordados),
                            });
                          }}
                          className="w-full bg-transparent text-center font-bold tabular-nums focus:bg-slate-50 focus:outline-none"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="border-r border-slate-900 px-3 py-2">
                        OA no abordados
                      </td>
                      <td className="px-2 py-1 text-center">
                        <input
                          type="number"
                          min={0}
                          max={report.totalOas > 0 ? report.totalOas : 99}
                          value={report.oaNoAbordados}
                          onChange={(e) => {
                            const rawNoAb = Math.max(0, Number(e.target.value) || 0);
                            const bounded =
                              report.totalOas > 0
                                ? Math.min(report.totalOas, rawNoAb)
                                : rawNoAb;
                            onUpdateReport({
                              ...report,
                              oaNoAbordados: bounded,
                            });
                          }}
                          className="w-full bg-transparent text-center font-bold tabular-nums focus:bg-slate-50 focus:outline-none"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* A.2. Implementación de Objetivos de Aprendizaje Actitudinales y Transversales */}
            <div className="space-y-2 pt-2">
              <h5 className="text-sm font-bold text-slate-950">
                A.2. Implementación de Objetivos de Aprendizaje Actitudinales y Transversales
              </h5>
              <p className="text-xs leading-relaxed text-slate-900">
                Identifique los objetivos actitudinales, transversales o genéricos, según corresponda al nivel y modalidad educativa, abordados durante {report.year} y aquellos que requieren fortalecimiento durante {nextYear}, considerando las evidencias de aprendizaje del curso.
              </p>

              <div className="border border-slate-900">
                <table className="w-full border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-slate-900 bg-[#E2EFDA]">
                      <th className="w-56 sm:w-64 border-r border-slate-900 px-3 py-2 text-center font-bold text-slate-950">
                        Aspecto
                      </th>
                      <th className="px-3 py-2 text-center font-bold text-slate-950">
                        Código (cuando corresponda) y transcripción del objetivo o actitud
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-900">
                      <td className="border-r border-slate-900 px-3 py-2.5 align-top leading-relaxed">
                        Objetivos actitudinales, transversales o genéricos abordados durante {report.year}
                      </td>
                      <td className="p-2">
                        <textarea
                          rows={4}
                          value={report.attitudinalAddressedText}
                          onChange={(e) =>
                            onUpdateReport({
                              ...report,
                              attitudinalAddressedText: e.target.value,
                            })
                          }
                          placeholder={`Ingresa o selecciona arriba en "Selector Actitudinales y OAT" los objetivos abordados en ${report.year}...`}
                          className="w-full resize-y bg-transparent p-1 text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="border-r border-slate-900 px-3 py-2.5 align-top leading-relaxed">
                        Objetivos actitudinales, transversales o genéricos que requieren fortalecimiento durante {nextYear}
                      </td>
                      <td className="p-2">
                        <textarea
                          rows={4}
                          value={report.attitudinalStrengthenText}
                          onChange={(e) =>
                            onUpdateReport({
                              ...report,
                              attitudinalStrengthenText: e.target.value,
                            })
                          }
                          placeholder={`Ingresa o selecciona arriba los objetivos actitudinales/OAT a fortalecer durante ${nextYear}...`}
                          className="w-full resize-y bg-transparent p-1 text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="text-[11px] leading-snug text-slate-900 space-y-0.5">
                <p>
                  Según corresponda: Educación Parvularia (OAT); 1º básico a 2° medio (objetivos actitudinales y OAT); 3º y 4º medio (actitudes asociadas a las Habilidades para el Siglo XXI); formación diferenciada TP (OA genéricos).
                </p>
                <p>Nota: No contabilizar nuevamente estos objetivos en las tablas A.1 y B.</p>
              </div>
            </div>
          </div>

          {/* Page 1 Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-3 font-sans text-[11px] text-slate-800">
            <span className="flex-1 text-center">
              DAEM VILLARRICA &nbsp;|&nbsp; UNIDAD TÉCNICO-PEDAGÓGICA COMUNAL
            </span>
            <span className="font-semibold tabular-nums">1</span>
          </div>
        </article>

        {/* ----------------------- PÁGINA 2 ----------------------- */}
        <article className="mx-auto max-w-[920px] rounded-xl border border-slate-300 bg-white px-7 py-6 sm:px-12 sm:py-8 shadow-sm font-serif text-slate-950">
          {/* Running Header Logos (Page 2) */}
          <div className="flex items-start justify-between gap-4 pb-5">
            <img
              src="/logo-villarrica.jpg"
              alt="Ilustre Municipalidad de Villarrica"
              referrerPolicy="no-referrer"
              className="h-14 w-auto object-contain shrink-0"
            />
            <img
              src="/logo-daem.jpg"
              alt="Departamento de Administración Educación Municipal - DAEM Villarrica"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain shrink-0"
            />
          </div>

          {/* B. Análisis del logro de los Objetivos de Aprendizaje */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="inline-block bg-[#FFFF00] px-1 text-sm font-bold text-slate-950">
                B. Análisis del logro de los Objetivos de Aprendizaje:
              </h4>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 font-sans text-[11px] font-semibold tabular-nums ${
                    bMatchesA1 ? 'text-emerald-800' : 'text-amber-700'
                  }`}
                >
                  {!bMatchesA1 && <AlertCircle className="h-3.5 w-3.5" />}
                  Suma B: {bSum} / {report.oaAbordados} OA abordados
                </span>
                {!bMatchesA1 && (
                  <button
                    type="button"
                    onClick={handleReconcileA1ToB}
                    className="no-print rounded border border-amber-400 bg-amber-50 px-2 py-0.5 font-sans text-[10px] font-bold text-amber-900 hover:bg-amber-100"
                  >
                    Ajustar A.1 según B ({bSum})
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-900">
              Registre en la tabla el número de Objetivos de Aprendizaje (OA) abordados durante el año escolar {report.year} que corresponde a cada categoría de logro, de acuerdo con los criterios establecidos en el Anexo y las evidencias de aprendizaje del curso. Cada OA debe contabilizarse una sola vez. La suma de las cuatro categorías debe coincidir con el número total de OA abordados, registrado en el apartado de cobertura curricular.
            </p>

            <div className="border border-slate-900">
              <table className="w-full border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr className="border-b border-slate-900 bg-[#E2EFDA]">
                    <th className="border-r border-slate-900 px-3 py-2 text-center font-bold text-slate-950">
                      Nivel de logro de los OA abordados durante {report.year}
                    </th>
                    <th className="w-28 sm:w-36 px-3 py-2 text-center font-bold text-slate-950">
                      N° OA
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 px-3 py-2">
                      OA Logrados
                    </td>
                    <td className="px-2 py-1 text-center">
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={report.oaLogrados}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            oaLogrados: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full bg-transparent text-center font-bold tabular-nums focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 px-3 py-2">
                      OA Parcialmente logrados
                    </td>
                    <td className="px-2 py-1 text-center">
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={report.oaParcialmenteLogrados}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            oaParcialmenteLogrados: Math.max(
                              0,
                              Number(e.target.value) || 0
                            ),
                          })
                        }
                        className="w-full bg-transparent text-center font-bold tabular-nums focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 px-3 py-2">
                      OA no logrados
                    </td>
                    <td className="px-2 py-1 text-center">
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={report.oaNoLogrados}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            oaNoLogrados: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full bg-transparent text-center font-bold tabular-nums focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="border-r border-slate-900 px-3 py-2">
                      Sin evidencia suficiente
                    </td>
                    <td className="px-2 py-1 text-center">
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={report.sinEvidenciaSuficiente}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            sinEvidenciaSuficiente: Math.max(
                              0,
                              Number(e.target.value) || 0
                            ),
                          })
                        }
                        className="w-full bg-transparent text-center font-bold tabular-nums focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* C. Identificación y descripción de los OA pendientes */}
          <div className="mt-8 space-y-2.5">
            <h4 className="inline-block bg-[#FFFF00] px-1 text-sm font-bold text-slate-950">
              C. Identificación y descripción de los OA pendientes:
            </h4>
            <p className="text-xs leading-relaxed text-slate-900">
              Identifique el código y describa brevemente los OA de cada categoría que requieren ser abordados, fortalecidos o evaluados durante {nextYear}.
            </p>

            {/* Quick OA chip bar to populate each row cleanly */}
            <div className="no-print rounded border border-slate-200 bg-slate-50 p-2.5 font-sans text-[11px] space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-semibold text-slate-700">
                  Atajo rápido: Haz clic en un OA para agregarlo/quitarlo directamente de cada categoría (o escribe libremente abajo):
                </div>
                <button
                  type="button"
                  onClick={handleSyncBAndA1FromSectionC}
                  className="rounded border border-slate-300 bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
                >
                  Sincronizar Tablas A.1 y B según C
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {(
                  [
                    ['noAbordados', 'OA no abordados', report.oaNoAbordadosIds],
                    [
                      'parcialmente',
                      'OA parcialmente logrados',
                      report.oaParcialmenteLogradosIds,
                    ],
                    ['noLogrados', 'OA no logrados', report.oaNoLogradosIds],
                    ['sinEvidencia', 'Sin evidencia', report.oaSinEvidenciaIds],
                  ] as const
                ).map(([catKey, catLabel, selectedIds]) => (
                  <div key={catKey} className="space-y-1">
                    <span className="font-bold text-slate-700">{catLabel}:</span>
                    <div className="flex flex-wrap gap-1">
                      {activeOas.map((oa) => {
                        const active = selectedIds.includes(oa.id);
                        return (
                          <button
                            key={oa.id}
                            type="button"
                            onClick={() => togglePendingOaInCategory(catKey, oa.id)}
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-bold transition-colors ${
                              active
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {oa.code}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-slate-900">
              <table className="w-full border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr className="border-b border-slate-900 bg-[#E2EFDA]">
                    <th className="w-56 sm:w-64 border-r border-slate-900 px-3 py-2 text-center font-bold text-slate-950">
                      Categoría
                    </th>
                    <th className="px-3 py-2 text-center font-bold text-slate-950">
                      Código y transcripción de los OA
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 px-3 py-2.5 align-middle">
                      OA no abordados
                    </td>
                    <td className="p-2">
                      <textarea
                        rows={3}
                        value={report.oaNoAbordadosDesc}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            oaNoAbordadosDesc: e.target.value,
                          })
                        }
                        placeholder="Código y descripción de los OA no abordados..."
                        className="w-full resize-y bg-transparent p-1 text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 px-3 py-2.5 align-middle">
                      OA parcialmente logrados
                    </td>
                    <td className="p-2">
                      <textarea
                        rows={3}
                        value={report.oaParcialmenteLogradosDesc}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            oaParcialmenteLogradosDesc: e.target.value,
                          })
                        }
                        placeholder="Código y descripción de los OA parcialmente logrados..."
                        className="w-full resize-y bg-transparent p-1 text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 px-3 py-2.5 align-middle">
                      OA no logrados
                    </td>
                    <td className="p-2">
                      <textarea
                        rows={3}
                        value={report.oaNoLogradosDesc}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            oaNoLogradosDesc: e.target.value,
                          })
                        }
                        placeholder="Código y descripción de los OA no logrados..."
                        className="w-full resize-y bg-transparent p-1 text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="border-r border-slate-900 px-3 py-2.5 align-middle leading-snug">
                      OA sin evidencia suficiente para determinar su logro
                    </td>
                    <td className="p-2">
                      <textarea
                        rows={3}
                        value={report.oaSinEvidenciaDesc}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            oaSinEvidenciaDesc: e.target.value,
                          })
                        }
                        placeholder="Código y descripción de OA sin evidencia suficiente..."
                        className="w-full resize-y bg-transparent p-1 text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Page 2 Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-3 font-sans text-[11px] text-slate-800">
            <span className="flex-1 text-center">
              DAEM VILLARRICA &nbsp;|&nbsp; UNIDAD TÉCNICO-PEDAGÓGICA COMUNAL
            </span>
            <span className="font-semibold tabular-nums">2</span>
          </div>
        </article>

        {/* ----------------------- PÁGINA 3 ----------------------- */}
        <article className="mx-auto max-w-[920px] rounded-xl border border-slate-300 bg-white px-7 py-6 sm:px-12 sm:py-8 shadow-sm font-serif text-slate-950">
          {/* Running Header Logos (Page 3) */}
          <div className="flex items-start justify-between gap-4 pb-5">
            <img
              src="/logo-villarrica.jpg"
              alt="Ilustre Municipalidad de Villarrica"
              referrerPolicy="no-referrer"
              className="h-14 w-auto object-contain shrink-0"
            />
            <img
              src="/logo-daem.jpg"
              alt="Departamento de Administración Educación Municipal - DAEM Villarrica"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain shrink-0"
            />
          </div>

          {/* D. Análisis y proyección pedagógica {nextYear} */}
          <div className="space-y-2.5">
            <h4 className="inline-block bg-[#FFFF00] px-1 text-sm font-bold text-slate-950">
              D. Análisis y proyección pedagógica {nextYear}:
            </h4>

            <div className="border border-slate-900">
              <table className="w-full border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr className="border-b border-slate-900 bg-[#E2EFDA]">
                    <th className="w-56 sm:w-64 border-r border-slate-900 px-3 py-2 text-center font-bold text-slate-950">
                      Preguntas orientadoras
                    </th>
                    <th className="px-3 py-2 text-center font-bold text-slate-950">
                      Descripción
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 px-3 py-3 align-top leading-relaxed">
                      ¿Qué factores incidieron en la cobertura curricular y el logro de los aprendizajes?
                    </td>
                    <td className="p-2">
                      <textarea
                        rows={4}
                        value={report.factoresIncidieron}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            factoresIncidieron: e.target.value,
                          })
                        }
                        placeholder="Describe factores facilitadores y obstaculizadores..."
                        className="w-full resize-y bg-transparent p-1 text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <td className="border-r border-slate-900 px-3 py-3 align-top leading-relaxed">
                      ¿Qué estrategias pedagógicas implementará durante {nextYear} para abordar los aprendizajes pendientes, resguardando la progresión curricular?
                    </td>
                    <td className="p-2">
                      <textarea
                        rows={5}
                        value={report.estrategiasPendientes}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            estrategiasPendientes: e.target.value,
                          })
                        }
                        placeholder={`Estrategias pedagógicas y DUA / PACI para ${nextYear}...`}
                        className="w-full resize-y bg-transparent p-1 text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="border-r border-slate-900 px-3 py-3 align-top leading-relaxed">
                      ¿Cómo monitoreará los avances en estos aprendizajes?
                    </td>
                    <td className="p-2">
                      <textarea
                        rows={4}
                        value={report.monitoreoAvances}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            monitoreoAvances: e.target.value,
                          })
                        }
                        placeholder="Instrumentos, hitos y periodicidad de monitoreo..."
                        className="w-full resize-y bg-transparent p-1 text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Exact 6-Row Signature Table */}
          <div className="mx-auto mt-10 max-w-[660px] border border-slate-900">
            <table className="w-full border-collapse text-xs sm:text-[13px]">
              <tbody>
                <tr className="border-b border-slate-900">
                  <td className="w-[70%] border-r border-slate-900 px-3 py-1.5 text-center font-bold">
                    Nombre del docente
                  </td>
                  <td className="w-[30%] px-3 py-1.5 text-center font-bold">Firma</td>
                </tr>
                <tr className="border-b border-slate-900">
                  <td className="border-r border-slate-900 px-2 py-1 text-center">
                    <input
                      type="text"
                      value={report.teacherName}
                      onChange={(e) =>
                        onUpdateReport({ ...report, teacherName: e.target.value })
                      }
                      placeholder="Nombre completo del docente"
                      className="w-full bg-transparent text-center text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                    />
                  </td>
                  <td className="h-8" />
                </tr>

                <tr className="border-b border-slate-900">
                  <td className="border-r border-slate-900 px-3 py-1.5 text-center font-bold">
                    Nombre de la educadora/or diferencial
                  </td>
                  <td className="px-3 py-1.5 text-center font-bold">Firma</td>
                </tr>
                <tr className="border-b border-slate-900">
                  <td className="border-r border-slate-900 px-2 py-1 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <input
                        type="text"
                        value={report.educadoraDiferencialName}
                        onChange={(e) =>
                          onUpdateReport({
                            ...report,
                            educadoraDiferencialName: e.target.value,
                          })
                        }
                        placeholder="Nombre educadora/or diferencial PIE"
                        className="w-full bg-transparent text-center text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                      />
                      {teachersDirectory.length > 0 && (
                        <select
                          value=""
                          onChange={(e) => {
                            const found = teachersDirectory.find(
                              (t) => t.id === e.target.value
                            );
                            if (found) handleAssignTeacherToRole(found, 'educadora');
                          }}
                          aria-label="Elegir educadora diferencial registrada"
                          className="no-print max-w-[110px] rounded border border-slate-300 bg-slate-50 px-1 py-0.5 font-sans text-[10px] text-slate-700"
                        >
                          <option value="">+ Elegir</option>
                          {teachersDirectory.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </td>
                  <td className="h-8" />
                </tr>

                <tr className="border-b border-slate-900">
                  <td className="border-r border-slate-900 px-3 py-1.5 text-center font-bold">
                    V°B° Director/a
                  </td>
                  <td className="px-3 py-1.5 text-center font-bold">Firma</td>
                </tr>
                <tr>
                  <td className="border-r border-slate-900 px-2 py-2 text-center">
                    <input
                      type="text"
                      value={report.directorName}
                      onChange={(e) =>
                        onUpdateReport({ ...report, directorName: e.target.value })
                      }
                      placeholder="Nombre Director/a del establecimiento"
                      className="w-full bg-transparent text-center text-slate-950 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none"
                    />
                  </td>
                  <td className="h-11" />
                </tr>
              </tbody>
            </table>
          </div>

          {/* Right-aligned date */}
          <div className="mt-8 flex justify-end">
            <input
              type="text"
              value={report.placeAndDate}
              onChange={(e) =>
                onUpdateReport({ ...report, placeAndDate: e.target.value })
              }
              className="w-72 bg-transparent text-right text-sm text-slate-950 focus:bg-slate-50 focus:outline-none"
            />
          </div>

          {/* Page 3 Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-3 font-sans text-[11px] text-slate-800">
            <span className="flex-1 text-center">
              DAEM VILLARRICA &nbsp;|&nbsp; UNIDAD TÉCNICO-PEDAGÓGICA COMUNAL
            </span>
            <span className="font-semibold tabular-nums">3</span>
          </div>
        </article>

        {/* ----------------------- PÁGINA 4: ANEXO ----------------------- */}
        <article className="mx-auto max-w-[920px] rounded-xl border border-slate-300 bg-white px-7 py-6 sm:px-12 sm:py-8 shadow-sm font-serif text-slate-950">
          {/* Running Header Logos (Page 4) */}
          <div className="flex items-start justify-between gap-4 pb-6">
            <img
              src="/logo-villarrica.jpg"
              alt="Ilustre Municipalidad de Villarrica"
              referrerPolicy="no-referrer"
              className="h-14 w-auto object-contain shrink-0"
            />
            <img
              src="/logo-daem.jpg"
              alt="Departamento de Administración Educación Municipal - DAEM Villarrica"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain shrink-0"
            />
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-950">ANEXO:</h4>

            <div className="space-y-2 pt-2">
              <h5 className="text-sm font-bold text-slate-950">
                Criterios para determinar el nivel de logro:
              </h5>
              <div className="border border-slate-900">
                <table className="w-full border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-slate-900 bg-[#E2EFDA]">
                      <th className="w-40 sm:w-44 border-r border-slate-900 px-3 py-2 text-center font-bold text-slate-950">
                        Categoría
                      </th>
                      <th className="px-3 py-2 text-center font-bold text-slate-950">
                        Criterio
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {DAEM_ANEXO_CRITERIA.map(([cat, crit], idx) => (
                      <tr
                        key={cat}
                        className={
                          idx < DAEM_ANEXO_CRITERIA.length - 1
                            ? 'border-b border-slate-900'
                            : ''
                        }
                      >
                        <td className="border-r border-slate-900 px-3 py-2.5 font-bold text-slate-950 align-top">
                          {cat}
                        </td>
                        <td className="px-3 py-2.5 text-slate-900 leading-relaxed">
                          {crit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Page 4 Footer */}
          <div className="mt-16 flex items-center justify-between border-t border-slate-100 pt-3 font-sans text-[11px] text-slate-800">
            <span className="flex-1 text-center">
              DAEM VILLARRICA &nbsp;|&nbsp; UNIDAD TÉCNICO-PEDAGÓGICA COMUNAL
            </span>
            <span className="font-semibold tabular-nums">4</span>
          </div>
        </article>
      </div>
    </div>
  );
};
