import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { getCategories } from '../services/categoryService';
import { Category } from '../types/category';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type Props = NativeStackScreenProps<RootStackParamList, 'Player'>;

export default function PlayerScreen({ route, navigation }: Props) {
  const { userId, userName } = route.params;
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getCategories(true);
      // Filtrar solo categorías con palabras
      const validCategories = data.filter(cat => cat.words.length >= 3);
      setCategories(validCategories);
    } catch (error) {
      Alert.alert('ERROR DE SISTEMA', 'Fallo en la sincronización de categorías.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  /* -------- LOGOUT LOGIC -------- */
  const handleLogout = () => {
    Alert.alert(
      'ABORTAR MISIÓN',
      '¿Desea desconectarse del sistema?',
      [
        { text: 'CANCELAR', style: 'cancel' },
        {
          text: 'DESCONECTAR',
          style: 'destructive',
          onPress: () => {
            navigation.replace('Login');
          },
        },
      ]
    );
  };

  const handleStartGame = (category: Category) => {
    navigation.navigate('Game', {
      userId,
      categoryId: category.id,
      categoryName: category.name,
      userName,
      userRole: 'player',
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0b0e14" />
      
      {/* Header Tech */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
            {/* User Info Group */}
            <View style={styles.headerUserInfo}>
                <MaterialCommunityIcons name="account-cowboy-hat-outline" size={28} color="#00f3ff" />
                <Text style={styles.welcomeText}>JUGADOR: {userName.toUpperCase()}</Text>
            </View>

            {/* Logout Button */}
            <TouchableOpacity 
                onPress={handleLogout} 
                style={styles.logoutButton}
                activeOpacity={0.7}
            >
                <MaterialCommunityIcons name="logout" size={24} color="#ff0055" />
            </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>SELECCIONE MISIÓN PARA INICIAR</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00f3ff" />
          <Text style={styles.loadingText}>CARGANDO NIVELES...</Text>
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.categoryCard}
              onPress={() => handleStartGame(item)}
              activeOpacity={0.7}
            >
              {/* Icono Izquierdo */}
              <View style={styles.categoryIcon}>
                <MaterialCommunityIcons name="gamepad-variant-outline" size={32} color="#0b0e14" />
              </View>

              {/* Información Central */}
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{item.name.toUpperCase()}</Text>
                <View style={styles.statsRow}>
                    <MaterialCommunityIcons name="database" size={12} color="#94a3b8" />
                    <Text style={styles.categoryWords}>
                    {item.words.length} ELEMENTOS
                    </Text>
                </View>
              </View>

              {/* Botón Play Derecho */}
              <View style={styles.playIconContainer}>
                <MaterialCommunityIcons name="play" size={30} color="#00f3ff" />
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="ghost-outline" size={64} color="#334155" />
              <Text style={styles.emptyText}>
                SIN MISIONES
              </Text>
              <Text style={styles.emptySubtext}>
                ESPERANDO DATOS DEL SERVIDOR...
              </Text>
            </View>
          }
          refreshing={loading}
          onRefresh={loadCategories}
        />
      )}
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
    paddingVertical: 24,
    backgroundColor: '#111827',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // Separar usuario y logout
    marginBottom: 6,
  },
  headerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
    fontSize: 22,
    color: '#fff',
    letterSpacing: 1,
  },
  subtitle: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#64748b',
    marginLeft: 0, // Ajustado
    marginTop: 4,
    letterSpacing: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'PixelifySans',
    color: '#00f3ff',
    marginTop: 16,
    fontSize: 14,
    letterSpacing: 2,
  },
  listContainer: {
    padding: 20,
  },
  categoryCard: {
    backgroundColor: '#161b22',
    borderRadius: 4, // Bordes técnicos
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
    // Efecto Neon sutil
    shadowColor: '#00f3ff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#00f3ff', // Indicador visual izquierdo
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#00f3ff', // Fondo Cian
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: '#fff',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontFamily: 'PixelifySans',
    fontSize: 18,
    color: '#fff',
    marginBottom: 6,
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  categoryWords: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#94a3b8',
  },
  playIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 243, 255, 0.1)', // Fondo transparente cian
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00f3ff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontFamily: 'PixelifySans',
    fontSize: 20,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 8,
    marginTop: 16,
    letterSpacing: 2,
  },
  emptySubtext: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#475569',
    textAlign: 'center',
  },
});