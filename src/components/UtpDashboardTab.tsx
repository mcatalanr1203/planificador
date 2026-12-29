import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Printer,
  Search,
} from 'lucide-react';
import {
  AnnualPlanState,
  CurricularAnalysisReport,
  GradeLevelId,
  SubjectId,
  SubjectModificationOverride,
} from '../types/planning';
import {
  formatCoursesLabel,
  getEffectiveWeeksForPlan,
  isDifferentiatedSubject,
} from '../utils/calendar';
import {
  computePlanTriangulationSummary,
  getEffectiveOasForCurricular,
  getEffectiveSubjectName,
} from '../utils/curricularAnalysisHelpers';

interface UtpDashboardTabProps {
  plansStore: Record<string, AnnualPlanState>;
  reportsByContext: Record<string, CurricularAnalysisReport>;
  subjectOverrides: Record<string, SubjectModificationOverride>;
  onOpenPlan: (year: number, gradeLevel: GradeLevelId, subjectId: SubjectId) => void;
  onOpenReport: (
    year: number,
    gradeLevel: GradeLevelId,
    subjectId: SubjectId,
    differentiatedOptionId?: string
  ) => void;
}

interface UnifiedUtpRow {
  rowKey: string;
  year: number;
  gradeLevel: GradeLevelId;
  subjectId: SubjectId;
  differentiatedOptionId?: string;
  subjectName: string;
  courseLabel: string;
  teacher: string;
  plan?: AnnualPlanState;
  planHours: number;
  planAssignedOas: number;
  planTotalOas: number;
  planCoveragePct: number;
  planWeeks: number;
  planSumatives: number;
  report?: CurricularAnalysisReport;
  reportPendingOas: number;
  reportCoherent: boolean;
  issues: string[];
}

export const UtpDashboardTab: React.FC<UtpDashboardTabProps> = ({
  plansStore,
  reportsByContext,
  subjectOverrides,
  onOpenPlan,
  onOpenReport,
}) => {
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'alerts' | 'both'>('all');

  const allRows = useMemo<UnifiedUtpRow[]>(() => {
    const map = new Map<string, UnifiedUtpRow>();

    const makeKey = (
      year: number,
      gradeLevel: GradeLevelId,
      subjectId: SubjectId,
      diffId?: string
    ) => `${year}__${gradeLevel}__${subjectId}__${isDifferentiatedSubject(subjectId) ? diffId || 'base' : 'std'}`;

    for (const plan of Object.values(plansStore)) {
      const diffId = isDifferentiatedSubject(plan.subjectId)
        ? plan.differentiatedOptionId
        : undefined;
      const key = makeKey(plan.year, plan.gradeLevel, plan.subjectId, diffId);
      const weeks = getEffectiveWeeksForPlan(plan);
      const oas = getEffectiveOasForCurricular(
        plan.subjectId,
        plan.gradeLevel,
        diffId,
        subjectOverrides
      );
      const summary = computePlanTriangulationSummary(plan, weeks, oas);
      const subjectName = getEffectiveSubjectName(
        plan.subjectId,
        plan.gradeLevel,
        diffId,
        subjectOverrides
      );
      const pct =
        summary.totalOas > 0
          ? Math.round((summary.oaAbordados / summary.totalOas) * 100)
          : 0;
      const issues: string[] = [];
      if (!plan.teachers.trim()) issues.push('Sin docente asignado');
      if (summary.oaAbordados === 0) issues.push('Sin OA planificados');

      map.set(key, {
        rowKey: key,
        year: plan.year,
        gradeLevel: plan.gradeLevel,
        subjectId: plan.subjectId,
        differentiatedOptionId: diffId,
        subjectName,
        courseLabel: formatCoursesLabel(plan.gradeLevel, plan.sections),
        teacher: plan.teachers.trim(),
        plan,
        planHours: summary.totalHoursScheduled,
        planAssignedOas: summary.oaAbordados,
        planTotalOas: summary.totalOas,
        planCoveragePct: pct,
        planWeeks: summary.scheduledWeeksCount,
        planSumatives: summary.summativeEvalsCount,
        reportPendingOas: 0,
        reportCoherent: true,
        issues,
      });
    }

    for (const rep of Object.values(reportsByContext)) {
      const diffId = isDifferentiatedSubject(rep.subjectId)
        ? rep.differentiatedOptionId
        : undefined;
      const key = makeKey(rep.year, rep.gradeLevel, rep.subjectId, diffId);
      const existing = map.get(key);

      const a1Ok = rep.totalOas === rep.oaAbordados + rep.oaNoAbordados;
      const bSum =
        rep.oaLogrados +
        rep.oaParcialmenteLogrados +
        rep.oaNoLogrados +
        rep.sinEvidenciaSuficiente;
      const bOk = rep.oaAbordados === bSum;
      const coherent = a1Ok && bOk;
      const pending =
        rep.oaNoAbordados +
        rep.oaParcialmenteLogrados +
        rep.oaNoLogrados +
        rep.sinEvidenciaSuficiente;

      const repIssues: string[] = [];
      if (!coherent) repIssues.push('Tablas A.1/B descuadradas');
      if (!rep.teacherName.trim() && !existing?.teacher) {
        repIssues.push('Ficha DAEM sin docente');
      }

      if (existing) {
        existing.report = rep;
        existing.reportPendingOas = pending;
        existing.reportCoherent = coherent;
        if (!existing.teacher && rep.teacherName.trim()) {
          existing.teacher = rep.teacherName.trim();
        }
        existing.issues = Array.from(new Set([...existing.issues, ...repIssues]));
      } else {
        const subjectName =
          rep.customSubjectName.trim() ||
          getEffectiveSubjectName(rep.subjectId, rep.gradeLevel, diffId, subjectOverrides);
        map.set(key, {
          rowKey: key,
          year: rep.year,
          gradeLevel: rep.gradeLevel,
          subjectId: rep.subjectId,
          differentiatedOptionId: diffId,
          subjectName,
          courseLabel:
            rep.courseCustomLabel.trim() || formatCoursesLabel(rep.gradeLevel, rep.sections),
          teacher: rep.teacherName.trim(),
          planHours: 0,
          planAssignedOas: 0,
          planTotalOas: rep.totalOas,
          planCoveragePct: 0,
          planWeeks: 0,
          planSumatives: 0,
          report: rep,
          reportPendingOas: pending,
          reportCoherent: coherent,
          issues: repIssues,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      if (a.gradeLevel !== b.gradeLevel) return a.gradeLevel.localeCompare(b.gradeLevel);
      return a.subjectName.localeCompare(b.subjectName, 'es');
    });
  }, [plansStore, reportsByContext, subjectOverrides]);

  const availableYears = useMemo(() => {
    const yrs = new Set<number>(allRows.map((r) => r.year));
    return Array.from(yrs).sort((a, b) => b - a);
  }, [allRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRows.filter((row) => {
      if (yearFilter !== 'all' && row.year !== Number(yearFilter)) return false;
      if (statusFilter === 'alerts' && row.issues.length === 0) return false;
      if (statusFilter === 'both' && (!row.plan || !row.report)) return false;
      if (q) {
        const hay = `${row.subjectName} ${row.courseLabel} ${row.teacher} ${row.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allRows, yearFilter, statusFilter, searchQuery]);

  const kpis = useMemo(() => {
    const plansCount = filteredRows.filter((r) => Boolean(r.plan)).length;
    const reportsCount = filteredRows.filter((r) => Boolean(r.report)).length;
    const plansWithOas = filteredRows.filter((r) => r.plan && r.planTotalOas > 0);
    const avgCoverage =
      plansWithOas.length > 0
        ? Math.round(
            plansWithOas.reduce((acc, r) => acc + r.planCoveragePct, 0) / plansWithOas.length
          )
        : 0;
    const totalPending = filteredRows.reduce((acc, r) => acc + r.reportPendingOas, 0);
    const alertsCount = filteredRows.filter((r) => r.issues.length > 0).length;
    return { plansCount, reportsCount, avgCoverage, totalPending, alertsCount };
  }, [filteredRows]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-6 w-6 text-red-800 shrink-0" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Resumen Comparativo UTP
              </h2>
              <p className="text-xs text-slate-500">
                Cobertura de todas las planificaciones y fichas DAEM guardadas en este equipo
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5 text-red-800" />
            Imprimir reporte UTP
          </button>
        </div>

        {/* KPI strip with hairline dividers */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-500">Planificaciones</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {kpis.plansCount}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">Activas en filtro</div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-500">Cobertura OA promedio</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {kpis.avgCoverage}%
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              Sobre asignaturas planificadas
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-500">Fichas DAEM</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {kpis.reportsCount}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
              {kpis.totalPending} OA pendientes en total
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-500">Observaciones</div>
            <div
              className={`mt-1 text-2xl font-bold tabular-nums ${
                kpis.alertsCount > 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {kpis.alertsCount}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              {kpis.alertsCount > 0 ? 'Registros por revisar' : 'Todo consistente'}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="no-print mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar asignatura, curso o docente..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-red-700 focus:outline-none"
            />
          </div>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 tabular-nums focus:border-red-700 focus:outline-none"
          >
            <option value="all">Todos los años</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'alerts', label: 'Por revisar' },
                { id: 'both', label: 'Plan + DAEM' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === opt.id
                    ? 'bg-white text-slate-900 font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Consolidated Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="px-4 py-3 font-bold">Asignatura / Curso</th>
                <th className="px-3 py-3 font-bold">Año</th>
                <th className="px-3 py-3 font-bold">Docente</th>
                <th className="px-3 py-3 font-bold">Planificación Anual</th>
                <th className="px-3 py-3 font-bold">Análisis DAEM</th>
                <th className="px-3 py-3 font-bold">Estado</th>
                <th className="no-print px-4 py-3 text-right font-bold">Acceso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-500">
                    No hay registros que coincidan con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.rowKey} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 align-middle">
                      <div className="font-semibold text-slate-900">{row.subjectName}</div>
                      <div className="text-[11px] text-slate-500">{row.courseLabel}</div>
                    </td>
                    <td className="px-3 py-3 align-middle font-semibold text-slate-800 tabular-nums">
                      {row.year}
                    </td>
                    <td className="px-3 py-3 align-middle text-slate-700">
                      {row.teacher || <span className="text-amber-700">Sin asignar</span>}
                    </td>
                    <td className="px-3 py-3 align-middle">
                      {row.plan ? (
                        <div className="space-y-1">
                          <div className="font-semibold text-slate-900 tabular-nums">
                            {row.planAssignedOas}/{row.planTotalOas} OA ({row.planCoveragePct}%)
                          </div>
                          <div className="h-1.5 w-32 overflow-hidden rounded-sm bg-slate-200">
                            <div
                              className={`h-full ${
                                row.planCoveragePct >= 90
                                  ? 'bg-emerald-600'
                                  : row.planCoveragePct >= 50
                                  ? 'bg-amber-600'
                                  : 'bg-red-700'
                              }`}
                              style={{ width: `${Math.min(100, row.planCoveragePct)}%` }}
                            />
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            {row.planWeeks} sem · {row.planHours} hrs · {row.planSumatives} sum.
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">Sin planificación</span>
                      )}
                    </td>
                    <td className="px-3 py-3 align-middle">
                      {row.report ? (
                        <div className="space-y-0.5 tabular-nums">
                          <div className="font-semibold text-slate-900">
                            A.1: {row.report.oaAbordados}/{row.report.totalOas} abord.
                          </div>
                          <div className="text-[11px] text-slate-500">
                            L:{row.report.oaLogrados} · P:{row.report.oaParcialmenteLogrados} · NL:
                            {row.report.oaNoLogrados} · SE:{row.report.sinEvidenciaSuficiente}
                          </div>
                          <div className="text-[11px] text-slate-600">
                            Pendientes: {row.reportPendingOas}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">Sin ficha guardada</span>
                      )}
                    </td>
                    <td className="px-3 py-3 align-middle">
                      {row.issues.length === 0 ? (
                        <div className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Coherente</span>
                        </div>
                      ) : (
                        <div className="space-y-0.5">
                          <div className="inline-flex items-center gap-1.5 text-amber-800 font-semibold">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>Revisar</span>
                          </div>
                          <div className="text-[11px] text-slate-600">
                            {row.issues.join(' · ')}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="no-print px-4 py-3 text-right align-middle">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {row.plan && (
                          <button
                            type="button"
                            onClick={() => onOpenPlan(row.year, row.gradeLevel, row.subjectId)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-red-800 hover:text-red-900 whitespace-nowrap"
                          >
                            Plan
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                        {row.report && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenReport(
                                row.year,
                                row.gradeLevel,
                                row.subjectId,
                                row.differentiatedOptionId
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-red-800 hover:text-red-900 whitespace-nowrap"
                          >
                            DAEM
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
