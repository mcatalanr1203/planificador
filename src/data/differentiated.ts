import { DifferentiatedAreaId, DifferentiatedSubjectOption } from '../types/planning';
import { HUMANIDADES_DIFFERENTIATED_OPTIONS } from './differentiated/humanidades';
import { STEM_DIFFERENTIATED_OPTIONS } from './differentiated/stem';
import { ARTES_EF_DIFFERENTIATED_OPTIONS } from './differentiated/artes_ef';

export const DIFFERENTIATED_AREAS: {
  id: DifferentiatedAreaId;
  label: string;
}[] = [
  { id: 'lenguaje', label: 'Lengua y Literatura' },
  { id: 'filosofia', label: 'Filosofía' },
  { id: 'historia', label: 'Historia, Geografía y Cs. Sociales' },
  { id: 'matematica', label: 'Matemática' },
  { id: 'ciencias', label: 'Ciencias Naturales' },
  { id: 'artes', label: 'Artes' },
  { id: 'educacion_fisica', label: 'Educación Física y Salud' },
];

export const DIFFERENTIATED_OPTIONS: DifferentiatedSubjectOption[] = [
  ...HUMANIDADES_DIFFERENTIATED_OPTIONS,
  ...STEM_DIFFERENTIATED_OPTIONS,
  ...ARTES_EF_DIFFERENTIATED_OPTIONS,
];

export function getDifferentiatedOptionById(
  id?: string
): DifferentiatedSubjectOption | undefined {
  if (!id) return undefined;
  return DIFFERENTIATED_OPTIONS.find((opt) => opt.id === id);
}

export function getResolvedSubjectName(
  baseName: string,
  subjectId: string,
  differentiatedOptionId?: string
): string {
  if (
    (subjectId === 'fd_1' || subjectId === 'fd_2' || subjectId === 'fd_3') &&
    differentiatedOptionId
  ) {
    const opt = getDifferentiatedOptionById(differentiatedOptionId);
    if (opt) {
      const prefix = subjectId === 'fd_1' ? 'FD 1' : subjectId === 'fd_2' ? 'FD 2' : 'FD 3';
      return `${prefix}: ${opt.name} (${opt.areaLabel})`;
    }
  }
  return baseName;
}
