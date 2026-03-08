export type SubjectStatus = 'pending' | 'en_course' | 'regular' | 'approved' | 'promoted';

export interface Subject {
  id: string;
  name: string;
  code: string;
  semester: number;
  credits: number;
  status: SubjectStatus;
  partialGrades: number[];
  tpGrades: number[];
  finalGrade?: number;
  regularizedDate?: string;
  approvedDate?: string;
  correlationIds: string[];
  pdfUri?: string;
  pdfPageNumber?: number;
}

export interface ExamDate {
  id: string;
  subjectId: string;
  inscriptionStart: string;
  inscriptionEnd: string;
  examDate: string;
  callNumber: 1 | 2 | 3;
}

export interface Settings {
  careerName: string;
  totalSubjects: number;
  graduationCredits: number;
}

export interface AppState {
  subjects: Subject[];
  examDates: ExamDate[];
  settings: Settings;
}

export type AppAction =
  | { type: 'ADD_SUBJECT'; payload: Subject }
  | { type: 'UPDATE_SUBJECT'; payload: Subject }
  | { type: 'DELETE_SUBJECT'; payload: string }
  | { type: 'ADD_EXAM_DATE'; payload: ExamDate }
  | { type: 'UPDATE_EXAM_DATE'; payload: ExamDate }
  | { type: 'DELETE_EXAM_DATE'; payload: string }
  | { type: 'SET_SETTINGS'; payload: Settings }
  | { type: 'LOAD_STATE'; payload: AppState };
