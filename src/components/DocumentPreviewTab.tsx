import React, { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import {
  AnnualPlanState,
  LearningObjective,
  PlanningTemplateModel,
  SchoolWeek,
} from '../types/planning';
import {
  INSTITUTION_INFO,
  formatClassEvaluation,
  formatCoursesLabel,
  getNormalizedClasses,
  getSubjectById,
  getWeekVacationLabel,
} from '../utils/calendar';
import {
  exportPlanificacionDocx,
  exportPlanificacionPdf,
} from '../utils/exportPlanDoc';
import {
  DEFAULT_LBA_COLUMNS,
  getEffectiveTemplate,
  resolveTemplateTitle,
} from '../utils/templateUtils';
import { getAttitudinalObjectiveById } from '../data/attitudinalObjectives';

interface DocumentPreviewTabProps {
  plan: AnnualPlanState;
  weeks: SchoolWeek[];
  oas: LearningObjective[];
  template?: PlanningTemplateModel;
  subjectNameOverride?: string;
  directorName?: string;
  utpHeadName?: string;
  onNotify?: (message: string, kind: 'success' | 'error' | 'info') => void;
}

export const DocumentPreviewTab: React.FC<DocumentPreviewTabProps> = ({
  plan,
  weeks,
  oas,
  template,
  subjectNameOverride,
  directorName = '',
  utpHeadName = '',
  onNotify,
}) => {
  const [exporting, setExporting] = useState<'docx' | 'pdf' | null>(null);
  const tpl = getEffectiveTemplate(template);
  const visibleCols = tpl.columns.filter((c) => c.visible);
  const effectiveCols =
    visibleCols.length > 0 ? visibleCols : DEFAULT_LBA_COLUMNS;

  const subject = getSubjectById(plan.subjectId);
  const displaySubjectName = subjectNameOverride || subject.name;
  const coursesLabel = formatCoursesLabel(plan.gradeLevel, plan.sections);
  const docTitle = plan.adaptedPlanTitle?.trim() || resolveTemplateTitle(tpl, plan.year);
  const isDefault = tpl.id === 'default-lba';
  const hasCustomDates = Boolean(
    plan.customWeekDates && Object.keys(plan.customWeekDates).length > 0
  );
  const isAdapted = Boolean(
    plan.adaptedPlanTitle?.trim() ||
      plan.adaptedPlanNotes?.trim() ||
      hasCustomDates ||
      Object.values(plan.customUnitNames ?? {}).some((v) => Boolean(v?.trim()))
  );
  const resolvedTeacher = plan.teachers?.trim() || 'Por definir';
  const resolvedUtp = (utpHeadName || plan.utpHeadName || '').trim() || 'Por definir';
  const resolvedDirector = (directorName || plan.directorName || '').trim() || 'Por definir';

  let lastUnitRendered: number | null = null;

  const getColWidthClass = (field: string) => {
    if (isDefault && effectiveCols.length === 5) {
      switch (field) {
        case 'week':
          return 'w-[13%]';
        case 'hours':
          return 'w-[6%]';
        case 'oa':
          return 'w-[32%]';
        case 'activities':
          return 'w-[30%]';
        case 'evaluation':
          return 'w-[19%]';
      }
    }
    switch (field) {
      case 'week':
        return 'w-[12%]';
      case 'hours':
        return 'w-[6%]';
      case 'oa':
        return 'w-[26%]';
      case 'activities':
        return 'w-[26%]';
      case 'evaluation':
        return 'w-[16%]';
      default:
        return 'w-[14%]';
    }
  };

  return (
    <div className="space-y-5">
      {/* Download Bar for Documento 1 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Documento 1: Planificación Anual {plan.year} ({isDefault ? 'Formato Oficial UTP' : tpl.name})
          </h2>
          <p className="text-xs text-slate-500">
            {isDefault
              ? 'Réplica exacta del formato institucional del Liceo Bicentenario Araucanía con logo, columnas oficiales y evaluación por clase'
              : `Vista previa y descarga adaptada al modelo personalizado "${tpl.name}" con logo y columnas configuradas`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={async () => {
              setExporting('docx');
              try {
                await exportPlanificacionDocx(
                  plan,
                  weeks,
                  oas,
                  tpl,
                  displaySubjectName,
                  directorName,
                  utpHeadName
                );
                onNotify?.(
                  `Planificación Word (.docx) descargada: ${displaySubjectName} ${plan.year}.`,
                  'success'
                );
              } catch {
                onNotify?.(
                  'No se pudo generar el archivo Word (.docx). Intenta nuevamente.',
                  'error'
                );
              } finally {
                setExporting(null);
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-900 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5" />
            {exporting === 'docx'
              ? 'Generando Word...'
              : `Descargar ${isAdapted ? 'Planificación Adaptada' : 'Planificación'} (Word .docx)`}
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={async () => {
              setExporting('pdf');
              try {
                await exportPlanificacionPdf(
                  plan,
                  weeks,
                  oas,
                  tpl,
                  displaySubjectName,
                  directorName,
                  utpHeadName
                );
                onNotify?.(
                  `Planificación PDF descargada: ${displaySubjectName} ${plan.year}.`,
                  'success'
                );
              } catch {
                onNotify?.(
                  'No se pudo generar el archivo PDF. Intenta nuevamente.',
                  'error'
                );
              } finally {
                setExporting(null);
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting === 'pdf'
              ? 'Generando PDF...'
              : `Descargar ${isAdapted ? 'Planificación Adaptada' : 'Planificación'} (PDF)`}
          </button>
        </div>
      </div>

      {/* Institutional Paper Sheet Preview */}
      <div className="mx-auto max-w-[1180px] overflow-x-auto rounded-xl border border-slate-300 bg-white p-8 shadow-xs sm:p-12">
        {/* Institutional Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 pb-6">
          <div className="flex items-center gap-4">
            <img
              src={tpl.logoDataUrl || INSTITUTION_INFO.logoPath}
              alt={`Logo ${tpl.institutionName}`}
              referrerPolicy="no-referrer"
              className="h-20 w-20 object-contain"
            />
            <div className="text-sm leading-snug text-slate-900 font-serif">
              <div className="font-medium">{tpl.institutionName}</div>
              <div>{tpl.department}</div>
              <div>{tpl.email}</div>
            </div>
          </div>

          <div className="flex-1 text-center sm:pr-12">
            <h1 className="text-xl font-bold tracking-wide text-slate-900 uppercase">
              {docTitle}
            </h1>
          </div>
        </div>

        {/* Metadata strip */}
        <div className="mb-4 grid grid-cols-1 gap-3 text-sm text-slate-900 sm:grid-cols-3">
          <div>
            <span className="font-semibold">Asignatura:</span> {displaySubjectName} ({plan.defaultHoursPerWeek} hrs/sem).
          </div>
          <div>
            <span className="font-semibold">Curso(s):</span> {coursesLabel}
          </div>
          <div>
            <span className="font-semibold">Docentes:</span>{' '}
            {resolvedTeacher}
          </div>
        </div>

        <div className="mb-3 text-sm text-slate-900">
          <span className="font-semibold">Unidad N°:</span>{' '}
          {isAdapted
            ? 'Unidades 1 a 4 (Planificación Anual Adaptada)'
            : 'Unidades 1 a 4'}
        </div>

        {plan.adaptedPlanNotes?.trim() && (
          <div className="mb-4 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
            <span className="font-bold text-slate-900">Criterios de Adaptación: </span>
            <span>{plan.adaptedPlanNotes.trim()}</span>
          </div>
        )}

        {/* Dynamic UTP / Custom Model Table */}
        <table className="w-full min-w-[820px] border-collapse border border-slate-900 text-xs text-slate-900">
          <thead>
            <tr className="bg-slate-50">
              {effectiveCols.map((col) => (
                <th
                  key={col.id}
                  className={`${getColWidthClass(
                    col.mappedField
                  )} border border-slate-900 px-3 py-2.5 text-center font-bold`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((wk) => {
              const vacLabel = getWeekVacationLabel(wk.weekNumber, plan.vacations);
              const entry = plan.entries[wk.weekNumber];

              if (vacLabel) {
                return (
                  <tr key={wk.weekNumber}>
                    <td className="border border-slate-900 px-2 py-2 text-center align-middle tabular-nums">
                      <div className="font-semibold">Sem. {wk.weekNumber}</div>
                      <div className="text-[11px]">{wk.labelShort}</div>
                    </td>
                    {effectiveCols.length > 1 && (
                      <td
                        colSpan={effectiveCols.length - 1}
                        className="border border-slate-900 bg-[#D98880] px-3 py-2 text-center align-middle font-bold text-[#4A1515]"
                      >
                        {vacLabel}
                      </td>
                    )}
                  </tr>
                );
              }

              const classes = entry ? getNormalizedClasses(entry) : [];
              const unitNum = entry?.unitNumber ?? 1;
              const hasContent =
                entry &&
                (entry.oaIds.length > 0 ||
                  Boolean(entry.oatIds?.length) ||
                  Boolean(entry.attitudinalIds?.length) ||
                  Boolean(entry.customOaText?.trim()) ||
                  Boolean(entry.customOatText?.trim()) ||
                  classes.some(
                    (c) => c.activities.length > 0 || c.evaluationType !== 'Sin evaluación'
                  ));

              let unitBanner: React.ReactNode = null;
              if (hasContent && unitNum !== lastUnitRendered) {
                lastUnitRendered = unitNum;
                const unitTitle =
                  plan.customUnitNames?.[unitNum]?.trim() ||
                  oas.find((o) => o.unit === unitNum)?.unitName ||
                  `Unidad ${unitNum}`;
                unitBanner = (
                  <tr key={`u-${wk.weekNumber}`}>
                    <td
                      colSpan={effectiveCols.length}
                      className="border border-slate-900 bg-slate-100 px-3 py-1.5 font-bold text-slate-900"
                    >
                      Unidad N° {unitNum}: {unitTitle}
                    </td>
                  </tr>
                );
              }

              const matchedOas = entry
                ? entry.oaIds
                    .map((id) => oas.find((o) => o.id === id))
                    .filter((o): o is LearningObjective => Boolean(o))
                : [];
              const matchedOats = (entry?.oatIds ?? [])
                .map((id) => getAttitudinalObjectiveById(id))
                .filter((x): x is NonNullable<typeof x> => Boolean(x));
              const matchedActs = (entry?.attitudinalIds ?? [])
                .map((id) => getAttitudinalObjectiveById(id))
                .filter((x): x is NonNullable<typeof x> => Boolean(x));

              const hasAnyActivities = classes.some((c) => c.activities.length > 0);
              const evalClasses = classes.filter(
                (c) => c.evaluationType !== 'Sin evaluación' || Boolean(c.evaluationInstrument)
              );

              return (
                <React.Fragment key={wk.weekNumber}>
                  {unitBanner}
                  <tr>
                    {effectiveCols.map((col) => {
                      switch (col.mappedField) {
                        case 'week':
                          return (
                            <td
                              key={col.id}
                              className="border border-slate-900 px-2 py-2 text-center align-middle tabular-nums"
                            >
                              <div className="font-semibold">Sem. {wk.weekNumber}</div>
                              <div className="text-[11px]">{wk.labelShort}</div>
                            </td>
                          );
                        case 'hours':
                          return (
                            <td
                              key={col.id}
                              className="border border-slate-900 px-2 py-2 text-center align-middle tabular-nums"
                            >
                              {entry ? entry.hours : plan.defaultHoursPerWeek}
                            </td>
                          );
                        case 'oa':
                          return (
                            <td
                              key={col.id}
                              className="border border-slate-900 px-3 py-2 align-top leading-relaxed space-y-1.5"
                            >
                              {matchedOas.map((oa) => (
                                <p key={oa.id}>
                                  <span className="font-semibold">{oa.code}:</span>{' '}
                                  {oa.description}
                                </p>
                              ))}
                              {entry?.customOaText && <p>{entry.customOaText}</p>}
                              {matchedOats.map((oat) => (
                                <p key={oat.id} className="text-[11px] text-slate-700">
                                  <span className="font-semibold text-indigo-900">
                                    [OT] {oat.code}:
                                  </span>{' '}
                                  {oat.description}
                                </p>
                              ))}
                              {matchedActs.map((act) => (
                                <p key={act.id} className="text-[11px] text-slate-700">
                                  <span className="font-semibold text-emerald-900">
                                    [Actitudinal] {act.code}:
                                  </span>{' '}
                                  {act.description}
                                </p>
                              ))}
                              {entry?.customOatText && (
                                <p className="text-[11px] italic text-slate-700">
                                  <span className="font-semibold">[OT/Actitudinal]:</span>{' '}
                                  {entry.customOatText}
                                </p>
                              )}
                            </td>
                          );
                        case 'activities':
                          return (
                            <td
                              key={col.id}
                              className="border border-slate-900 px-3 py-2 align-top leading-relaxed"
                            >
                              {hasAnyActivities ? (
                                <div className="space-y-1.5">
                                  {classes.map((cls) =>
                                    cls.activities.length > 0 ? (
                                      <div key={cls.id}>
                                        {classes.length > 1 && (
                                          <div className="font-semibold">
                                            {cls.label} ({cls.hours}h):
                                          </div>
                                        )}
                                        <ul className="space-y-0.5">
                                          {cls.activities.map((act, idx) => (
                                            <li key={idx}>- {act}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    ) : null
                                  )}
                                </div>
                              ) : (
                                <span>-</span>
                              )}
                            </td>
                          );
                        case 'evaluation':
                          return (
                            <td
                              key={col.id}
                              className="border border-slate-900 px-2.5 py-2 align-top"
                            >
                              {evalClasses.length > 0 ? (
                                <div className="space-y-1">
                                  {evalClasses.map((cls) => (
                                    <div key={cls.id}>
                                      <span className="font-semibold">{cls.label}:</span>{' '}
                                      {formatClassEvaluation(cls)}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                ''
                              )}
                            </td>
                          );
                        case 'custom_1':
                        case 'custom_2':
                          return (
                            <td
                              key={col.id}
                              className="border border-slate-900 px-2.5 py-2 align-top whitespace-pre-line"
                            >
                              {entry?.customColumns?.[col.mappedField] ?? ''}
                            </td>
                          );
                      }
                    })}
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>

        {/* Final Signatures */}
        <div className="mt-10 grid grid-cols-1 gap-8 pt-6 text-center text-xs sm:grid-cols-3">
          <div>
            <div className="mx-auto mb-1.5 w-52 border-t border-slate-700" />
            <div className="font-bold text-slate-900">{resolvedTeacher}</div>
            <div className="text-slate-600">Docente(s) Responsable(s)</div>
          </div>
          <div>
            <div className="mx-auto mb-1.5 w-52 border-t border-slate-700" />
            <div className="font-bold text-slate-900">{resolvedUtp}</div>
            <div className="text-slate-600">Jefe de UTP / Jefe Técnico</div>
          </div>
          <div>
            <div className="mx-auto mb-1.5 w-52 border-t border-slate-700" />
            <div className="font-bold text-slate-900">{resolvedDirector}</div>
            <div className="text-slate-600">Director/a del Establecimiento</div>
          </div>
        </div>

        <div className="mt-6 text-right text-[11px] italic text-slate-500">
          Desarrollado por Mauricio Catalán
        </div>
      </div>
    </div>
  );
};
