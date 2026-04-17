import React from 'react';
import { View, ActivityIndicator } from 'react-native'; // Importamos componentes para carga
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font'; // 1. IMPORTANTE: Necesario para cargar la fuente

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import AdminScreen from '../screens/AdminScreen';
import PlayerScreen from '../screens/PlayerScreen';
import GameScreen from '../screens/GameScreen';
import ResultScreen from '../screens/ResultScreen';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Admin: { userId: string; userName: string };
  Player: { userId: string; userName: string };
  Game: { 
    userId: string; 
    categoryId: string; 
    categoryName: string;
    userName: string;
    userRole: 'admin' | 'player';
  };
  Result: {
    score: number;
    correctAnswers: number;
    wrongAnswers: number;
    totalWords: number;
    userId: string;
    userName: string;
    userRole: 'admin' | 'player';
    categoryId: string;
    categoryName: string;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  // 2. CARGAMOS LA FUENTE AQUÍ DIRECTAMENTE
  const [fontsLoaded] = useFonts({
    // La ruta relativa: subimos de 'navigation' a 'src' (..) y entramos a 'font'
    'PixelifySans': require('../font/PixelifySans.ttf'),
  });

  // 3. PANTALLA DE CARGA (Evita errores si la fuente aún no está lista)
  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0b0e14', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#00f3ff" />
      </View>
    );
  }

  // 4. UNA VEZ CARGADA LA FUENTE, RENDERIZAMOS EL NAVEGADOR
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        // Estilo del contenedor del Header
        headerStyle: {
          backgroundColor: '#111827', // Gris muy oscuro / Azul noche
        },
        // Color de los botones y texto del Header
        headerTintColor: '#00f3ff', // Cian Neón
        // Estilo del Texto del Título
        headerTitleStyle: {
          fontFamily: 'PixelifySans', // AHORA SÍ FUNCIONARÁ
          fontWeight: 'bold',
          fontSize: 18,
        },
        // Alineación central profesional
        headerTitleAlign: 'center',
        // Fondo oscuro para las transiciones entre pantallas
        contentStyle: {
          backgroundColor: '#0b0e14',
        },
        // Sombra sutil debajo del header
        headerShadowVisible: true,
      }}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ headerShown: false }}
      />
      
      {/* PANTALLAS PRINCIPALES */}
      <Stack.Screen
        name="Admin"
        component={AdminScreen}
        options={{ 
          title: 'PANEL DE CONTROL',
          headerLeft: () => null,
        }}
      />
      <Stack.Screen
        name="Player"
        component={PlayerScreen}
        options={{ 
          title: 'SELECCIÓN DE MISIÓN', 
          headerLeft: () => null,
        }}
      />
      
      {/* PANTALLAS DE JUEGO */}
      <Stack.Screen
        name="Game"
        component={GameScreen}
        options={{ 
          title: 'SISTEMA ACTIVO', 
          headerLeft: () => null,
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Result"
        component={ResultScreen}
        options={{ 
          title: 'INFORME FINAL', 
          headerLeft: () => null,
        }}
      />
    </Stack.Navigator>
  );
}