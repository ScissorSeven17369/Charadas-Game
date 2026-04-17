import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  doc, 
  arrayUnion,
  arrayRemove,
  serverTimestamp 
} from 'firebase/firestore';
import { Category } from '../types/category';

export const createCategory = async (name: string, userId: string): Promise<string> => {
  const category = {
    name,
    words: [],
    createdBy: userId,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'categories'), category);
  return docRef.id;
};

export const addWordToCategory = async (categoryId: string, word: string): Promise<void> => {
  const categoryRef = doc(db, 'categories', categoryId);
  await updateDoc(categoryRef, {
    words: arrayUnion(word)
  });
};

// NUEVA: Eliminar palabra de categoría
export const removeWordFromCategory = async (categoryId: string, word: string): Promise<void> => {
  const categoryRef = doc(db, 'categories', categoryId);
  await updateDoc(categoryRef, {
    words: arrayRemove(word)
  });
};

// NUEVA: Eliminar categoría completa
export const deleteCategory = async (categoryId: string): Promise<void> => {
  await deleteDoc(doc(db, 'categories', categoryId));
};

// Cache de categorías
let categoriesCache: Category[] | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 30000; // 30 segundos

export const getCategories = async (forceRefresh: boolean = false): Promise<Category[]> => {
  const now = Date.now();
  
  if (!forceRefresh && categoriesCache && (now - lastFetchTime < CACHE_DURATION)) {
    return categoriesCache;
  }

  const snapshot = await getDocs(collection(db, 'categories'));
  categoriesCache = snapshot.docs.map(doc => ({ 
    id: doc.id, 
    ...doc.data() 
  } as Category));
  
  lastFetchTime = now;
  return categoriesCache;
};

export const clearCategoriesCache = () => {
  categoriesCache = null;
  lastFetchTime = 0;
};