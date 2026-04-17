import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  Modal,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  createCategory,
  addWordToCategory,
  removeWordFromCategory,
  deleteCategory,
  getCategories,
  clearCategoriesCache,
} from '../services/categoryService';
import { Category } from '../types/category';

type Props = NativeStackScreenProps<RootStackParamList, 'Admin'>;

export default function AdminScreen({ route, navigation }: Props) {
  const { userId, userName } = route.params;
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [newWord, setNewWord] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async (forceRefresh: boolean = false) => {
    try {
      setRefreshing(true);
      const data = await getCategories(forceRefresh);
      setCategories(data);
    } catch (error) {
      Alert.alert('Error del Sistema', 'Fallo al cargar los datos del servidor.');
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  };

  /* -------- LOGIC: LOGOUT -------- */
  const handleLogout = () => {
    Alert.alert(
      'CERRAR SESIÓN',
      '¿Desea desconectarse del sistema?',
      [
        { text: 'CANCELAR', style: 'cancel' },
        {
          text: 'SALIR',
          style: 'destructive',
          onPress: () => {
            // Usamos replace para que no pueda volver atrás con el botón físico
            navigation.replace('Login');
          },
        },
      ]
    );
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Input Requerido', 'El nombre de la categoría no puede estar vacío.');
      return;
    }

    setLoading(true);
    try {
      const categoryId = await createCategory(newCategoryName.trim(), userId);
      
      const newCategory: Category = {
        id: categoryId,
        name: newCategoryName.trim(),
        words: [],
        createdBy: userId,
        createdAt: new Date(),
      };
      
      setCategories(prev => [newCategory, ...prev]);
      setNewCategoryName('');
      
      clearCategoriesCache();
      loadCategories(true);
      
      Alert.alert('Operación Exitosa', 'Nueva categoría inicializada.');
    } catch (error) {
      Alert.alert('Error Crítico', 'No se pudo crear la categoría.');
      console.error(error);
      await loadCategories(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAddWord = async () => {
    if (!selectedCategory) return;

    if (!newWord.trim()) {
      Alert.alert('Input Requerido', 'Ingrese una palabra válida.');
      return;
    }

    setLoading(true);
    try {
      await addWordToCategory(selectedCategory.id, newWord.trim());
      
      const updatedCategory = {
        ...selectedCategory,
        words: [...selectedCategory.words, newWord.trim()],
      };
      
      setSelectedCategory(updatedCategory);
      setCategories(prev =>
        prev.map(cat => (cat.id === selectedCategory.id ? updatedCategory : cat))
      );
      
      setNewWord('');
      
      clearCategoriesCache();
      loadCategories(true);
    } catch (error) {
      Alert.alert('Error', 'Fallo al agregar la palabra a la base de datos.');
      console.error(error);
      await loadCategories(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteWord = async (word: string) => {
    if (!selectedCategory) return;

    Alert.alert(
      'Confirmar Eliminación',
      `¿Desea eliminar "${word}" del registro?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await removeWordFromCategory(selectedCategory.id, word);
              
              const updatedCategory = {
                ...selectedCategory,
                words: selectedCategory.words.filter(w => w !== word),
              };
              
              setSelectedCategory(updatedCategory);
              setCategories(prev =>
                prev.map(cat => (cat.id === selectedCategory.id ? updatedCategory : cat))
              );
              
              clearCategoriesCache();
              loadCategories(true);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el elemento.');
              console.error(error);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleDeleteCategory = async (category: Category) => {
    Alert.alert(
      'Confirmar Eliminación',
      `Se eliminará la categoría "${category.name}" y todos sus datos asociados.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await deleteCategory(category.id);
              
              setCategories(prev => prev.filter(cat => cat.id !== category.id));
              
              clearCategoriesCache();
              loadCategories(true);
            } catch (error) {
              Alert.alert('Error', 'Fallo en la secuencia de eliminación.');
              console.error(error);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handlePlayCategory = () => {
    if (categories.length === 0) {
      Alert.alert('Sin Datos', 'Inicialice una categoría y agregue palabras para comenzar.');
      return;
    }
    
    const validCategories = categories.filter(cat => cat.words.length >= 3);
    
    if (validCategories.length === 0) {
      Alert.alert('Datos Insuficientes', 'Se requieren al menos 3 palabras por categoría para ejecutar el juego.');
      return;
    }
    
    if (validCategories.length === 1) {
      navigation.navigate('Game', {
        userId,
        categoryId: validCategories[0].id,
        categoryName: validCategories[0].name,
        userName,
        userRole: 'admin',
      });
      return;
    }
    
    const buttons = validCategories.map(cat => ({
      text: `${cat.name} [${cat.words.length}]`,
      onPress: () => navigation.navigate('Game', {
        userId,
        categoryId: cat.id,
        categoryName: cat.name,
        userName,
        userRole: 'admin',
      }),
    }));
    
    Alert.alert('Seleccionar Misión', 'Elija una categoría para iniciar:', [
      ...buttons,
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0b0e14" />
      
      {/* Header Tech Style */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
           {/* Contenedor Izquierdo: Icono + Nombre */}
           <View style={styles.headerUserInfo}>
              <MaterialCommunityIcons name="shield-account" size={28} color="#00f3ff" />
              <Text style={styles.welcomeText}>ADMIN: {userName.toUpperCase()}</Text>
           </View>

           {/* Contenedor Derecho: Botón Logout */}
           <TouchableOpacity 
              onPress={handleLogout} 
              style={styles.logoutButton}
              activeOpacity={0.7}
           >
              <MaterialCommunityIcons name="logout" size={24} color="#ff0055" />
           </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>PANEL DE CONTROL DE SISTEMA</Text>
      </View>

      {/* Input Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="folder-plus" size={20} color="#bd00ff" />
            <Text style={styles.sectionTitle}>NUEVA CATEGORÍA</Text>
        </View>
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="NOMBRE DEL ARCHIVO..."
            placeholderTextColor="#475569"
            value={newCategoryName}
            onChangeText={setNewCategoryName}
            editable={!loading}
          />
          <TouchableOpacity
            style={[styles.addButton, loading && styles.addButtonDisabled]}
            onPress={handleCreateCategory}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#0b0e14" size="small" />
            ) : (
              <MaterialCommunityIcons name="plus" size={28} color="#0b0e14" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* List Section */}
      <View style={[styles.section, { flex: 1 }]}>
        <View style={styles.listHeaderContainer}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
                <MaterialCommunityIcons name="database" size={20} color="#00f3ff" />
                <Text style={styles.sectionTitle}>BASE DE DATOS ({categories.length})</Text>
            </View>
          <TouchableOpacity onPress={() => loadCategories(true)} disabled={refreshing} style={styles.refreshButton}>
            <MaterialCommunityIcons 
                name={refreshing ? "loading" : "refresh"} 
                size={22} 
                color="#00f3ff" 
            />
          </TouchableOpacity>
        </View>
        
        {refreshing && categories.length === 0 ? (
          <ActivityIndicator size="large" color="#00f3ff" style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={categories}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.categoryCard}>
                <TouchableOpacity
                  style={styles.categoryContent}
                  onPress={() => {
                    setSelectedCategory(item);
                    setModalVisible(true);
                  }}
                >
                  <Text style={styles.categoryName}>
                     <MaterialCommunityIcons name="folder-outline" size={18} color="#00f3ff" /> {item.name.toUpperCase()}
                  </Text>
                  <Text style={styles.categoryCount}>
                    DATOS: {item.words.length} items
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteCategory(item)}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={24} color="#ff0055" />
                </TouchableOpacity>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <MaterialCommunityIcons name="database-off" size={48} color="#334155" />
                <Text style={styles.emptyText}>SIN DATOS</Text>
                <Text style={styles.emptySubtext}>INICIALICE UNA CATEGORÍA</Text>
              </View>
            }
            onRefresh={() => loadCategories(true)}
            refreshing={refreshing}
          />
        )}
      </View>

      {/* Modal Edit */}
      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>EDITAR: {selectedCategory?.name.toUpperCase()}</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <MaterialCommunityIcons name="close" size={24} color="#64748b" />
                </TouchableOpacity>
            </View>

            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, { flex: 1, borderColor: '#334155' }]}
                placeholder="INGRESAR DATO..."
                placeholderTextColor="#475569"
                value={newWord}
                onChangeText={setNewWord}
                editable={!loading}
              />
              <TouchableOpacity
                style={[styles.addButton, loading && styles.addButtonDisabled]}
                onPress={handleAddWord}
                disabled={loading}
              >
                 {loading ? (
                  <ActivityIndicator color="#0b0e14" size="small" />
                ) : (
                  <MaterialCommunityIcons name="plus" size={24} color="#0b0e14" />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.wordsLabel}>
              CONTENIDO DE MEMORIA ({selectedCategory?.words.length || 0}):
            </Text>
            
            <FlatList
              data={selectedCategory?.words || []}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item, index }) => (
                <View style={styles.wordItem}>
                  <Text style={styles.wordNumber}>[{index + 1}]</Text>
                  <Text style={styles.wordText}>{item}</Text>
                  <TouchableOpacity
                    style={styles.deleteWordButton}
                    onPress={() => handleDeleteWord(item)}
                  >
                    <MaterialCommunityIcons name="close-circle-outline" size={20} color="#ff0055" />
                  </TouchableOpacity>
                </View>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>MEMORIA VACÍA</Text>
              }
              style={styles.wordsList}
            />

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <MaterialCommunityIcons name="content-save-check" size={20} color="#0b0e14" style={{marginRight: 8}}/>
              <Text style={styles.closeButtonText}>GUARDAR CAMBIOS</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.floatingPlayButton}
        onPress={handlePlayCategory}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="controller-classic" size={32} color="#0b0e14" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0e14', // Fondo ultra oscuro
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: '#111827',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    elevation: 5,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // Separa el nombre del botón de logout
    marginBottom: 8,
  },
  headerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoutButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 0, 85, 0.1)', // Fondo rojo sutil
    borderWidth: 1,
    borderColor: 'rgba(255, 0, 85, 0.3)',
  },
  welcomeText: {
    fontFamily: 'PixelifySans',
    fontSize: 20,
    color: '#00f3ff', // Cian Neón
    letterSpacing: 1,
  },
  subtitle: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#64748b',
    marginLeft: 0, // Ajustado a 0 porque ahora está debajo de todo el bloque
    marginTop: 4,
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  listHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'PixelifySans',
    fontSize: 16,
    color: '#e2e8f0',
    letterSpacing: 0.5,
  },
  refreshButton: {
    padding: 8,
    backgroundColor: 'rgba(0, 243, 255, 0.1)',
    borderRadius: 8,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 4, // Bordes más cuadrados para estilo tech
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: 'PixelifySans',
    color: '#fff',
    borderWidth: 1,
    borderColor: '#334155',
  },
  addButton: {
    backgroundColor: '#00f3ff', // Cian intenso
    borderRadius: 4,
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00f3ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5,
  },
  addButtonDisabled: {
    backgroundColor: '#475569',
    shadowOpacity: 0,
  },
  categoryCard: {
    backgroundColor: '#161b22',
    borderRadius: 4,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#bd00ff', // Acento Violeta
    borderWidth: 1,
    borderColor: '#1e293b',
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryContent: {
    flex: 1,
  },
  categoryName: {
    fontFamily: 'PixelifySans',
    fontSize: 16,
    color: '#fff',
    marginBottom: 4,
  },
  categoryCount: {
    fontFamily: 'PixelifySans',
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 2,
  },
  deleteButton: {
    padding: 10,
    backgroundColor: 'rgba(255, 0, 85, 0.1)',
    borderRadius: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    opacity: 0.5,
  },
  emptyText: {
    fontFamily: 'PixelifySans',
    color: '#64748b',
    fontSize: 18,
    marginTop: 16,
    letterSpacing: 2,
  },
  emptySubtext: {
    fontFamily: 'PixelifySans',
    color: '#475569',
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#0b0e14',
    borderRadius: 8,
    padding: 24,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: 'PixelifySans',
    fontSize: 18,
    color: '#fff',
    flex: 1,
  },
  wordsLabel: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 24,
    marginBottom: 12,
  },
  wordsList: {
    maxHeight: 250,
  },
  wordItem: {
    backgroundColor: '#1e293b',
    borderRadius: 4,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  wordNumber: {
    fontFamily: 'PixelifySans',
    color: '#00f3ff',
    fontSize: 12,
    marginRight: 12,
  },
  wordText: {
    fontFamily: 'PixelifySans',
    color: '#fff',
    fontSize: 14,
    flex: 1,
  },
  deleteWordButton: {
    padding: 4,
  },
  closeButton: {
    backgroundColor: '#00f3ff',
    borderRadius: 4,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  closeButtonText: {
    fontFamily: 'PixelifySans',
    color: '#0b0e14',
    fontWeight: 'bold',
    fontSize: 16,
  },
  floatingPlayButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 64,
    height: 64,
    borderRadius: 8, // Cuadrado pero suave
    backgroundColor: '#00f3ff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00f3ff',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 10,
    borderWidth: 2,
    borderColor: '#fff',
  },
});