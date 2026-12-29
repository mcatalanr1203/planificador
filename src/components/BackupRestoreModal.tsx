import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  HardDrive,
  Upload,
  X,
} from 'lucide-react';
import {
  BackupCounts,
  FullBackupData,
  FullBackupPayload,
  buildFullBackupPayload,
  downloadBackupFile,
  estimateLocalStorageBytes,
  formatBytesCompact,
  parseAndValidateBackup,
} from '../utils/backupStorage';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentData: FullBackupData;
  onApplyRestore: (incoming: FullBackupData, mode: 'merge' | 'replace') => void;
  onNotify: (message: string, kind: 'success' | 'error' | 'info') => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  currentData,
  onApplyRestore,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsedBackup, setParsedBackup] = useState<FullBackupPayload | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [confirmReplace, setConfirmReplace] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setParsedBackup(null);
      setSelectedFileName('');
      setParseError(null);
      setRestoreMode('merge');
      setConfirmReplace(false);
    }
  }, [isOpen]);

  const currentPayload = useMemo(
    () => buildFullBackupPayload(currentData),
    [currentData]
  );

  const storageSizeLabel = useMemo(() => {
    if (!isOpen) return '';
    return formatBytesCompact(estimateLocalStorageBytes());
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDownload = () => {
    try {
      const filename = downloadBackupFile(currentPayload);
      onNotify(`Respaldo descargado: ${filename}`, 'success');
    } catch {
      onNotify('No se pudo descargar el archivo de respaldo.', 'error');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError(null);
    setConfirmReplace(false);
    setSelectedFileName(file.name);
    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.ok) {
        setParsedBackup(null);
        setParseError(result.error);
      } else {
        setParsedBackup(result.payload);
      }
    } catch {
      setParsedBackup(null);
      setParseError('No se pudo leer el archivo seleccionado.');
    }
    e.target.value = '';
  };

  const handleConfirmApply = () => {
    if (!parsedBackup) return;
    if (restoreMode === 'replace' && !confirmReplace) {
      setConfirmReplace(true);
      return;
    }
    onApplyRestore(parsedBackup.data, restoreMode);
    onClose();
  };

  const renderCountsRow = (counts: BackupCounts) => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-1">
        <span className="text-slate-600">Planificaciones</span>
        <span className="font-semibold text-slate-900 tabular-nums">{counts.plans}</span>
      </div>
      <div className="flex items-center justify-between border-b border-slate-100 pb-1">
        <span className="text-slate-600">Fichas DAEM</span>
        <span className="font-semibold text-slate-900 tabular-nums">
          {counts.curricularReports}
        </span>
      </div>
      <div className="flex items-center justify-between border-b border-slate-100 pb-1">
        <span className="text-slate-600">Docentes</span>
        <span className="font-semibold text-slate-900 tabular-nums">{counts.teachers}</span>
      </div>
      <div className="flex items-center justify-between border-b border-slate-100 pb-1">
        <span className="text-slate-600">Ajustes curriculares</span>
        <span className="font-semibold text-slate-900 tabular-nums">
          {counts.subjectOverrides}
        </span>
      </div>
      <div className="flex items-center justify-between border-b border-slate-100 pb-1">
        <span className="text-slate-600">Modelos propios</span>
        <span className="font-semibold text-slate-900 tabular-nums">
          {counts.customTemplates}
        </span>
      </div>
      <div className="flex items-center justify-between border-b border-slate-100 pb-1">
        <span className="text-slate-600">Preajustes nodos</span>
        <span className="font-semibold text-slate-900 tabular-nums">
          {counts.localNodePresets}
        </span>
      </div>
    </div>
  );

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-5 w-5 text-red-800 shrink-0" />
            <div>
              <h2 id="backup-modal-title" className="text-base font-bold text-slate-900">
                Respaldo y Restauración Local
              </h2>
              <p className="text-xs text-slate-500">
                Guarda o recupera todo tu trabajo sin internet mediante un archivo JSON
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de respaldo"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[78vh] overflow-y-auto px-6 py-5 space-y-6">
          {/* Export Section */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  1. Descargar respaldo actual
                </h3>
                <p className="text-xs text-slate-500 tabular-nums">
                  Espacio ocupado en este navegador: {storageSizeLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-900 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Descargar respaldo JSON
              </button>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              {renderCountsRow(currentPayload.counts)}
            </div>
          </section>

          <div className="border-t border-slate-200" />

          {/* Import Section */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  2. Restaurar desde archivo
                </h3>
                <p className="text-xs text-slate-500">
                  Selecciona un respaldo JSON generado por el Planificador LBA
                </p>
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Upload className="h-3.5 w-3.5 text-red-800" />
                  Elegir archivo JSON
                </button>
              </div>
            </div>

            {parseError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" />
                <span>{parseError}</span>
              </div>
            )}

            {parsedBackup && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span className="truncate">{selectedFileName}</span>
                  </div>
                  <span className="text-[11px] text-slate-600 tabular-nums">
                    Fecha:{' '}
                    {new Date(parsedBackup.exportedAt).toLocaleString('es-CL', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>

                {renderCountsRow(parsedBackup.counts)}

                <div className="space-y-2 border-t border-emerald-200/70 pt-3">
                  <p className="text-xs font-semibold text-slate-800">
                    Modo de restauración
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRestoreMode('merge');
                        setConfirmReplace(false);
                      }}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        restoreMode === 'merge'
                          ? 'border-red-800 bg-white text-slate-900 font-semibold'
                          : 'border-slate-200 bg-white/60 text-slate-600 hover:bg-white'
                      }`}
                    >
                      <div>Combinar con datos actuales</div>
                      <div className="mt-0.5 text-[11px] font-normal text-slate-500">
                        Conserva lo que no esté en el archivo
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRestoreMode('replace');
                        setConfirmReplace(false);
                      }}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        restoreMode === 'replace'
                          ? 'border-red-800 bg-white text-slate-900 font-semibold'
                          : 'border-slate-200 bg-white/60 text-slate-600 hover:bg-white'
                      }`}
                    >
                      <div>Reemplazar todo</div>
                      <div className="mt-0.5 text-[11px] font-normal text-slate-500">
                        Deja el navegador exactamente igual al archivo
                      </div>
                    </button>
                  </div>
                </div>

                {confirmReplace && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                    <span>
                      Al confirmar se reemplazarán todos los datos actuales del navegador.
                      Si quieres conservarlos, cancela y descarga un respaldo primero.
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setParsedBackup(null);
                      setConfirmReplace(false);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancelar selección
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmApply}
                    className={`rounded-lg px-4 py-1.5 text-xs font-semibold text-white transition-colors ${
                      confirmReplace
                        ? 'bg-amber-700 hover:bg-amber-800'
                        : 'bg-red-800 hover:bg-red-900'
                    }`}
                  >
                    {confirmReplace
                      ? 'Confirmar reemplazo total'
                      : restoreMode === 'merge'
                      ? 'Combinar respaldo'
                      : 'Aplicar reemplazo'}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
