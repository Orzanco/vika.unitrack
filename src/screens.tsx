import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useApp } from './context';
import { SubjectCard, AlertBanner, StatsCard } from './components';
import { useNavigation } from '@react-navigation/native';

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

export function DashboardScreen() {
  const { state, getAvailableSubjects, getSubjectsReadyToExam, getExpiringSubjects, getProgressStats, getAverages } = useApp();
  const navigation = useNavigation<any>();

  const stats = getProgressStats();
  const averages = getAverages();
  const availableSubjects = getAvailableSubjects();
  const readyToExam = getSubjectsReadyToExam();
  const expiringSubjects = getExpiringSubjects(3);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>UniTrack</Text>
        <Text style={styles.subtitle}>{state.settings.careerName || 'Tu Trayectoria'}</Text>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Progreso Académico</Text>
          <View style={styles.progressRow}>
            <View style={styles.progressItem}>
              <View style={[styles.progressCircle, { borderColor: COLORS.secondary }]}>
                <Text style={styles.progressText}>{Math.round(stats.approvedProgress)}%</Text>
              </View>
              <Text style={styles.progressLabel}>Finales</Text>
            </View>
            <View style={styles.progressItem}>
              <View style={[styles.progressCircle, { borderColor: COLORS.primary }]}>
                <Text style={styles.progressText}>{Math.round(stats.courseProgress)}%</Text>
              </View>
              <Text style={styles.progressLabel}>Cursada</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.averagesSection}>
        <Text style={styles.sectionTitle}>Promedios</Text>
        <View style={styles.averagesRow}>
          <StatsCard
            title="Con Aplazos"
            value={averages.withFails.toFixed(2)}
            color={COLORS.textPrimary}
          />
          <StatsCard
            title="Sin Aplazos"
            value={averages.withoutFails.toFixed(2)}
            color={COLORS.secondary}
          />
        </View>
      </View>

      {expiringSubjects.length > 0 && (
        <View style={styles.alertSection}>
          <AlertBanner
            title={`${expiringSubjects.length} materia(s) por vencer`}
            message="Revisiona las materias que están por perder la regularidad"
            type="danger"
          />
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Disponibles para Cursar</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Subjects')}>
            <Text style={styles.seeAll}>Ver todas</Text>
          </TouchableOpacity>
        </View>
        {availableSubjects.length === 0 ? (
          <Text style={styles.emptyText}>No hay materias disponibles</Text>
        ) : (
          availableSubjects.slice(0, 3).map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Listas para Rendir</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Exams')}>
            <Text style={styles.seeAll}>Ver todas</Text>
          </TouchableOpacity>
        </View>
        {readyToExam.length === 0 ? (
          <Text style={styles.emptyText}>No hay materias para rendir</Text>
        ) : (
          readyToExam.slice(0, 3).map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: COLORS.primary,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.surface,
    opacity: 0.9,
  },
  progressSection: {
    padding: 16,
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  progressItem: {
    alignItems: 'center',
  },
  progressCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  progressText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  progressLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  averagesSection: {
    paddingHorizontal: 16,
  },
  averagesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  alertSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  seeAll: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
});
