import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { MaterialCommunityIcons } from '@expo/vector-icons'; // Asegúrate de tener esto instalado

type Props = NativeStackScreenProps<RootStackParamList, 'Result'>;

export default function ResultScreen({ route, navigation }: Props) {
  const {
    score,
    correctAnswers,
    wrongAnswers,
    totalWords,
    userId,
    userName,
    userRole,
    categoryId,
    categoryName,
  } = route.params;

  const accuracy =
    totalWords > 0
      ? Math.round((correctAnswers / totalWords) * 100)
      : 0;

  // Sistema de Rangos estilo Videojuego
  const getRankData = () => {
    if (accuracy >= 90) return { rank: 'S', label: 'LEGENDARIO', color: '#ffd700', icon: 'trophy' };
    if (accuracy >= 80) return { rank: 'A', label: 'ELITE', color: '#00f3ff', icon: 'medal' };
    if (accuracy >= 60) return { rank: 'B', label: 'COMPETENTE', color: '#10b981', icon: 'thumb-up' };
    if (accuracy >= 40) return { rank: 'C', label: 'NOVATO', color: '#ffb703', icon: 'alert-circle' };
    return { rank: 'D', label: 'RECLUTA', color: '#ff0055', icon: 'skull' };
  };

  const rankData = getRankData();

  /* -------- VOLVER A JUGAR (MISMA CATEGORÍA) -------- */
  const handlePlayAgain = () => {
    navigation.replace('Game', {
      userId,
      categoryId,
      categoryName,
      userName,
      userRole,
    });
  };

  /* -------- VOLVER AL HOME SEGÚN ROL -------- */
  const handleGoHome = () => {
    if (userRole === 'admin') {
      navigation.navigate('Admin', { userId, userName });
    } else {
      navigation.navigate('Player', { userId, userName });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0b0e14" />
      
      <View style={styles.content}>
        
        {/* Header de Misión */}
        <View style={styles.header}>
            <MaterialCommunityIcons name="flag-checkered" size={40} color="#fff" />
            <Text style={styles.title}>INFORME DE MISIÓN</Text>
        </View>

        {/* Tarjeta de Rango Principal */}
        <View style={[styles.rankCard, { borderColor: rankData.color, shadowColor: rankData.color }]}>
            <View style={styles.rankBadge}>
                <Text style={[styles.rankLetter, { color: rankData.color }]}>{rankData.rank}</Text>
            </View>
            <Text style={[styles.rankLabel, { color: rankData.color }]}>{rankData.label}</Text>
            
            <View style={styles.scoreRow}>
                <Text style={styles.scoreLabel}>PUNTUACIÓN FINAL</Text>
                <Text style={styles.scoreValue}>{score}</Text>
            </View>
        </View>

        {/* Grid de Estadísticas */}
        <View style={styles.statsContainer}>
          {/* Correctas */}
          <View style={[styles.statCard, { borderColor: '#10b981' }]}>
            <MaterialCommunityIcons name="check-bold" size={24} color="#10b981" style={styles.statIcon} />
            <Text style={styles.statValue}>{correctAnswers}</Text>
            <Text style={styles.statLabel}>ACIERTOS</Text>
          </View>

          {/* Incorrectas */}
          <View style={[styles.statCard, { borderColor: '#ff0055' }]}>
            <MaterialCommunityIcons name="close-thick" size={24} color="#ff0055" style={styles.statIcon} />
            <Text style={styles.statValue}>{wrongAnswers}</Text>
            <Text style={styles.statLabel}>FALLOS</Text>
          </View>

          {/* Precisión */}
          <View style={[styles.statCard, { borderColor: '#00f3ff' }]}>
            <MaterialCommunityIcons name="crosshairs-gps" size={24} color="#00f3ff" style={styles.statIcon} />
            <Text style={styles.statValue}>{accuracy}%</Text>
            <Text style={styles.statLabel}>PRECISIÓN</Text>
          </View>
        </View>

        {/* BOTONES DE ACCIÓN */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handlePlayAgain}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="refresh" size={24} color="#0b0e14" style={{marginRight: 8}}/>
            <Text style={styles.primaryButtonText}>REINICIAR MISIÓN</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleGoHome}
            activeOpacity={0.8}
          >
             <MaterialCommunityIcons 
                name={userRole === 'admin' ? "view-dashboard-outline" : "home-variant-outline"} 
                size={24} 
                color="#00f3ff" 
                style={{marginRight: 8}}
            />
            <Text style={styles.secondaryButtonText}>
              {userRole === 'admin'
                ? 'VOLVER AL PANEL'
                : 'VOLVER A LA BASE'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer Info */}
        <View style={styles.footerInfo}>
             <MaterialCommunityIcons name="folder-open-outline" size={16} color="#64748b" />
             <Text style={styles.categoryInfo}>ARCHIVO: {categoryName.toUpperCase()}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0e14',
  },
  scrollContent: {
    paddingVertical: 40,
    paddingBottom: 60,
  },
  content: {
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontFamily: 'PixelifySans',
    fontSize: 28,
    color: '#fff',
    marginTop: 8,
    letterSpacing: 2,
    textShadowColor: 'rgba(255, 255, 255, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  rankCard: {
    backgroundColor: '#161b22',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 2, // Borde estilo tarjeta gráfica
    elevation: 10,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  rankBadge: {
    marginBottom: 8,
  },
  rankLetter: {
    fontFamily: 'PixelifySans',
    fontSize: 80,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 5,
  },
  rankLabel: {
    fontFamily: 'PixelifySans',
    fontSize: 20,
    letterSpacing: 4,
    marginBottom: 24,
  },
  scoreRow: {
    width: '100%',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 16,
  },
  scoreLabel: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
    letterSpacing: 1,
  },
  scoreValue: {
    fontFamily: 'PixelifySans',
    fontSize: 48,
    color: '#fff',
    textShadowColor: '#fff',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderRadius: 4,
    paddingVertical: 16,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    elevation: 2,
  },
  statIcon: {
    marginBottom: 8,
  },
  statValue: {
    fontFamily: 'PixelifySans',
    fontSize: 20,
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontFamily: 'PixelifySans',
    fontSize: 10,
    color: '#94a3b8',
    letterSpacing: 1,
  },
  buttonContainer: {
    gap: 16,
  },
  primaryButton: {
    backgroundColor: '#00f3ff', // Cian
    borderRadius: 4,
    padding: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    shadowColor: '#00f3ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5,
  },
  primaryButtonText: {
    fontFamily: 'PixelifySans',
    color: '#0b0e14',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderRadius: 4,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00f3ff',
    flexDirection: 'row',
    justifyContent: 'center',
    borderStyle: 'dashed',
  },
  secondaryButtonText: {
    fontFamily: 'PixelifySans',
    color: '#00f3ff',
    fontSize: 16,
    letterSpacing: 1,
  },
  footerInfo: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    gap: 8,
  },
  categoryInfo: {
    fontFamily: 'PixelifySans',
    color: '#64748b',
    fontSize: 12,
    letterSpacing: 1,
  },
});