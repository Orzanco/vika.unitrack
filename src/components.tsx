import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Subject, SubjectStatus } from './types';

const COLORS = {
  primary: '#2563EB',
  secondary: '#10B981',
  accent: '#F59E0B',
  danger: '#EF4444',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
};

const statusColors: Record<SubjectStatus, string> = {
  pending: '#64748B',
  en_course: '#2563EB',
  regular: '#F59E0B',
  approved: '#10B981',
  promoted: '#8B5CF6',
};

const statusLabels: Record<SubjectStatus, string> = {
  pending: 'Pendiente',
  en_course: 'Cursando',
  regular: 'Regular',
  approved: 'Aprobada',
  promoted: 'Promocionada',
};

interface SubjectCardProps {
  subject: Subject;
  onPress?: () => void;
}

export function SubjectCard({ subject, onPress }: SubjectCardProps) {
  const statusColor = statusColors[subject.status];
  const statusLabel = statusLabels[subject.status];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardHeader}>
        <View style={styles.codeContainer}>
          <Text style={styles.code}>{subject.code}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
      </View>
      <Text style={styles.name}>{subject.name}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.semester}>Cuatrimestre {subject.semester}</Text>
        {subject.finalGrade !== undefined && (
          <Text style={styles.grade}>Nota: {subject.finalGrade}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

interface ProgressRingProps {
  progress: number;
  size?: number;
  color?: string;
  label: string;
}

export function ProgressRing({ progress, size = 80, color = COLORS.primary, label }: ProgressRingProps) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progressOffset = circumference - (progress / 100) * circumference;

  return (
    <View style={[styles.progressContainer, { width: size, height: size }]}>
      <View style={styles.progressRing}>
        <Text style={styles.progressText}>{Math.round(progress)}%</Text>
      </View>
      <Text style={styles.progressLabel}>{label}</Text>
    </View>
  );
}

interface AlertBannerProps {
  title: string;
  message: string;
  type?: 'warning' | 'danger' | 'info';
}

export function AlertBanner({ title, message, type = 'warning' }: AlertBannerProps) {
  const bgColor = type === 'danger' ? COLORS.danger : type === 'info' ? COLORS.primary : COLORS.accent;
  
  return (
    <View style={[styles.alertBanner, { backgroundColor: bgColor }]}>
      <Text style={styles.alertTitle}>{title}</Text>
      <Text style={styles.alertMessage}>{message}</Text>
    </View>
  );
}

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  color?: string;
}

export function StatsCard({ title, value, subtitle, color = COLORS.primary }: StatsCardProps) {
  return (
    <View style={styles.statsCard}>
      <Text style={styles.statsTitle}>{title}</Text>
      <Text style={[styles.statsValue, { color }]}>{value}</Text>
      {subtitle && <Text style={styles.statsSubtitle}>{subtitle}</Text>}
    </View>
  );
}

interface ExamDateCardProps {
  subjectName: string;
  inscriptionStart: string;
  inscriptionEnd: string;
  examDate: string;
  callNumber: number;
  onPress?: () => void;
}

export function ExamDateCard({ subjectName, inscriptionStart, inscriptionEnd, examDate, callNumber, onPress }: ExamDateCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-AR');
  };

  return (
    <TouchableOpacity style={styles.examCard} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.examHeader}>
        <Text style={styles.examSubject}>{subjectName}</Text>
        <Text style={styles.examCall}>Llamado {callNumber}</Text>
      </View>
      <View style={styles.examDates}>
        <Text style={styles.examDateLabel}>Inscripción:</Text>
        <Text style={styles.examDateValue}>{formatDate(inscriptionStart)} - {formatDate(inscriptionEnd)}</Text>
      </View>
      <View style={styles.examDates}>
        <Text style={styles.examDateLabel}>Examen:</Text>
        <Text style={[styles.examDateValue, { color: COLORS.primary }]}>{formatDate(examDate)}</Text>
      </View>
    </TouchableOpacity>
  );
}

interface CorrelationNodeProps {
  subject: Subject;
  isAvailable: boolean;
  onPress?: () => void;
}

export function CorrelationNode({ subject, isAvailable, onPress }: CorrelationNodeProps) {
  let nodeColor = COLORS.textSecondary;
  if (subject.status === 'approved' || subject.status === 'promoted') {
    nodeColor = COLORS.secondary;
  } else if (subject.status === 'en_course') {
    nodeColor = COLORS.primary;
  } else if (subject.status === 'regular') {
    nodeColor = COLORS.accent;
  } else if (isAvailable) {
    nodeColor = '#60A5FA';
  }

  return (
    <TouchableOpacity style={[styles.correlationNode, { backgroundColor: nodeColor }]} onPress={onPress}>
      <Text style={styles.nodeCode}>{subject.code}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  codeContainer: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  code: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.surface,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  semester: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  grade: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  progressContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRing: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
    borderWidth: 8,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  progressLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  alertBanner: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.surface,
    marginBottom: 4,
  },
  alertMessage: {
    fontSize: 12,
    color: COLORS.surface,
    opacity: 0.9,
  },
  statsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  statsValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statsSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  examCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  examSubject: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  examCall: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  examDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  examDateLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  examDateValue: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  correlationNode: {
    width: 60,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
  },
  nodeCode: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.surface,
  },
});
