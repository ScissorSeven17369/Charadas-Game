import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { loginUser } from '../services/authService';
import { UserRole } from '../types/user';
import { MaterialCommunityIcons } from '@expo/vector-icons'; // Asegúrate de tener esto instalado

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim()) {
      Alert.alert('INPUT REQUERIDO', 'El campo de email es obligatorio.');
      return;
    }

    if (!password) {
      Alert.alert('INPUT REQUERIDO', 'Se requiere contraseña para el acceso.');
      return;
    }

    setLoading(true);

    try {
      const user = await loginUser(email.trim(), password);

      // Redirigir según el rol
      if (user.role === UserRole.ADMIN) {
        navigation.replace('Admin', {
          userId: user.id,
          userName: user.name,
        });
      } else {
        navigation.replace('Player', {
          userId: user.id,
          userName: user.name,
        });
      }
    } catch (error: any) {
      let errorMessage = 'Fallo en el sistema. Reintente.';

      if (error.code === 'auth/user-not-found') {
        errorMessage = 'USUARIO NO ENCONTRADO. ¿Desea crear un perfil?';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'ACCESO DENEGADO: Credenciales inválidas.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'ERROR DE SINTAXIS: Email inválido.';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'ERROR DE AUTENTICACIÓN: Datos incorrectos.';
      }

      Alert.alert('ERROR DE LOGIN', errorMessage);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0b0e14" />
      
      <View style={styles.content}>
        {/* Header Tech */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name="gamepad-variant-outline" size={60} color="#00f3ff" />
          </View>
          <Text style={styles.title}>CHARADAS<Text style={{color: '#bd00ff'}}>.EXE</Text></Text>
          <Text style={styles.subtitle}>SISTEMA DE JUEGO // VER 1.0</Text>
        </View>

        {/* Formulario */}
        <View style={styles.form}>
          
          {/* Input Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>IDENTIFICADOR DE USUARIO</Text>
            <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="account-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                style={styles.input}
                placeholder="CORREO ELECTRÓNICO"
                placeholderTextColor="#475569"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={!loading}
                />
            </View>
          </View>

          {/* Input Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>CLAVE DE ACCESO</Text>
            <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                style={styles.input}
                placeholder="CONTRASEÑA"
                placeholderTextColor="#475569"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!loading}
                />
            </View>
          </View>

          {/* Botón Principal */}
          <TouchableOpacity
            style={[styles.loginButton, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
                 <ActivityIndicator color="#0b0e14" />
            ) : (
                <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                    <Text style={styles.loginButtonText}>INICIAR SISTEMA</Text>
                    <MaterialCommunityIcons name="arrow-right-bold" size={20} color="#0b0e14" />
                </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OPCIONES DE REGISTRO</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.registerButton}
            onPress={() => navigation.navigate('Register')}
            disabled={loading}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="account-plus-outline" size={20} color="#00f3ff" style={{marginRight: 8}}/>
            <Text style={styles.registerButtonText}>
              CREAR NUEVO PERFIL
            </Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            NO SE DETECTA CUENTA ACTIVA
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0e14', // Fondo ultra oscuro
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 20, // Más cuadrado
    backgroundColor: 'rgba(0, 243, 255, 0.05)', // Cian muy transparente
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#00f3ff',
    shadowColor: '#00f3ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  title: {
    fontFamily: 'PixelifySans',
    fontSize: 42,
    color: '#fff',
    marginBottom: 4,
    letterSpacing: 2,
    textShadowColor: 'rgba(255, 255, 255, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#64748b',
    letterSpacing: 2,
  },
  form: {
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#00f3ff', // Label en Cian
    marginBottom: 8,
    letterSpacing: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161b22',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 4,
  },
  inputIcon: {
    paddingLeft: 16,
  },
  input: {
    flex: 1,
    padding: 16,
    fontFamily: 'PixelifySans',
    fontSize: 16,
    color: '#fff',
  },
  loginButton: {
    backgroundColor: '#00f3ff', // Cian intenso
    borderRadius: 4,
    padding: 18,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#00f3ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonDisabled: {
    backgroundColor: '#475569',
    shadowOpacity: 0,
  },
  loginButtonText: {
    color: '#0b0e14', // Texto oscuro sobre fondo brillante
    fontSize: 18,
    fontFamily: 'PixelifySans',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  footer: {
    alignItems: 'center',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    width: '100%',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#334155',
  },
  dividerText: {
    fontFamily: 'PixelifySans',
    color: '#64748b',
    paddingHorizontal: 16,
    fontSize: 12,
  },
  registerButton: {
    backgroundColor: 'transparent',
    borderRadius: 4,
    padding: 16,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: '#00f3ff',
    flexDirection: 'row',
    justifyContent: 'center',
    borderStyle: 'dashed', // Estilo técnico
  },
  registerButtonText: {
    fontFamily: 'PixelifySans',
    color: '#00f3ff',
    fontSize: 16,
  },
  footerText: {
    fontFamily: 'PixelifySans',
    color: '#475569',
    fontSize: 10,
    marginTop: 16,
    letterSpacing: 1,
  },
});