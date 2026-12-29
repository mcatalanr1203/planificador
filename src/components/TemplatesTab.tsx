import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  FileUp,
  ImagePlus,
  LayoutTemplate,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  PlanningColumnConfig,
  PlanningColumnField,
  PlanningTemplateModel,
} from '../types/planning';
import { INSTITUTION_INFO } from '../utils/calendar';
import {
  DEFAULT_LBA_COLUMNS,
  DEFAULT_LBA_TEMPLATE,
  parseUploadedPlanningFile,
  resolveTemplateTitle,
} from '../utils/templateUtils';

interface TemplatesTabProps {
  year: number;
  customTemplates: PlanningTemplateModel[];
  activeTemplateId: string;
  onSelectTemplate: (templateId: string) => void;
  onAddAndActivateTemplate: (template: PlanningTemplateModel) => void;
  onUpdateTemplate: (template: PlanningTemplateModel) => void;
  onDeleteTemplate: (templateId: string) => void;
  onNotify?: (message: string, kind: 'success' | 'error' | 'info') => void;
}

const FIELD_LABELS: Record<PlanningColumnField, string> = {
  week: 'Semana / Fechas',
  hours: 'Horas Pedagógicas',
  oa: 'Objetivo de Aprendizaje',
  activities: 'Actividades por Clase',
  evaluation: 'Evaluación / Instrumento',
  custom_1: 'Columna Extra 1 (editable)',
  custom_2: 'Columna Extra 2 (editable)',
};

export const TemplatesTab: React.FC<TemplatesTabProps> = ({
  year,
  customTemplates,
  activeTemplateId,
  onSelectTemplate,
  onAddAndActivateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onNotify,
}) => {
  const docInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [isParsing, setIsParsing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const activeCustomTemplate = useMemo(
    () => customTemplates.find((t) => t.id === activeTemplateId) ?? null,
    [customTemplates, activeTemplateId]
  );

  const isDefaultActive = !activeCustomTemplate;

  const mapUploadedColumns = (detected: string[]): PlanningColumnConfig[] => {
    const base = DEFAULT_LBA_COLUMNS.map((c) => ({ ...c }));
    if (detected.length === 0) return base;

    // Try matching detected headers to core fields; extras become custom_1 / custom_2
    const usedCore = new Set<PlanningColumnField>();
    const result: PlanningColumnConfig[] = [];
    let extraIdx = 1;

    for (let i = 0; i < detected.length && result.length < 7; i++) {
      const label = detected[i].trim();
      if (!label) continue;
      const lower = label.toLowerCase();

      let field: PlanningColumnField | null = null;
      if (!usedCore.has('week') && /semana|fecha|mes|unidad/i.test(lower)) {
        field = 'week';
      } else if (!usedCore.has('hours') && /hora|hrs|tiempo|bloque/i.test(lower)) {
        field = 'hours';
      } else if (!usedCore.has('oa') && /objetivo|oa\b|aprendizaje|contenido/i.test(lower)) {
        field = 'oa';
      } else if (!usedCore.has('activities') && /actividad|estrategia|desarrollo|experiencia/i.test(lower)) {
        field = 'activities';
      } else if (!usedCore.has('evaluation') && /evaluaci|instrumento|indicador|evidencia/i.test(lower)) {
        field = 'evaluation';
      }

      if (field) {
        usedCore.add(field);
        result.push({
          id: `col-${field}-${i}`,
          header: label,
          mappedField: field,
          visible: true,
        });
      } else if (extraIdx <= 2) {
        const customField: PlanningColumnField =
          extraIdx === 1 ? 'custom_1' : 'custom_2';
        extraIdx += 1;
        result.push({
          id: `col-${customField}-${i}`,
          header: label,
          mappedField: customField,
          visible: true,
        });
      }
    }

    // Ensure core fields remain available in the model config (hidden if omitted from detected)
    for (const def of base) {
      if (!result.some((r) => r.mappedField === def.mappedField)) {
        result.push({ ...def, visible: result.length < 5 });
      }
    }
    return result;
  };

  const handlePlanningFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsParsing(true);
    setUploadError(null);
    setStatusMessage(null);

    try {
      const parsed = await parseUploadedPlanningFile(file);
      const baseName = file.name.replace(/\.[^.]+$/, '');
      const newTemplate: PlanningTemplateModel = {
        id: `tpl-${Date.now()}`,
        name: `Modelo: ${baseName}`,
        isDefault: false,
        institutionName:
          parsed.institutionName || 'Nuevo Establecimiento / Modelo Externo',
        department: parsed.department || 'Unidad Técnico-Pedagógica',
        email: parsed.email || 'utp@establecimiento.cl',
        documentTitle: parsed.documentTitle || 'PLANIFICACIÓN ANUAL {year}',
        logoDataUrl: parsed.logoDataUrl ?? null,
        uploadedFileName: file.name,
        uploadedPreviewText: parsed.previewText,
        columns: mapUploadedColumns(parsed.detectedColumns),
      };

      onAddAndActivateTemplate(newTemplate);
      setStatusMessage(
        `Modelo "${file.name}" cargado y activado. Puedes ajustar el logo, encabezados y columnas abajo.`
      );
    } catch {
      setUploadError(
        'No se pudo leer el archivo seleccionado. Prueba con un documento .docx, .pdf, .txt o .csv.'
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      if (activeCustomTemplate) {
        onUpdateTemplate({
          ...activeCustomTemplate,
          logoDataUrl: reader.result,
        });
        setStatusMessage('Logo personalizado actualizado en el modelo activo.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCustomBlank = () => {
    const num = customTemplates.length + 1;
    const newTemplate: PlanningTemplateModel = {
      id: `tpl-${Date.now()}`,
      name: `Modelo Personalizado ${num}`,
      isDefault: false,
      institutionName: 'Nombre del Colegio / Liceo',
      department: 'Unidad Técnico-Pedagógica',
      email: 'utp@colegio.cl',
      documentTitle: 'PLANIFICACIÓN CURRICULAR {year}',
      logoDataUrl: null,
      columns: DEFAULT_LBA_COLUMNS.map((c) => ({ ...c })),
    };
    onAddAndActivateTemplate(newTemplate);
    setStatusMessage(
      'Modelo personalizado creado y activado. Sube su logo y ajusta los encabezados.'
    );
  };

  const updateActiveColumn = (
    colId: string,
    patch: Partial<PlanningColumnConfig>
  ) => {
    if (!activeCustomTemplate) return;
    onUpdateTemplate({
      ...activeCustomTemplate,
      columns: activeCustomTemplate.columns.map((c) =>
        c.id === colId ? { ...c, ...patch } : c
      ),
    });
  };

  const handleAddExtraColumn = () => {
    if (!activeCustomTemplate) return;
    const hasCustom1 = activeCustomTemplate.columns.some(
      (c) => c.mappedField === 'custom_1'
    );
    const hasCustom2 = activeCustomTemplate.columns.some(
      (c) => c.mappedField === 'custom_2'
    );
    if (hasCustom1 && hasCustom2) return;

    const field: PlanningColumnField = hasCustom1 ? 'custom_2' : 'custom_1';
    const header =
      field === 'custom_1'
        ? 'Recursos / DUA'
        : 'Observaciones / Seguimiento';

    onUpdateTemplate({
      ...activeCustomTemplate,
      columns: [
        ...activeCustomTemplate.columns,
        {
          id: `col-${field}-${Date.now()}`,
          header,
          mappedField: field,
          visible: true,
        },
      ],
    });
  };

  const canAddExtraColumn =
    activeCustomTemplate &&
    (!activeCustomTemplate.columns.some((c) => c.mappedField === 'custom_1') ||
      !activeCustomTemplate.columns.some((c) => c.mappedField === 'custom_2'));

  return (
    <div className="space-y-6">
      {/* Top Status & Upload Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-red-800">
              <LayoutTemplate className="h-4 w-4" />
              <span>Modelos de Planificación y Logo Institucional</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Gestión de Plantillas Externas y Logotipo
            </h2>
            <p className="text-xs text-slate-600 max-w-3xl">
              La plantilla oficial del <strong>Liceo Bicentenario Araucanía</strong> se mantiene activa por defecto. Solo cuando subas una nueva planificación (Word .docx, PDF o texto) se activará el nuevo modelo con su propio logo, encabezados y columnas para trabajar y descargar en esta herramienta.
            </p>
          </div>

          {!isDefaultActive && (
            <button
              type="button"
              onClick={() => {
                onSelectTemplate(DEFAULT_LBA_TEMPLATE.id);
                setStatusMessage(
                  'Se restauró la plantilla original del Liceo Bicentenario Araucanía.'
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-red-800" />
              Usar Plantilla Original LBA
            </button>
          )}
        </div>

        {/* Upload Bar */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-bold text-slate-900">
                Subir otro modelo de planificación (.docx, .pdf, .txt, .csv)
              </div>
              <p className="text-xs text-slate-600">
                Extrae automáticamente encabezados, columnas de tabla y logotipo incrustado en archivos Word (.docx). Al subirlo, la herramienta cambia al nuevo formato conservando intacta la plantilla original LBA para volver cuando quieras.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={docInputRef}
                type="file"
                accept=".docx,.pdf,.txt,.csv,.json"
                onChange={handlePlanningFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={isParsing}
                onClick={() => docInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-900 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <FileUp className="h-4 w-4" />
                {isParsing ? 'Procesando...' : 'Subir Planificación'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-slate-900">
                ¿Prefieres configurarlo manualmente?
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Crea una plantilla nueva desde cero, sube otro logo institucional y define sus columnas sin necesidad de archivo previo.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateCustomBlank}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Crear Modelo Nuevo con Otro Logo
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-900">
            {uploadError}
          </div>
        )}
        {statusMessage && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
            {statusMessage}
          </div>
        )}
      </section>

      {/* Saved Templates Switcher */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          Modelos Disponibles en la Herramienta ({1 + customTemplates.length})
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Default LBA Template Card (Immutable) */}
          <div
            className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
              isDefaultActive
                ? 'border-red-800 bg-red-50/40'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <img
                    src={INSTITUTION_INFO.logoPath}
                    alt="Logo Liceo Bicentenario Araucanía"
                    className="h-11 w-11 rounded border border-slate-200 bg-white object-contain p-0.5 shrink-0"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Plantilla Original LBA
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Por defecto (protegida)
                    </div>
                  </div>
                </div>
                {isDefaultActive && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 shrink-0">
                    <Check className="h-3.5 w-3.5" />
                    Activa
                  </span>
                )}
              </div>

              <div className="text-[11px] text-slate-600 space-y-0.5">
                <div className="font-semibold text-slate-800">
                  {DEFAULT_LBA_TEMPLATE.institutionName}
                </div>
                <div>{DEFAULT_LBA_TEMPLATE.department}</div>
                <div>5 columnas oficiales UTP</div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={isDefaultActive}
                onClick={() => {
                  onSelectTemplate(DEFAULT_LBA_TEMPLATE.id);
                  const msg = 'Plantilla Original del Liceo Bicentenario Araucanía activada.';
                  setStatusMessage(msg);
                  onNotify?.(msg, 'info');
                }}
                className={`w-full rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isDefaultActive
                    ? 'bg-emerald-700 text-white cursor-default'
                    : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {isDefaultActive
                  ? 'Plantilla Predeterminada Activa'
                  : 'Activar Plantilla Original LBA'}
              </button>
            </div>
          </div>

          {/* Custom Uploaded / Created Models */}
          {customTemplates.map((tpl) => {
            const isSelected = activeTemplateId === tpl.id;
            const visibleCount = tpl.columns.filter((c) => c.visible).length;
            return (
              <div
                key={tpl.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  isSelected
                    ? 'border-red-800 bg-red-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={tpl.logoDataUrl || INSTITUTION_INFO.logoPath}
                        alt={`Logo ${tpl.institutionName}`}
                        className="h-11 w-11 rounded border border-slate-200 bg-white object-contain p-0.5 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900">
                          {tpl.name}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {tpl.uploadedFileName
                            ? `Archivo: ${tpl.uploadedFileName}`
                            : 'Modelo personalizado'}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 shrink-0">
                        <Check className="h-3.5 w-3.5" />
                        Activo
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div className="truncate font-semibold text-slate-800">
                      {tpl.institutionName}
                    </div>
                    <div className="truncate">{tpl.department}</div>
                    <div className="tabular-nums">
                      {visibleCount} columnas activas · {tpl.logoDataUrl ? 'Logo propio' : 'Logo base'}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSelected}
                    onClick={() => onSelectTemplate(tpl.id)}
                    className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-emerald-700 text-white cursor-default'
                        : 'bg-red-800 text-white hover:bg-red-900'
                    }`}
                  >
                    {isSelected ? 'Modelo Activo' : 'Usar este Modelo'}
                  </button>
                  {pendingDeleteId === tpl.id ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteTemplate(tpl.id);
                          setPendingDeleteId(null);
                          onNotify?.(`Modelo "${tpl.name}" eliminado.`, 'info');
                        }}
                        className="rounded-lg bg-red-800 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-900 whitespace-nowrap"
                      >
                        Eliminar
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(tpl.id)}
                      title="Eliminar modelo personalizado"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Custom Template Editor */}
      {activeCustomTemplate && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Configurar Modelo Activo: {activeCustomTemplate.name}
              </h3>
              <p className="text-xs text-slate-600">
                Todos los cambios se reflejan en la tabla de planificación, Vista Previa y descargas Word/PDF/Excel mientras este modelo esté activo.
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-700">
              Título resuelto: {resolveTemplateTitle(activeCustomTemplate, year)}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Logo Picker */}
            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="text-xs font-bold text-slate-900">
                Logotipo del Modelo
              </div>
              <div className="flex items-center gap-4">
                <img
                  src={
                    activeCustomTemplate.logoDataUrl ||
                    INSTITUTION_INFO.logoPath
                  }
                  alt="Vista previa de logotipo"
                  className="h-20 w-20 rounded-lg border border-slate-200 bg-white object-contain p-1 shrink-0"
                />
                <div className="space-y-2">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Subir Nuevo Logo
                  </button>
                  {activeCustomTemplate.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTemplate({
                          ...activeCustomTemplate,
                          logoDataUrl: null,
                        })
                      }
                      className="block text-[11px] font-semibold text-red-700 hover:underline"
                    >
                      Quitar logo personalizado
                    </button>
                  )}
                  <p className="text-[11px] text-slate-500">
                    Formatos PNG, JPG, SVG o WebP.
                  </p>
                </div>
              </div>

              {activeCustomTemplate.uploadedPreviewText && (
                <div className="border-t border-slate-200 pt-3">
                  <div className="mb-1 text-[11px] font-bold text-slate-700">
                    Texto detectado del archivo subido:
                  </div>
                  <pre className="max-h-36 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] text-slate-600 font-sans">
                    {activeCustomTemplate.uploadedPreviewText}
                  </pre>
                </div>
              )}
            </div>

            {/* Institution Metadata & Columns */}
            <div className="lg:col-span-8 space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nombre identificador del modelo
                  </label>
                  <input
                    type="text"
                    value={activeCustomTemplate.name}
                    onChange={(e) =>
                      onUpdateTemplate({
                        ...activeCustomTemplate,
                        name: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Título del Documento (usa {'{year}'} para el año)
                  </label>
                  <input
                    type="text"
                    value={activeCustomTemplate.documentTitle}
                    onChange={(e) =>
                      onUpdateTemplate({
                        ...activeCustomTemplate,
                        documentTitle: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nombre del Establecimiento
                  </label>
                  <input
                    type="text"
                    value={activeCustomTemplate.institutionName}
                    onChange={(e) =>
                      onUpdateTemplate({
                        ...activeCustomTemplate,
                        institutionName: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Unidad / Departamento (subtítulo)
                  </label>
                  <input
                    type="text"
                    value={activeCustomTemplate.department}
                    onChange={(e) =>
                      onUpdateTemplate({
                        ...activeCustomTemplate,
                        department: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Correo o Contacto Institucional
                  </label>
                  <input
                    type="text"
                    value={activeCustomTemplate.email}
                    onChange={(e) =>
                      onUpdateTemplate({
                        ...activeCustomTemplate,
                        email: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-red-700 focus:outline-none"
                  />
                </div>
              </div>

              {/* Column Configuration */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Columnas de la Planificación en este Modelo
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Renombra los encabezados según tu formato o agrega columnas extras (ej. Recursos DUA, Observaciones) para completarlas en cada semana.
                    </p>
                  </div>
                  {canAddExtraColumn && (
                    <button
                      type="button"
                      onClick={handleAddExtraColumn}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Agregar Columna Extra
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {activeCustomTemplate.columns.map((col) => (
                    <div
                      key={col.id}
                      className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs"
                    >
                      <label className="inline-flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={col.visible}
                          disabled={col.mappedField === 'week'}
                          onChange={(e) =>
                            updateActiveColumn(col.id, {
                              visible: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-red-800 focus:ring-red-800"
                        />
                        <span>Visible</span>
                      </label>

                      <input
                        type="text"
                        value={col.header}
                        onChange={(e) =>
                          updateActiveColumn(col.id, {
                            header: e.target.value,
                          })
                        }
                        className="flex-1 min-w-[180px] rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
                      />

                      <span className="text-[11px] text-slate-500 shrink-0">
                        Campo: {FIELD_LABELS[col.mappedField]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
