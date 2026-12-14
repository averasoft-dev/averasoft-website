import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, signInAnonymously, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, addDoc, collection, getDocs, query, orderBy, serverTimestamp, runTransaction, deleteDoc, updateDoc, increment, where } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { getDatabase, ref, onValue, onDisconnect, set, remove, runTransaction as runRTDBTransaction } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";
import { firebaseConfig, ADMIN_UID } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export const adminUid = ADMIN_UID;
export {
  signInAnonymously, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  doc, getDoc, setDoc, addDoc, collection, getDocs, query, orderBy,
  serverTimestamp, runTransaction, deleteDoc, updateDoc, increment, where,
  ref, onValue, onDisconnect, set, remove, runRTDBTransaction
};
