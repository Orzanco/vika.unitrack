import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Dimensions, Modal } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useApp } from './context';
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

const statusOptions: { value: SubjectStatus; label: string; color: string }[] = [
  { value: 'pending', label: 'Pendiente', color: COLORS.textSecondary },
  { value: 'en_course', label: 'Cursando', color: COLORS.primary },
  { value: 'regular', label: 'Regular', color: COLORS.accent },
  { value: 'approved', label: 'Aprobada', color: COLORS.secondary },
  { value: 'promoted', label: 'Promocionada', color: '#8B5CF6' },
];

export function PDFScreen() {
  const { state, addSubject, updateSubject } = useApp();
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [linkSubjectId, setLinkSubjectId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    semester: '1',
    credits: '4',
    status: 'pending' as SubjectStatus,
    finalGrade: '',
    pageNumber: '1',
  });

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (result.assets && result.assets[0]) {
        setPdfUri(result.assets[0].uri);
        setCurrentPage(1);
        Alert.alert('PDF cargado', 'Usa los botones para navegar las páginas y agregar materias');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar el PDF');
    }
  };

  const subjectsOnCurrentPage = state.subjects.filter(s => s.pdfPageNumber === currentPage);

  const handleAddSubject = () => {
    if (!formData.name.trim() || !formData.code.trim()) {
      Alert.alert('Error', 'Nombre y código son obligatorios');
      return;
    }

    const subject: Subject = {
      id: editingSubject?.id || Date.now().toString(),
      name: formData.name.trim(),
      code: formData.code.trim(),
      semester: parseInt(formData.semester) || 1,
      credits: parseInt(formData.credits) || 4,
      status: formData.status,
      partialGrades: editingSubject?.partialGrades || [],
      tpGrades: editingSubject?.tpGrades || [],
      finalGrade: formData.finalGrade ? parseFloat(formData.finalGrade) : undefined,
      regularizedDate: editingSubject?.regularizedDate,
      approvedDate: editingSubject?.approvedDate,
      correlationIds: editingSubject?.correlationIds || [],
      pdfUri: pdfUri || undefined,
      pdfPageNumber: parseInt(formData.pageNumber) || currentPage,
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

    setShowAddModal(false);
    setEditingSubject(null);
    setFormData({
      name: '',
      code: '',
      semester: '1',
      credits: '4',
      status: 'pending',
      finalGrade: '',
      pageNumber: currentPage.toString(),
    });
  };

  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setFormData({
      name: subject.name,
      code: subject.code,
      semester: subject.semester.toString(),
      credits: subject.credits.toString(),
      status: subject.status,
      finalGrade: subject.finalGrade?.toString() || '',
      pageNumber: (subject.pdfPageNumber || currentPage).toString(),
    });
    setShowAddModal(true);
  };

  const getStatusColor = (status: SubjectStatus) => {
    return statusOptions.find(s => s.value === status)?.color || COLORS.textSecondary;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Plan de Estudios</Text>
        <Text style={styles.subtitle}>
          {state.subjects.filter(s => s.pdfUri).length} materias cargadas del PDF
        </Text>
      </View>

      {!pdfUri ? (
        <View style={styles.uploadSection}>
          <TouchableOpacity style={styles.uploadButton} onPress={pickDocument}>
            <Text style={styles.uploadIcon}>📄</Text>
            <Text style={styles.uploadText}>Cargar Plan de Estudios (PDF)</Text>
            <Text style={styles.uploadSubtext}>
              Selecciona el PDF de tu plan de carrera
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.pdfControls}>
            <TouchableOpacity style={styles.navButton} onPress={() => setCurrentPage(p => Math.max(1, p - 1))}>
              <Text style={styles.navButtonText}>◀</Text>
            </TouchableOpacity>
            
            <View style={styles.pageInfo}>
              <Text style={styles.pageText}>Página {currentPage}</Text>
              <Text style={styles.pageInput} onPress={() => {
                Alert.prompt('Ir a página', 'Número de página:', (page) => {
                  const num = parseInt(page || '1');
                  if (num > 0 && num <= totalPages) {
                    setCurrentPage(num);
                  }
                });
              }}>Cambiar</Text>
            </View>

            <TouchableOpacity style={styles.navButton} onPress={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>
              <Text style={styles.navButtonText}>▶</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.pdfPlaceholder}>
            <Text style={styles.pdfPlaceholderText}>
              📄 Vista del PDF - Página {currentPage}
            </Text>
            <Text style={styles.pdfPlaceholderSubtext}>
              (Aquí se mostraría el contenido del PDF)
            </Text>
          </View>

          <View style={styles.subjectsSection}>
            <View style={styles.subjectsSectionHeader}>
              <Text style={styles.sectionTitle}>
                Materias en esta página ({subjectsOnCurrentPage.length})
              </Text>
              <TouchableOpacity 
                style={styles.addSubjectButton}
                onPress={() => {
                  setEditingSubject(null);
                  setFormData({
                    name: '',
                    code: '',
                    semester: '1',
                    credits: '4',
                    status: 'pending',
                    finalGrade: '',
                    pageNumber: currentPage.toString(),
                  });
                  setShowAddModal(true);
                }}
              >
                <Text style={styles.addSubjectButtonText}>+ Agregar</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.subjectsList}>
              {subjectsOnCurrentPage.length === 0 ? (
                <Text style={styles.emptyText}>
                  No hay materias en esta página. Toca "Agregar" para añadir una.
                </Text>
              ) : (
                subjectsOnCurrentPage.map(subject => (
                  <TouchableOpacity 
                    key={subject.id} 
                    style={styles.subjectItem}
                    onPress={() => openEditModal(subject)}
                  >
                    <View style={styles.subjectInfo}>
                      <Text style={styles.subjectCode}>{subject.code}</Text>
                      <Text style={styles.subjectName}>{subject.name}</Text>
                    </View>
                    <View style={[styles.subjectStatus, { backgroundColor: getStatusColor(subject.status) }]}>
                      <Text style={styles.subjectStatusText}>
                        {statusOptions.find(s => s.value === subject.status)?.label}
                      </Text>
                    </View>
                    {subject.finalGrade && (
                      <Text style={styles.subjectGrade}>Nota: {subject.finalGrade}</Text>
                    )}
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.changePdfButton} onPress={pickDocument}>
              <Text style={styles.changePdfText}>Cambiar PDF</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {editingSubject ? 'Editar' : 'Nueva'} Materia
              </Text>

              <Text style={styles.inputLabel}>Código *</Text>
              <TextInput 
                style={styles.input} 
                value={formData.code} 
                onChangeText={(t) => setFormData({...formData, code: t})} 
                placeholder="Ej: AM1" 
              />

              <Text style={styles.inputLabel}>Nombre *</Text>
              <TextInput 
                style={styles.input} 
                value={formData.name} 
                onChangeText={(t) => setFormData({...formData, name: t})} 
                placeholder="Ej: Análisis Matemático I" 
              />

              <Text style={styles.inputLabel}>Página del PDF</Text>
              <TextInput 
                style={styles.input} 
                value={formData.pageNumber} 
                onChangeText={(t) => setFormData({...formData, pageNumber: t})} 
                keyboardType="numeric"
              />

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>Cuatrimestre</Text>
                  <TextInput 
                    style={styles.input} 
                    value={formData.semester} 
                    onChangeText={(t) => setFormData({...formData, semester: t})} 
                    keyboardType="numeric" 
                  />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>Créditos</Text>
                  <TextInput 
                    style={styles.input} 
                    value={formData.credits} 
                    onChangeText={(t) => setFormData({...formData, credits: t})} 
                    keyboardType="numeric" 
                  />
                </View>
              </View>

              <Text style={styles.inputLabel}>Estado</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusContainer}>
                {statusOptions.map(opt => (
                  <TouchableOpacity 
                    key={opt.value} 
                    style={[
                      styles.statusOption, 
                      formData.status === opt.value && { backgroundColor: opt.color }
                    ]} 
                    onPress={() => setFormData({...formData, status: opt.value})}
                  >
                    <Text style={[
                      styles.statusOptionText, 
                      formData.status === opt.value && styles.statusOptionTextActive
                    ]}>{opt.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Nota Final</Text>
              <TextInput 
                style={styles.input} 
                value={formData.finalGrade} 
                onChangeText={(t) => setFormData({...formData, finalGrade: t})} 
                placeholder="Ej: 7" 
                keyboardType="numeric" 
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={() => {
                    setShowAddModal(false);
                    setEditingSubject(null);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleAddSubject}>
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
  uploadSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  uploadButton: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    width: '100%',
  },
  uploadIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  uploadText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  uploadSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  pdfControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.background,
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonText: {
    fontSize: 18,
    color: COLORS.primary,
  },
  pageInfo: {
    alignItems: 'center',
  },
  pageText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  pageInput: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 2,
  },
  pdfPlaceholder: {
    height: 200,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 16,
    borderRadius: 12,
  },
  pdfPlaceholderText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  pdfPlaceholderSubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  subjectsSection: {
    flex: 1,
    paddingHorizontal: 16,
  },
  subjectsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  addSubjectButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addSubjectButtonText: {
    color: COLORS.surface,
    fontSize: 13,
    fontWeight: '600',
  },
  subjectsList: {
    flex: 1,
  },
  subjectItem: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subjectInfo: {
    flex: 1,
  },
  subjectCode: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  subjectStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  subjectStatusText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.surface,
  },
  subjectGrade: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    paddingVertical: 20,
  },
  actionButtons: {
    padding: 16,
  },
  changePdfButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  changePdfText: {
    color: COLORS.primary,
    fontWeight: '600',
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
