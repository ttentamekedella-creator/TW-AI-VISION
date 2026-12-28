import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyATd8f_5QPwWVTmv8UgmGrYFvmgBeoX-5o",
  authDomain: "ai-by-takele.firebaseapp.com",
  projectId: "ai-by-takele",

  // ከ Firebase Console የ Realtime Database URL አስገባ
  databaseURL: "YOUR_DATABASE_URL",

  // ከ Firebase Project Settings አስገባ
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);
export const storage = getStorage(app);

export default app;
