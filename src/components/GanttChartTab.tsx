import React, { useEffect, useMemo, useState } from 'react';
import { CalendarRange, Check, Download, FileSpreadsheet, Trash2, Wand2 } from 'lucide-react';
import {
  AnnualPlanState,
  LearningObjective,
  PlanningTemplateModel,
  SchoolWeek,
} from '../types/planning';
import {
  INSTITUTION_INFO,
  formatCoursesLabel,
  getSubjectById,
  getWeekVacationLabel,
} from '../utils/calendar';
import {
  buildGanttData,
  exportCartaGanttExcel,
  exportCartaGanttPdf,
  formatOaUnitTag,
} from '../utils/exportGanttDoc';
import { getEffectiveTemplate } from '../utils/templateUtils';

interface GanttChartTabProps {
  plan: AnnualPlanState;
  weeks: SchoolWeek[];
  oas: LearningObjective[];
  template?: PlanningTemplateModel;
  subjectNameOverride?: string;
  onToggleOaWeek: (oaId: string, weekNumber: number) => void;
  onAssignOaRange: (
    oaId: string,
    startWeek: number,
    endWeek: number,
    mode: 'add' | 'clear'
  ) => void;
  onAutoDistribute?: () => void;
  autoDistributeFlash?: string | null;
  onNotify?: (message: string, kind: 'success' | 'error' | 'info') => void;
}

const UNIT_BAR_CLASSES: Record<number, string> = {
  1: 'bg-blue-700 text-white hover:bg-blue-800',
  2: 'bg-emerald-700 text-white hover:bg-emerald-800',
  3: 'bg-amber-700 text-white hover:bg-amber-800',
  4: 'bg-red-800 text-white hover:bg-red-900',
};

export const GanttChartTab: React.FC<GanttChartTabProps> = ({
  plan,
  weeks,
  oas,
  template,
  subjectNameOverride,
  onToggleOaWeek,
  onAssignOaRange,
  onAutoDistribute,
  autoDistributeFlash,
  onNotify,
}) => {
  const tpl = getEffectiveTemplate(template);
  const subject = getSubjectById(plan.subjectId);
  const displaySubjectName = subjectNameOverride || subject.name;
  const coursesLabel = formatCoursesLabel(plan.gradeLevel, plan.sections);

  const [showOnlyScheduled, setShowOnlyScheduled] = useState<boolean>(false);
  const [exporting, setExporting] = useState<'pdf' | 'xlsx' | null>(null);
  const [selectedOaId, setSelectedOaId] = useState<string>(oas[0]?.id ?? '');
  const [rangeStart, setRangeStart] = useState<number>(1);
  const [rangeEnd, setRangeEnd] = useState<number>(Math.min(4, weeks.length));

  useEffect(() => {
    const maxW = Math.max(1, weeks.length);
    setRangeStart((prev) => Math.min(prev, maxW));
    setRangeEnd((prev) => Math.min(Math.max(1, prev), maxW));
  }, [weeks.length]);

  const effectiveOaId = oas.some((o) => o.id === selectedOaId)
    ? selectedOaId
    : oas[0]?.id ?? '';

  const scheduledCount = useMemo(
    () => buildGanttData(plan, weeks, oas, false, true).length,
    [plan, weeks, oas]
  );

  const ganttRows = useMemo(
    () => buildGanttData(plan, weeks, oas, !showOnlyScheduled, showOnlyScheduled),
    [plan, weeks, oas, showOnlyScheduled]
  );

  const monthGroups = useMemo(() => {
    const groups: { month: string; count: number }[] = [];
    for (const w of weeks) {
      const m = w.monthName.slice(0, 3).toUpperCase();
      const last = groups[groups.length - 1];
      if (last && last.month === m) last.count += 1;
      else groups.push({ month: m, count: 1 });
    }
    return groups;
  }, [weeks]);

  const totalHours = ganttRows.reduce((acc, r) => acc + r.totalHours, 0);

  return (
    <div className="space-y-5">
      {/* Header & Download Bar for Documento 2 */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-4">
        <div className="flex items-center gap-3.5">
          <img
            src={tpl.logoDataUrl || INSTITUTION_INFO.logoPath}
            alt={`Logo ${tpl.institutionName}`}
            referrerPolicy="no-referrer"
            className="h-11 w-11 rounded object-contain"
          />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Documento 2: Temporalización Anual — Carta Gantt {plan.year}
            </h2>
            <p className="text-xs text-slate-600 tabular-nums">
              {displaySubjectName} · {coursesLabel} · Semanas 1 a {weeks.length} (hasta 1ª sem. de Diciembre) · {totalHours} hrs planificadas
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onAutoDistribute && (
            <button
              type="button"
              onClick={onAutoDistribute}
              title="Completa todas las semanas lectivas rellenando cada casilla de Objetivos (repitiendo OAs por unidad cuando sea necesario) y actividades salvo vacaciones, actualizando Planificación Anual y Carta Gantt"
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                autoDistributeFlash
                  ? 'border border-emerald-700 bg-emerald-50 text-emerald-800'
                  : 'border border-red-800 bg-red-50 text-red-900 hover:bg-red-100'
              }`}
            >
              {autoDistributeFlash ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Wand2 className="h-3.5 w-3.5" />
              )}
              {autoDistributeFlash
                ? 'Planificación y Gantt completados'
                : 'Completar OAs y Actividades'}
            </button>
          )}
          <button
            type="button"
            disabled={exporting !== null}
            onClick={async () => {
              setExporting('pdf');
              try {
                await exportCartaGanttPdf(plan, weeks, oas, tpl, displaySubjectName);
                onNotify?.(
                  `Carta Gantt PDF descargada: ${displaySubjectName} ${plan.year}.`,
                  'success'
                );
              } catch {
                onNotify?.(
                  'No se pudo generar la Carta Gantt en PDF. Intenta nuevamente.',
                  'error'
                );
              } finally {
                setExporting(null);
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-900 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting === 'pdf'
              ? 'Generando PDF...'
              : 'Descargar Carta Gantt (PDF Horizontal)'}
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={async () => {
              setExporting('xlsx');
              try {
                await exportCartaGanttExcel(plan, weeks, oas, tpl, displaySubjectName);
                onNotify?.(
                  `Carta Gantt Excel (.xlsx) descargada: ${displaySubjectName} ${plan.year}.`,
                  'success'
                );
              } catch {
                onNotify?.(
                  'No se pudo generar la Carta Gantt en Excel. Intenta nuevamente.',
                  'error'
                );
              } finally {
                setExporting(null);
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
            {exporting === 'xlsx'
              ? 'Generando Excel...'
              : 'Descargar Carta Gantt (Excel .xlsx)'}
          </button>
        </div>
      </div>

      {/* Interactive Gantt Builder Bar (1, 2, 3, 4, 5, 6, 7, 8, 9, ...) */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarRange className="h-4 w-4 text-red-800 shrink-0" />
            <div>
              <h3 className="text-xs font-bold text-slate-900">
                Desarrollar Carta Gantt por Semanas (1, 2, 3, 4, 5, 6, 7, 8, 9, ...)
              </h3>
              <p className="text-[11px] text-slate-500">
                Asigne un rango de semanas a un OA o haga clic directamente en cualquier casilla (1 a {weeks.length}) de la matriz para activar o quitar el OA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-[11px]">
            <button
              type="button"
              onClick={() => setShowOnlyScheduled(false)}
              className={`rounded-md px-2.5 py-1 font-semibold ${
                !showOnlyScheduled ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Todos los OAs ({oas.length})
            </button>
            <button
              type="button"
              onClick={() => setShowOnlyScheduled(true)}
              className={`rounded-md px-2.5 py-1 font-semibold ${
                showOnlyScheduled ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Solo programados ({scheduledCount})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 items-end">
          <div className="md:col-span-5">
            <label className="mb-1 block text-[11px] font-semibold text-slate-700">
              Objetivo de Aprendizaje (OA)
            </label>
            <select
              value={effectiveOaId}
              onChange={(e) => setSelectedOaId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
            >
              {oas.map((oa) => (
                <option key={oa.id} value={oa.id}>
                  {formatOaUnitTag(oa)}: {oa.description.slice(0, 75)}
                  {oa.description.length > 75 ? '...' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-slate-700">
              Desde semana
            </label>
            <select
              value={rangeStart}
              onChange={(e) => {
                const v = Number(e.target.value);
                setRangeStart(v);
                if (rangeEnd < v) setRangeEnd(v);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums focus:border-red-700 focus:outline-none"
            >
              {weeks.map((w) => (
                <option key={w.weekNumber} value={w.weekNumber}>
                  {w.weekNumber} ({w.labelShort})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-slate-700">
              Hasta semana
            </label>
            <select
              value={rangeEnd}
              onChange={(e) => setRangeEnd(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums focus:border-red-700 focus:outline-none"
            >
              {weeks
                .filter((w) => w.weekNumber >= rangeStart)
                .map((w) => (
                  <option key={w.weekNumber} value={w.weekNumber}>
                    {w.weekNumber} ({w.labelShort})
                  </option>
                ))}
            </select>
          </div>

          <div className="md:col-span-3 flex gap-2">
            <button
              type="button"
              disabled={!effectiveOaId}
              onClick={() => onAssignOaRange(effectiveOaId, rangeStart, rangeEnd, 'add')}
              className="flex-1 rounded-lg bg-red-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-900 disabled:opacity-50 whitespace-nowrap"
            >
              Asignar en Gantt
            </button>
            <button
              type="button"
              disabled={!effectiveOaId}
              onClick={() => onAssignOaRange(effectiveOaId, rangeStart, rangeEnd, 'clear')}
              title="Quitar OA de este rango de semanas"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Gantt Matrix (numbered 1, 2, 3, 4, 5, 6, 7, 8, 9, ...) */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th
                  rowSpan={2}
                  className="sticky left-0 z-20 min-w-[110px] border-b border-r border-slate-700 bg-slate-900 px-3 py-2 text-left font-bold"
                >
                  Unidad / OA
                </th>
                <th
                  rowSpan={2}
                  className="min-w-[260px] border-b border-r border-slate-700 px-3 py-2 text-left font-bold"
                >
                  Objetivo de Aprendizaje
                </th>
                <th
                  rowSpan={2}
                  className="w-12 border-b border-r border-slate-700 px-2 py-2 text-center font-bold"
                >
                  Sem
                </th>
                <th
                  rowSpan={2}
                  className="w-12 border-b border-r border-slate-700 px-2 py-2 text-center font-bold"
                >
                  Hrs
                </th>
                {monthGroups.map((mg, idx) => (
                  <th
                    key={idx}
                    colSpan={mg.count}
                    className="border-b border-r border-slate-700 px-1 py-1.5 text-center font-bold tracking-wider"
                  >
                    {mg.month}
                  </th>
                ))}
              </tr>
              <tr className="bg-slate-100 text-slate-800">
                {weeks.map((wk) => {
                  const vac = getWeekVacationLabel(wk.weekNumber, plan.vacations);
                  return (
                    <th
                      key={wk.weekNumber}
                      title={`Semana ${wk.weekNumber}: ${wk.labelLong}${vac ? ` (${vac})` : ''}`}
                      className={`min-w-[30px] border-b border-r border-slate-200 px-0.5 py-1 text-center font-mono tabular-nums ${
                        vac ? 'bg-[#F2CDC9] text-[#7F1D1D]' : ''
                      }`}
                    >
                      <div className="text-[11px] font-bold">{wk.weekNumber}</div>
                      <div className="text-[9px] font-normal opacity-75">
                        {wk.labelShort.slice(0, 5)}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {ganttRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4 + weeks.length}
                    className="px-6 py-10 text-center text-xs text-slate-600"
                  >
                    <p className="font-semibold text-slate-800">
                      Aún no hay OAs programados en la Carta Gantt para esta asignatura.
                    </p>
                    <p className="mt-1 text-slate-500">
                      Cambia a &laquo;Todos los OAs&raquo; para marcar semanas manualmente o usa el completado automático.
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowOnlyScheduled(false)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        Ver todos los OAs ({oas.length})
                      </button>
                      {onAutoDistribute && (
                        <button
                          type="button"
                          onClick={onAutoDistribute}
                          className="rounded-lg bg-red-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-900"
                        >
                          Completar OAs y Actividades
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                ganttRows.map((row) => {
                  const barCls = UNIT_BAR_CLASSES[row.unit] ?? UNIT_BAR_CLASSES[1];
                  const isCustomRow = row.id.startsWith('custom-');
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-3 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span>{formatOaUnitTag(row)}</span>
                          {row.kind && (
                            <span
                              className={`border px-1 py-0.5 text-[10px] font-semibold rounded-sm ${
                                row.kind === 'habilidad'
                                  ? 'border-amber-700/30 bg-amber-50 text-amber-900'
                                  : 'border-blue-700/30 bg-blue-50 text-blue-900'
                              }`}
                              title={
                                row.kind === 'habilidad'
                                  ? 'OA de Habilidades'
                                  : 'OA de Conocimiento y comprensión'
                              }
                            >
                              {row.kind === 'habilidad' ? 'Hab.' : 'Con.'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-slate-700 leading-snug">
                        {row.description}
                      </td>
                      <td className="border-r border-slate-200 px-2 py-2.5 text-center font-mono font-semibold text-slate-800 tabular-nums">
                        {row.totalWeeks}
                      </td>
                      <td className="border-r border-slate-200 px-2 py-2.5 text-center font-mono font-semibold text-slate-800 tabular-nums">
                        {row.totalHours}
                      </td>
                      {weeks.map((wk) => {
                        const vac = getWeekVacationLabel(wk.weekNumber, plan.vacations);
                        if (vac) {
                          return (
                            <td
                              key={wk.weekNumber}
                              title={vac}
                              className="border-r border-[#E6B0AA] bg-[#F5D6D2] text-center text-[9px] font-bold text-[#7F1D1D]"
                            >
                              V
                            </td>
                          );
                        }
                        const st = row.weekStatus[wk.weekNumber];
                        if (st?.active) {
                          return (
                            <td
                              key={wk.weekNumber}
                              onClick={() => !isCustomRow && onToggleOaWeek(row.id, wk.weekNumber)}
                              title={`Semana ${wk.weekNumber} (${wk.labelShort})${st.evalBadge ? ` · Eval: ${st.evalBadge}` : ''} — Clic para quitar`}
                              className={`border-r border-slate-200/40 text-center font-mono text-[10px] font-bold transition-colors ${
                                isCustomRow ? '' : 'cursor-pointer'
                              } ${barCls}`}
                            >
                              {st.evalBadge || '●'}
                            </td>
                          );
                        }
                        return (
                          <td
                            key={wk.weekNumber}
                            onClick={() => !isCustomRow && onToggleOaWeek(row.id, wk.weekNumber)}
                            title={`Clic para asignar ${row.code} en semana ${wk.weekNumber} (${wk.labelShort})`}
                            className={`border-r border-slate-100 bg-white transition-colors ${
                              isCustomRow ? '' : 'cursor-pointer hover:bg-slate-100'
                            }`}
                          />
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Clean legend */}
        <div className="flex flex-wrap items-center gap-5 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">Simbología:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-4 rounded-xs bg-blue-700" /> Unidad 1
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-4 rounded-xs bg-emerald-700" /> Unidad 2
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-4 rounded-xs bg-amber-700" /> Unidad 3
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-4 rounded-xs bg-red-800" /> Unidad 4
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-4 rounded-xs bg-[#F5D6D2] border border-[#D98880]" /> Vacaciones / Receso (V)
          </span>
          <span className="text-slate-500">
            S = Sumativa · A = Acumulativa · % = Acumulativa por Porcentaje
          </span>
        </div>
      </div>
    </div>
  );
};
