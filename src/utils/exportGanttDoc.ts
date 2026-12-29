import ExcelJS from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AnnualPlanState,
  LearningObjective,
  PlanningTemplateModel,
  SchoolWeek,
} from '../types/planning';
import {
  formatCoursesLabel,
  getNormalizedClasses,
  getSubjectById,
  getWeekVacationLabel,
} from './calendar';
import {
  getEffectiveTemplate,
  loadResolvedLogoForExport,
} from './templateUtils';

export interface GanttRowData {
  id: string;
  unit: number;
  units?: number[];
  kind?: 'conocimiento' | 'habilidad';
  unitName: string;
  code: string;
  description: string;
  totalWeeks: number;
  totalHours: number;
  weekStatus: Record<
    number,
    {
      active: boolean;
      evalBadge: string; // e.g., 'S', 'A', '20%'
    }
  >;
}

export function formatUnitSpan(unit: number, units?: number[]): string {
  const unique = Array.from(
    new Set((units && units.length > 0 ? units : [unit]).filter((u) => u >= 1 && u <= 4))
  ).sort((a, b) => a - b);
  if (unique.length === 0) return unit > 0 ? `U${unit}` : 'UT';
  if (unique.length === 1) return `U${unique[0]}`;
  const isContiguous = unique.every((u, i) => i === 0 || u === unique[i - 1] + 1);
  if (isContiguous) return `U${unique[0]}-${unique[unique.length - 1]}`;
  return `U${unique.join(',')}`;
}

export function formatOaUnitTag(row: {
  unit: number;
  units?: number[];
  code: string;
}): string {
  return `${formatUnitSpan(row.unit, row.units)} · ${row.code}`;
}

const UNIT_COLORS: Record<number, { hex: string; rgb: [number, number, number] }> = {
  1: { hex: '1D4ED8', rgb: [29, 78, 216] },
  2: { hex: '047857', rgb: [4, 120, 87] },
  3: { hex: 'B45309', rgb: [180, 83, 9] },
  4: { hex: '991B1B', rgb: [153, 27, 27] },
};

export function buildGanttData(
  plan: AnnualPlanState,
  weeks: SchoolWeek[],
  oas: LearningObjective[],
  includeAllOas = false,
  strictOnlyScheduled = false
): GanttRowData[] {
  const rowMap = new Map<string, GanttRowData>();

  // Initialize rows from curriculum OAs so structure is ordered by Unit & OA,
  // and filter/include any custom OAs actually used in the plan.
  for (const oa of oas) {
    rowMap.set(oa.id, {
      id: oa.id,
      unit: oa.unit,
      units: oa.units,
      kind: oa.kind,
      unitName: plan.customUnitNames?.[oa.unit]?.trim() || oa.unitName,
      code: oa.code,
      description: oa.description,
      totalWeeks: 0,
      totalHours: 0,
      weekStatus: {},
    });
  }

  for (const wk of weeks) {
    if (getWeekVacationLabel(wk.weekNumber, plan.vacations)) continue;
    const entry = plan.entries[wk.weekNumber];
    if (!entry) continue;

    const classes = getNormalizedClasses(entry);
    const badges: string[] = [];
    for (const c of classes) {
      if (c.evaluationType === 'Sumativa') badges.push('S');
      else if (c.evaluationType === 'Acumulativa') badges.push('A');
      else if (c.evaluationType === 'Acumulativa por Porcentaje') {
        badges.push(`${c.evaluationPercentage ?? 10}%`);
      }
    }
    const evalBadge = Array.from(new Set(badges)).join('/');

    const hoursPerOa =
      entry.oaIds.length > 0 ? Math.round((entry.hours / entry.oaIds.length) * 10) / 10 : entry.hours;

    for (const oaId of entry.oaIds) {
      const target = rowMap.get(oaId);
      if (target) {
        target.weekStatus[wk.weekNumber] = { active: true, evalBadge };
        target.totalWeeks += 1;
        target.totalHours += hoursPerOa;
      }
    }

    if (entry.oaIds.length === 0 && entry.customOaText?.trim()) {
      const customId = `custom-u${entry.unitNumber}`;
      if (!rowMap.has(customId)) {
        rowMap.set(customId, {
          id: customId,
          unit: entry.unitNumber,
          unitName:
            plan.customUnitNames?.[entry.unitNumber]?.trim() ||
            `Unidad ${entry.unitNumber}`,
          code: 'OA Propio',
          description: entry.customOaText.trim(),
          totalWeeks: 0,
          totalHours: 0,
          weekStatus: {},
        });
      }
      const target = rowMap.get(customId)!;
      target.weekStatus[wk.weekNumber] = { active: true, evalBadge };
      target.totalWeeks += 1;
      target.totalHours += entry.hours;
    }
  }

  // Return all OAs that are scheduled, or all curriculum OAs when developing the Gantt interactively
  const allRows = Array.from(rowMap.values());
  if (includeAllOas) return allRows;
  const scheduled = allRows.filter((r) => r.totalWeeks > 0);
  if (strictOnlyScheduled) return scheduled;
  return scheduled.length > 0 ? scheduled : allRows;
}

function sanitizeFileSegment(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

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

export async function exportCartaGanttPdf(
  plan: AnnualPlanState,
  weeks: SchoolWeek[],
  oas: LearningObjective[],
  template?: PlanningTemplateModel,
  subjectNameOverride?: string
): Promise<void> {
  const tpl = getEffectiveTemplate(template);
  const subject = getSubjectById(plan.subjectId);
  const displaySubjectName = subjectNameOverride || subject.name;
  const coursesLabel = formatCoursesLabel(plan.gradeLevel, plan.sections);
  const ganttRows = buildGanttData(plan, weeks, oas);
  const logo = await loadResolvedLogoForExport(tpl.logoDataUrl);

  // Use wide landscape format (Legal / Tabloid) so all ~41 weeks fit legibly on one page width!
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [432, 279], // 17" x 11" Tabloid Landscape
  });

  if (logo.dataUrl) {
    doc.addImage(logo.dataUrl, logo.pdfFormat, 12, 8, 18, 16);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(tpl.institutionName, 33, 13);
  doc.text(tpl.department, 33, 17.5);
  doc.text(tpl.email, 33, 22);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`TEMPORALIZACIÓN ANUAL — CARTA GANTT ${plan.year}`, 235, 16, { align: 'center' });

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Asignatura: ${displaySubjectName}   |   Curso(s): ${coursesLabel}   |   Docente(s): ${plan.teachers || 'Por definir'}`,
    235,
    22,
    { align: 'center' }
  );

  // Build month grouping row + week number row
  const monthGroups: { month: string; count: number }[] = [];
  for (const w of weeks) {
    const shortM = w.monthName.slice(0, 3).toUpperCase();
    const last = monthGroups[monthGroups.length - 1];
    if (last && last.month === shortM) {
      last.count += 1;
    } else {
      monthGroups.push({ month: shortM, count: 1 });
    }
  }

  const headRow1 = [
    { content: 'Unidad / OA', rowSpan: 2, styles: { valign: 'middle', halign: 'left' } },
    { content: 'Objetivo de Aprendizaje', rowSpan: 2, styles: { valign: 'middle', halign: 'left' } },
    { content: 'Sem', rowSpan: 2, styles: { valign: 'middle', halign: 'center' } },
    { content: 'Hrs', rowSpan: 2, styles: { valign: 'middle', halign: 'center' } },
    ...monthGroups.map((mg) => ({
      content: mg.month,
      colSpan: mg.count,
      styles: { halign: 'center', fillColor: [30, 41, 59], textColor: [255, 255, 255] },
    })),
  ];

  const headRow2 = weeks.map((w) => {
    const isVac = Boolean(getWeekVacationLabel(w.weekNumber, plan.vacations));
    return {
      content: `${w.weekNumber}\n${w.labelShort.slice(0, 5)}`,
      styles: {
        halign: 'center',
        fontSize: 5.5,
        fillColor: isVac ? [217, 136, 128] : [241, 245, 249],
        textColor: isVac ? [74, 21, 21] : [15, 23, 42],
      },
    };
  });

  const body = ganttRows.map((row) => {
    const unitColor = UNIT_COLORS[row.unit]?.rgb ?? [29, 78, 216];
    const weekCells = weeks.map((w) => {
      const vacLabel = getWeekVacationLabel(w.weekNumber, plan.vacations);
      if (vacLabel) {
        return {
          content: 'V',
          styles: {
            fillColor: [242, 205, 201],
            textColor: [127, 29, 29],
            halign: 'center',
            valign: 'middle',
            fontSize: 6,
          },
        };
      }
      const st = row.weekStatus[w.weekNumber];
      if (st?.active) {
        return {
          content: st.evalBadge || '●',
          styles: {
            fillColor: unitColor,
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            halign: 'center',
            valign: 'middle',
            fontSize: st.evalBadge.length > 2 ? 5.2 : 6.2,
          },
        };
      }
      return { content: '' };
    });

    return [
      formatOaUnitTag(row),
      row.description.length > 105 ? `${row.description.slice(0, 102)}...` : row.description,
      String(row.totalWeeks),
      String(row.totalHours),
      ...weekCells,
    ];
  });

  const weekColStyles: Record<number, { cellWidth: number; halign: 'center' }> = {};
  weeks.forEach((_, idx) => {
    weekColStyles[4 + idx] = { cellWidth: 6.8, halign: 'center' };
  });

  autoTable(doc, {
    startY: 28,
    margin: { left: 10, right: 10, bottom: 16 },
    head: [headRow1 as never[], headRow2 as never[]],
    body: body as never[],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7,
      cellPadding: 1.2,
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
      valign: 'middle',
    },
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 7,
    },
    columnStyles: {
      0: { cellWidth: 24, fontStyle: 'bold' },
      1: { cellWidth: 84 },
      2: { cellWidth: 9, halign: 'center' },
      3: { cellWidth: 9, halign: 'center' },
      ...weekColStyles,
    },
  });

  // Legend at bottom
  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 240;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('Simbología:', 10, Math.min(finalY + 8, 268));
  doc.setFont('helvetica', 'normal');
  doc.text(
    '● Semana planificada   |   S: Evaluación Sumativa   |   A: Evaluación Acumulativa   |   %: Acumulativa por Porcentaje   |   V: Vacaciones / Receso',
    32,
    Math.min(finalY + 8, 268)
  );
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Desarrollado por Mauricio Catalán', 422, 273, { align: 'right' });

  const fileName = `Carta_Gantt_${plan.year}_${sanitizeFileSegment(displaySubjectName)}_${sanitizeFileSegment(coursesLabel)}.pdf`;
  doc.save(fileName);
}

export async function exportCartaGanttExcel(
  plan: AnnualPlanState,
  weeks: SchoolWeek[],
  oas: LearningObjective[],
  template?: PlanningTemplateModel,
  subjectNameOverride?: string
): Promise<void> {
  const tpl = getEffectiveTemplate(template);
  const subject = getSubjectById(plan.subjectId);
  const displaySubjectName = subjectNameOverride || subject.name;
  const coursesLabel = formatCoursesLabel(plan.gradeLevel, plan.sections);
  const ganttRows = buildGanttData(plan, weeks, oas);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = tpl.institutionName;
  const sheet = workbook.addWorksheet('Carta Gantt', {
    views: [{ state: 'frozen', xSplit: 4, ySplit: 6 }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 1 },
  });

  // Title & Metadata rows
  sheet.mergeCells(1, 1, 1, 4 + weeks.length);
  const r1 = sheet.getCell(1, 1);
  r1.value = `${tpl.institutionName} — ${tpl.department}`;
  r1.font = { name: 'Calibri', size: 12, bold: true, color: { argb: 'FF991B1B' } };

  sheet.mergeCells(2, 1, 2, 4 + weeks.length);
  const r2 = sheet.getCell(2, 1);
  r2.value = `TEMPORALIZACIÓN ANUAL (CARTA GANTT) ${plan.year} — ${displaySubjectName} | Curso(s): ${coursesLabel} | Docente(s): ${plan.teachers || 'Por definir'}`;
  r2.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF0F172A' } };

  // Row 4: Month headers; Row 5: Week numbers; Row 6: Dates
  sheet.getCell(4, 1).value = 'Unidad / OA';
  sheet.getCell(4, 2).value = 'Descripción del Objetivo de Aprendizaje';
  sheet.getCell(4, 3).value = 'Sem.';
  sheet.getCell(4, 4).value = 'Hrs.';

  for (let c = 1; c <= 4; c++) {
    sheet.mergeCells(4, c, 6, c);
    const cell = sheet.getCell(4, c);
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
    cell.alignment = { vertical: 'middle', horizontal: c <= 2 ? 'left' : 'center', wrapText: true };
  }

  let colIdx = 5;
  let monthStartCol = 5;
  let currentMonth = weeks[0]?.monthName ?? '';

  weeks.forEach((wk, i) => {
    const c = colIdx + i;
    const isVac = Boolean(getWeekVacationLabel(wk.weekNumber, plan.vacations));

    const cWeekNum = sheet.getCell(5, c);
    cWeekNum.value = wk.weekNumber;
    cWeekNum.font = { name: 'Calibri', size: 9, bold: true, color: { argb: isVac ? 'FF7F1D1D' : 'FF0F172A' } };
    cWeekNum.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: isVac ? 'FFF2CDC9' : 'FFF1F5F9' },
    };
    cWeekNum.alignment = { horizontal: 'center', vertical: 'middle' };

    const cDate = sheet.getCell(6, c);
    cDate.value = wk.labelShort.slice(0, 5);
    cDate.font = { name: 'Calibri', size: 8, color: { argb: isVac ? 'FF7F1D1D' : 'FF475569' } };
    cDate.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: isVac ? 'FFF2CDC9' : 'FFF8FAFC' },
    };
    cDate.alignment = { horizontal: 'center', vertical: 'middle' };

    if (wk.monthName !== currentMonth || i === weeks.length - 1) {
      const endCol = wk.monthName !== currentMonth ? c - 1 : c;
      if (endCol >= monthStartCol) {
        if (endCol > monthStartCol) {
          sheet.mergeCells(4, monthStartCol, 4, endCol);
        }
        const mCell = sheet.getCell(4, monthStartCol);
        mCell.value = currentMonth.toUpperCase();
        mCell.font = { name: 'Calibri', size: 9, bold: true, color: { argb: 'FFFFFFFF' } };
        mCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF334155' } };
        mCell.alignment = { horizontal: 'center', vertical: 'middle' };
      }
      if (wk.monthName !== currentMonth) {
        monthStartCol = c;
        currentMonth = wk.monthName;
        if (i === weeks.length - 1) {
          const lastMCell = sheet.getCell(4, c);
          lastMCell.value = currentMonth.toUpperCase();
          lastMCell.font = { name: 'Calibri', size: 9, bold: true, color: { argb: 'FFFFFFFF' } };
          lastMCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF334155' } };
          lastMCell.alignment = { horizontal: 'center', vertical: 'middle' };
        }
      }
    }
  });

  // Widths
  sheet.getColumn(1).width = 20;
  sheet.getColumn(2).width = 56;
  sheet.getColumn(3).width = 7;
  sheet.getColumn(4).width = 7;
  for (let i = 0; i < weeks.length; i++) {
    sheet.getColumn(5 + i).width = 6.2;
  }

  // Data rows
  ganttRows.forEach((row, idx) => {
    const rNum = 7 + idx;
    const unitHex = UNIT_COLORS[row.unit]?.hex ?? '1D4ED8';
    const excelRow = sheet.getRow(rNum);
    excelRow.height = 28;

    const cCode = excelRow.getCell(1);
    cCode.value = formatOaUnitTag(row);
    cCode.font = { name: 'Calibri', size: 10, bold: true };
    cCode.alignment = { vertical: 'middle' };

    const cDesc = excelRow.getCell(2);
    cDesc.value = row.description;
    cDesc.font = { name: 'Calibri', size: 9.5 };
    cDesc.alignment = { vertical: 'middle', wrapText: true };

    const cWeeks = excelRow.getCell(3);
    cWeeks.value = row.totalWeeks;
    cWeeks.font = { name: 'Calibri', size: 10, bold: true };
    cWeeks.alignment = { horizontal: 'center', vertical: 'middle' };

    const cHours = excelRow.getCell(4);
    cHours.value = row.totalHours;
    cHours.font = { name: 'Calibri', size: 10, bold: true };
    cHours.alignment = { horizontal: 'center', vertical: 'middle' };

    weeks.forEach((wk, wIdx) => {
      const cell = excelRow.getCell(5 + wIdx);
      const isVac = Boolean(getWeekVacationLabel(wk.weekNumber, plan.vacations));
      if (isVac) {
        cell.value = 'VAC';
        cell.font = { name: 'Calibri', size: 7.5, bold: true, color: { argb: 'FF7F1D1D' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2CDC9' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      } else if (row.weekStatus[wk.weekNumber]?.active) {
        const badge = row.weekStatus[wk.weekNumber].evalBadge;
        cell.value = badge || '■';
        cell.font = { name: 'Calibri', size: 8.5, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${unitHex}` } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      }
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });

    for (let c = 1; c <= 4; c++) {
      excelRow.getCell(c).border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    }
  });

  const creditRowNum = 8 + ganttRows.length;
  sheet.mergeCells(creditRowNum, 1, creditRowNum, 4 + weeks.length);
  const creditCell = sheet.getCell(creditRowNum, 1);
  creditCell.value = 'Desarrollado por Mauricio Catalán';
  creditCell.font = { name: 'Calibri', size: 9, italic: true, color: { argb: 'FF64748B' } };
  creditCell.alignment = { horizontal: 'right' };

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const fileName = `Carta_Gantt_${plan.year}_${sanitizeFileSegment(displaySubjectName)}_${sanitizeFileSegment(coursesLabel)}.xlsx`;
  triggerDownload(blob, fileName);
}
