import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; // Asegúrate de tener esto instalado

interface WordCardProps {
  word: string;
}

export default function WordCard({ word }: WordCardProps) {
  return (
    <View style={styles.container}>
      {/* Tarjeta Principal */}
      <View style={styles.card}>
        <View style={styles.scanline} /> 
        <Text style={styles.word}>{word}</Text>
        <View style={styles.decorationLine} />
      </View>

      {/* Instrucciones estilo HUD */}
      <View style={styles.instructions}>
        
        {/* Botón Pasar (UP) */}
        <View style={[styles.instructionRow, styles.instructionPass]}>
          <MaterialCommunityIcons name="arrow-up-bold-box-outline" size={32} color="#ffb703" />
          <Text style={[styles.instructionText, { color: '#ffb703' }]}>Pasar</Text>
        </View>

        {/* Botón Correcto (DOWN) */}
        <View style={[styles.instructionRow, styles.instructionCorrect]}>
          <MaterialCommunityIcons name="arrow-down-bold-box-outline" size={32} color="#00f3ff" />
          <Text style={[styles.instructionText, { color: '#00f3ff' }]}>Correcto</Text>
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 20,
  },
  card: {
    backgroundColor: '#161b22', // Fondo oscuro estilo consola
    borderRadius: 12, // Bordes menos redondeados para aspecto técnico
    paddingVertical: 60,
    paddingHorizontal: 20,
    width: '90%',
    minHeight: 250,
    justifyContent: 'center',
    alignItems: 'center',
    // Efecto de brillo de Neón
    shadowColor: '#00f3ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 15,
    borderWidth: 4,
    borderColor: '#00f3ff', // Borde Cian Neón
    position: 'relative',
    overflow: 'hidden',
  },
  // Línea decorativa sutil en el fondo
  scanline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(0, 243, 255, 0.1)',
    zIndex: 0,
  },
  word: {
    fontFamily: 'PixelifySans',
    fontSize: 52, // Texto más grande
    color: '#ffffff',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 4,
    textShadowColor: 'rgba(0, 243, 255, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
    zIndex: 1,
  },
  decorationLine: {
    marginTop: 20,
    width: 60,
    height: 4,
    backgroundColor: '#bd00ff', // Detalle violeta
    borderRadius: 2,
  },
  instructions: {
    marginTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between', // Separar los botones
    width: '90%',
    gap: 20,
  },
  instructionRow: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0b0e14',
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 2,
    flexDirection: 'column', // Icono arriba, texto abajo
    gap: 8,
  },
  instructionPass: {
    borderColor: '#ffb703', // Borde Ámbar/Amarillo para "Pasar"
    shadowColor: '#ffb703',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  instructionCorrect: {
    borderColor: '#00f3ff', // Borde Cian para "Correcto"
    shadowColor: '#00f3ff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  instructionText: {
    fontFamily: 'PixelifySans',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});