export type GradeLevelId = '7B' | '8B' | '1M' | '2M' | '3M' | '4M';

export type CourseSection = 'A' | 'B' | 'C' | 'D';

export type EvaluationType =
  | 'Sin evaluación'
  | 'Acumulativa'
  | 'Sumativa'
  | 'Acumulativa por Porcentaje';

export type SubjectId =
  | 'lenguaje'
  | 'matematica'
  | 'historia'
  | 'ciencias_naturales'
  | 'biologia'
  | 'fisica'
  | 'quimica'
  | 'ciencias_ciudadania'
  | 'educacion_ciudadana'
  | 'filosofia'
  | 'ingles'
  | 'artes_visuales'
  | 'musica'
  | 'educacion_fisica'
  | 'tecnologia'
  | 'orientacion'
  | 'educacion_diferencial'
  | 'fd_1'
  | 'fd_2'
  | 'fd_3';

export interface LearningObjective {
  id: string;
  code: string; // e.g., "OA 1"
  unit: number; // 1, 2, 3, 4 (or 0 for Habilidades transversales)
  units?: number[]; // Optional multi-unit span, e.g., [1, 2] or [3, 4]
  kind?: 'conocimiento' | 'habilidad'; // Optional official MINEDUC classification
  unitName: string;
  description: string;
  prioritized?: boolean;
}

export interface SubjectActivity {
  id: string;
  text: string;
  unit: 1 | 2 | 3 | 4;
  topic: string;
}

export interface SchoolWeek {
  weekNumber: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  labelShort: string; // e.g., "02/03 - 06/03"
  labelLong: string; // e.g., "02 al 06 de Marzo"
  monthIndex: number; // 2 = Marzo .. 11 = Diciembre
  monthName: string; // "Marzo" .. "Diciembre"
  semester: 1 | 2;
}

export interface VacationConfig {
  winterEnabled: boolean;
  winterStartWeek: number;
  winterWeeksCount: number;
  fiestasPatriasEnabled: boolean;
  fiestasPatriasWeek: number;
  customVacationWeeks: Record<number, string>;
}

export interface ClassSessionPlan {
  id: string;
  classNumber: number;
  label: string; // e.g. "Clase 1"
  hours: number;
  activities: string[];
  evaluationType: EvaluationType;
  evaluationPercentage?: number; // 5..100 step 5 when evaluationType === 'Acumulativa por Porcentaje'
  evaluationInstrument: string;
}

export interface PlanningWeekEntry {
  weekNumber: number;
  unitNumber: number;
  hours: number;
  oaIds: string[];
  oatIds?: string[];
  attitudinalIds?: string[];
  customOaText?: string;
  customOatText?: string;
  classes: ClassSessionPlan[];
  customColumns?: Record<string, string>; // e.g., { custom_1: "...", custom_2: "..." }
  // Legacy fallback fields kept optional for backward compatibility with localStorage
  activities?: string[];
  evaluationType?: EvaluationType;
  evaluationPercentage?: number;
  evaluationInstrument?: string;
  notes?: string;
}

export interface WeekDateOverride {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export interface AnnualPlanState {
  year: number;
  gradeLevel: GradeLevelId;
  sections: CourseSection[];
  subjectId: SubjectId;
  differentiatedOptionId?: string;
  teachers: string;
  directorName?: string;
  utpHeadName?: string;
  defaultHoursPerWeek: number;
  classesPerWeek: number;
  vacations: VacationConfig;
  entries: Record<number, PlanningWeekEntry>;
  customWeekDates?: Record<number, WeekDateOverride>;
  customUnitNames?: Record<number, string>;
  adaptedPlanTitle?: string;
  adaptedPlanNotes?: string;
}

export interface SubjectDefinition {
  id: SubjectId;
  name: string;
  shortName: string;
  defaultHours: number;
  defaultClassesPerWeek: number;
  levels: GradeLevelId[];
}

export interface GradeLevelDefinition {
  id: GradeLevelId;
  label: string;
  shortLabel: string;
  romanLabel: string;
  cycle: 'Básica' | 'Media';
}

export interface PedagogicalStrategy {
  id: string;
  number: number;
  category:
    | 'Andamiaje y Nivelación'
    | 'Metodologías Activas'
    | 'Indagación y Modelamiento'
    | 'Evaluación Formativa'
    | 'Inclusión y Diversificación';
  title: string;
  description: string;
}

export interface ImplementationBlock {
  id: string;
  gradeLevel: GradeLevelId;
  sections: CourseSection[];
  courseCustomLabel?: string; // e.g., "1° A, B, C y D" or "3° A-B (Electivo)"
  subjectId: SubjectId;
  moduleSubtitle?: string; // e.g., "Bienestar y salud / Química"
  axesCount: number;
  totalBasalOas: number;
  achievedOaIds: string[];
  pendingOaIds: string[];
  descendingFocusNotes: string;
  selectedStrategyIds: string[];
  customStrategiesText: string;
}

export interface ImplementationReportState {
  supportTeam: string;
  placeAndDate: string;
  blocks: ImplementationBlock[];
}

export type AttitudinalGroup = '7B_2M' | '3M_4M' | 'NEE' | 'OAT';

export interface AttitudinalObjective {
  id: string;
  code: string;
  group: AttitudinalGroup;
  groupLabel: string;
  description: string;
}

export interface CurricularTeacherEntry {
  id: string;
  name: string;
  role: 'Docente' | 'Educadora Diferencial' | 'Equipo de Apoyo';
  specialty?: string;
}

export interface SubjectModificationOverride {
  customName?: string;
  editedOas?: LearningObjective[];
}

export interface CurricularAnalysisReport {
  id: string;
  year: number; // 2026..2030
  establishmentName: string;
  teacherName: string;
  supportTeam: string;
  educadoraDiferencialName: string;
  directorName: string;
  gradeLevel: GradeLevelId;
  sections: CourseSection[];
  courseCustomLabel: string;
  subjectId: SubjectId;
  differentiatedOptionId?: string;
  customSubjectName: string;
  studentsEnrolled: string;
  placeAndDate: string;

  // II. A.1. Cobertura curricular
  totalOas: number;
  oaAbordados: number;
  oaNoAbordados: number;

  // II. A.2. Objetivos de Aprendizaje Actitudinales y Transversales
  attitudinalAddressedText: string;
  attitudinalStrengthenText: string;
  selectedAttitudinalAddressedIds: string[];
  selectedAttitudinalStrengthenIds: string[];

  // B. Análisis del logro de los OA abordados
  oaLogrados: number;
  oaParcialmenteLogrados: number;
  oaNoLogrados: number;
  sinEvidenciaSuficiente: number;

  // C. Identificación y descripción de los OA pendientes
  oaNoAbordadosIds: string[];
  oaNoAbordadosDesc: string;
  oaParcialmenteLogradosIds: string[];
  oaParcialmenteLogradosDesc: string;
  oaNoLogradosIds: string[];
  oaNoLogradosDesc: string;
  oaSinEvidenciaIds: string[];
  oaSinEvidenciaDesc: string;

  // D. Análisis y proyección pedagógica (year + 1)
  factoresIncidieron: string;
  estrategiasPendientes: string;
  monitoreoAvances: string;

  // Estrategias seleccionadas del banco de 50 (para apoyar sección D)
  selectedStrategyIds: string[];
}

export type DifferentiatedAreaId =
  | 'lenguaje'
  | 'filosofia'
  | 'historia'
  | 'matematica'
  | 'ciencias'
  | 'artes'
  | 'educacion_fisica';

export interface DifferentiatedSubjectOption {
  id: string;
  area: DifferentiatedAreaId;
  areaLabel: string;
  name: string;
  shortDescription: string;
  oas: LearningObjective[];
  suggestedActivities: string[];
}

export type PlanningColumnField =
  | 'week'
  | 'hours'
  | 'oa'
  | 'activities'
  | 'evaluation'
  | 'custom_1'
  | 'custom_2';

export interface PlanningColumnConfig {
  id: string;
  header: string;
  mappedField: PlanningColumnField;
  visible: boolean;
}

export interface PlanningTemplateModel {
  id: string;
  name: string;
  isDefault?: boolean;
  institutionName: string;
  department: string;
  email: string;
  documentTitle: string; // e.g. "PLANIFICACIÓN ANUAL {year}"
  logoDataUrl: string | null; // null => default /logo-lba.jpg
  uploadedFileName?: string;
  uploadedPreviewText?: string;
  columns: PlanningColumnConfig[];
}



