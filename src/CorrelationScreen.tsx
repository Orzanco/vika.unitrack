import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useApp } from './context';
import { Subject } from './types';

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

const { width } = Dimensions.get('window');
const NODE_WIDTH = 70;
const NODE_HEIGHT = 50;

export function CorrelationScreen() {
  const { state, getAvailableSubjects } = useApp();
  const availableSubjects = getAvailableSubjects();

  const subjectsBySemester = state.subjects.reduce((acc, subject) => {
    if (!acc[subject.semester]) {
      acc[subject.semester] = [];
    }
    acc[subject.semester].push(subject);
    return acc;
  }, {} as Record<number, Subject[]>);

  const semesters = Object.keys(subjectsBySemester).map(Number).sort((a, b) => a - b);

  const getNodeColor = (subject: Subject) => {
    if (subject.status === 'approved' || subject.status === 'promoted') {
      return COLORS.secondary;
    }
    if (subject.status === 'en_course') {
      return COLORS.primary;
    }
    if (subject.status === 'regular') {
      return COLORS.accent;
    }
    const isAvailable = availableSubjects.some(s => s.id === subject.id);
    if (isAvailable) {
      return '#60A5FA';
    }
    return COLORS.textSecondary;
  };

  const renderConnections = () => {
    const lines: React.ReactNode[] = [];
    const nodePositions: { [id: string]: { x: number; y: number } } = {};

    semesters.forEach((semester, colIndex) => {
      subjectsBySemester[semester].forEach((subject, rowIndex) => {
        const x = colIndex * (NODE_WIDTH + 24) + 40;
        const y = rowIndex * (NODE_HEIGHT + 16) + 80;
        nodePositions[subject.id] = { x, y };
      });
    });

    state.subjects.forEach((subject) => {
      if (!nodePositions[subject.id]) return;
      const startPos = nodePositions[subject.id];

      subject.correlationIds.forEach((corrId) => {
        const endPos = nodePositions[corrId];
        if (!endPos) return;

        const isEndApproved = state.subjects.find(s => s.id === corrId)?.status === 'approved' ||
                              state.subjects.find(s => s.id === corrId)?.status === 'promoted';

        lines.push(
          <View
            key={`${subject.id}-${corrId}`}
            style={[
              styles.connectionLine,
              {
                left: startPos.x + NODE_WIDTH / 2,
                top: startPos.y + NODE_HEIGHT / 2,
                width: Math.abs(endPos.x - startPos.x),
                height: 2,
                transform: [
                  { translateX: endPos.x > startPos.x ? 0 : -Math.abs(endPos.x - startPos.x) },
                  { translateY: (endPos.y - startPos.y) / 2 },
                ],
                backgroundColor: isEndApproved ? COLORS.secondary : COLORS.textSecondary,
              },
            ]}
          />
        );
      });
    });

    return lines;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mapa de Correlatividades</Text>
        <Text style={styles.subtitle}>{state.subjects.length} materias</Text>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.secondary }]} />
          <Text style={styles.legendText}>Aprobada</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
          <Text style={styles.legendText}>Cursando</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.accent }]} />
          <Text style={styles.legendText}>Regular</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#60A5FA' }]} />
          <Text style={styles.legendText}>Disponible</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.textSecondary }]} />
          <Text style={styles.legendText}>Pendiente</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.mapContainer}>
          <View style={[styles.mapContent, { width: Math.max(width, semesters.length * (NODE_WIDTH + 24) + 40) }]}>
            {renderConnections()}
            {semesters.map((semester) => (
              <View key={semester} style={[styles.semesterColumn, { left: semester * (NODE_WIDTH + 24) }]}>
                <Text style={styles.semesterLabel}>Cuatrimestre {semester}</Text>
                {subjectsBySemester[semester].map((subject) => (
                  <View
                    key={subject.id}
                    style={[styles.node, { backgroundColor: getNodeColor(subject) }]}
                  >
                    <Text style={styles.nodeCode} numberOfLines={1}>{subject.code}</Text>
                    <Text style={styles.nodeName} numberOfLines={1}>{subject.name}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </ScrollView>
    </View>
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
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.surface,
    opacity: 0.9,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.background,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    marginBottom: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 4,
  },
  legendText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  mapContainer: {
    flex: 1,
  },
  mapContent: {
    minHeight: 400,
    padding: 20,
    position: 'relative',
  },
  semesterColumn: {
    position: 'absolute',
    top: 0,
    alignItems: 'center',
  },
  semesterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  node: {
    width: NODE_WIDTH,
    height: NODE_HEIGHT,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    padding: 4,
  },
  nodeCode: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  nodeName: {
    fontSize: 8,
    color: COLORS.surface,
    opacity: 0.9,
    textAlign: 'center',
  },
  connectionLine: {
    position: 'absolute',
  },
});
