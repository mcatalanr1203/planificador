import { GradeLevelId, LearningObjective, SubjectId } from '../../types/planning';
import {
  ARTES_VISUALES_OAS,
  EDUCACION_FISICA_OAS,
  MUSICA_OAS,
  ORIENTACION_OAS,
  TECNOLOGIA_OAS,
} from './artes_otros';
import {
  BIOLOGIA_OAS,
  CIENCIAS_CIUDADANIA_OAS,
  CIENCIAS_NATURALES_OAS,
  FISICA_OAS,
  MATEMATICA_OAS,
  QUIMICA_OAS,
} from './ciencias_mate';
import {
  EDUCACION_CIUDADANA_OAS,
  FILOSOFIA_OAS,
  HISTORIA_OAS,
  INGLES_OAS,
  LENGUAJE_OAS,
} from './lenguaje_historia';
import { FD_1_OAS, FD_2_OAS, FD_3_OAS } from './fd';
import { EDUCACION_DIFERENCIAL_OAS } from './educacion_diferencial';

const CURRICULUM_MAP: Record<SubjectId, Partial<Record<GradeLevelId, LearningObjective[]>>> = {
  lenguaje: LENGUAJE_OAS,
  historia: HISTORIA_OAS,
  educacion_ciudadana: EDUCACION_CIUDADANA_OAS,
  filosofia: FILOSOFIA_OAS,
  ingles: INGLES_OAS,
  matematica: MATEMATICA_OAS,
  ciencias_naturales: CIENCIAS_NATURALES_OAS,
  biologia: BIOLOGIA_OAS,
  fisica: FISICA_OAS,
  quimica: QUIMICA_OAS,
  ciencias_ciudadania: CIENCIAS_CIUDADANIA_OAS,
  artes_visuales: ARTES_VISUALES_OAS,
  musica: MUSICA_OAS,
  educacion_fisica: EDUCACION_FISICA_OAS,
  tecnologia: TECNOLOGIA_OAS,
  orientacion: ORIENTACION_OAS,
  educacion_diferencial: EDUCACION_DIFERENCIAL_OAS,
  fd_1: FD_1_OAS,
  fd_2: FD_2_OAS,
  fd_3: FD_3_OAS,
};

export function getCurriculumOAs(subjectId: SubjectId, gradeLevel: GradeLevelId): LearningObjective[] {
  return CURRICULUM_MAP[subjectId]?.[gradeLevel] ?? [];
}

export function getUnitsForOAs(oas: LearningObjective[]): { unit: number; unitName: string }[] {
  const seen = new Map<number, string>();
  for (const oa of oas) {
    if (!seen.has(oa.unit)) {
      seen.set(oa.unit, oa.unitName);
    }
  }
  return Array.from(seen.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([unit, unitName]) => ({ unit, unitName }));
}
