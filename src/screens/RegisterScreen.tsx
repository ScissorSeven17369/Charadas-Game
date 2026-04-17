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
  ScrollView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { registerUser } from '../services/authService';
import { UserRole } from '../types/user';
import { MaterialCommunityIcons } from '@expo/vector-icons'; // Asegúrate de tener esto instalado

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // Validaciones
    if (!name.trim()) {
      Alert.alert('INPUT REQUERIDO', 'El identificador (nombre) es obligatorio.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      Alert.alert('ERROR DE SINTAXIS', 'Formato de correo electrónico inválido.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('SEGURIDAD BAJA', 'La clave debe tener al menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('ERROR DE VERIFICACIÓN', 'Las claves de acceso no coinciden.');
      return;
    }

    if (!selectedRole) {
      Alert.alert('CONFIGURACIÓN INCOMPLETA', 'Seleccione un tipo de perfil (Admin/Jugador).');
      return;
    }

    setLoading(true);

    try {
      const user = await registerUser(name.trim(), email.trim(), password, selectedRole);

      Alert.alert(
        'REGISTRO EXITOSO',
        `Bienvenido al sistema, agente ${user.name}.`,
        [
          {
            text: 'INICIAR',
            onPress: () => {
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
            },
          },
        ]
      );
    } catch (error: any) {
      let errorMessage = 'Fallo crítico en el registro.';

      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'CONFLICTO DE DATOS: Email ya registrado.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'ERROR DE SINTAXIS: Email inválido.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'SEGURIDAD INSUFICIENTE: Contraseña débil.';
      }

      Alert.alert('ERROR DE REGISTRO', errorMessage);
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
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color="#00f3ff" />
            <Text style={styles.backButtonText}>VOLVER</Text>
          </TouchableOpacity>
          
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name="account-plus" size={40} color="#00f3ff" />
          </View>
          <Text style={styles.title}>NUEVO PERFIL</Text>
          <Text style={styles.subtitle}>ALTA DE USUARIO EN EL SISTEMA</Text>
        </View>

        {/* Formulario */}
        <View style={styles.form}>
          
          {/* Nombre */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>IDENTIFICADOR (NOMBRE)</Text>
            <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="card-account-details-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                style={styles.input}
                placeholder="JUAN PÉREZ"
                placeholderTextColor="#475569"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                editable={!loading}
                />
            </View>
          </View>

          {/* Email */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>CORREO ELECTRÓNICO</Text>
             <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="email-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                style={styles.input}
                placeholder="USUARIO@DOMINIO.COM"
                placeholderTextColor="#475569"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={!loading}
                />
            </View>
          </View>

          {/* Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>CLAVE DE ACCESO</Text>
            <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                style={styles.input}
                placeholder="MÍNIMO 6 CARACTERES"
                placeholderTextColor="#475569"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!loading}
                />
            </View>
          </View>

           {/* Confirm Password */}
           <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>VERIFICAR CLAVE</Text>
            <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="lock-check-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                style={styles.input}
                placeholder="CONFIRMAR CONTRASEÑA"
                placeholderTextColor="#475569"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                editable={!loading}
                />
            </View>
          </View>

          {/* Selección de rol */}
          <View style={styles.roleSection}>
            <Text style={styles.roleTitle}>SELECCIONAR TIPO DE PERFIL</Text>
            
            <View style={styles.roleContainer}>
              {/* Opción Admin */}
              <TouchableOpacity
                style={[
                  styles.roleCard,
                  selectedRole === UserRole.ADMIN && styles.roleCardSelected,
                ]}
                onPress={() => setSelectedRole(UserRole.ADMIN)}
                disabled={loading}
                activeOpacity={0.7}
              >
                <View style={styles.roleIconContainer}>
                  <MaterialCommunityIcons 
                    name="shield-account-outline" 
                    size={40} 
                    color={selectedRole === UserRole.ADMIN ? "#00f3ff" : "#64748b"} 
                  />
                </View>
                <Text
                  style={[
                    styles.roleLabel,
                    selectedRole === UserRole.ADMIN && styles.roleLabelSelected,
                  ]}
                >
                  ADMIN
                </Text>
                <Text style={styles.roleDescription}>
                  GESTIÓN DE DATOS
                </Text>
              </TouchableOpacity>

              {/* Opción Player */}
              <TouchableOpacity
                style={[
                  styles.roleCard,
                  selectedRole === UserRole.PLAYER && styles.roleCardSelected,
                ]}
                onPress={() => setSelectedRole(UserRole.PLAYER)}
                disabled={loading}
                activeOpacity={0.7}
              >
                <View style={styles.roleIconContainer}>
                  <MaterialCommunityIcons 
                    name="controller-classic-outline" 
                    size={40} 
                    color={selectedRole === UserRole.PLAYER ? "#00f3ff" : "#64748b"} 
                  />
                </View>
                <Text
                  style={[
                    styles.roleLabel,
                    selectedRole === UserRole.PLAYER && styles.roleLabelSelected,
                  ]}
                >
                  JUGADOR
                </Text>
                <Text style={styles.roleDescription}>
                  MODO ESTÁNDAR
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.registerButton, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
                <ActivityIndicator color="#0b0e14" />
            ) : (
                <Text style={styles.registerButtonText}>
                EJECUTAR REGISTRO
                </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>¿REGISTRO EXISTENTE?</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            disabled={loading}
          >
            <Text style={styles.loginLink}>ACCEDER AL SISTEMA &gt;</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0e14', // Fondo ultra oscuro
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  backButtonText: {
    fontFamily: 'PixelifySans',
    color: '#00f3ff',
    fontSize: 14,
    marginLeft: 4,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 243, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#00f3ff',
    marginTop: 40, // Espacio para el botón de atrás
  },
  title: {
    fontFamily: 'PixelifySans',
    fontSize: 28,
    color: '#fff',
    marginBottom: 4,
    letterSpacing: 2,
  },
  subtitle: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#64748b',
    letterSpacing: 1,
  },
  form: {
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontFamily: 'PixelifySans',
    fontSize: 12,
    color: '#00f3ff',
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
  roleSection: {
    marginTop: 12,
    marginBottom: 30,
  },
  roleTitle: {
    fontFamily: 'PixelifySans',
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: 1,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  roleCard: {
    flex: 1,
    backgroundColor: '#161b22',
    borderRadius: 4,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    opacity: 0.7,
  },
  roleCardSelected: {
    backgroundColor: 'rgba(0, 243, 255, 0.05)',
    borderColor: '#00f3ff', // Borde Cian Neón al seleccionar
    opacity: 1,
    shadowColor: '#00f3ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  roleIconContainer: {
    marginBottom: 12,
  },
  roleLabel: {
    fontFamily: 'PixelifySans',
    color: '#64748b',
    fontSize: 16,
    marginBottom: 4,
    textAlign: 'center',
  },
  roleLabelSelected: {
    color: '#00f3ff',
  },
  roleDescription: {
    fontFamily: 'PixelifySans',
    color: '#475569',
    fontSize: 10,
    textAlign: 'center',
  },
  registerButton: {
    backgroundColor: '#00f3ff',
    borderRadius: 4,
    padding: 18,
    alignItems: 'center',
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
  registerButtonText: {
    fontFamily: 'PixelifySans',
    color: '#0b0e14',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontFamily: 'PixelifySans',
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 8,
  },
  loginLink: {
    fontFamily: 'PixelifySans',
    color: '#00f3ff',
    fontSize: 14,
  },
});