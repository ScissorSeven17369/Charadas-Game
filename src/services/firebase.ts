import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBX0qZ2uoqh6zjpxY_GexAiUR7_bq_6oBo",
  authDomain: "charadasgame-38489.firebaseapp.com",
  projectId: "charadasgame-38489",
  storageBucket: "charadasgame-38489.firebasestorage.app",
  messagingSenderId: "75972528314",
  appId: "1:75972528314:web:0f3d75a1de231ab3f1da83",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
