import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { useApp } from './context';
import { SubjectCard } from './components';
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

const statusOptions: { value: SubjectStatus; label: string }[] = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'en_course', label: 'Cursando' },
  { value: 'regular', label: 'Regular' },
  { value: 'approved', label: 'Aprobada' },
  { value: 'promoted', label: 'Promocionada' },
];

export function SubjectsScreen() {
  const { state, addSubject, updateSubject, deleteSubject } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [filter, setFilter] = useState<SubjectStatus | 'all'>('all');

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    semester: '1',
    credits: '4',
    status: 'pending' as SubjectStatus,
    finalGrade: '',
    partialGrades: '',
    tpGrades: '',
  });

  const filteredSubjects = filter === 'all'
    ? state.subjects
    : state.subjects.filter(s => s.status === filter);

  const openModal = (subject?: Subject) => {
    if (subject) {
      setEditingSubject(subject);
      setFormData({
        name: subject.name,
        code: subject.code,
        semester: subject.semester.toString(),
        credits: subject.credits.toString(),
        status: subject.status,
        finalGrade: subject.finalGrade?.toString() || '',
        partialGrades: subject.partialGrades.join(', '),
        tpGrades: subject.tpGrades.join(', '),
      });
    } else {
      setEditingSubject(null);
      setFormData({
        name: '',
        code: '',
        semester: '1',
        credits: '4',
        status: 'pending',
        finalGrade: '',
        partialGrades: '',
        tpGrades: '',
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.name.trim() || !formData.code.trim()) {
      Alert.alert('Error', 'Nombre y código son obligatorios');
      return;
    }

    const partialGrades = formData.partialGrades.split(',').map(g => parseFloat(g.trim())).filter(g => !isNaN(g));
    const tpGrades = formData.tpGrades.split(',').map(g => parseFloat(g.trim())).filter(g => !isNaN(g));
    const finalGrade = formData.finalGrade ? parseFloat(formData.finalGrade) : undefined;

    const subject: Subject = {
      id: editingSubject?.id || Date.now().toString(),
      name: formData.name.trim(),
      code: formData.code.trim(),
      semester: parseInt(formData.semester) || 1,
      credits: parseInt(formData.credits) || 4,
      status: formData.status,
      partialGrades,
      tpGrades,
      finalGrade: finalGrade,
      regularizedDate: editingSubject?.regularizedDate,
      approvedDate: editingSubject?.approvedDate,
      correlationIds: editingSubject?.correlationIds || [],
    };

    if (formData.status === 'regular' && !editingSubject?.regularizedDate) {
      subject.regularizedDate = new Date().toISOString();
    }
    if ((formData.status === 'approved' || formData.status === 'promoted') && !editingSubject?.approvedDate) {
      subject.approvedDate = new Date().toISOString();
    }

    if (editingSubject) {
      updateSubject(subject);
    } else {
      addSubject(subject);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Confirmar', '¿Eliminar esta materia?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteSubject(id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Materias</Text>
        <Text style={styles.count}>{state.subjects.length} materias</Text>
      </View>

      <ScrollView horizontal style={styles.filterContainer} showsHorizontalScrollIndicator={false}>
        <TouchableOpacity style={[styles.filterChip, filter === 'all' && styles.filterChipActive]} onPress={() => setFilter('all')}>
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>Todas</Text>
        </TouchableOpacity>
        {statusOptions.map(opt => (
          <TouchableOpacity key={opt.value} style={[styles.filterChip, filter === opt.value && styles.filterChipActive]} onPress={() => setFilter(opt.value)}>
            <Text style={[styles.filterText, filter === opt.value && styles.filterTextActive]}>{opt.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.list}>
        {filteredSubjects.length === 0 ? (
          <Text style={styles.emptyText}>No hay materias</Text>
        ) : (
          filteredSubjects.map(subject => (
            <TouchableOpacity key={subject.id} onPress={() => openModal(subject)} onLongPress={() => handleDelete(subject.id)}>
              <SubjectCard subject={subject} />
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
              <Text style={styles.modalTitle}>{editingSubject ? 'Editar' : 'Nueva'} Materia</Text>
              
              <Text style={styles.inputLabel}>Nombre *</Text>
              <TextInput style={styles.input} value={formData.name} onChangeText={(t) => setFormData({...formData, name: t})} placeholder="Ej: Análisis Matemático I" />

              <Text style={styles.inputLabel}>Código *</Text>
              <TextInput style={styles.input} value={formData.code} onChangeText={(t) => setFormData({...formData, code: t})} placeholder="Ej: AM1" />

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>Cuatrimestre</Text>
                  <TextInput style={styles.input} value={formData.semester} onChangeText={(t) => setFormData({...formData, semester: t})} keyboardType="numeric" />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>Créditos</Text>
                  <TextInput style={styles.input} value={formData.credits} onChangeText={(t) => setFormData({...formData, credits: t})} keyboardType="numeric" />
                </View>
              </View>

              <Text style={styles.inputLabel}>Estado</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusContainer}>
                {statusOptions.map(opt => (
                  <TouchableOpacity key={opt.value} style={[styles.statusOption, formData.status === opt.value && styles.statusOptionActive]} onPress={() => setFormData({...formData, status: opt.value})}>
                    <Text style={[styles.statusOptionText, formData.status === opt.value && styles.statusOptionTextActive]}>{opt.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Nota Final</Text>
              <TextInput style={styles.input} value={formData.finalGrade} onChangeText={(t) => setFormData({...formData, finalGrade: t})} placeholder="Ej: 7" keyboardType="numeric" />

              <Text style={styles.inputLabel}>Notas Parciales (separadas por coma)</Text>
              <TextInput style={styles.input} value={formData.partialGrades} onChangeText={(t) => setFormData({...formData, partialGrades: t})} placeholder="Ej: 7, 8, 9" />

              <Text style={styles.inputLabel}>Notas TP (separadas por coma)</Text>
              <TextInput style={styles.input} value={formData.tpGrades} onChangeText={(t) => setFormData({...formData, tpGrades: t})} placeholder="Ej: 8, 9" />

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
  count: {
    fontSize: 14,
    color: COLORS.surface,
    opacity: 0.9,
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: 50,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: 13,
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  statusContainer: {
    marginTop: 4,
  },
  statusOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    marginRight: 8,
  },
  statusOptionActive: {
    backgroundColor: COLORS.primary,
  },
  statusOptionText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  statusOptionTextActive: {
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
