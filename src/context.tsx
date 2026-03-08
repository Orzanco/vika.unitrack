import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppAction, Subject, ExamDate, Settings } from './types';

const initialSettings: Settings = {
  careerName: '',
  totalSubjects: 0,
  graduationCredits: 0,
};

const initialState: AppState = {
  subjects: [],
  examDates: [],
  settings: initialSettings,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_SUBJECT':
      return { ...state, subjects: [...state.subjects, action.payload] };
    case 'UPDATE_SUBJECT':
      return {
        ...state,
        subjects: state.subjects.map((s) =>
          s.id === action.payload.id ? action.payload : s
        ),
      };
    case 'DELETE_SUBJECT':
      return {
        ...state,
        subjects: state.subjects.filter((s) => s.id !== action.payload),
      };
    case 'ADD_EXAM_DATE':
      return { ...state, examDates: [...state.examDates, action.payload] };
    case 'UPDATE_EXAM_DATE':
      return {
        ...state,
        examDates: state.examDates.map((e) =>
          e.id === action.payload.id ? action.payload : e
        ),
      };
    case 'DELETE_EXAM_DATE':
      return {
        ...state,
        examDates: state.examDates.filter((e) => e.id !== action.payload),
      };
    case 'SET_SETTINGS':
      return { ...state, settings: action.payload };
    case 'LOAD_STATE':
      return action.payload;
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  addSubject: (subject: Subject) => void;
  updateSubject: (subject: Subject) => void;
  deleteSubject: (id: string) => void;
  addExamDate: (examDate: ExamDate) => void;
  updateExamDate: (examDate: ExamDate) => void;
  deleteExamDate: (id: string) => void;
  updateSettings: (settings: Settings) => void;
  getAvailableSubjects: () => Subject[];
  getSubjectsReadyToExam: () => Subject[];
  getExpiringSubjects: (months: number) => Subject[];
  getProgressStats: () => { courseProgress: number; approvedProgress: number };
  getAverages: () => { withFails: number; withoutFails: number };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = '@unitrack_state';

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    loadState();
  }, []);

  useEffect(() => {
    saveState();
  }, [state]);

  const loadState = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        dispatch({ type: 'LOAD_STATE', payload: parsed });
      }
    } catch (error) {
      console.error('Error loading state:', error);
    }
  };

  const saveState = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Error saving state:', error);
    }
  };

  const addSubject = (subject: Subject) => {
    dispatch({ type: 'ADD_SUBJECT', payload: subject });
  };

  const updateSubject = (subject: Subject) => {
    dispatch({ type: 'UPDATE_SUBJECT', payload: subject });
  };

  const deleteSubject = (id: string) => {
    dispatch({ type: 'DELETE_SUBJECT', payload: id });
  };

  const addExamDate = (examDate: ExamDate) => {
    dispatch({ type: 'ADD_EXAM_DATE', payload: examDate });
  };

  const updateExamDate = (examDate: ExamDate) => {
    dispatch({ type: 'UPDATE_EXAM_DATE', payload: examDate });
  };

  const deleteExamDate = (id: string) => {
    dispatch({ type: 'DELETE_EXAM_DATE', payload: id });
  };

  const updateSettings = (settings: Settings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  };

  const getAvailableSubjects = (): Subject[] => {
    return state.subjects.filter((subject) => {
      if (subject.status !== 'pending' && subject.status !== 'regular') return false;
      if (subject.correlationIds.length === 0) return true;
      return subject.correlationIds.every((corrId) => {
        const corrSubject = state.subjects.find((s) => s.id === corrId);
        return corrSubject?.status === 'approved' || corrSubject?.status === 'promoted';
      });
    });
  };

  const getSubjectsReadyToExam = (): Subject[] => {
    return state.subjects.filter((subject) => {
      if (subject.status !== 'regular') return false;
      if (subject.correlationIds.length === 0) return true;
      return subject.correlationIds.every((corrId) => {
        const corrSubject = state.subjects.find((s) => s.id === corrId);
        return corrSubject?.status === 'approved' || corrSubject?.status === 'promoted';
      });
    });
  };

  const getExpiringSubjects = (months: number): Subject[] => {
    const now = new Date();
    const thresholdDate = new Date(now.getTime() + months * 30 * 24 * 60 * 60 * 1000);
    
    return state.subjects
      .filter((subject) => {
        if (!subject.regularizedDate) return false;
        const expiryDate = new Date(subject.regularizedDate);
        expiryDate.setFullYear(expiryDate.getFullYear() + 3);
        return expiryDate <= thresholdDate && expiryDate > now;
      })
      .sort((a, b) => {
        const dateA = new Date(a.regularizedDate!);
        dateA.setFullYear(dateA.getFullYear() + 3);
        const dateB = new Date(b.regularizedDate!);
        dateB.setFullYear(dateB.getFullYear() + 3);
        return dateA.getTime() - dateB.getTime();
      });
  };

  const getProgressStats = () => {
    const total = state.settings.totalSubjects || state.subjects.length || 1;
    const approved = state.subjects.filter(
      (s) => s.status === 'approved' || s.status === 'promoted'
    ).length;
    const regular = state.subjects.filter(
      (s) => s.status === 'regular' || s.status === 'en_course' || s.status === 'approved' || s.status === 'promoted'
    ).length;
    
    return {
      courseProgress: (regular / total) * 100,
      approvedProgress: (approved / total) * 100,
    };
  };

  const getAverages = () => {
    const subjectsWithFinal = state.subjects.filter(
      (s) => s.finalGrade !== undefined && s.finalGrade !== null
    );
    
    if (subjectsWithFinal.length === 0) {
      return { withFails: 0, withoutFails: 0 };
    }

    const withFails = subjectsWithFinal.reduce((sum, s) => sum + (s.finalGrade || 0), 0) / subjectsWithFinal.length;
    
    const withoutFailsSubjects = subjectsWithFinal.filter((s) => (s.finalGrade || 0) >= 4);
    const withoutFails = withoutFailsSubjects.length > 0
      ? withoutFailsSubjects.reduce((sum, s) => sum + (s.finalGrade || 0), 0) / withoutFailsSubjects.length
      : 0;

    return { withFails, withoutFails };
  };

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        addSubject,
        updateSubject,
        deleteSubject,
        addExamDate,
        updateExamDate,
        deleteExamDate,
        updateSettings,
        getAvailableSubjects,
        getSubjectsReadyToExam,
        getExpiringSubjects,
        getProgressStats,
        getAverages,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
