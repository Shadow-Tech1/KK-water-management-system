import { initializeApp } from 'firebase/app';
import { getFirestore, enableIndexedDbPersistence, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Firebase configuration
// Uses environment variables from .env.local, falls back to your Firebase project credentials
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAs2rZtnukav5yHu2yfJvBCaHV9ajuyO3E',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'kk-water-management.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'kk-water-management',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'kk-water-management.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '247514600775',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:247514600775:web:b76f35461e5276a191e862',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-METXVRC2KF'
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Enable offline persistence for Firestore
if (typeof window !== 'undefined') {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      // Multiple tabs open, persistence can only be enabled in one tab at a time
      console.warn('Firebase persistence failed: Multiple tabs open');
    } else if (err.code === 'unimplemented') {
      // The current browser does not support all of the features required
      console.warn('Firebase persistence not available in this browser');
    } else {
      console.error('Firebase persistence error:', err);
    }
  });
}

// Initialize Analytics (only in browser environment)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;
