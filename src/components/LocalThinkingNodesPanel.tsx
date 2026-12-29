import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookmarkPlus,
  Calendar,
  Check,
  CheckSquare,
  GitBranch,
  Layers,
  Play,
  RotateCcw,
  Save,
  ShieldCheck,
  StepForward,
  Trash2,
} from 'lucide-react';
import {
  AnnualPlanState,
  CurricularAnalysisReport,
  LearningObjective,
  PlanningWeekEntry,
  SchoolWeek,
  SubjectActivity,
} from '../types/planning';
import { formatCoursesLabel } from '../utils/calendar';
import {
  BUILTIN_LOCAL_NODE_PRESETS,
  DEFAULT_LOCAL_NODE_CONFIG,
  LOCAL_NODE_ORDER,
  LocalEvalDensity,
  LocalNodeConfig,
  LocalNodeId,
  LocalNodePreset,
  LocalNodeStatus,
  LocalNodeStepResult,
  LocalPipelineExecution,
  LocalTargetMode,
  executeLocalNodePipeline,
  loadCustomLocalPresets,
  saveCustomLocalPresets,
} from '../utils/localThinkingNodes';

interface LocalThinkingNodesPanelProps {
  plan: AnnualPlanState;
  weeks: SchoolWeek[];
  oas: LearningObjective[];
  subjectActivities: SubjectActivity[];
  planSubjectName: string;
  report: CurricularAnalysisReport;
  reportWeeks: SchoolWeek[];
  reportOas: LearningObjective[];
  reportSubjectName: string;
  canUndoPlan: boolean;
  canUndoCurricular: boolean;
  undoPlanLabel?: string;
  undoCurricularLabel?: string;
  onUndoPlan: () => void;
  onUndoCurricular: () => void;
  onAlignCurricularContext: () => void;
  onApplyPlanEntries: (
    entries: Record<number, PlanningWeekEntry>,
    summary: string
  ) => void;
  onApplyCurricularReport: (
    nextReport: CurricularAnalysisReport,
    summary: string
  ) => void;
  onApplyBoth: (
    entries: Record<number, PlanningWeekEntry>,
    nextReport: CurricularAnalysisReport,
    summary: string
  ) => void;
  onNavigateTab: (tab: 'planner' | 'gantt' | 'implementation') => void;
  onNotify: (message: string, kind: 'success' | 'error' | 'info') => void;
}

const STATUS_BADGE_MAP: Record<
  LocalNodeStatus,
  { label: string; className: string; borderClass: string }
> = {
  idle: {
    label: 'Pendiente',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
    borderClass: 'border-slate-200 bg-white',
  },
  ready: {
    label: 'Listo',
    className: 'bg-slate-100 text-slate-700 border-slate-300',
    borderClass: 'border-slate-300 bg-white',
  },
  done: {
    label: 'Completado',
    className: 'bg-emerald-50 text-emerald-900 border-emerald-700/30',
    borderClass: 'border-emerald-700/35 bg-white',
  },
  skipped: {
    label: 'Omitido',
    className: 'bg-slate-50 text-slate-500 border-slate-200',
    borderClass: 'border-slate-200 bg-slate-50/70',
  },
  warning: {
    label: 'Revisar',
    className: 'bg-amber-50 text-amber-900 border-amber-500/40',
    borderClass: 'border-amber-500/50 bg-white',
  },
};

function configsEqual(a: LocalNodeConfig, b: LocalNodeConfig): boolean {
  return (
    a.useOctoberAnchor === b.useOctoberAnchor &&
    a.includeMultiUnitOas === b.includeMultiUnitOas &&
    a.rotateOat === b.rotateOat &&
    a.rotateAttitudinal === b.rotateAttitudinal &&
    a.preserveCustomColumns === b.preserveCustomColumns &&
    a.prioritizeDuaPie === b.prioritizeDuaPie &&
    a.syncTeacherToAnalysis === b.syncTeacherToAnalysis &&
    a.evalDensity === b.evalDensity &&
    a.targetMode === b.targetMode
  );
}

export const LocalThinkingNodesPanel: React.FC<LocalThinkingNodesPanelProps> = ({
  plan,
  weeks,
  oas,
  subjectActivities,
  planSubjectName,
  report,
  reportWeeks,
  reportOas,
  reportSubjectName,
  canUndoPlan,
  canUndoCurricular,
  undoPlanLabel,
  undoCurricularLabel,
  onUndoPlan,
  onUndoCurricular,
  onAlignCurricularContext,
  onApplyPlanEntries,
  onApplyCurricularReport,
  onApplyBoth,
  onNavigateTab,
  onNotify,
}) => {
  const [config, setConfig] = useState<LocalNodeConfig>(DEFAULT_LOCAL_NODE_CONFIG);
  const [activePresetId, setActivePresetId] = useState<string>('builtin-equitativo');
  const [customPresets, setCustomPresets] = useState<LocalNodePreset[]>(() =>
    loadCustomLocalPresets()
  );
  const [showSavePresetForm, setShowSavePresetForm] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [pendingDeletePresetId, setPendingDeletePresetId] = useState<string | null>(null);

  const [execution, setExecution] = useState<LocalPipelineExecution | null>(null);
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [selectedNodeId, setSelectedNodeId] = useState<LocalNodeId>('diagnostico');

  const allPresets = useMemo(
    () => [...BUILTIN_LOCAL_NODE_PRESETS, ...customPresets],
    [customPresets]
  );

  const coursesLabel = formatCoursesLabel(plan.gradeLevel, plan.sections);
  const contextsAligned =
    report.year === plan.year &&
    report.gradeLevel === plan.gradeLevel &&
    report.subjectId === plan.subjectId &&
    (report.differentiatedOptionId ?? '') === (plan.differentiatedOptionId ?? '');

  const isDirty = execution ? !configsEqual(execution.config, config) : false;
  const allRevealed = Boolean(execution) && revealedCount >= LOCAL_NODE_ORDER.length;

  const runFullPipeline = (overrideConfig?: LocalNodeConfig) => {
    const cfg = overrideConfig ?? config;
    const result = executeLocalNodePipeline({
      plan,
      weeks,
      oas,
      subjectActivities,
      planSubjectName,
      report,
      reportWeeks,
      reportOas,
      reportSubjectName,
      config: cfg,
    });
    setExecution(result);
    setRevealedCount(result.nodes.length);
    setSelectedNodeId('verificacion');
    onNotify(
      result.stats.warningsCount === 0
        ? `Cadena local completada (${result.nodes.length} nodos verificados sin conexión).`
        : `Cadena local completada con ${result.stats.warningsCount} observación(es) para revisar.`,
      result.stats.warningsCount === 0 ? 'success' : 'info'
    );
  };

  const handleStepNext = () => {
    if (!execution || isDirty) {
      const result = executeLocalNodePipeline({
        plan,
        weeks,
        oas,
        subjectActivities,
        planSubjectName,
        report,
        reportWeeks,
        reportOas,
        reportSubjectName,
        config,
      });
      setExecution(result);
      setRevealedCount(1);
      setSelectedNodeId(LOCAL_NODE_ORDER[0]);
      return;
    }
    if (revealedCount < execution.nodes.length) {
      const nextCount = revealedCount + 1;
      setRevealedCount(nextCount);
      setSelectedNodeId(execution.nodes[nextCount - 1].id);
    }
  };

  const handleResetTrace = () => {
    setExecution(null);
    setRevealedCount(0);
    setSelectedNodeId('diagnostico');
    onNotify('Traza de nodos reiniciada.', 'info');
  };

  const handleSelectPreset = (preset: LocalNodePreset) => {
    setActivePresetId(preset.id);
    setConfig({ ...preset.config });
    if (execution) {
      // Re-run automatically when switching presets while active
      runFullPipeline(preset.config);
    }
  };

  const handleSaveCustomPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPresetName.trim();
    if (!trimmed) return;
    const newPreset: LocalNodePreset = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      description: `Regla personalizada (${config.targetMode === 'both' ? 'Ambos' : config.targetMode === 'plan_only' ? 'Solo planificación' : 'Solo DAEM'}, eval. ${config.evalDensity}).`,
      isBuiltin: false,
      config: { ...config },
    };
    const next = [...customPresets, newPreset];
    setCustomPresets(next);
    saveCustomLocalPresets(next);
    setActivePresetId(newPreset.id);
    setNewPresetName('');
    setShowSavePresetForm(false);
    onNotify(`Perfil local "${trimmed}" guardado en este equipo.`, 'success');
  };

  const handleDeleteCustomPreset = (id: string) => {
    const target = customPresets.find((p) => p.id === id);
    const next = customPresets.filter((p) => p.id !== id);
    setCustomPresets(next);
    saveCustomLocalPresets(next);
    if (activePresetId === id) {
      setActivePresetId('builtin-equitativo');
      setConfig({ ...DEFAULT_LOCAL_NODE_CONFIG });
    }
    setPendingDeletePresetId(null);
    if (target) {
      onNotify(`Perfil "${target.name}" eliminado.`, 'info');
    }
  };

  const updateConfig = <K extends keyof LocalNodeConfig>(
    key: K,
    value: LocalNodeConfig[K]
  ) => {
    setActivePresetId('');
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const getNodeView = (nodeId: LocalNodeId): LocalNodeStepResult | null => {
    if (!execution) return null;
    const found = execution.nodes.find((n) => n.id === nodeId);
    if (!found) return null;
    return found.order <= revealedCount ? found : null;
  };

  const getNodeByOrderFallback = (order: number) => {
    const id = LOCAL_NODE_ORDER[order - 1];
    const meta: Record<
      LocalNodeId,
      { title: string; shortTitle: string; roleLabel: string }
    > = {
      diagnostico: { title: 'Diagnóstico de Entrada', shortTitle: 'Diagnóstico', roleLabel: 'Inspección' },
      calendario: { title: 'Calendario y Equidad Anual', shortTitle: 'Calendario', roleLabel: 'Temporalización' },
      actividades_oat: { title: 'Actividades, OAT y Actitudinales', shortTitle: 'Actividades / OAT', roleLabel: 'Didáctica' },
      evaluaciones: { title: 'Diseño Evaluativo', shortTitle: 'Evaluaciones', roleLabel: 'Evaluación' },
      planificacion: { title: 'Generador de Planificación y Gantt', shortTitle: 'Planificación', roleLabel: 'Ensamblaje' },
      triangulacion: { title: 'Triangulador Curricular DAEM', shortTitle: 'Triangulación', roleLabel: 'Análisis' },
      verificacion: { title: 'Verificador de Coherencia', shortTitle: 'Verificación', roleLabel: 'Control final' },
    };
    return { id, ...meta[id] };
  };

  const renderNodeCard = (order: number) => {
    const fallback = getNodeByOrderFallback(order);
    const revealed = getNodeView(fallback.id);
    const status: LocalNodeStatus = revealed ? revealed.status : 'idle';
    const badge = STATUS_BADGE_MAP[status];
    const isSelected = selectedNodeId === fallback.id;

    return (
      <button
        key={fallback.id}
        type="button"
        onClick={() => setSelectedNodeId(fallback.id)}
        className={`w-full rounded-lg border p-3 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-red-800/20 ${
          badge.borderClass
        } ${
          isSelected
            ? 'ring-2 ring-red-800/30 border-red-800'
            : 'hover:border-slate-400'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-bold text-slate-500 tabular-nums">
            Nodo {order}
          </span>
          <span
            className={`border px-1.5 py-0.5 text-[10px] font-semibold rounded whitespace-nowrap ${badge.className}`}
          >
            {badge.label}
          </span>
        </div>
        <div className="text-xs font-bold text-slate-900 leading-tight">
          {fallback.shortTitle}
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="truncate">{fallback.roleLabel}</span>
          {revealed && (
            <span className="font-semibold text-slate-800 tabular-nums whitespace-nowrap shrink-0">
              {revealed.keyMetric}
            </span>
          )}
        </div>
      </button>
    );
  };

  const selectedNode = getNodeView(selectedNodeId);
  const selectedMeta = getNodeByOrderFallback(
    LOCAL_NODE_ORDER.indexOf(selectedNodeId) + 1
  );

  const canApplyPlan =
    Boolean(execution) &&
    allRevealed &&
    !isDirty &&
    config.targetMode !== 'curricular_only';

  const canApplyCurricular =
    Boolean(execution) &&
    allRevealed &&
    !isDirty &&
    config.targetMode !== 'plan_only';

  const canApplyBoth = canApplyPlan && canApplyCurricular && contextsAligned;

  const handleApplyPlanClick = () => {
    if (!execution || !canApplyPlan) return;
    onApplyPlanEntries(
      execution.proposedEntries,
      `Planificación actualizada mediante nodos locales (${execution.stats.activeWeeks} sem., ${execution.stats.assignedOasCount} OA).`
    );
  };

  const handleApplyCurricularClick = () => {
    if (!execution || !canApplyCurricular) return;
    onApplyCurricularReport(
      execution.proposedReport,
      `Análisis Curricular DAEM triangulado desde nodos locales (${execution.proposedReport.oaAbordados}/${execution.proposedReport.totalOas} OA).`
    );
  };

  const handleApplyBothClick = () => {
    if (!execution || !canApplyBoth) return;
    onApplyBoth(
      execution.proposedEntries,
      execution.proposedReport,
      `Planificación y Análisis Curricular DAEM actualizados en conjunto desde nodos locales.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Header Control Strip */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <GitBranch className="h-5 w-5 text-red-800 shrink-0" />
              <h1 className="text-lg font-bold text-slate-900">
                Nodos de Pensamiento Básico Local
              </h1>
              <span className="border border-emerald-700/30 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-900 rounded whitespace-nowrap">
                100% local · Sin internet · Sin IA externa
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 max-w-3xl leading-relaxed">
              Cadena determinista de 7 nodos pedagógicos ejecutados íntegramente en tu dispositivo. Muestra cada premisa, regla aplicada y verificación antes de llenar la Planificación Anual, la Carta Gantt y el Análisis Curricular DAEM.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetTrace}
              disabled={!execution}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar traza
            </button>
            <button
              type="button"
              onClick={handleStepNext}
              disabled={Boolean(execution) && !isDirty && allRevealed}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <StepForward className="h-3.5 w-3.5 text-red-800" />
              {execution && !isDirty && revealedCount > 0 && !allRevealed
                ? `Paso siguiente (${revealedCount}/${LOCAL_NODE_ORDER.length})`
                : 'Paso a paso'}
            </button>
            <button
              type="button"
              onClick={() => runFullPipeline()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-900 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              Ejecutar cadena completa
            </button>
          </div>
        </div>

        {/* Linked Context Summary Row */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-500">
                Planificación Anual vinculada
              </div>
              <div className="text-xs font-bold text-slate-900 truncate tabular-nums">
                {planSubjectName} · {coursesLabel} · {plan.year}
              </div>
              <div className="text-[11px] text-slate-600 tabular-nums">
                {oas.length} OA · {weeks.length} semanas · {plan.defaultHoursPerWeek} hrs/sem ·{' '}
                {plan.teachers.trim() || 'Docente sin asignar'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('planner')}
              className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              Abrir Plan
            </button>
          </div>

          <div
            className={`rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
              contextsAligned
                ? 'border-emerald-700/30 bg-emerald-50/40'
                : 'border-amber-500/40 bg-amber-50/50'
            }`}
          >
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-600">
                Análisis Curricular DAEM vinculado
              </div>
              <div className="text-xs font-bold text-slate-900 truncate tabular-nums">
                {reportSubjectName} · {report.courseCustomLabel || coursesLabel} · {report.year}
              </div>
              <div className="text-[11px] text-slate-600 tabular-nums">
                {contextsAligned
                  ? `Alineado con la planificación · ${reportOas.length} OA oficiales`
                  : `Contexto distinto a la planificación`}
              </div>
            </div>
            {contextsAligned ? (
              <button
                type="button"
                onClick={() => onNavigateTab('implementation')}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                Abrir DAEM
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onAlignCurricularContext();
                  setExecution(null);
                  setRevealedCount(0);
                }}
                className="rounded border border-amber-700/40 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-50 whitespace-nowrap shrink-0"
              >
                Alinear con Plan
              </button>
            )}
          </div>
        </div>

        {/* Presets Bar */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">
              Perfiles de razonamiento local
            </span>
            {!showSavePresetForm ? (
              <button
                type="button"
                onClick={() => setShowSavePresetForm(true)}
                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <BookmarkPlus className="h-3.5 w-3.5 text-red-800" />
                Guardar configuración actual
              </button>
            ) : (
              <form
                onSubmit={handleSaveCustomPreset}
                className="flex flex-wrap items-center gap-1.5"
              >
                <input
                  type="text"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  placeholder="Nombre del perfil..."
                  className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 focus:border-red-700 focus:outline-none w-48"
                  autoFocus
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                >
                  <Save className="h-3 w-3" />
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSavePresetForm(false);
                    setNewPresetName('');
                  }}
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancelar
                </button>
              </form>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {allPresets.map((preset) => {
              const active = activePresetId === preset.id;
              const confirmingDelete = pendingDeletePresetId === preset.id;
              return (
                <div
                  key={preset.id}
                  className={`rounded-lg border p-2.5 transition-colors flex flex-col justify-between gap-1.5 ${
                    active
                      ? 'border-red-800 bg-red-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className="text-left focus:outline-none"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-slate-900 leading-tight">
                        {preset.name}
                      </span>
                      {active && (
                        <Check className="h-3.5 w-3.5 text-red-800 shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600 leading-snug">
                      {preset.description}
                    </p>
                  </button>
                  {!preset.isBuiltin && (
                    <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-100">
                      {confirmingDelete ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomPreset(preset.id)}
                            className="rounded bg-red-800 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-red-900"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeletePresetId(null)}
                            className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-50"
                          >
                            No
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingDeletePresetId(preset.id)}
                          className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 hover:text-red-800"
                        >
                          <Trash2 className="h-3 w-3" />
                          Eliminar perfil
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DAG Flow Visualization */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Mapa de ejecución de nodos locales
            </h2>
            <p className="text-xs text-slate-500">
              Selecciona cualquier nodo para inspeccionar su premisa, regla exacta y resultado.
            </p>
          </div>
          {execution && (
            <div className="text-xs font-medium text-slate-600 tabular-nums">
              {isDirty ? (
                <span className="border border-amber-500/40 bg-amber-50 px-2 py-0.5 rounded text-amber-900 font-semibold">
                  Reglas modificadas — vuelve a ejecutar
                </span>
              ) : (
                <span>
                  Última ejecución local: {execution.executedAtLabel} · {revealedCount}/{LOCAL_NODE_ORDER.length} nodos visibles
                </span>
              )}
            </div>
          )}
        </div>

        {/* Desktop DAG diagram with clean inline SVG arrows */}
        <div className="hidden lg:block space-y-3">
          {/* Row 1: Nodes 1 -> 2 -> 3 & 4 */}
          <div className="grid grid-cols-[1fr_28px_1fr_28px_1fr] items-center gap-1">
            {renderNodeCard(1)}
            <div className="flex justify-center text-slate-300" aria-hidden="true">
              <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
                <path d="M1 8H21M16 3L21 8L16 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {renderNodeCard(2)}
            <div className="flex justify-center text-slate-300" aria-hidden="true">
              <svg width="24" height="44" viewBox="0 0 24 44" fill="none">
                <path d="M1 22H10L16 10H22M1 22H10L16 34H22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {renderNodeCard(3)}
              {renderNodeCard(4)}
            </div>
          </div>

          {/* Connecting bridge between rows */}
          <div className="flex items-center justify-end pr-16 text-slate-300" aria-hidden="true">
            <svg width="40" height="18" viewBox="0 0 40 18" fill="none">
              <path d="M20 1V16M15 11L20 16L25 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Row 2: Nodes 5 -> 6 -> 7 */}
          <div className="grid grid-cols-[1fr_28px_1fr_28px_1fr] items-center gap-1">
            {renderNodeCard(5)}
            <div className="flex justify-center text-slate-300" aria-hidden="true">
              <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
                <path d="M1 8H21M16 3L21 8L16 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {renderNodeCard(6)}
            <div className="flex justify-center text-slate-300" aria-hidden="true">
              <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
                <path d="M1 8H21M16 3L21 8L16 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {renderNodeCard(7)}
          </div>
        </div>

        {/* Tablet/Mobile stacked DAG grid */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:hidden">
          {LOCAL_NODE_ORDER.map((_, idx) => renderNodeCard(idx + 1))}
        </div>
      </section>

      {/* Main Split: Rules Panel + Reasoning Trace Inspector */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Configurable Rules */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              Reglas de decisión configurables
            </h2>
            <p className="text-xs text-slate-500">
              Ajusta cómo razonan los nodos locales antes de aplicar cambios.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Alcance de salida
              </label>
              <select
                value={config.targetMode}
                onChange={(e) =>
                  updateConfig('targetMode', e.target.value as LocalTargetMode)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
              >
                <option value="both">Planificación + Análisis DAEM</option>
                <option value="plan_only">Solo Planificación y Gantt</option>
                <option value="curricular_only">Solo Análisis DAEM (desde Plan)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Densidad evaluativa
              </label>
              <select
                value={config.evalDensity}
                onChange={(e) =>
                  updateConfig('evalDensity', e.target.value as LocalEvalDensity)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
              >
                <option value="ligero">Ligero (cierre + apoyo DUA)</option>
                <option value="equilibrado">Equilibrado (estándar anual)</option>
                <option value="intensivo">Intensivo (diag. + proceso + cierre)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {(
              [
                {
                  key: 'useOctoberAnchor',
                  title: 'Anclaje de octubre (>6 OA)',
                  desc: 'Ubica el 6° OA (si hay 7) o el 7° OA (si hay 8+) en la primera semana lectiva de octubre.',
                },
                {
                  key: 'includeMultiUnitOas',
                  title: 'Propagar OA multiunidad oficiales',
                  desc: 'Replica OA transversales de especialidad (ej. OA 6, OA a–d en Filosofía Política) en sus unidades secundarias.',
                },
                {
                  key: 'rotateOat',
                  title: 'Asignar OAT por unidad y semana',
                  desc: 'Rota Objetivos de Aprendizaje Transversales (OAT 01–25) en cada semana lectiva.',
                },
                {
                  key: 'rotateAttitudinal',
                  title: 'Asignar objetivos actitudinales del nivel',
                  desc: 'Selecciona actitudes OA A–H, Siglo XXI o NEE según corresponda al curso.',
                },
                {
                  key: 'preserveCustomColumns',
                  title: 'Conservar columnas personalizadas',
                  desc: 'Mantiene intactos los apuntes que ya escribiste en columnas propias de tu plantilla.',
                },
                {
                  key: 'syncTeacherToAnalysis',
                  title: 'Sincronizar docente hacia DAEM',
                  desc: 'Copia el nombre del docente de la Planificación hacia la Ficha DAEM.',
                },
                {
                  key: 'prioritizeDuaPie',
                  title: 'Reforzar enfoque DUA / PIE (Decreto 83/170)',
                  desc: 'Añade estrategias inclusivas y seguimiento PACI en la Sección D del Análisis DAEM.',
                },
              ] as const
            ).map((opt) => (
              <label
                key={opt.key}
                className="flex items-start gap-2.5 rounded-lg border border-slate-200 px-3 py-2 cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={config[opt.key]}
                  onChange={(e) => updateConfig(opt.key, e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 accent-red-800 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900">
                    {opt.title}
                  </div>
                  <div className="text-[11px] text-slate-500 leading-snug">
                    {opt.desc}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Right: Inspector de Razonamiento */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="text-[11px] font-bold text-slate-500 tabular-nums">
                Inspector de razonamiento · Nodo {LOCAL_NODE_ORDER.indexOf(selectedNodeId) + 1}
              </div>
              <h2 className="text-sm font-bold text-slate-900">
                {selectedMeta.title}
              </h2>
            </div>
            {selectedNode && (
              <span
                className={`border px-2 py-0.5 text-[11px] font-semibold rounded ${STATUS_BADGE_MAP[selectedNode.status].className}`}
              >
                {STATUS_BADGE_MAP[selectedNode.status].label} · {selectedNode.keyMetric}
              </span>
            )}
          </div>

          {!selectedNode ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-3">
              <p className="text-xs font-medium text-slate-600">
                Aún no se ha ejecutado este nodo. Inicia con <strong>Paso a paso</strong> o presiona <strong>Ejecutar cadena completa</strong> para inspeccionar su razonamiento local.
              </p>
              <button
                type="button"
                onClick={() => runFullPipeline()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Play className="h-3.5 w-3.5" />
                Ejecutar ahora
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Premise -> Rule -> Conclusion */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-[10px] font-bold text-slate-500 mb-1">
                    1. Premisa
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {selectedNode.premise}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-[10px] font-bold text-slate-500 mb-1">
                    2. Regla aplicada
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {selectedNode.ruleApplied}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="text-[10px] font-bold text-slate-500 mb-1">
                    3. Resultado
                  </div>
                  <p className="text-xs font-semibold text-slate-900 leading-relaxed">
                    {selectedNode.conclusion}
                  </p>
                </div>
              </div>

              {/* Concrete trace rows */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-800">
                  Evidencia detallada del nodo
                </div>
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {selectedNode.traces.map((trace, i) => (
                    <div
                      key={`${trace.label}-${i}`}
                      className="flex items-start justify-between gap-3 px-3.5 py-2 text-xs"
                    >
                      <span className="font-semibold text-slate-700 shrink-0">
                        {trace.label}
                      </span>
                      <span
                        className={`text-right leading-snug tabular-nums ${
                          trace.tone === 'ok'
                            ? 'text-emerald-900 font-medium'
                            : trace.tone === 'warn'
                            ? 'text-amber-900 font-semibold'
                            : 'text-slate-600'
                        }`}
                      >
                        {trace.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Coherence checklist once pipeline completes */}
          {execution && allRevealed && (
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-800" />
                <h3 className="text-xs font-bold text-slate-900">
                  Control de coherencia curricular antes de aplicar
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {execution.coherenceChecks.map((chk) => (
                  <div
                    key={chk.id}
                    className={`rounded-lg border px-3 py-2 flex items-start gap-2 text-xs ${
                      chk.passed
                        ? 'border-emerald-700/25 bg-emerald-50/40'
                        : 'border-amber-500/40 bg-amber-50/50'
                    }`}
                  >
                    {chk.passed ? (
                      <Check className="h-3.5 w-3.5 text-emerald-800 mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-800 mt-0.5 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 leading-tight">
                        {chk.label}
                      </div>
                      <div className="text-[11px] text-slate-600 leading-snug tabular-nums">
                        {chk.detail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Action / Apply Strip */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Aplicar resultados locales
            </h2>
            <p className="text-xs text-slate-500">
              Todos los cambios generan un punto de restauración automático para deshacer en 1 clic.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleApplyPlanClick}
              disabled={!canApplyPlan}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <Calendar className="h-3.5 w-3.5 text-red-800" />
              Aplicar a Planificación
            </button>
            <button
              type="button"
              onClick={handleApplyCurricularClick}
              disabled={!canApplyCurricular}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <CheckSquare className="h-3.5 w-3.5 text-emerald-800" />
              Aplicar a Análisis DAEM
            </button>
            <button
              type="button"
              onClick={handleApplyBothClick}
              disabled={!canApplyBoth}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-900 disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5" />
              Aplicar ambos en 1 clic
            </button>
          </div>
        </div>

        {/* Undo & quick navigation strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {canUndoPlan && (
              <button
                type="button"
                onClick={onUndoPlan}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                Deshacer Plan{undoPlanLabel ? ` (${undoPlanLabel})` : ''}
              </button>
            )}
            {canUndoCurricular && (
              <button
                type="button"
                onClick={onUndoCurricular}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                Deshacer DAEM{undoCurricularLabel ? ` (${undoCurricularLabel})` : ''}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => onNavigateTab('planner')}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-red-800 whitespace-nowrap"
            >
              Ver Planificación <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => onNavigateTab('gantt')}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-red-800 whitespace-nowrap"
            >
              Ver Carta Gantt <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => onNavigateTab('implementation')}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-red-800 whitespace-nowrap"
            >
              Ver Análisis DAEM <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
