import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useApp } from './context';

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

export function SettingsScreen() {
  const { state, updateSettings, getProgressStats, getAverages, getExpiringSubjects } = useApp();
  const [careerName, setCareerName] = useState(state.settings.careerName);
  const [totalSubjects, setTotalSubjects] = useState(state.settings.totalSubjects.toString());
  const [graduationCredits, setGraduationCredits] = useState(state.settings.graduationCredits.toString());

  const stats = getProgressStats();
  const averages = getAverages();
  const expiringSubjects = getExpiringSubjects(6);

  const handleSave = () => {
    updateSettings({
      careerName: careerName.trim(),
      totalSubjects: parseInt(totalSubjects) || 0,
      graduationCredits: parseInt(graduationCredits) || 0,
    });
    Alert.alert('Éxito', 'Configuración guardada');
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    date.setFullYear(date.getFullYear() + 3);
    return date.toLocaleDateString('es-AR');
  };

  const getDaysUntilExpiry = (dateStr: string) => {
    const expiryDate = new Date(dateStr);
    expiryDate.setFullYear(expiryDate.getFullYear() + 3);
    const now = new Date();
    const diff = expiryDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Configuración</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Datos de la Carrera</Text>
        
        <Text style={styles.inputLabel}>Nombre de la Carrera</Text>
        <TextInput
          style={styles.input}
          value={careerName}
          onChangeText={setCareerName}
          placeholder="Ej: Ingeniería en Sistemas"
        />

        <Text style={styles.inputLabel}>Total de Materias</Text>
        <TextInput
          style={styles.input}
          value={totalSubjects}
          onChangeText={setTotalSubjects}
          placeholder="Ej: 40"
          keyboardType="numeric"
        />

        <Text style={styles.inputLabel}>Créditos para Graduarse</Text>
        <TextInput
          style={styles.input}
          value={graduationCredits}
          onChangeText={setGraduationCredits}
          placeholder="Ej: 300"
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Guardar Configuración</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estadísticas</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round(stats.approvedProgress)}%</Text>
            <Text style={styles.statLabel}>Progreso Finales</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round(stats.courseProgress)}%</Text>
            <Text style={styles.statLabel}>Progreso Cursada</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{averages.withFails.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Promedio c/ Aplazos</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{averages.withoutFails.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Promedio s/ Aplazos</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alertas de Vencimiento</Text>
        <Text style={styles.sectionSubtitle}>Materias que vencen en los próximos 6 meses</Text>
        
        {expiringSubjects.length === 0 ? (
          <Text style={styles.emptyText}>No hay materias por vencer</Text>
        ) : (
          expiringSubjects.map(subject => {
            const days = getDaysUntilExpiry(subject.regularizedDate!);
            return (
              <View key={subject.id} style={styles.expiringCard}>
                <View style={styles.expiringInfo}>
                  <Text style={styles.expiringName}>{subject.name}</Text>
                  <Text style={styles.expiringDate}>Vence: {formatDate(subject.regularizedDate!)}</Text>
                </View>
                <View style={[styles.expiringBadge, days < 90 && styles.expiringBadgeDanger]}>
                  <Text style={styles.expiringDays}>{days} días</Text>
                </View>
              </View>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Acerca de UniTrack</Text>
        <Text style={styles.aboutText}>
          UniTrack - Gestor de Trayectoria Universitaria{'\n'}
          Versión 1.0.0{'\n\n'}
          Centraliza tu vida académica en un solo lugar.
        </Text>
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
  section: {
    backgroundColor: COLORS.surface,
    margin: 16,
    marginBottom: 0,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 12,
    marginTop: -8,
  },
  inputLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
    marginTop: 12,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.surface,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    paddingVertical: 20,
  },
  expiringCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  expiringInfo: {
    flex: 1,
  },
  expiringName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  expiringDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  expiringBadge: {
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  expiringBadgeDanger: {
    backgroundColor: COLORS.danger,
  },
  expiringDays: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.surface,
  },
  aboutText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
