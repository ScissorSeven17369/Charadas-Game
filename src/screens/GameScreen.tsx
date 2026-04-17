import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
  ScrollView,
  Vibration,
  StatusBar,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Gyroscope } from 'expo-sensors';
import * as ScreenOrientation from 'expo-screen-orientation';
import { getCategories } from '../services/categoryService';
import { Audio } from 'expo-av';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

const { width, height } = Dimensions.get('window');

export default function GameScreen({ route, navigation }: Props) {
  const { userId, categoryId, categoryName, userName, userRole } = route.params;

  const [wordPool, setWordPool] = useState<string[]>([]);
  const [currentWord, setCurrentWord] = useState('');

  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  /* 🔒 FUENTE REAL DE RESULTADOS */
  const scoreRef = useRef(0);
  const correctRef = useRef(0);
  const wrongRef = useRef(0);

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const feedbackColorAnim = useRef(new Animated.Value(0)).current; // 0: neutro, 1: correcto, -1: incorrecto

  const subscription = useRef<any>(null);
  const lastActionTime = useRef(0);

  const soundRef = useRef<Audio.Sound | null>(null);

  const COOLDOWN = 1200; // Un poco más de tiempo para evitar dobles triggers
  const ROTATION_THRESHOLD = 2.5; // Ajustado para sensibilidad

  /* -------- ORIENTACIÓN -------- */
  useEffect(() => {
    // Forzar Landscape
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    return () => {
      // Al salir, volver a Portrait
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      subscription.current?.remove();
      stopMusic();
    };
  }, []);

  /* -------- TIMER -------- */
  useEffect(() => {
    if (!gameStarted) return;

    if (timeLeft === 0) {
      endGame();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(t => t - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, timeLeft]);

  /* -------- CARGA PALABRAS -------- */
  useEffect(() => {
    loadWords();
  }, []);

  const shuffleArray = (array: string[]) =>
    [...array].sort(() => Math.random() - 0.5);

  const loadWords = async () => {
    try {
      const categories = await getCategories();
      const category = categories.find(c => c.id === categoryId);

      if (!category || category.words.length === 0) {
        Alert.alert('ERROR DE SISTEMA', 'Base de datos de palabras vacía.');
        navigation.goBack();
        return;
      }

      const shuffled = shuffleArray(category.words);
      setWordPool(shuffled);
      setCurrentWord(shuffled[0]);
    } catch {
      Alert.alert('ERROR CRÍTICO', 'Fallo al cargar datos de misión.');
      navigation.goBack();
    }
  };

  /* -------- MÚSICA -------- */
  const playMusic = async () => {
    try {
        // Asegúrate de tener el archivo o comenta esto si no lo tienes aún
        const { sound } = await Audio.Sound.createAsync(
        require('../sounds/musica.mp3'),
        { shouldPlay: true, isLooping: true, volume: 0.5 }
        );
        soundRef.current = sound;
    } catch (e) {
        console.log("No audio file found, skipping music");
    }
  };

  const stopMusic = async () => {
    if (soundRef.current) {
      await soundRef.current.stopAsync();
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
  };

  /* -------- INICIO -------- */
  const startGame = async () => {
    const available = await Gyroscope.isAvailableAsync();
    if (!available) {
      Alert.alert('FALLO DE HARDWARE', 'Giroscopio no detectado.');
      return;
    }

    setGameStarted(true);
    setTimeLeft(60);
    setScore(0);
    setCorrectAnswers(0);
    setWrongAnswers(0);

    scoreRef.current = 0;
    correctRef.current = 0;
    wrongRef.current = 0;

    playMusic();
    setupGyroscope();
  };

  /* -------- GIROSCOPIO -------- */
  const setupGyroscope = () => {
    Gyroscope.setUpdateInterval(100);

    subscription.current = Gyroscope.addListener(({ y }) => { // Usamos Y para landscape tilt
      const now = Date.now();
      if (now - lastActionTime.current < COOLDOWN) return;

      // Nota: En Landscape, Y controla la inclinación hacia el usuario o lejos de él
      if (y > ROTATION_THRESHOLD) { // Hacia el usuario (Abajo/Correcto en charadas)
        lastActionTime.current = now;
        handleCorrect();
      }

      if (y < -ROTATION_THRESHOLD) { // Lejos del usuario (Arriba/Pasar)
        lastActionTime.current = now;
        handleWrong();
      }
    });
  };

  /* -------- SIGUIENTE PALABRA -------- */
  const nextWord = () => {
    setWordPool(prev => {
      const remaining = prev.slice(1);

      if (remaining.length === 0) {
        endGame();
        return [];
      }

      setCurrentWord(remaining[0]);
      return remaining;
    });
  };

  /* -------- ANIMACIONES & LÓGICA -------- */
  const triggerFeedbackAnimation = (type: 'correct' | 'wrong') => {
    // Animación de color de fondo
    Animated.sequence([
      Animated.timing(feedbackColorAnim, {
        toValue: type === 'correct' ? 1 : -1,
        duration: 100,
        useNativeDriver: false, // Color interpolation doesn't work with native driver usually
      }),
      Animated.timing(feedbackColorAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }),
    ]).start();

    // Animación de opacidad de la palabra (switch)
    Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const handleCorrect = () => {
    Vibration.vibrate(100);
    triggerFeedbackAnimation('correct');

    scoreRef.current += 10;
    correctRef.current += 1;

    setScore(s => s + 10);
    setCorrectAnswers(c => c + 1);

    setTimeout(nextWord, 300);
  };

  const handleWrong = () => {
    Vibration.vibrate([50, 50]);
    triggerFeedbackAnimation('wrong');

    scoreRef.current = Math.max(0, scoreRef.current - 5);
    wrongRef.current += 1;

    setScore(s => Math.max(0, s - 5));
    setWrongAnswers(w => w + 1);

    setTimeout(nextWord, 300);
  };

  /* -------- FIN -------- */
  const endGame = async () => {
    subscription.current?.remove();
    await stopMusic();
    setGameStarted(false);

    // Restaurar orientación antes de navegar
    await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);

    navigation.replace('Result', {
      score: scoreRef.current,
      correctAnswers: correctRef.current,
      wrongAnswers: wrongRef.current,
      totalWords: correctRef.current + wrongRef.current,
      userId,
      userName,
      userRole,
      categoryId,
      categoryName,
    });
  };

  // Interpolación de color para feedback
  const backgroundColor = feedbackColorAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['rgba(255, 0, 85, 0.8)', '#0b0e14', 'rgba(16, 185, 129, 0.8)'] // Rojo, Dark, Verde
  });

  /* -------- UI: INSTRUCCIONES (BRIEFING) -------- */
  if (!gameStarted) {
    return (
      <View style={styles.container}>
        <StatusBar hidden />
        <View style={styles.briefingContainer}>
          <View style={styles.briefingCard}>
            <View style={styles.briefingHeader}>
                <MaterialCommunityIcons name="monitor-dashboard" size={32} color="#00f3ff" />
                <Text style={styles.briefingTitle}>MISIÓN: {categoryName.toUpperCase()}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.instructionsRow}>
                <View style={styles.instructionItem}>
                    <MaterialCommunityIcons name="cellphone" size={40} color="#64748b" style={{transform: [{rotate: '90deg'}]}} />
                    <Text style={styles.instructionText}>POSICIÓN HORIZONTAL</Text>
                </View>
                <View style={styles.instructionItem}>
                    <MaterialCommunityIcons name="arrow-down-bold-box-outline" size={40} color="#ffb703"/>
                    <Text style={[styles.instructionText, {color: '#ffb703'}]}>INCLINAR ABAJO: PASAR</Text>
                </View>
                <View style={styles.instructionItem}>
                    <MaterialCommunityIcons name="arrow-up-bold-box-outline" size={40} color="#10b981" />
                    <Text style={[styles.instructionText, {color: '#10b981'}]}>INCLINAR ARRIBA: CORRECTO</Text>
                </View>
            </View>

            <TouchableOpacity style={styles.startButton} onPress={startGame} activeOpacity={0.8}>
              <Text style={styles.startButtonText}>[ INICIAR SECUENCIA ]</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  /* -------- UI: JUEGO (GAMEPLAY) -------- */
  return (
    <Animated.View style={[styles.gameContainer, { backgroundColor }]}>
      <StatusBar hidden />
      
      {/* HUD SUPERIOR */}
      <View style={styles.hudHeader}>
        {/* Timer */}
        <View style={styles.hudItem}>
            <MaterialCommunityIcons name="clock-digital" size={24} color={timeLeft < 10 ? "#ff0055" : "#00f3ff"} />
            <Text style={[styles.hudText, timeLeft < 10 && styles.textAlert]}>{timeLeft}s</Text>
        </View>

        {/* Score */}
        <View style={styles.hudScoreContainer}>
            <Text style={styles.hudLabel}>PUNTUACIÓN</Text>
            <Text style={styles.hudScore}>{score}</Text>
        </View>

        {/* Stats */}
        <View style={styles.hudItem}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <MaterialCommunityIcons name="check" size={20} color="#10b981" />
                    <Text style={styles.hudTextSm}>{correctAnswers}</Text>
                </View>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <MaterialCommunityIcons name="close" size={20} color="#ff0055" />
                    <Text style={styles.hudTextSm}>{wrongAnswers}</Text>
                </View>
            </View>
        </View>
      </View>

      {/* ÁREA DE JUEGO CENTRAL */}
      <View style={styles.gameArea}>
        <Animated.View style={[styles.wordCard, { opacity: fadeAnim }]}>
            {/* Esquinas decorativas */}
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
            
            <Text style={styles.wordText}>{currentWord}</Text>
        </Animated.View>
      </View>

      {/* BOTÓN DE ABORTAR (DISCRETO) */}
      <TouchableOpacity style={styles.abortButton} onPress={endGame}>
        <MaterialCommunityIcons name="close-circle-outline" size={30} color="rgba(255,255,255,0.3)" />
      </TouchableOpacity>
    </Animated.View>
  );
}

/* -------- STYLES -------- */
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#0b0e14', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  
  // Briefing Screens
  briefingContainer: {
    width: '80%',
    maxWidth: 600,
  },
  briefingCard: {
    backgroundColor: '#161b22',
    borderRadius: 8,
    padding: 30,
    borderWidth: 2,
    borderColor: '#334155',
    alignItems: 'center',
    elevation: 10,
  },
  briefingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  briefingTitle: {
    fontFamily: 'PixelifySans',
    fontSize: 24,
    color: '#fff',
    letterSpacing: 2,
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: '#334155',
    marginBottom: 24,
  },
  instructionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 30,
  },
  instructionItem: {
    alignItems: 'center',
    gap: 10,
    width: 120,
  },
  instructionText: {
    fontFamily: 'PixelifySans',
    color: '#94a3b8',
    fontSize: 10,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#00f3ff',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 4,
    shadowColor: '#00f3ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
  },
  startButtonText: {
    fontFamily: 'PixelifySans',
    color: '#0b0e14',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  // Game Play
  gameContainer: { 
    flex: 1, 
    width: '100%',
    height: '100%',
  },
  hudHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    paddingTop: 10,
    backgroundColor: 'rgba(11, 14, 20, 0.5)', // Semi transparente
  },
  hudItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#161b22',
    padding: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#334155',
  },
  hudText: {
    fontFamily: 'PixelifySans',
    fontSize: 24,
    color: '#fff',
    width: 50,
    textAlign: 'center',
  },
  hudTextSm: {
    fontFamily: 'PixelifySans',
    fontSize: 16,
    color: '#fff',
  },
  textAlert: {
    color: '#ff0055',
    textShadowColor: '#ff0055',
    textShadowRadius: 5,
  },
  hudScoreContainer: {
    alignItems: 'center',
    backgroundColor: '#161b22',
    paddingHorizontal: 20,
    paddingVertical: 5,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#00f3ff',
    marginTop: -5, // Slight overlap top
  },
  hudLabel: {
    fontFamily: 'PixelifySans',
    fontSize: 10,
    color: '#00f3ff',
    letterSpacing: 2,
  },
  hudScore: {
    fontFamily: 'PixelifySans',
    fontSize: 32,
    color: '#fff',
  },
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  wordCard: {
    width: '80%',
    height: '60%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(22, 27, 34, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(0, 243, 255, 0.3)',
    position: 'relative',
  },
  wordText: {
    fontFamily: 'PixelifySans',
    fontSize: 50, // Muy grande para que se vea de lejos
    color: '#fff',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 4,
    textShadowColor: 'rgba(0, 243, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  
  // Decorative Corners
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: '#00f3ff',
    borderWidth: 4,
  },
  cornerTL: { top: -2, left: -2, borderRightWidth: 0, borderBottomWidth: 0 },
  cornerTR: { top: -2, right: -2, borderLeftWidth: 0, borderBottomWidth: 0 },
  cornerBL: { bottom: -2, left: -2, borderRightWidth: 0, borderTopWidth: 0 },
  cornerBR: { bottom: -2, right: -2, borderLeftWidth: 0, borderTopWidth: 0 },

  abortButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    padding: 10,
  },
});