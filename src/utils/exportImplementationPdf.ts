import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeightRule,
  ImageRun,
  Packer,
  PageBreak,
  PageNumber,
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
import { CurricularAnalysisReport } from '../types/planning';
import { formatCoursesLabel, getSubjectById } from './calendar';

interface LoadedLogoAsset {
  dataUrl: string;
  uint8: Uint8Array;
}

async function fetchImageAsset(path: string): Promise<LoadedLogoAsset | null> {
  try {
    const res = await fetch(path);
    if (!res.ok) return null;
    const blob = await res.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    const dataUrl = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
    if (!dataUrl) return null;
    return { dataUrl, uint8 };
  } catch {
    return null;
  }
}

export const DAEM_ANEXO_CRITERIA: [string, string][] = [
  [
    'OA logrado',
    'Las evidencias permiten determinar que el aprendizaje esperado ha sido alcanzado satisfactoriamente por el curso, según los criterios de logro establecidos.',
  ],
  [
    'OA parcialmente logrado',
    'Se evidencian avances, pero el aprendizaje aún requiere consolidación.',
  ],
  [
    'OA no logrado',
    'Las evidencias muestran que el aprendizaje esperado no se alcanzó, pese a haber sido abordado.',
  ],
  [
    'OA sin evidencia suficiente',
    'No se dispone de evidencias suficientes para determinar el nivel de logro del aprendizaje.',
  ],
];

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

function sanitizeFileSegment(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function resolveCourseDisplay(report: CurricularAnalysisReport): string {
  if (report.courseCustomLabel && report.courseCustomLabel.trim()) {
    return report.courseCustomLabel.trim();
  }
  return formatCoursesLabel(report.gradeLevel, report.sections);
}

function resolveSubjectDisplay(
  report: CurricularAnalysisReport,
  subjectNameOverride?: string
): string {
  if (subjectNameOverride && subjectNameOverride.trim()) {
    return subjectNameOverride.trim();
  }
  if (report.customSubjectName && report.customSubjectName.trim()) {
    return report.customSubjectName.trim();
  }
  return getSubjectById(report.subjectId).name;
}

const SAGE_GREEN_RGB: [number, number, number] = [226, 239, 218]; // #E2EFDA
const BORDER_BLACK_RGB: [number, number, number] = [0, 0, 0];

function drawHighlightedSectionTitle(
  doc: jsPDF,
  text: string,
  x: number,
  y: number
) {
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  const textWidth = doc.getTextWidth(text);
  doc.setFillColor(255, 255, 0);
  doc.rect(x, y - 3.9, textWidth + 1.5, 5, 'F');
  doc.setTextColor(0, 0, 0);
  doc.text(text, x + 0.5, y);
}

export async function exportCurricularAnalysisPdf(
  report: CurricularAnalysisReport,
  subjectNameOverride?: string
): Promise<void> {
  const [logoVillarrica, logoDaem] = await Promise.all([
    fetchImageAsset('/logo-villarrica.jpg'),
    fetchImageAsset('/logo-daem.jpg'),
  ]);

  const year = report.year || 2026;
  const nextYear = year + 1;
  const courseLabel = resolveCourseDisplay(report);
  const subjectLabel = resolveSubjectDisplay(report, subjectNameOverride);
  const establishment = report.establishmentName.trim() || 'Liceo Bicentenario Araucanía';
  const dateLine =
    report.placeAndDate.trim() || `Villarrica, 22 de diciembre de ${year}`;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 215.9mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 279.4mm
  const marginX = 18;
  const contentWidth = pageWidth - marginX * 2;
  const topStartY = 30;

  // ==========================
  // PÁGINA 1
  // ==========================
  let y = 26;
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text('ANÁLISIS DE IMPLEMENTACIÓN CURRICULAR', pageWidth / 2, y, {
    align: 'center',
  });
  y += 5.2;
  doc.text(`Y LOGRO DE APRENDIZAJES ${year}`, pageWidth / 2, y, {
    align: 'center',
  });
  y += 5.5;
  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  doc.text(
    'Establecimientos educacionales municipales de Villarrica',
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 12;

  // I. Identificación
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text('I.       Identificación', marginX + 3, y);
  y += 2.5;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, top: topStartY, bottom: 20 },
    body: [
      ['Establecimiento', establishment],
      ['Docente', report.teacherName.trim()],
      ['Equipo de apoyo', report.supportTeam.trim()],
      ['Curso', courseLabel],
      ['Asignatura', subjectLabel],
      [
        'N° de estudiantes matriculados /\nconsiderados',
        report.studentsEnrolled.trim(),
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'times',
      fontSize: 10,
      cellPadding: { top: 2.1, right: 2.5, bottom: 2.1, left: 2.5 },
      lineColor: BORDER_BLACK_RGB,
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      valign: 'middle',
    },
    columnStyles: {
      0: {
        cellWidth: contentWidth * 0.43,
        fontStyle: 'bold',
        fillColor: SAGE_GREEN_RGB,
      },
      1: {
        cellWidth: contentWidth * 0.57,
        fillColor: [255, 255, 255],
      },
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;

  // II. Implementación curricular {year}
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text(`II.     Implementación curricular ${year}`, marginX + 3, y);
  y += 6;
  doc.text('A.1. Cobertura curricular', marginX, y);
  y += 2.5;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, top: topStartY, bottom: 20 },
    head: [['Indicador', 'N° OA']],
    body: [
      ['Total de OA del currículum vigente aplicable', String(report.totalOas || '')],
      ['OA abordados', String(report.oaAbordados || '')],
      ['OA no abordados', String(report.oaNoAbordados || '')],
    ],
    theme: 'grid',
    styles: {
      font: 'times',
      fontSize: 10,
      cellPadding: { top: 2.2, right: 2.5, bottom: 2.2, left: 2.5 },
      lineColor: BORDER_BLACK_RGB,
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      valign: 'middle',
    },
    headStyles: {
      fillColor: SAGE_GREEN_RGB,
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: contentWidth * 0.78 },
      1: { cellWidth: contentWidth * 0.22, halign: 'center' },
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;

  // A.2. Implementación de Objetivos de Aprendizaje Actitudinales y Transversales
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text(
    'A.2. Implementación de Objetivos de Aprendizaje Actitudinales y Transversales',
    marginX,
    y
  );
  y += 4.8;

  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  const a2Intro = `Identifique los objetivos actitudinales, transversales o genéricos, según corresponda al nivel y modalidad educativa, abordados durante ${year} y aquellos que requieren fortalecimiento durante ${nextYear}, considerando las evidencias de aprendizaje del curso.`;
  const a2IntroLines = doc.splitTextToSize(a2Intro, contentWidth);
  doc.text(a2IntroLines, marginX, y);
  y += a2IntroLines.length * 4.4 + 2;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, top: topStartY, bottom: 20 },
    head: [
      [
        'Aspecto',
        'Código (cuando corresponda) y transcripción del objetivo o\nactitud',
      ],
    ],
    body: [
      [
        `Objetivos actitudinales, transversales o genéricos abordados durante ${year}`,
        report.attitudinalAddressedText.trim() || ' ',
      ],
      [
        `Objetivos actitudinales, transversales o genéricos que requieren fortalecimiento durante ${nextYear}`,
        report.attitudinalStrengthenText.trim() || ' ',
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'times',
      fontSize: 9.5,
      cellPadding: { top: 2.3, right: 2.5, bottom: 2.3, left: 2.5 },
      lineColor: BORDER_BLACK_RGB,
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      valign: 'top',
    },
    headStyles: {
      fillColor: SAGE_GREEN_RGB,
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
    },
    columnStyles: {
      0: { cellWidth: contentWidth * 0.34 },
      1: { cellWidth: contentWidth * 0.66, minCellHeight: 17 },
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 3.8;
  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  const a2Footnote1 =
    'Según corresponda: Educación Parvularia (OAT); 1º básico a 2° medio (objetivos actitudinales y OAT); 3º y 4º medio (actitudes asociadas a las Habilidades para el Siglo XXI); formación diferenciada TP (OA genéricos).';
  const f1Lines = doc.splitTextToSize(a2Footnote1, contentWidth);
  doc.text(f1Lines, marginX, y);
  y += f1Lines.length * 3.8 + 0.5;
  doc.text('Nota: No contabilizar nuevamente estos objetivos en las tablas A.1 y B.', marginX, y);

  // ==========================
  // PÁGINA 2
  // ==========================
  doc.addPage();
  y = 32;

  drawHighlightedSectionTitle(
    doc,
    'B. Análisis del logro de los Objetivos de Aprendizaje:',
    marginX,
    y
  );
  y += 4.8;

  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  const bIntro = `Registre en la tabla el número de Objetivos de Aprendizaje (OA) abordados durante el año escolar ${year} que corresponde a cada categoría de logro, de acuerdo con los criterios establecidos en el Anexo y las evidencias de aprendizaje del curso. Cada OA debe contabilizarse una sola vez. La suma de las cuatro categorías debe coincidir con el número total de OA abordados, registrado en el apartado de cobertura curricular.`;
  const bIntroLines = doc.splitTextToSize(bIntro, contentWidth);
  doc.text(bIntroLines, marginX, y);
  y += bIntroLines.length * 4.4 + 2.5;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, top: topStartY, bottom: 20 },
    head: [[`Nivel de logro de los OA abordados durante ${year}`, 'N° OA']],
    body: [
      ['OA Logrados', String(report.oaLogrados || '')],
      ['OA Parcialmente logrados', String(report.oaParcialmenteLogrados || '')],
      ['OA no logrados', String(report.oaNoLogrados || '')],
      ['Sin evidencia suficiente', String(report.sinEvidenciaSuficiente || '')],
    ],
    theme: 'grid',
    styles: {
      font: 'times',
      fontSize: 10,
      cellPadding: { top: 2.2, right: 2.5, bottom: 2.2, left: 2.5 },
      lineColor: BORDER_BLACK_RGB,
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      valign: 'middle',
    },
    headStyles: {
      fillColor: SAGE_GREEN_RGB,
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: contentWidth * 0.78 },
      1: { cellWidth: contentWidth * 0.22, halign: 'center' },
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

  drawHighlightedSectionTitle(
    doc,
    'C. Identificación y descripción de los OA pendientes:',
    marginX,
    y
  );
  y += 4.8;

  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  const cIntro = `Identifique el código y describa brevemente los OA de cada categoría que requieren ser abordados, fortalecidos o evaluados durante ${nextYear}.`;
  const cIntroLines = doc.splitTextToSize(cIntro, contentWidth);
  doc.text(cIntroLines, marginX, y);
  y += cIntroLines.length * 4.4 + 2.5;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, top: topStartY, bottom: 20 },
    head: [['Categoría', 'Código y transcripción de los OA']],
    body: [
      ['OA no abordados', report.oaNoAbordadosDesc.trim() || ' '],
      [
        'OA parcialmente logrados',
        report.oaParcialmenteLogradosDesc.trim() || ' ',
      ],
      ['OA no logrados', report.oaNoLogradosDesc.trim() || ' '],
      [
        'OA sin evidencia suficiente para\ndeterminar su logro',
        report.oaSinEvidenciaDesc.trim() || ' ',
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'times',
      fontSize: 9.5,
      cellPadding: { top: 2.4, right: 2.5, bottom: 2.4, left: 2.5 },
      lineColor: BORDER_BLACK_RGB,
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      valign: 'top',
    },
    headStyles: {
      fillColor: SAGE_GREEN_RGB,
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: contentWidth * 0.36, valign: 'middle' },
      1: { cellWidth: contentWidth * 0.64, minCellHeight: 15 },
    },
  });

  // ==========================
  // PÁGINA 3
  // ==========================
  doc.addPage();
  y = 32;

  drawHighlightedSectionTitle(
    doc,
    `D. Análisis y proyección pedagógica ${nextYear}:`,
    marginX,
    y
  );
  y += 2.5;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, top: topStartY, bottom: 20 },
    head: [['Preguntas orientadoras', 'Descripción']],
    body: [
      [
        '¿Qué factores incidieron en la cobertura curricular y el logro de los aprendizajes?',
        report.factoresIncidieron.trim() || ' ',
      ],
      [
        `¿Qué estrategias pedagógicas implementará durante ${nextYear} para abordar los aprendizajes pendientes, resguardando la progresión curricular?`,
        report.estrategiasPendientes.trim() || ' ',
      ],
      [
        '¿Cómo monitoreará los avances en estos aprendizajes?',
        report.monitoreoAvances.trim() || ' ',
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'times',
      fontSize: 9.5,
      cellPadding: { top: 2.6, right: 2.8, bottom: 2.6, left: 2.8 },
      lineColor: BORDER_BLACK_RGB,
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      valign: 'top',
    },
    headStyles: {
      fillColor: SAGE_GREEN_RGB,
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: contentWidth * 0.35 },
      1: { cellWidth: contentWidth * 0.65, minCellHeight: 21 },
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 18;
  if (y > pageHeight - 75) {
    doc.addPage();
    y = 36;
  }

  // Cuadro de Firmas exacto (6 filas)
  const sigMarginX = marginX + 18;
  const sigWidth = pageWidth - sigMarginX * 2;
  autoTable(doc, {
    startY: y,
    margin: { left: sigMarginX, right: sigMarginX, top: topStartY, bottom: 24 },
    body: [
      [
        {
          content: 'Nombre del docente',
          styles: { fontStyle: 'bold', halign: 'center' },
        },
        {
          content: 'Firma',
          styles: { fontStyle: 'bold', halign: 'center' },
        },
      ],
      [
        {
          content: report.teacherName.trim() || ' ',
          styles: { halign: 'center', minCellHeight: 7.5 },
        },
        { content: ' ', styles: { minCellHeight: 7.5 } },
      ],
      [
        {
          content: 'Nombre de la educadora/or diferencial',
          styles: { fontStyle: 'bold', halign: 'center' },
        },
        {
          content: 'Firma',
          styles: { fontStyle: 'bold', halign: 'center' },
        },
      ],
      [
        {
          content: report.educadoraDiferencialName.trim() || ' ',
          styles: { halign: 'center', minCellHeight: 7.5 },
        },
        { content: ' ', styles: { minCellHeight: 7.5 } },
      ],
      [
        {
          content: 'V°B° Director/a',
          styles: { fontStyle: 'bold', halign: 'center' },
        },
        {
          content: 'Firma',
          styles: { fontStyle: 'bold', halign: 'center' },
        },
      ],
      [
        {
          content: report.directorName.trim() || ' ',
          styles: { halign: 'center', minCellHeight: 11 },
        },
        { content: ' ', styles: { minCellHeight: 11 } },
      ],
    ] as never[],
    theme: 'grid',
    styles: {
      font: 'times',
      fontSize: 9.5,
      cellPadding: { top: 1.6, right: 2.5, bottom: 1.6, left: 2.5 },
      lineColor: BORDER_BLACK_RGB,
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      valign: 'middle',
    },
    columnStyles: {
      0: { cellWidth: sigWidth * 0.7 },
      1: { cellWidth: sigWidth * 0.3 },
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 14;
  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  doc.text(dateLine, pageWidth - marginX, y, { align: 'right' });

  // ==========================
  // PÁGINA 4: ANEXO
  // ==========================
  doc.addPage();
  y = 34;

  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.text('ANEXO:', marginX, y);
  y += 14;
  doc.text('Criterios para determinar el nivel de logro:', marginX, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, top: topStartY, bottom: 20 },
    head: [['Categoría', 'Criterio']],
    body: DAEM_ANEXO_CRITERIA,
    theme: 'grid',
    styles: {
      font: 'times',
      fontSize: 9.5,
      cellPadding: { top: 2.2, right: 2.5, bottom: 2.2, left: 2.5 },
      lineColor: BORDER_BLACK_RGB,
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      valign: 'middle',
    },
    headStyles: {
      fillColor: SAGE_GREEN_RGB,
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: contentWidth * 0.19, fontStyle: 'bold' },
      1: { cellWidth: contentWidth * 0.81 },
    },
  });

  // Stamp EXACT running header logos & footer on every single page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    if (logoVillarrica) {
      doc.addImage(logoVillarrica.dataUrl, 'JPEG', 14, 7, 21, 16.4);
    }
    if (logoDaem) {
      doc.addImage(logoDaem.dataUrl, 'JPEG', pageWidth - 14 - 46, 8, 46, 10.2);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      'DAEM VILLARRICA  |  UNIDAD TÉCNICO-PEDAGÓGICA COMUNAL',
      pageWidth * 0.49,
      pageHeight - 13,
      { align: 'center' }
    );
    doc.text(String(p), pageWidth - 24, pageHeight - 13, { align: 'right' });
  }

  const fileCourse = sanitizeFileSegment(courseLabel);
  const fileSubject = sanitizeFileSegment(subjectLabel);
  doc.save(`Analisis_Implementacion_Curricular_${year}_${fileCourse}_${fileSubject}.pdf`);
}

export async function exportCurricularAnalysisDocx(
  report: CurricularAnalysisReport,
  subjectNameOverride?: string
): Promise<void> {
  const [logoVillarrica, logoDaem] = await Promise.all([
    fetchImageAsset('/logo-villarrica.jpg'),
    fetchImageAsset('/logo-daem.jpg'),
  ]);

  const year = report.year || 2026;
  const nextYear = year + 1;
  const courseLabel = resolveCourseDisplay(report);
  const subjectLabel = resolveSubjectDisplay(report, subjectNameOverride);
  const establishment = report.establishmentName.trim() || 'Liceo Bicentenario Araucanía';
  const dateLine =
    report.placeAndDate.trim() || `Villarrica, 22 de diciembre de ${year}`;

  const solidBorder = {
    top: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
    left: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
    right: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  };
  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  };

  const sageFill = { fill: 'E2EFDA', type: ShadingType.CLEAR, color: 'auto' };

  const makeParagraphs = (
    text: string,
    opts?: { bold?: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; highlight?: string }
  ): Paragraph[] => {
    const lines = (text || ' ').split('\n');
    return lines.map(
      (line) =>
        new Paragraph({
          alignment: opts?.align ?? AlignmentType.LEFT,
          spacing: { before: 30, after: 30 },
          children: [
            new TextRun({
              text: line || ' ',
              bold: opts?.bold,
              size: opts?.size ?? 20,
              font: 'Times New Roman',
              highlight: opts?.highlight as 'yellow' | undefined,
            }),
          ],
        })
    );
  };

  const headerLogoTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 40, type: WidthType.PERCENTAGE },
            borders: noBorder,
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: logoVillarrica
                  ? [
                      new ImageRun({
                        data: logoVillarrica.uint8,
                        transformation: { width: 78, height: 61 },
                        type: 'jpg',
                      }),
                    ]
                  : [new TextRun({ text: 'Ilustre Municipalidad de Villarrica', bold: true, size: 18 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 60, type: WidthType.PERCENTAGE },
            borders: noBorder,
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: logoDaem
                  ? [
                      new ImageRun({
                        data: logoDaem.uint8,
                        transformation: { width: 170, height: 38 },
                        type: 'jpg',
                      }),
                    ]
                  : [new TextRun({ text: 'DAEM Villarrica', bold: true, size: 18 })],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const makeTwoColTable = (
    rows: {
      col1: string;
      col2: string;
      isHeader?: boolean;
      shadeCol1?: boolean;
      col1Bold?: boolean;
      col1WidthPct: number;
      minHeightTwip?: number;
      col2Center?: boolean;
      col1Center?: boolean;
    }[]
  ) =>
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: rows.map(
        (r) =>
          new TableRow({
            height: r.minHeightTwip
              ? { value: r.minHeightTwip, rule: HeightRule.ATLEAST }
              : undefined,
            children: [
              new TableCell({
                width: { size: r.col1WidthPct, type: WidthType.PERCENTAGE },
                borders: solidBorder,
                shading: r.isHeader || r.shadeCol1 ? sageFill : undefined,
                verticalAlign: VerticalAlign.CENTER,
                children: makeParagraphs(r.col1, {
                  bold: r.isHeader || r.col1Bold,
                  align: r.isHeader || r.col1Center ? AlignmentType.CENTER : AlignmentType.LEFT,
                }),
              }),
              new TableCell({
                width: { size: 100 - r.col1WidthPct, type: WidthType.PERCENTAGE },
                borders: solidBorder,
                shading: r.isHeader ? sageFill : undefined,
                verticalAlign: VerticalAlign.CENTER,
                children: makeParagraphs(r.col2, {
                  bold: r.isHeader,
                  align: r.isHeader || r.col2Center ? AlignmentType.CENTER : AlignmentType.LEFT,
                }),
              }),
            ],
          })
      ),
    });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1450, right: 1050, bottom: 1100, left: 1050, header: 420, footer: 520 },
          },
        },
        headers: {
          default: new Header({ children: [headerLogoTable] }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'DAEM VILLARRICA  |  UNIDAD TÉCNICO-PEDAGÓGICA COMUNAL          ',
                    size: 18,
                    font: 'Arial',
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 18,
                    font: 'Arial',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `ANÁLISIS DE IMPLEMENTACIÓN CURRICULAR`,
                bold: true,
                size: 24,
                font: 'Times New Roman',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `Y LOGRO DE APRENDIZAJES ${year}`,
                bold: true,
                size: 24,
                font: 'Times New Roman',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: 'Establecimientos educacionales municipales de Villarrica',
                size: 22,
                font: 'Times New Roman',
              }),
            ],
          }),

          new Paragraph({
            spacing: { before: 120, after: 80 },
            children: [
              new TextRun({
                text: 'I.      Identificación',
                bold: true,
                size: 22,
                font: 'Times New Roman',
              }),
            ],
          }),
          makeTwoColTable([
            { col1: 'Establecimiento', col2: establishment, shadeCol1: true, col1Bold: true, col1WidthPct: 43 },
            { col1: 'Docente', col2: report.teacherName.trim(), shadeCol1: true, col1Bold: true, col1WidthPct: 43 },
            { col1: 'Equipo de apoyo', col2: report.supportTeam.trim(), shadeCol1: true, col1Bold: true, col1WidthPct: 43 },
            { col1: 'Curso', col2: courseLabel, shadeCol1: true, col1Bold: true, col1WidthPct: 43 },
            { col1: 'Asignatura', col2: subjectLabel, shadeCol1: true, col1Bold: true, col1WidthPct: 43 },
            { col1: 'N° de estudiantes matriculados / considerados', col2: report.studentsEnrolled.trim(), shadeCol1: true, col1Bold: true, col1WidthPct: 43 },
          ]),

          new Paragraph({
            spacing: { before: 220, after: 100 },
            children: [
              new TextRun({
                text: `II.     Implementación curricular ${year}`,
                bold: true,
                size: 22,
                font: 'Times New Roman',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: 'A.1. Cobertura curricular',
                bold: true,
                size: 22,
                font: 'Times New Roman',
              }),
            ],
          }),
          makeTwoColTable([
            { col1: 'Indicador', col2: 'N° OA', isHeader: true, col1WidthPct: 78 },
            { col1: 'Total de OA del currículum vigente aplicable', col2: String(report.totalOas || ''), col1WidthPct: 78, col2Center: true },
            { col1: 'OA abordados', col2: String(report.oaAbordados || ''), col1WidthPct: 78, col2Center: true },
            { col1: 'OA no abordados', col2: String(report.oaNoAbordados || ''), col1WidthPct: 78, col2Center: true },
          ]),

          new Paragraph({
            spacing: { before: 220, after: 80 },
            children: [
              new TextRun({
                text: 'A.2. Implementación de Objetivos de Aprendizaje Actitudinales y Transversales',
                bold: true,
                size: 22,
                font: 'Times New Roman',
              }),
            ],
          }),
          ...makeParagraphs(
            `Identifique los objetivos actitudinales, transversales o genéricos, según corresponda al nivel y modalidad educativa, abordados durante ${year} y aquellos que requieren fortalecimiento durante ${nextYear}, considerando las evidencias de aprendizaje del curso.`
          ),
          makeTwoColTable([
            {
              col1: 'Aspecto',
              col2: 'Código (cuando corresponda) y transcripción del objetivo o actitud',
              isHeader: true,
              col1WidthPct: 34,
            },
            {
              col1: `Objetivos actitudinales, transversales o genéricos abordados durante ${year}`,
              col2: report.attitudinalAddressedText.trim(),
              col1WidthPct: 34,
              minHeightTwip: 900,
            },
            {
              col1: `Objetivos actitudinales, transversales o genéricos que requieren fortalecimiento durante ${nextYear}`,
              col2: report.attitudinalStrengthenText.trim(),
              col1WidthPct: 34,
              minHeightTwip: 900,
            },
          ]),
          new Paragraph({
            spacing: { before: 80 },
            children: [
              new TextRun({
                text: 'Según corresponda: Educación Parvularia (OAT); 1º básico a 2° medio (objetivos actitudinales y OAT); 3º y 4º medio (actitudes asociadas a las Habilidades para el Siglo XXI); formación diferenciada TP (OA genéricos).',
                size: 17,
                font: 'Times New Roman',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: 'Nota: No contabilizar nuevamente estos objetivos en las tablas A.1 y B.',
                size: 17,
                font: 'Times New Roman',
              }),
            ],
          }),

          // PAGE 2
          new Paragraph({ children: [new PageBreak()] }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: 'B. Análisis del logro de los Objetivos de Aprendizaje:',
                bold: true,
                size: 22,
                font: 'Times New Roman',
                highlight: 'yellow',
              }),
            ],
          }),
          ...makeParagraphs(
            `Registre en la tabla el número de Objetivos de Aprendizaje (OA) abordados durante el año escolar ${year} que corresponde a cada categoría de logro, de acuerdo con los criterios establecidos en el Anexo y las evidencias de aprendizaje del curso. Cada OA debe contabilizarse una sola vez. La suma de las cuatro categorías debe coincidir con el número total de OA abordados, registrado en el apartado de cobertura curricular.`
          ),
          makeTwoColTable([
            { col1: `Nivel de logro de los OA abordados durante ${year}`, col2: 'N° OA', isHeader: true, col1WidthPct: 78 },
            { col1: 'OA Logrados', col2: String(report.oaLogrados || ''), col1WidthPct: 78, col2Center: true },
            { col1: 'OA Parcialmente logrados', col2: String(report.oaParcialmenteLogrados || ''), col1WidthPct: 78, col2Center: true },
            { col1: 'OA no logrados', col2: String(report.oaNoLogrados || ''), col1WidthPct: 78, col2Center: true },
            { col1: 'Sin evidencia suficiente', col2: String(report.sinEvidenciaSuficiente || ''), col1WidthPct: 78, col2Center: true },
          ]),

          new Paragraph({
            spacing: { before: 240, after: 80 },
            children: [
              new TextRun({
                text: 'C. Identificación y descripción de los OA pendientes:',
                bold: true,
                size: 22,
                font: 'Times New Roman',
                highlight: 'yellow',
              }),
            ],
          }),
          ...makeParagraphs(
            `Identifique el código y describa brevemente los OA de cada categoría que requieren ser abordados, fortalecidos o evaluados durante ${nextYear}.`
          ),
          makeTwoColTable([
            { col1: 'Categoría', col2: 'Código y transcripción de los OA', isHeader: true, col1WidthPct: 36 },
            { col1: 'OA no abordados', col2: report.oaNoAbordadosDesc.trim(), col1WidthPct: 36, minHeightTwip: 850 },
            { col1: 'OA parcialmente logrados', col2: report.oaParcialmenteLogradosDesc.trim(), col1WidthPct: 36, minHeightTwip: 850 },
            { col1: 'OA no logrados', col2: report.oaNoLogradosDesc.trim(), col1WidthPct: 36, minHeightTwip: 850 },
            { col1: 'OA sin evidencia suficiente para determinar su logro', col2: report.oaSinEvidenciaDesc.trim(), col1WidthPct: 36, minHeightTwip: 850 },
          ]),

          // PAGE 3
          new Paragraph({ children: [new PageBreak()] }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: `D. Análisis y proyección pedagógica ${nextYear}:`,
                bold: true,
                size: 22,
                font: 'Times New Roman',
                highlight: 'yellow',
              }),
            ],
          }),
          makeTwoColTable([
            { col1: 'Preguntas orientadoras', col2: 'Descripción', isHeader: true, col1WidthPct: 35 },
            { col1: '¿Qué factores incidieron en la cobertura curricular y el logro de los aprendizajes?', col2: report.factoresIncidieron.trim(), col1WidthPct: 35, minHeightTwip: 1200 },
            { col1: `¿Qué estrategias pedagógicas implementará durante ${nextYear} para abordar los aprendizajes pendientes, resguardando la progresión curricular?`, col2: report.estrategiasPendientes.trim(), col1WidthPct: 35, minHeightTwip: 1400 },
            { col1: '¿Cómo monitoreará los avances en estos aprendizajes?', col2: report.monitoreoAvances.trim(), col1WidthPct: 35, minHeightTwip: 1200 },
          ]),

          new Paragraph({ spacing: { before: 320, after: 80 }, children: [] }),
          makeTwoColTable([
            { col1: 'Nombre del docente', col2: 'Firma', col1Bold: true, col1Center: true, col2Center: true, col1WidthPct: 70 },
            { col1: report.teacherName.trim(), col2: ' ', col1Center: true, col2Center: true, col1WidthPct: 70, minHeightTwip: 420 },
            { col1: 'Nombre de la educadora/or diferencial', col2: 'Firma', col1Bold: true, col1Center: true, col2Center: true, col1WidthPct: 70 },
            { col1: report.educadoraDiferencialName.trim(), col2: ' ', col1Center: true, col2Center: true, col1WidthPct: 70, minHeightTwip: 420 },
            { col1: 'V°B° Director/a', col2: 'Firma', col1Bold: true, col1Center: true, col2Center: true, col1WidthPct: 70 },
            { col1: report.directorName.trim(), col2: ' ', col1Center: true, col2Center: true, col1WidthPct: 70, minHeightTwip: 560 },
          ]),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 240 },
            children: [
              new TextRun({
                text: dateLine,
                size: 21,
                font: 'Times New Roman',
              }),
            ],
          }),

          // PAGE 4
          new Paragraph({ children: [new PageBreak()] }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: 'ANEXO:',
                bold: true,
                size: 21,
                font: 'Times New Roman',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: 'Criterios para determinar el nivel de logro:',
                bold: true,
                size: 21,
                font: 'Times New Roman',
              }),
            ],
          }),
          makeTwoColTable([
            { col1: 'Categoría', col2: 'Criterio', isHeader: true, col1WidthPct: 22 },
            ...DAEM_ANEXO_CRITERIA.map(([cat, crit]) => ({
              col1: cat,
              col2: crit,
              col1Bold: true,
              col1WidthPct: 22,
            })),
          ]),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileCourse = sanitizeFileSegment(courseLabel);
  const fileSubject = sanitizeFileSegment(subjectLabel);
  triggerDownload(
    blob,
    `Analisis_Implementacion_Curricular_${year}_${fileCourse}_${fileSubject}.docx`
  );
}
