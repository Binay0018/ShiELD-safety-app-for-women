import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PERMISSIONS_KEY = '@sheild_permissions_requested';

/**
 * Minimal app bootstrap — no sign-in.
 * Only tracks whether the permission onboarding screen was completed.
 */
const AppBootstrapContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [isPermissionScreenDone, setIsPermissionScreenDone] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const done = await AsyncStorage.getItem(PERMISSIONS_KEY);
        if (mounted && done === 'true') {
          setIsPermissionScreenDone(true);
        }
      } catch (e) {
        console.warn('Could not read permission flag:', e);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const markPermissionScreenDone = async () => {
    try {
      await AsyncStorage.setItem(PERMISSIONS_KEY, 'true');
    } catch {
      /* still allow navigation */
    }
    setIsPermissionScreenDone(true);
  };

  const value = {
    isLoading,
    isPermissionScreenDone,
    markPermissionScreenDone,
  };

  return <AppBootstrapContext.Provider value={value}>{children}</AppBootstrapContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AppBootstrapContext);
  if (ctx === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
