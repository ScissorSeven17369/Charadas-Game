import { auth, db } from './firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { User, UserRole } from '../types/user';

// Registrar nuevo usuario
export const registerUser = async (
  name: string,
  email: string,
  password: string,
  role: UserRole
): Promise<User> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const userId = userCredential.user.uid;

  const user: User = {
    id: userId,
    name,
    role,
    createdAt: new Date(),
  };

  await setDoc(doc(db, 'users', userId), user);
  return user;
};

// Iniciar sesión
export const loginUser = async (email: string, password: string): Promise<User> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const userId = userCredential.user.uid;

  const userDoc = await getDoc(doc(db, 'users', userId));

  if (!userDoc.exists()) {
    throw new Error('Usuario no encontrado en la base de datos');
  }

  return userDoc.data() as User;
};

// Cerrar sesión
export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
};

// Obtener usuario actual
export const getCurrentUser = async (userId: string): Promise<User | null> => {
  const userDoc = await getDoc(doc(db, 'users', userId));
  return userDoc.exists() ? (userDoc.data() as User) : null;
};