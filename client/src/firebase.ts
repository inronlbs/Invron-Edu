import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBnOpnkGm6cOlgyk0Z63GulRh0TYJ-LJd4",
  authDomain: "invron-edu-lab.firebaseapp.com",
  projectId: "invron-edu-lab",
  storageBucket: "invron-edu-lab.appspot.com",
  messagingSenderId: "989169327895",
  appId: "1:989169327895:web:5952a2fb6f00c4d084a152",
  measurementId: "G-Z1SWXJ3XB4"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;
