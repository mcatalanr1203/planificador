import {
  PlanningColumnConfig,
  PlanningTemplateModel,
} from '../types/planning';
import { INSTITUTION_INFO } from './calendar';

export const DEFAULT_LBA_COLUMNS: PlanningColumnConfig[] = [
  { id: 'col-week', header: 'Semana', mappedField: 'week', visible: true },
  { id: 'col-hours', header: 'Horas', mappedField: 'hours', visible: true },
  {
    id: 'col-oa',
    header: 'Objetivo de Aprendizaje',
    mappedField: 'oa',
    visible: true,
  },
  {
    id: 'col-activities',
    header: 'Actividades Fundamentales',
    mappedField: 'activities',
    visible: true,
  },
  {
    id: 'col-evaluation',
    header: 'Tipo de Evaluación/Instrumento',
    mappedField: 'evaluation',
    visible: true,
  },
];

export const DEFAULT_LBA_TEMPLATE: PlanningTemplateModel = {
  id: 'default-lba',
  name: 'Plantilla Original — Liceo Bicentenario Araucanía',
  isDefault: true,
  institutionName: INSTITUTION_INFO.name,
  department: INSTITUTION_INFO.department,
  email: INSTITUTION_INFO.email,
  documentTitle: 'PLANIFICACIÓN ANUAL {year}',
  logoDataUrl: null,
  columns: DEFAULT_LBA_COLUMNS,
};

export function resolveTemplateTitle(
  template: PlanningTemplateModel,
  year: number
): string {
  const raw = template.documentTitle?.trim() || 'PLANIFICACIÓN ANUAL {year}';
  return raw.replace(/\{year\}|\{año\}|\{AÑO\}/gi, String(year));
}

export function getEffectiveTemplate(
  template?: PlanningTemplateModel | null
): PlanningTemplateModel {
  if (!template) return DEFAULT_LBA_TEMPLATE;
  return {
    ...DEFAULT_LBA_TEMPLATE,
    ...template,
    columns:
      template.columns && template.columns.length > 0
        ? template.columns
        : DEFAULT_LBA_COLUMNS,
  };
}

// Convert any logo source (URL or SVG/WebP/PNG/JPEG DataURL) to PNG DataURL + bytes for Word/PDF exports
export async function loadResolvedLogoForExport(
  logoDataUrl?: string | null
): Promise<{
  dataUrl: string | null;
  bytes: Uint8Array | null;
  pdfFormat: 'PNG' | 'JPEG';
  docxType: 'png' | 'jpg';
}> {
  const src = logoDataUrl || INSTITUTION_INFO.logoPath;
  try {
    const res = await fetch(src);
    if (!res.ok) {
      return { dataUrl: null, bytes: null, pdfFormat: 'JPEG', docxType: 'jpg' };
    }
    const blob = await res.blob();
    const mime = blob.type.toLowerCase();

    // Fast path for clean JPEG/PNG
    if (mime.includes('jpeg') || mime.includes('jpg')) {
      const buf = new Uint8Array(await blob.arrayBuffer());
      const dataUrl = await blobToDataUrl(blob);
      return { dataUrl, bytes: buf, pdfFormat: 'JPEG', docxType: 'jpg' };
    }
    if (mime.includes('png')) {
      const buf = new Uint8Array(await blob.arrayBuffer());
      const dataUrl = await blobToDataUrl(blob);
      return { dataUrl, bytes: buf, pdfFormat: 'PNG', docxType: 'png' };
    }

    // Fallback for SVG / WebP / GIF -> rasterize to PNG via canvas
    const objectUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(120, Math.min(480, img.naturalWidth || 240));
      canvas.height = Math.max(120, Math.min(480, img.naturalHeight || 240));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return { dataUrl: null, bytes: null, pdfFormat: 'PNG', docxType: 'png' };
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngDataUrl = canvas.toDataURL('image/png');
      const pngBlob = await (await fetch(pngDataUrl)).blob();
      const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
      return { dataUrl: pngDataUrl, bytes: pngBytes, pdfFormat: 'PNG', docxType: 'png' };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return { dataUrl: null, bytes: null, pdfFormat: 'JPEG', docxType: 'jpg' };
  }
}

function blobToDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

// Lightweight browser-native ZIP entry reader for .docx files (uses DecompressionStream('deflate-raw'))
async function readZipEntries(
  buffer: ArrayBuffer
): Promise<Map<string, Uint8Array>> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const result = new Map<string, Uint8Array>();

  // Locate End of Central Directory (PK\x05\x06)
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) return result;

  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let ptr = cdOffset;

  for (let idx = 0; idx < totalEntries && ptr + 46 <= bytes.length; idx++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const compressionMethod = view.getUint16(ptr + 10, true);
    const compressedSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);

    const fileName = new TextDecoder().decode(
      bytes.slice(ptr + 46, ptr + 46 + nameLen)
    );
    ptr += 46 + nameLen + extraLen + commentLen;

    // Only inspect XML in word/ and embedded media images
    if (
      fileName !== 'word/document.xml' &&
      !fileName.startsWith('word/header') &&
      !fileName.startsWith('word/media/')
    ) {
      continue;
    }

    if (localHeaderOffset + 30 > bytes.length) continue;
    const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compressedSlice = bytes.slice(dataStart, dataStart + compressedSize);

    if (compressionMethod === 0) {
      result.set(fileName, compressedSlice);
    } else if (
      compressionMethod === 8 &&
      typeof DecompressionStream !== 'undefined'
    ) {
      try {
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        await writer.write(compressedSlice);
        await writer.close();
        const decompressed = await new Response(ds.readable).arrayBuffer();
        result.set(fileName, new Uint8Array(decompressed));
      } catch {
        // Ignore individual entry decompression failure
      }
    }
  }

  return result;
}

export interface ParsedPlanningUpload {
  institutionName?: string;
  department?: string;
  email?: string;
  documentTitle?: string;
  detectedColumns: string[];
  logoDataUrl?: string | null;
  previewText: string;
}

export async function parseUploadedPlanningFile(
  file: File
): Promise<ParsedPlanningUpload> {
  const nameLower = file.name.toLowerCase();

  if (nameLower.endsWith('.docx')) {
    const buffer = await file.arrayBuffer();
    const entries = await readZipEntries(buffer);
    const docXmlBytes = entries.get('word/document.xml');
    let previewLines: string[] = [];
    const detectedColumns: string[] = [];

    if (docXmlBytes) {
      const xml = new TextDecoder().decode(docXmlBytes);
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xml, 'application/xml');

      // Extract paragraphs
      const paragraphs = Array.from(xmlDoc.getElementsByTagName('w:p'));
      for (const p of paragraphs.slice(0, 30)) {
        const texts = Array.from(p.getElementsByTagName('w:t')).map(
          (t) => t.textContent ?? ''
        );
        const line = texts.join('').trim();
        if (line) previewLines.push(line);
      }

      // Extract first non-trivial table row headers if any
      const tables = Array.from(xmlDoc.getElementsByTagName('w:tbl'));
      for (const tbl of tables) {
        const rows = Array.from(tbl.getElementsByTagName('w:tr'));
        for (const row of rows.slice(0, 4)) {
          const cells = Array.from(row.getElementsByTagName('w:tc')).map(
            (tc) =>
              Array.from(tc.getElementsByTagName('w:t'))
                .map((t) => t.textContent ?? '')
                .join('')
                .trim()
          );
          const cleanCells = cells.filter(Boolean);
          if (cleanCells.length >= 3 && cleanCells.length <= 8) {
            detectedColumns.push(...cleanCells);
            break;
          }
        }
        if (detectedColumns.length > 0) break;
      }
    }

    // Extract first embedded logo image from word/media/
    let logoDataUrl: string | null = null;
    for (const [path, data] of entries.entries()) {
      if (
        path.startsWith('word/media/') &&
        /\.(png|jpe?g|webp|gif)$/i.test(path)
      ) {
        const ext = path.split('.').pop()?.toLowerCase() ?? 'png';
        const mime =
          ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : `image/${ext}`;
        const blob = new Blob([data.buffer as ArrayBuffer], { type: mime });
        logoDataUrl = await blobToDataUrl(blob);
        break;
      }
    }

    const emailMatch = previewLines
      .join(' ')
      .match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    const titleCandidate =
      previewLines.find((l) => /planificaci/i.test(l)) ??
      file.name.replace(/\.[^.]+$/, '').toUpperCase();

    return {
      institutionName:
        previewLines[0] && previewLines[0].length <= 80
          ? previewLines[0]
          : undefined,
      department:
        previewLines[1] && previewLines[1].length <= 80 && !/@/.test(previewLines[1])
          ? previewLines[1]
          : undefined,
      email: emailMatch ? emailMatch[0] : undefined,
      documentTitle: titleCandidate,
      detectedColumns,
      logoDataUrl,
      previewText:
        previewLines.slice(0, 12).join('\n') ||
        `Documento Word cargado: ${file.name}`,
    };
  }

  // Fallback for TXT / CSV / JSON / PDF metadata inspection
  const rawText = await file.text();
  const printable = rawText
    .replace(/[^\x20-\x7E\u00C0-\u024F\n\r\t]/g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .trim();

  const lines = printable
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2)
    .slice(0, 20);

  return {
    documentTitle: file.name.replace(/\.[^.]+$/, '').toUpperCase(),
    detectedColumns: [],
    logoDataUrl: null,
    previewText: nameLower.endsWith('.pdf')
      ? `Archivo PDF de modelo cargado (${file.name}, ${(file.size / 1024).toFixed(1)} KB). Ajusta los campos institucionales, columnas y logo abajo si deseas personalizar el diseño.`
      : lines.slice(0, 10).join('\n') || `Archivo cargado: ${file.name}`,
  };
}
