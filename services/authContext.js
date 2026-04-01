import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Authentication Context (Simplified)
 * Provides a mock 'Guest' user to satisfy the app's components 
 * while removing actual login/signup requirements.
 */
const AuthContext = createContext({});

export function AuthProvider({ children }) {
  // Track if we've shown permissions screen
  const [isPermissionScreenDone, setIsPermissionScreenDone] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkState = async () => {
      try {
        const done = await AsyncStorage.getItem('@sheild_permissions_requested');
        if (done === 'true') {
          setIsPermissionScreenDone(true);
        }
      } catch (e) {
        console.error('Error loading permission state:', e);
      } finally {
        setIsLoading(false);
      }
    };
    checkState();
  }, []);

  const markPermissionScreenDone = async () => {
    try {
      await AsyncStorage.setItem('@sheild_permissions_requested', 'true');
      setIsPermissionScreenDone(true);
    } catch (e) {
      setIsPermissionScreenDone(true);
    }
  };

  const value = {
    user: { uid: 'guest', displayName: 'Guest' },
    isLoading,
    isPermissionScreenDone,
    signup: async () => ({ user: { uid: 'guest' }, error: null }),
    login: async () => ({ user: { uid: 'guest' }, error: null }),
    logout: async () => ({ success: true, error: null }),
    markPermissionScreenDone,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
