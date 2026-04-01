import { initializeApp, getApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Firebase Configuration
 * 
 * IMPORTANT: Replace these values with your Firebase project credentials from:
 * https://console.firebase.google.com/
 * 
 * Steps to get these values:
 * 1. Go to Firebase Console
 * 2. Create a new project or select existing one
 * 3. Go to Project Settings (gear icon)
 * 4. Scroll to "Your apps" section
 * 5. Select your app or create new web app
 * 6. Copy the config object below
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "your_api_key_here",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "your_auth_domain_here",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "your_project_id_here",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "your_storage_bucket_here",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "your_messaging_sender_id_here",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "your_app_id_here",
};

/**
 * Initialize Firebase
 */
let app;
let auth;

try {
  // Try to get existing app instance
  try {
    app = getApp();
  } catch {
    // App doesn't exist yet, create new instance
    app = initializeApp(firebaseConfig);
    console.log('🔥 Firebase app initialized');
  }

  // Initialize Auth with persistence
  try {
    auth = getAuth(app);
  } catch {
    // Auth already initialized
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
  }

  console.log('🔐 Firebase Auth initialized with persistence');
} catch (error) {
  console.error('❌ Firebase initialization failed:', error);
}

export { app, auth };
