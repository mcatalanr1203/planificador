import React, { useEffect, useState } from 'react';
import { ExternalLink, MonitorDown, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title={
          isInstallable
            ? 'Instalar aplicación en tu computador o celular para abrir al instante y usar sin internet'
            : 'Ver cómo instalar esta aplicación en tu dispositivo'
        }
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
          isInstallable
            ? 'bg-emerald-700 text-white hover:bg-emerald-800 shadow-sm'
            : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
        }`}
      >
        {isIOS ? (
          <Smartphone className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <MonitorDown className="h-3.5 w-3.5 shrink-0" />
        )}
        <span className="hidden sm:inline">
          {isIOS ? 'Instalar en iOS' : 'Instalar App'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Planificador LBA"
                  className="h-11 w-11 rounded-lg shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Instalar Planificador LBA
                  </h3>
                  <p className="text-xs text-slate-500">
                    Acceso rápido desde escritorio y funcionamiento sin internet
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-4 space-y-2.5 rounded-lg bg-slate-50 p-4 text-xs text-slate-700 leading-relaxed">
                <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Share className="h-3.5 w-3.5 text-red-800" />
                  Pasos en iPhone / iPad (Safari):
                </p>
                <ol className="list-decimal pl-4 space-y-1.5">
                  <li>
                    Toca el botón <strong>Compartir</strong> en la barra inferior o superior de Safari.
                  </li>
                  <li>
                    Desliza hacia abajo y selecciona <strong>Agregar a inicio</strong>.
                  </li>
                  <li>
                    Toca <strong>Agregar</strong> para crear el acceso directo inmediato.
                  </li>
                </ol>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-xs text-slate-700 leading-relaxed">
                {isInIframe && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 space-y-2">
                    <p className="font-semibold text-emerald-900">
                      Instalación rápida en 1 clic:
                    </p>
                    <p className="text-emerald-800">
                      Estás viendo la aplicación dentro de una vista previa. Ábrela en su propia pestaña para activar la instalación directa:
                    </p>
                    <a
                      href={typeof window !== 'undefined' ? window.location.href : '/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowGuide(false)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Abrir en pestaña directa para instalar
                    </a>
                  </div>
                )}

                <div className="rounded-lg bg-slate-50 p-4 space-y-1.5">
                  <p className="font-semibold text-slate-900">
                    En Chrome o Microsoft Edge (PC / Android):
                  </p>
                  <ol className="list-decimal pl-4 space-y-1">
                    <li>
                      Haz clic en el ícono de <strong>Instalar</strong> a la derecha de la barra de direcciones, o abre el menú <strong>(⋮)</strong>.
                    </li>
                    <li>
                      Selecciona <strong>Guardar y compartir → Instalar Planificador LBA</strong> (o <strong>Agregar a pantalla principal</strong> en Android).
                    </li>
                  </ol>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full rounded-lg bg-slate-100 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
