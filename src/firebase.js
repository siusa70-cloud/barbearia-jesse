import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBhafICcV0CDMxMSmlsqsFVope9UEpeF0E",
  authDomain: "barbearia-jesse-2a580.firebaseapp.com",
  projectId: "barbearia-jesse-2a580",
  storageBucket: "barbearia-jesse-2a580.firebasestorage.app",
  messagingSenderId: "775407279543",
  appId: "1:775407279543:web:40c29a9cccbc8bf4ecdc32"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
