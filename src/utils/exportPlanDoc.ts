import {
  AlignmentType,
  BorderStyle,
  Document,
  HeightRule,
  ImageRun,
  Packer,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AnnualPlanState,
  LearningObjective,
  PlanningColumnField,
  PlanningTemplateModel,
  PlanningWeekEntry,
  SchoolWeek,
} from '../types/planning';
import {
  formatClassEvaluation,
  formatCoursesLabel,
  getNormalizedClasses,
  getSubjectById,
  getWeekVacationLabel,
} from './calendar';
import {
  getEffectiveTemplate,
  loadResolvedLogoForExport,
  resolveTemplateTitle,
} from './templateUtils';
import { formatOatAndAttitudinalLines } from '../data/attitudinalObjectives';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function getOaTextForEntry(
  entry: PlanningWeekEntry,
  oas: LearningObjective[]
): string {
  const matched = entry.oaIds
    .map((id) => oas.find((o) => o.id === id))
    .filter((o): o is LearningObjective => Boolean(o));

  const lines = matched.map((o) => `${o.code}: ${o.description}`);
  if (entry.customOaText && entry.customOaText.trim()) {
    lines.push(entry.customOaText.trim());
  }
  const attLines = formatOatAndAttitudinalLines(
    entry.oatIds,
    entry.attitudinalIds,
    entry.customOatText
  );
  lines.push(...attLines);
  return lines.join('\n\n');
}

function getActivitiesLinesForEntry(entry: PlanningWeekEntry | undefined): string[] {
  if (!entry) return ['-'];
  const classes = getNormalizedClasses(entry);
  if (classes.length === 1) {
    const acts = classes[0].activities;
    return acts.length > 0 ? acts.map((a) => `- ${a}`) : ['-'];
  }
  const lines: string[] = [];
  for (const cls of classes) {
    if (cls.activities.length > 0) {
      lines.push(`${cls.label} (${cls.hours}h):`);
      for (const act of cls.activities) {
        lines.push(`  - ${act}`);
      }
    }
  }
  return lines.length > 0 ? lines : ['-'];
}

function getEvalLinesForEntry(entry: PlanningWeekEntry | undefined): string[] {
  if (!entry) return [];
  const classes = getNormalizedClasses(entry);
  return classes
    .filter((c) => c.evaluationType !== 'Sin evaluación' || Boolean(c.evaluationInstrument))
    .map((c) => `${c.label}: ${formatClassEvaluation(c)}`);
}

function sanitizeFileSegment(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

const BASE_WEIGHT_MAP: Record<PlanningColumnField, number> = {
  week: 12,
  hours: 6,
  oa: 32,
  activities: 31,
  evaluation: 19,
  custom_1: 18,
  custom_2: 18,
};

function computeColumnPercentages(fields: PlanningColumnField[]): number[] {
  const raw = fields.map((f) => BASE_WEIGHT_MAP[f] ?? 16);
  const sum = raw.reduce((a, b) => a + b, 0) || 100;
  return raw.map((w) => Math.max(5, Math.round((w / sum) * 100)));
}

export async function exportPlanificacionDocx(
  plan: AnnualPlanState,
  weeks: SchoolWeek[],
  oas: LearningObjective[],
  template?: PlanningTemplateModel,
  subjectNameOverride?: string,
  directorNameOverride?: string,
  utpHeadNameOverride?: string
): Promise<void> {
  const tpl = getEffectiveTemplate(template);
  const visibleCols = tpl.columns.filter((c) => c.visible);
  const effectiveCols =
    visibleCols.length > 0 ? visibleCols : getEffectiveTemplate(null).columns;
  const colPcts = computeColumnPercentages(effectiveCols.map((c) => c.mappedField));

  const subject = getSubjectById(plan.subjectId);
  const displaySubjectName = subjectNameOverride || subject.name;
  const coursesLabel = formatCoursesLabel(plan.gradeLevel, plan.sections);
  const logo = await loadResolvedLogoForExport(tpl.logoDataUrl);
  const docTitle = plan.adaptedPlanTitle?.trim() || resolveTemplateTitle(tpl, plan.year);
  const resolvedDirector = (directorNameOverride ?? plan.directorName ?? '').trim() || 'Por definir';
  const resolvedUtp = (utpHeadNameOverride ?? plan.utpHeadName ?? '').trim() || 'Por definir';
  const resolvedTeacher = plan.teachers?.trim() || 'Por definir';
  const hasCustomDates = Boolean(plan.customWeekDates && Object.keys(plan.customWeekDates).length > 0);
  const isAdapted = Boolean(
    plan.adaptedPlanTitle?.trim() ||
      plan.adaptedPlanNotes?.trim() ||
      hasCustomDates ||
      Object.values(plan.customUnitNames ?? {}).some((v) => Boolean(v?.trim()))
  );

  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  };

  const cellBorder = {
    top: { style: BorderStyle.SINGLE, size: 6, color: '1F2937' },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: '1F2937' },
    left: { style: BorderStyle.SINGLE, size: 6, color: '1F2937' },
    right: { style: BorderStyle.SINGLE, size: 6, color: '1F2937' },
  };

  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 12, type: WidthType.PERCENTAGE },
            borders: noBorder,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              logo.bytes
                ? new Paragraph({
                    children: [
                      new ImageRun({
                        data: logo.bytes,
                        transformation: { width: 68, height: 62 },
                        type: logo.docxType,
                      }),
                    ],
                  })
                : new Paragraph({ text: '' }),
            ],
          }),
          new TableCell({
            width: { size: 42, type: WidthType.PERCENTAGE },
            borders: noBorder,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                children: [new TextRun({ text: tpl.institutionName, size: 22, font: 'Calibri' })],
              }),
              new Paragraph({
                children: [new TextRun({ text: tpl.department, size: 20, font: 'Calibri' })],
              }),
              new Paragraph({
                children: [new TextRun({ text: tpl.email, size: 20, font: 'Calibri' })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 46, type: WidthType.PERCENTAGE },
            borders: noBorder,
            verticalAlign: VerticalAlign.BOTTOM,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: docTitle,
                    bold: true,
                    size: 28,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const metaTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 36, type: WidthType.PERCENTAGE },
            borders: noBorder,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Asignatura: ', bold: true, size: 22, font: 'Calibri' }),
                  new TextRun({ text: `${displaySubjectName} (${plan.defaultHoursPerWeek} hrs/sem).`, size: 22, font: 'Calibri' }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 28, type: WidthType.PERCENTAGE },
            borders: noBorder,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Curso(s): ', bold: true, size: 22, font: 'Calibri' }),
                  new TextRun({ text: coursesLabel, size: 22, font: 'Calibri' }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 36, type: WidthType.PERCENTAGE },
            borders: noBorder,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Docentes: ', bold: true, size: 22, font: 'Calibri' }),
                  new TextRun({ text: plan.teachers || 'Por definir', size: 22, font: 'Calibri' }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const tableHeaderRow = new TableRow({
    tableHeader: true,
    children: effectiveCols.map(
      (col, idx) =>
        new TableCell({
          width: { size: colPcts[idx], type: WidthType.PERCENTAGE },
          borders: cellBorder,
          verticalAlign: VerticalAlign.CENTER,
          shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: col.header, bold: true, size: 20, font: 'Calibri' })],
            }),
          ],
        })
    ),
  });

  const bodyRows: TableRow[] = [];
  let lastUnitRendered: number | null = null;

  for (const wk of weeks) {
    const vacLabel = getWeekVacationLabel(wk.weekNumber, plan.vacations);
    const entry = plan.entries[wk.weekNumber];

    if (vacLabel) {
      const spanRest = Math.max(1, effectiveCols.length - 1);
      bodyRows.push(
        new TableRow({
          height: { value: 360, rule: HeightRule.ATLEAST },
          children: [
            new TableCell({
              borders: cellBorder,
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 60, bottom: 60, left: 80, right: 80 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({ text: `Sem. ${wk.weekNumber}\n`, bold: true, size: 18, font: 'Calibri' }),
                    new TextRun({ text: wk.labelShort, size: 17, font: 'Calibri' }),
                  ],
                }),
              ],
            }),
            ...(effectiveCols.length > 1
              ? [
                  new TableCell({
                    columnSpan: spanRest,
                    borders: cellBorder,
                    verticalAlign: VerticalAlign.CENTER,
                    shading: { fill: 'D98880', type: ShadingType.CLEAR },
                    margins: { top: 60, bottom: 60, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({
                            text: vacLabel,
                            bold: true,
                            size: 20,
                            color: '4A1515',
                            font: 'Calibri',
                          }),
                        ],
                      }),
                    ],
                  }),
                ]
              : []),
          ],
        })
      );
      continue;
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
        classes.some((c) => c.activities.length > 0 || c.evaluationType !== 'Sin evaluación'));

    if (hasContent && unitNum !== lastUnitRendered) {
      lastUnitRendered = unitNum;
      const matchingUnitName =
        plan.customUnitNames?.[unitNum]?.trim() ||
        oas.find((o) =>
          o.units?.length ? o.units[0] === unitNum : o.unit === unitNum
        )?.unitName ||
        oas.find((o) => o.units?.includes(unitNum))?.unitName ||
        `Unidad ${unitNum}`;
      bodyRows.push(
        new TableRow({
          children: [
            new TableCell({
              columnSpan: effectiveCols.length,
              borders: cellBorder,
              shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
              margins: { top: 60, bottom: 60, left: 100, right: 100 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `Unidad N° ${unitNum}: ${matchingUnitName}`,
                      bold: true,
                      size: 20,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
      );
    }

    const oaText = entry ? getOaTextForEntry(entry, oas) : '';
    const actLines = getActivitiesLinesForEntry(entry);
    const evalLines = getEvalLinesForEntry(entry);

    const rowCells = effectiveCols.map((col) => {
      switch (col.mappedField) {
        case 'week':
          return new TableCell({
            borders: cellBorder,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 60, bottom: 60, left: 80, right: 80 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: `Sem. ${wk.weekNumber}`, bold: true, size: 18, font: 'Calibri' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: wk.labelShort, size: 17, font: 'Calibri' })],
              }),
            ],
          });
        case 'hours':
          return new TableCell({
            borders: cellBorder,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 60, bottom: 60, left: 60, right: 60 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: entry ? String(entry.hours) : String(plan.defaultHoursPerWeek),
                    size: 19,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          });
        case 'oa':
          return new TableCell({
            borders: cellBorder,
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: oaText
              ? oaText.split('\n\n').map(
                  (line) =>
                    new Paragraph({
                      spacing: { after: 50 },
                      children: [new TextRun({ text: line, size: 18, font: 'Calibri' })],
                    })
                )
              : [new Paragraph({ text: '' })],
          });
        case 'activities':
          return new TableCell({
            borders: cellBorder,
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: actLines.map(
              (line) =>
                new Paragraph({
                  spacing: { after: 35 },
                  children: [
                    new TextRun({
                      text: line,
                      bold: line.startsWith('Clase '),
                      size: 18,
                      font: 'Calibri',
                    }),
                  ],
                })
            ),
          });
        case 'evaluation':
          return new TableCell({
            borders: cellBorder,
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 60, bottom: 60, left: 80, right: 80 },
            children:
              evalLines.length > 0
                ? evalLines.map(
                    (line) =>
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [new TextRun({ text: line, size: 17, font: 'Calibri' })],
                      })
                  )
                : [new Paragraph({ text: '' })],
          });
        case 'custom_1':
        case 'custom_2': {
          const val = entry?.customColumns?.[col.mappedField]?.trim() || '';
          return new TableCell({
            borders: cellBorder,
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 60, bottom: 60, left: 80, right: 80 },
            children: val
              ? val.split('\n').map(
                  (line) =>
                    new Paragraph({
                      spacing: { after: 35 },
                      children: [new TextRun({ text: line, size: 17, font: 'Calibri' })],
                    })
                )
              : [new Paragraph({ text: '' })],
          });
        }
      }
    });

    bodyRows.push(new TableRow({ children: rowCells }));
  }

  const mainTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [tableHeaderRow, ...bodyRows],
  });

  const adaptationParagraphs: Paragraph[] = [];
  if (plan.adaptedPlanNotes?.trim()) {
    adaptationParagraphs.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({ text: 'Criterios de Adaptación Curricular: ', bold: true, size: 19, font: 'Calibri' }),
          new TextRun({ text: plan.adaptedPlanNotes.trim(), size: 19, font: 'Calibri' }),
        ],
      })
    );
  }

  const signaturesTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          { title: 'Docente(s) Responsable(s)', name: resolvedTeacher },
          { title: 'Jefe de UTP / Jefe Técnico', name: resolvedUtp },
          { title: 'Director/a del Establecimiento', name: resolvedDirector },
        ].map(
          (sig) =>
            new TableCell({
              width: { size: 33, type: WidthType.PERCENTAGE },
              borders: noBorder,
              margins: { top: 280, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: '______________________________', size: 18, font: 'Calibri' })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: sig.name, bold: true, size: 20, font: 'Calibri' })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: sig.title, size: 18, color: '475569', font: 'Calibri' })],
                }),
              ],
            })
        ),
      }),
    ],
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              orientation: PageOrientation.LANDSCAPE,
            },
            margin: {
              top: 600,
              bottom: 600,
              left: 650,
              right: 650,
            },
          },
        },
        children: [
          headerTable,
          new Paragraph({ spacing: { after: 120 } }),
          metaTable,
          new Paragraph({
            spacing: { before: 80, after: 100 },
            children: [
              new TextRun({ text: 'Unidad N°: ', bold: true, size: 22, font: 'Calibri' }),
              new TextRun({
                text: isAdapted
                  ? 'Unidades 1 a 4 (Planificación Anual Adaptada)'
                  : 'Unidades 1 a 4 (Planificación Anual)',
                size: 21,
                font: 'Calibri',
              }),
            ],
          }),
          ...adaptationParagraphs,
          mainTable,
          new Paragraph({ spacing: { after: 180 } }),
          signaturesTable,
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 120 },
            children: [
              new TextRun({
                text: 'Desarrollado por Mauricio Catalán',
                italics: true,
                size: 16,
                color: '64748B',
                font: 'Calibri',
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const filePrefix = isAdapted ? 'Planificacion_Adaptada' : 'Planificacion_Anual';
  const fileName = `${filePrefix}_${plan.year}_${sanitizeFileSegment(displaySubjectName)}_${sanitizeFileSegment(coursesLabel)}.docx`;
  triggerDownload(blob, fileName);
}

export async function exportPlanificacionPdf(
  plan: AnnualPlanState,
  weeks: SchoolWeek[],
  oas: LearningObjective[],
  template?: PlanningTemplateModel,
  subjectNameOverride?: string,
  directorNameOverride?: string,
  utpHeadNameOverride?: string
): Promise<void> {
  const tpl = getEffectiveTemplate(template);
  const visibleCols = tpl.columns.filter((c) => c.visible);
  const effectiveCols =
    visibleCols.length > 0 ? visibleCols : getEffectiveTemplate(null).columns;
  const colPcts = computeColumnPercentages(effectiveCols.map((c) => c.mappedField));
  const totalPrintableWidth = 251; // Letter landscape printable mm (279.4 - 28 margins)

  const subject = getSubjectById(plan.subjectId);
  const displaySubjectName = subjectNameOverride || subject.name;
  const coursesLabel = formatCoursesLabel(plan.gradeLevel, plan.sections);
  const logo = await loadResolvedLogoForExport(tpl.logoDataUrl);
  const docTitle = plan.adaptedPlanTitle?.trim() || resolveTemplateTitle(tpl, plan.year);
  const resolvedDirector = (directorNameOverride ?? plan.directorName ?? '').trim() || 'Por definir';
  const resolvedUtp = (utpHeadNameOverride ?? plan.utpHeadName ?? '').trim() || 'Por definir';
  const resolvedTeacher = plan.teachers?.trim() || 'Por definir';
  const hasCustomDates = Boolean(plan.customWeekDates && Object.keys(plan.customWeekDates).length > 0);
  const isAdapted = Boolean(
    plan.adaptedPlanTitle?.trim() ||
      plan.adaptedPlanNotes?.trim() ||
      hasCustomDates ||
      Object.values(plan.customUnitNames ?? {}).some((v) => Boolean(v?.trim()))
  );

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'letter',
  });

  if (logo.dataUrl) {
    doc.addImage(logo.dataUrl, logo.pdfFormat, 14, 10, 20, 18);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(tpl.institutionName, 37, 15);
  doc.text(tpl.department, 37, 20);
  doc.text(tpl.email, 37, 25);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(docTitle, 175, 22, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Asignatura:', 14, 35);
  doc.setFont('helvetica', 'normal');
  doc.text(`${displaySubjectName} (${plan.defaultHoursPerWeek} hrs/sem).`, 36, 35);

  doc.setFont('helvetica', 'bold');
  doc.text('Curso(s):', 122, 35);
  doc.setFont('helvetica', 'normal');
  doc.text(coursesLabel, 140, 35);

  doc.setFont('helvetica', 'bold');
  doc.text('Docentes:', 186, 35);
  doc.setFont('helvetica', 'normal');
  doc.text(plan.teachers || 'Por definir', 206, 35);

  doc.setFont('helvetica', 'bold');
  doc.text('Unidad N°:', 14, 42);
  doc.setFont('helvetica', 'normal');
  doc.text('Unidades 1 a 4', 36, 42);

  let startY = 46;
  const adaptationSummaryText = plan.adaptedPlanNotes?.trim()
    ? `Criterios de Adaptación: ${plan.adaptedPlanNotes.trim()}`
    : '';

  if (adaptationSummaryText) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(71, 85, 105);
    const wrapped = doc.splitTextToSize(adaptationSummaryText, 250) as string[];
    doc.text(wrapped.slice(0, 3), 14, 47);
    startY = 47 + Math.min(3, wrapped.length) * 3.8 + 2;
    doc.setTextColor(15, 23, 42);
  }

  const tableRows: unknown[] = [];
  let lastUnitRendered: number | null = null;

  for (const wk of weeks) {
    const vacLabel = getWeekVacationLabel(wk.weekNumber, plan.vacations);
    const entry = plan.entries[wk.weekNumber];

    if (vacLabel) {
      const vacRow: unknown[] = [`Sem. ${wk.weekNumber}\n${wk.labelShort}`];
      if (effectiveCols.length > 1) {
        vacRow.push({
          content: vacLabel,
          colSpan: effectiveCols.length - 1,
          styles: {
            fillColor: [217, 136, 128],
            textColor: [74, 21, 21],
            fontStyle: 'bold',
            halign: 'center',
            valign: 'middle',
          },
        });
      }
      tableRows.push(vacRow);
      continue;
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
        classes.some((c) => c.activities.length > 0 || c.evaluationType !== 'Sin evaluación'));

    if (hasContent && unitNum !== lastUnitRendered) {
      lastUnitRendered = unitNum;
      const matchingUnitName =
        plan.customUnitNames?.[unitNum]?.trim() ||
        oas.find((o) =>
          o.units?.length ? o.units[0] === unitNum : o.unit === unitNum
        )?.unitName ||
        oas.find((o) => o.units?.includes(unitNum))?.unitName ||
        `Unidad ${unitNum}`;
      tableRows.push([
        {
          content: `Unidad N° ${unitNum}: ${matchingUnitName}`,
          colSpan: effectiveCols.length,
          styles: {
            fillColor: [241, 245, 249],
            textColor: [15, 23, 42],
            fontStyle: 'bold',
            halign: 'left',
          },
        },
      ]);
    }

    const oaText = entry ? getOaTextForEntry(entry, oas) : '';
    const actText = getActivitiesLinesForEntry(entry).join('\n');
    const evalText = getEvalLinesForEntry(entry).join('\n');

    tableRows.push(
      effectiveCols.map((col) => {
        switch (col.mappedField) {
          case 'week':
            return `Sem. ${wk.weekNumber}\n${wk.labelShort}`;
          case 'hours':
            return entry ? String(entry.hours) : String(plan.defaultHoursPerWeek);
          case 'oa':
            return oaText;
          case 'activities':
            return actText;
          case 'evaluation':
            return evalText;
          case 'custom_1':
          case 'custom_2':
            return entry?.customColumns?.[col.mappedField] ?? '';
        }
      })
    );
  }

  const columnStyles: Record<number, { cellWidth: number; halign?: 'center' | 'left'; valign?: 'middle' | 'top' }> = {};
  effectiveCols.forEach((col, idx) => {
    const isDefault5 = tpl.id === 'default-lba' && effectiveCols.length === 5;
    if (isDefault5) {
      const defaults: Record<number, { cellWidth: number; halign?: 'center'; valign?: 'middle' }> = {
        0: { cellWidth: 27, halign: 'center', valign: 'middle' },
        1: { cellWidth: 13, halign: 'center', valign: 'middle' },
        2: { cellWidth: 78 },
        3: { cellWidth: 83 },
        4: { cellWidth: 50 },
      };
      columnStyles[idx] = defaults[idx];
    } else {
      const width = Math.round((colPcts[idx] / 100) * totalPrintableWidth);
      columnStyles[idx] =
        col.mappedField === 'week' || col.mappedField === 'hours'
          ? { cellWidth: width, halign: 'center', valign: 'middle' }
          : { cellWidth: width };
    }
  });

  autoTable(doc, {
    startY,
    margin: { left: 14, right: 14, bottom: 16 },
    head: [effectiveCols.map((c) => c.header)],
    body: tableRows as never[],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.8,
      cellPadding: 2.2,
      lineColor: [31, 41, 55],
      lineWidth: 0.25,
      textColor: [15, 23, 42],
      valign: 'top',
    },
    headStyles: {
      fillColor: [243, 244, 246],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      fontSize: 8.5,
    },
    columnStyles,
  });

  // Final Signatures & Mauricio Catalan Attribution
  const lastY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 180;
  let sigY = lastY + 14;
  if (sigY > 186) {
    doc.addPage();
    sigY = 28;
  }

  doc.setDrawColor(100, 116, 139);
  doc.setFontSize(8.5);
  const sigCols = [
    { x: 52, name: resolvedTeacher, role: 'Docente(s) Responsable(s)' },
    { x: 140, name: resolvedUtp, role: 'Jefe de UTP / Jefe Técnico' },
    { x: 228, name: resolvedDirector, role: 'Director/a del Establecimiento' },
  ];
  for (const s of sigCols) {
    doc.line(s.x - 28, sigY, s.x + 28, sigY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(s.name, s.x, sigY + 4.5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(s.role, s.x, sigY + 8.5, { align: 'center' });
  }

  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Desarrollado por Mauricio Catalán', 14, 209);
    doc.text(`Página ${p} de ${pageCount}`, 265, 209, { align: 'right' });
  }

  const filePrefix = isAdapted ? 'Planificacion_Adaptada' : 'Planificacion_Anual';
  const fileName = `${filePrefix}_${plan.year}_${sanitizeFileSegment(displaySubjectName)}_${sanitizeFileSegment(coursesLabel)}.pdf`;
  doc.save(fileName);
}
