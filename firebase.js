import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyATd8f_5QPwWVTmv8UgmGrYFvmgBeoX-5o",
  authDomain: "ai-by-takele.firebaseapp.com",
  databaseURL: "https://ai-by-takele-default-rtdb.firebaseio.com",
  projectId: "ai-by-takele",
  storageBucket: "ai-by-takele.firebasestorage.app",
  messagingSenderId: "517684780613",
  appId: "1:517684780613:web:c6c14318c895d44fb3cd2c",
  measurementId: "G-EL1V80BBDN"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);
export const storage = getStorage(app);

export default app;
