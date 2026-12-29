import React, { useEffect, useMemo, useState } from 'react';
import { Copy, X } from 'lucide-react';
import {
  AnnualPlanState,
  CourseSection,
  GradeLevelId,
  SubjectId,
} from '../types/planning';
import { GRADE_LEVELS, getSubjectsForLevel } from '../utils/calendar';

interface DuplicatePlanModalProps {
  isOpen: boolean;
  sourcePlan: AnnualPlanState;
  sourceSubjectName: string;
  onClose: () => void;
  onDuplicate: (target: {
    year: number;
    gradeLevel: GradeLevelId;
    sections: CourseSection[];
    subjectId: SubjectId;
    teachers: string;
    clearOasIfDifferentSubject: boolean;
  }) => void;
}

const SECTION_OPTIONS: CourseSection[] = ['A', 'B', 'C', 'D'];
const YEAR_OPTIONS = [2025, 2026, 2027, 2028, 2029, 2030];

export const DuplicatePlanModal: React.FC<DuplicatePlanModalProps> = ({
  isOpen,
  sourcePlan,
  sourceSubjectName,
  onClose,
  onDuplicate,
}) => {
  const [year, setYear] = useState<number>(sourcePlan.year);
  const [gradeLevel, setGradeLevel] = useState<GradeLevelId>(sourcePlan.gradeLevel);
  const [subjectId, setSubjectId] = useState<SubjectId>(sourcePlan.subjectId);
  const [sections, setSections] = useState<CourseSection[]>([...sourcePlan.sections]);
  const [teachers, setTeachers] = useState<string>(sourcePlan.teachers);
  const [clearOasIfDifferentSubject, setClearOasIfDifferentSubject] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) return;
    setYear(sourcePlan.year);
    setGradeLevel(sourcePlan.gradeLevel);
    setSubjectId(sourcePlan.subjectId);
    setSections(sourcePlan.sections.length > 0 ? [...sourcePlan.sections] : ['A']);
    setTeachers(sourcePlan.teachers);
    setClearOasIfDifferentSubject(true);
  }, [isOpen, sourcePlan]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const subjectsForGrade = useMemo(() => getSubjectsForLevel(gradeLevel), [gradeLevel]);

  useEffect(() => {
    if (!subjectsForGrade.some((s) => s.id === subjectId)) {
      setSubjectId(subjectsForGrade[0].id);
    }
  }, [subjectsForGrade, subjectId]);

  if (!isOpen) return null;

  const isDifferentSubject =
    subjectId !== sourcePlan.subjectId || gradeLevel !== sourcePlan.gradeLevel;

  const toggleSection = (sec: CourseSection) => {
    setSections((prev) => {
      if (prev.includes(sec)) {
        const next = prev.filter((s) => s !== sec);
        return next.length > 0 ? next : [sec];
      }
      return [...prev, sec].sort();
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onDuplicate({
      year,
      gradeLevel,
      sections,
      subjectId,
      teachers,
      clearOasIfDifferentSubject,
    });
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dup-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Copy className="h-5 w-5 text-red-800 shrink-0" />
            <div>
              <h2 id="dup-modal-title" className="text-base font-bold text-slate-900">
                Duplicar Planificación
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Origen: {sourceSubjectName} ({sourcePlan.year})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Año destino
              </label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:border-red-700 focus:outline-none"
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nivel destino
              </label>
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value as GradeLevelId)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
              >
                {GRADE_LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Asignatura destino
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value as SubjectId)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-red-700 focus:outline-none"
            >
              {subjectsForGrade.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Curso(s) destino
            </label>
            <div className="flex items-center gap-2">
              {SECTION_OPTIONS.map((sec) => {
                const active = sections.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => toggleSection(sec)}
                    className={`min-w-[44px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-red-800 bg-red-800 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {sec}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Docente(s) asignado(s)
            </label>
            <input
              type="text"
              value={teachers}
              onChange={(e) => setTeachers(e.target.value)}
              placeholder="Nombre del docente..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-red-700 focus:outline-none"
            />
          </div>

          {isDifferentSubject && (
            <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={clearOasIfDifferentSubject}
                onChange={(e) => setClearOasIfDifferentSubject(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-red-800 focus:ring-red-700"
              />
              <span>
                Limpiar códigos de OA al cambiar de asignatura o nivel (conserva la
                estructura de semanas, horas, actividades y evaluaciones).
              </span>
            </label>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-800 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-900 transition-colors"
          >
            <Copy className="h-3.5 w-3.5" />
            Crear copia
          </button>
        </div>
      </form>
    </div>
  );
};
