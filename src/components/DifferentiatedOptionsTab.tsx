import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Layers, Sparkles } from 'lucide-react';
import {
  DifferentiatedAreaId,
  DifferentiatedSubjectOption,
  GradeLevelId,
  SubjectId,
} from '../types/planning';
import {
  DIFFERENTIATED_AREAS,
  DIFFERENTIATED_OPTIONS,
  getDifferentiatedOptionById,
} from '../data/differentiated';
import { formatUnitSpan } from '../utils/exportGanttDoc';

interface DifferentiatedOptionsTabProps {
  gradeLevel: GradeLevelId;
  subjectId: SubjectId;
  selectedOptionId?: string;
  onSelectOption: (option: DifferentiatedSubjectOption) => void;
  onGoToPlanner: () => void;
}

export const DifferentiatedOptionsTab: React.FC<
  DifferentiatedOptionsTabProps
> = ({
  gradeLevel,
  subjectId,
  selectedOptionId,
  onSelectOption,
  onGoToPlanner,
}) => {
  const [activeArea, setActiveArea] = useState<'all' | DifferentiatedAreaId>(
    'all'
  );
  const [justSelectedId, setJustSelectedId] = useState<string | null>(null);
  const currentSlotLabel =
    subjectId === 'fd_1'
      ? 'FD 1 — Formación Diferenciada 1'
      : subjectId === 'fd_2'
      ? 'FD 2 — Formación Diferenciada 2'
      : 'FD 3 — Formación Diferenciada 3';

  const activeOption = useMemo(
    () => getDifferentiatedOptionById(selectedOptionId),
    [selectedOptionId]
  );

  const handleAssign = (opt: DifferentiatedSubjectOption, goPlanner = false) => {
    onSelectOption(opt);
    setJustSelectedId(opt.id);
    window.setTimeout(() => setJustSelectedId(null), 2400);
    if (goPlanner) {
      onGoToPlanner();
    }
  };

  const visibleOptions = useMemo(() => {
    if (activeArea === 'all') return DIFFERENTIATED_OPTIONS;
    return DIFFERENTIATED_OPTIONS.filter((opt) => opt.area === activeArea);
  }, [activeArea]);

  return (
    <div className="space-y-6">
      {/* Banner summarizing current FD assignment */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-red-800">{currentSlotLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{gradeLevel === '3M' ? '3° Medio (III°)' : '4° Medio (IV°)'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">27 Diferenciados Oficiales MINEDUC HC</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Opciones de Formación Diferenciada por Área (3° y 4° Medio)
            </h2>
            <p className="text-xs text-slate-600">
              {activeOption
                ? `Diferenciado activo en este bloque: ${activeOption.name} (${activeOption.areaLabel}) · Sus Objetivos de Aprendizaje MINEDUC están cargados en la planificación y Carta Gantt.`
                : 'Selecciona uno de los diferenciados oficiales por área para cargar sus Objetivos de Aprendizaje y actividades específicas en este bloque FD.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToPlanner}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Ir a Planificación Anual
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Area Filter Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setActiveArea('all')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeArea === 'all'
                ? 'border-red-800 bg-red-800 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Todas las Áreas ({DIFFERENTIATED_OPTIONS.length})
          </button>
          {DIFFERENTIATED_AREAS.map((area) => {
            const count = DIFFERENTIATED_OPTIONS.filter(
              (o) => o.area === area.id
            ).length;
            const isActive = activeArea === area.id;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => setActiveArea(area.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {area.label} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Grid of Differentiated Options by Area */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleOptions.map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          return (
            <div
              key={opt.id}
              className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                isSelected
                  ? 'border-red-800 bg-red-50/40'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <Layers className="h-3.5 w-3.5 text-red-800 shrink-0" />
                      <span>{opt.areaLabel}</span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">
                      {opt.name}
                    </h3>
                  </div>

                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 shrink-0">
                      <Check className="h-3.5 w-3.5" />
                      Activo
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-slate-600">
                  {opt.shortDescription}
                </p>

                <div className="border-t border-slate-100 pt-3">
                  <div className="mb-1.5 text-[11px] font-bold text-slate-700 tabular-nums">
                    Objetivos de Aprendizaje MINEDUC ({opt.oas.length} OAs):
                  </div>
                  <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1 text-[11px] text-slate-700">
                    {opt.oas.map((oa) => (
                      <li key={oa.id} className="leading-snug">
                        <span className="font-bold text-slate-900">{oa.code}</span>{' '}
                        <span className="text-[10px] font-semibold text-slate-500">
                          ({formatUnitSpan(oa.unit, oa.units)})
                        </span>
                        {oa.kind && (
                          <span
                            className={`ml-1 inline-block border px-1 py-px text-[10px] font-semibold rounded-sm ${
                              oa.kind === 'habilidad'
                                ? 'border-amber-700/30 bg-amber-50 text-amber-900'
                                : 'border-blue-700/30 bg-blue-50 text-blue-900'
                            }`}
                          >
                            {oa.kind === 'habilidad' ? 'Hab.' : 'Con.'}
                          </span>
                        )}
                        <span className="font-bold text-slate-900">:</span>{' '}
                        {oa.description}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleAssign(opt, false)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    justSelectedId === opt.id
                      ? 'bg-emerald-800 text-white'
                      : isSelected
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-red-800 text-white hover:bg-red-900'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      {justSelectedId === opt.id
                        ? '¡Asignado y OAs cargados!'
                        : `Seleccionado (${subjectId.toUpperCase().replace('_', ' ')})`}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Asignar a {subjectId.toUpperCase().replace('_', ' ')}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleAssign(opt, true)}
                  title="Asignar este diferenciado e ir directo a la Planificación Anual"
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Planificar
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
