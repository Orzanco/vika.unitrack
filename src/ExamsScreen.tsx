import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { useApp } from './context';
import { ExamDateCard } from './components';
import { ExamDate } from './types';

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

export function ExamsScreen() {
  const { state, addExamDate, updateExamDate, deleteExamDate, getSubjectsReadyToExam } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingExam, setEditingExam] = useState<ExamDate | null>(null);
  const [filter, setFilter] = useState<'upcoming' | 'past'>('upcoming');

  const [formData, setFormData] = useState({
    subjectId: '',
    inscriptionStart: '',
    inscriptionEnd: '',
    examDate: '',
    callNumber: '1' as '1' | '2' | '3',
  });

  const readySubjects = getSubjectsReadyToExam();

  const sortedExams = [...state.examDates].sort((a, b) => {
    const dateA = new Date(a.examDate).getTime();
    const dateB = new Date(b.examDate).getTime();
    return filter === 'upcoming' ? dateA - dateB : dateB - dateA;
  });

  const filteredExams = sortedExams.filter(exam => {
    const examDate = new Date(exam.examDate);
    const now = new Date();
    return filter === 'upcoming' ? examDate >= now : examDate < now;
  });

  const openModal = (exam?: ExamDate) => {
    if (exam) {
      setEditingExam(exam);
      setFormData({
        subjectId: exam.subjectId,
        inscriptionStart: exam.inscriptionStart.split('T')[0],
        inscriptionEnd: exam.inscriptionEnd.split('T')[0],
        examDate: exam.examDate.split('T')[0],
        callNumber: exam.callNumber.toString() as '1' | '2' | '3',
      });
    } else {
      setEditingExam(null);
      setFormData({
        subjectId: readySubjects[0]?.id || '',
        inscriptionStart: '',
        inscriptionEnd: '',
        examDate: '',
        callNumber: '1',
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.subjectId || !formData.examDate) {
      Alert.alert('Error', 'Selecciona una materia y fecha');
      return;
    }

    const examDate: ExamDate = {
      id: editingExam?.id || Date.now().toString(),
      subjectId: formData.subjectId,
      inscriptionStart: new Date(formData.inscriptionStart).toISOString(),
      inscriptionEnd: new Date(formData.inscriptionEnd).toISOString(),
      examDate: new Date(formData.examDate).toISOString(),
      callNumber: parseInt(formData.callNumber) as 1 | 2 | 3,
    };

    if (editingExam) {
      updateExamDate(examDate);
    } else {
      addExamDate(examDate);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Confirmar', '¿Eliminar esta fecha?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteExamDate(id) },
    ]);
  };

  const getSubjectName = (subjectId: string) => {
    return state.subjects.find(s => s.id === subjectId)?.name || 'Materia';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mesas de Examen</Text>
        <Text style={styles.subtitle}>{state.examDates.length} fechas registradas</Text>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity style={[styles.filterChip, filter === 'upcoming' && styles.filterChipActive]} onPress={() => setFilter('upcoming')}>
          <Text style={[styles.filterText, filter === 'upcoming' && styles.filterTextActive]}>Próximas</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterChip, filter === 'past' && styles.filterChipActive]} onPress={() => setFilter('past')}>
          <Text style={[styles.filterText, filter === 'past' && styles.filterTextActive]}>Pasadas</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.list}>
        {filteredExams.length === 0 ? (
          <Text style={styles.emptyText}>No hay exámenes {filter === 'upcoming' ? 'próximos' : 'pasados'}</Text>
        ) : (
          filteredExams.map(exam => (
            <TouchableOpacity key={exam.id} onPress={() => openModal(exam)} onLongPress={() => handleDelete(exam.id)}>
              <ExamDateCard
                subjectName={getSubjectName(exam.subjectId)}
                inscriptionStart={exam.inscriptionStart}
                inscriptionEnd={exam.inscriptionEnd}
                examDate={exam.examDate}
                callNumber={exam.callNumber}
              />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => openModal()}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>{editingExam ? 'Editar' : 'Nueva'} Fecha</Text>

              <Text style={styles.inputLabel}>Materia</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectPicker}>
                {readySubjects.map(subject => (
                  <TouchableOpacity
                    key={subject.id}
                    style={[styles.subjectOption, formData.subjectId === subject.id && styles.subjectOptionActive]}
                    onPress={() => setFormData({...formData, subjectId: subject.id})}
                  >
                    <Text style={[styles.subjectOptionText, formData.subjectId === subject.id && styles.subjectOptionTextActive]} numberOfLines={1}>{subject.code}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Llamado</Text>
              <View style={styles.callContainer}>
                {[1, 2, 3].map(num => (
                  <TouchableOpacity key={num} style={[styles.callOption, formData.callNumber === num.toString() && styles.callOptionActive]} onPress={() => setFormData({...formData, callNumber: num.toString() as '1' | '2' | '3'})}>
                    <Text style={[styles.callOptionText, formData.callNumber === num.toString() && styles.callOptionTextActive]}>{num}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Fecha de Inscripción (Inicio)</Text>
              <TextInput style={styles.input} value={formData.inscriptionStart} onChangeText={(t) => setFormData({...formData, inscriptionStart: t})} placeholder="YYYY-MM-DD" />

              <Text style={styles.inputLabel}>Fecha de Inscripción (Fin)</Text>
              <TextInput style={styles.input} value={formData.inscriptionEnd} onChangeText={(t) => setFormData({...formData, inscriptionEnd: t})} placeholder="YYYY-MM-DD" />

              <Text style={styles.inputLabel}>Fecha de Examen</Text>
              <TextInput style={styles.input} value={formData.examDate} onChangeText={(t) => setFormData({...formData, examDate: t})} placeholder="YYYY-MM-DD" />

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setShowModal(false)}>
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                  <Text style={styles.saveButtonText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.surface,
    opacity: 0.9,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
  },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    marginRight: 12,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.surface,
    fontWeight: '600',
  },
  list: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    marginTop: 40,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    fontSize: 28,
    color: COLORS.surface,
    fontWeight: '300',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 20,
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
  subjectPicker: {
    marginTop: 4,
  },
  subjectOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    marginRight: 8,
    maxWidth: 100,
  },
  subjectOptionActive: {
    backgroundColor: COLORS.primary,
  },
  subjectOptionText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  subjectOptionTextActive: {
    color: COLORS.surface,
  },
  callContainer: {
    flexDirection: 'row',
    marginTop: 4,
  },
  callOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  callOptionActive: {
    backgroundColor: COLORS.primary,
  },
  callOptionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  callOptionTextActive: {
    color: COLORS.surface,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 20,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    marginRight: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    marginLeft: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 15,
    color: COLORS.surface,
    fontWeight: '600',
  },
});
