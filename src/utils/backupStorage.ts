import {
  AnnualPlanState,
  CurricularAnalysisReport,
  CurricularTeacherEntry,
  GradeLevelId,
  PlanningTemplateModel,
  SubjectId,
  SubjectModificationOverride,
} from '../types/planning';
import { LocalNodePreset } from './localThinkingNodes';

export const APP_STORAGE_KEYS = {
  plans: 'lba_planificador_v3',
  authorities: 'lba_authorities_v1',
  curricularReports: 'lba_curricular_analysis_v3',
  curricularLegacy: 'lba_curricular_analysis_v2',
  curricularTeachers: 'lba_curricular_teachers_v1',
  subjectOverrides: 'lba_curricular_subject_overrides_v1',
  templates: 'lba_templates_v1',
  localNodePresets: 'lba_local_node_presets_v1',
} as const;

export interface CurricularContextSelectionLite {
  gradeLevel: GradeLevelId;
  subjectId: SubjectId;
  differentiatedOptionId?: string;
}

export interface CurricularStoreLite {
  activeSelectionByYear: Record<number, CurricularContextSelectionLite>;
  reportsByContext: Record<string, CurricularAnalysisReport>;
}

export interface FullBackupData {
  plansStore: {
    activeKey: string;
    plans: Record<string, AnnualPlanState>;
  };
  authorities: {
    directorName: string;
    utpHeadName: string;
  };
  curricularStore: CurricularStoreLite;
  curricularTeachers: CurricularTeacherEntry[];
  subjectOverrides: Record<string, SubjectModificationOverride>;
  templates: {
    activeTemplateId: string;
    customTemplates: PlanningTemplateModel[];
  };
  localNodePresets: LocalNodePreset[];
}

export interface BackupCounts {
  plans: number;
  curricularReports: number;
  teachers: number;
  subjectOverrides: number;
  customTemplates: number;
  localNodePresets: number;
}

export interface FullBackupPayload {
  schema: 'lba-planificador-backup';
  version: 1;
  exportedAt: string;
  counts: BackupCounts;
  data: FullBackupData;
}

export interface SafeStorageResult {
  ok: boolean;
  quotaExceeded?: boolean;
  error?: string;
}

export function safeSetLocalStorage(key: string, value: string): SafeStorageResult {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ok: false, error: 'El almacenamiento local no está disponible.' };
  }
  try {
    window.localStorage.setItem(key, value);
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22 ||
        err.code === 1014);
    return {
      ok: false,
      quotaExceeded: isQuota,
      error: isQuota
        ? 'Se agotó el espacio de almacenamiento del navegador. Descarga un respaldo JSON y elimina modelos antiguos si no los necesitas.'
        : 'No se pudo guardar localmente en este navegador.',
    };
  }
}

export function estimateLocalStorageBytes(): number {
  if (typeof window === 'undefined' || !window.localStorage) return 0;
  let total = 0;
  for (const key of Object.values(APP_STORAGE_KEYS)) {
    const val = window.localStorage.getItem(key);
    if (val) {
      total += (key.length + val.length) * 2;
    }
  }
  return total;
}

export function formatBytesCompact(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function computeBackupCounts(data: FullBackupData): BackupCounts {
  return {
    plans: Object.keys(data.plansStore.plans ?? {}).length,
    curricularReports: Object.keys(data.curricularStore.reportsByContext ?? {}).length,
    teachers: Array.isArray(data.curricularTeachers) ? data.curricularTeachers.length : 0,
    subjectOverrides: Object.keys(data.subjectOverrides ?? {}).length,
    customTemplates: Array.isArray(data.templates.customTemplates)
      ? data.templates.customTemplates.length
      : 0,
    localNodePresets: Array.isArray(data.localNodePresets)
      ? data.localNodePresets.filter((p) => !p.isBuiltin).length
      : 0,
  };
}

export function buildFullBackupPayload(data: FullBackupData): FullBackupPayload {
  const customOnlyPresets = (data.localNodePresets ?? []).filter((p) => !p.isBuiltin);
  const cleanData: FullBackupData = {
    ...data,
    localNodePresets: customOnlyPresets,
  };
  return {
    schema: 'lba-planificador-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    counts: computeBackupCounts(cleanData),
    data: cleanData,
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export type BackupParseResult =
  | { ok: true; payload: FullBackupPayload }
  | { ok: false; error: string };

export function parseAndValidateBackup(rawJson: string): BackupParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: 'El archivo no contiene un formato JSON válido.',
    };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Estructura de respaldo inválida.' };
  }

  if (parsed.schema !== 'lba-planificador-backup' || parsed.version !== 1) {
    return {
      ok: false,
      error: 'Este archivo no corresponde a un respaldo compatible del Planificador LBA.',
    };
  }

  const data = parsed.data;
  if (!isPlainObject(data)) {
    return { ok: false, error: 'El respaldo no contiene datos restaurables.' };
  }

  const plansStore = data.plansStore;
  if (!isPlainObject(plansStore) || !isPlainObject(plansStore.plans)) {
    return { ok: false, error: 'El respaldo no incluye una colección válida de planificaciones.' };
  }

  const curricularStore = data.curricularStore;
  if (!isPlainObject(curricularStore) || !isPlainObject(curricularStore.reportsByContext)) {
    return {
      ok: false,
      error: 'El respaldo no incluye una colección válida de fichas de Análisis Curricular.',
    };
  }

  const authorities = isPlainObject(data.authorities) ? data.authorities : {};
  const templates = isPlainObject(data.templates) ? data.templates : {};
  const teachers = Array.isArray(data.curricularTeachers)
    ? (data.curricularTeachers as CurricularTeacherEntry[])
    : [];
  const subjectOverrides = isPlainObject(data.subjectOverrides)
    ? (data.subjectOverrides as Record<string, SubjectModificationOverride>)
    : {};
  const customTemplates = Array.isArray(templates.customTemplates)
    ? (templates.customTemplates as PlanningTemplateModel[])
    : [];
  const localNodePresets = Array.isArray(data.localNodePresets)
    ? (data.localNodePresets as LocalNodePreset[]).filter((p) => p && !p.isBuiltin)
    : [];

  const normalizedData: FullBackupData = {
    plansStore: {
      activeKey: typeof plansStore.activeKey === 'string' ? plansStore.activeKey : '',
      plans: plansStore.plans as Record<string, AnnualPlanState>,
    },
    authorities: {
      directorName: typeof authorities.directorName === 'string' ? authorities.directorName : '',
      utpHeadName: typeof authorities.utpHeadName === 'string' ? authorities.utpHeadName : '',
    },
    curricularStore: {
      activeSelectionByYear: isPlainObject(curricularStore.activeSelectionByYear)
        ? (curricularStore.activeSelectionByYear as Record<number, CurricularContextSelectionLite>)
        : {},
      reportsByContext: curricularStore.reportsByContext as Record<
        string,
        CurricularAnalysisReport
      >,
    },
    curricularTeachers: teachers,
    subjectOverrides,
    templates: {
      activeTemplateId:
        typeof templates.activeTemplateId === 'string'
          ? templates.activeTemplateId
          : 'default-lba',
      customTemplates,
    },
    localNodePresets,
  };

  return {
    ok: true,
    payload: {
      schema: 'lba-planificador-backup',
      version: 1,
      exportedAt:
        typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      counts: computeBackupCounts(normalizedData),
      data: normalizedData,
    },
  };
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of current) {
    if (item?.id) map.set(item.id, item);
  }
  for (const item of incoming) {
    if (item?.id) map.set(item.id, item);
  }
  return Array.from(map.values());
}

export function mergeBackupData(
  current: FullBackupData,
  incoming: FullBackupData
): FullBackupData {
  return {
    plansStore: {
      activeKey: current.plansStore.activeKey || incoming.plansStore.activeKey,
      plans: {
        ...current.plansStore.plans,
        ...incoming.plansStore.plans,
      },
    },
    authorities: {
      directorName: incoming.authorities.directorName.trim() || current.authorities.directorName,
      utpHeadName: incoming.authorities.utpHeadName.trim() || current.authorities.utpHeadName,
    },
    curricularStore: {
      activeSelectionByYear: {
        ...current.curricularStore.activeSelectionByYear,
        ...incoming.curricularStore.activeSelectionByYear,
      },
      reportsByContext: {
        ...current.curricularStore.reportsByContext,
        ...incoming.curricularStore.reportsByContext,
      },
    },
    curricularTeachers: mergeById(current.curricularTeachers, incoming.curricularTeachers),
    subjectOverrides: {
      ...current.subjectOverrides,
      ...incoming.subjectOverrides,
    },
    templates: {
      activeTemplateId: current.templates.activeTemplateId || incoming.templates.activeTemplateId,
      customTemplates: mergeById(
        current.templates.customTemplates,
        incoming.templates.customTemplates
      ),
    },
    localNodePresets: mergeById(
      current.localNodePresets.filter((p) => !p.isBuiltin),
      incoming.localNodePresets.filter((p) => !p.isBuiltin)
    ),
  };
}

export function downloadBackupFile(payload: FullBackupPayload): string {
  const datePart = payload.exportedAt.slice(0, 10) || new Date().toISOString().slice(0, 10);
  const filename = `lba-planificador-respaldo-${datePart}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
