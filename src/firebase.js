// src/firebase.js

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // <-- Ye line zaroori hai Database ke liye

// Tumhari Config (Same as you provided)
const firebaseConfig = {
  apiKey: "AIzaSyDTB9xZxPi50JG85QZIp0o1vdA9y7QnWGQ",
  authDomain: "budgetbunny-dc1cb.firebaseapp.com",
  projectId: "budgetbunny-dc1cb",
  storageBucket: "budgetbunny-dc1cb.firebasestorage.app",
  messagingSenderId: "283729046309",
  appId: "1:283729046309:web:47446ce885af862e7188cc",
  measurementId: "G-6Y8H74KSTZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Database Initialize aur Export kar rahe hain taaki App.js mein use kar sakein
export const db = getFirestore(app);