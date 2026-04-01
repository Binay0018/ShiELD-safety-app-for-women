import { useAuth } from '../services/authContext';
import { Redirect } from 'expo-router';
import React from 'react';

/**
 * App Entry Point (Index Route)
 * Responsibilities:
 * 1. Checks if permissions have been requested
 * 2. Shows Permission screen first, then navigates to Home
 */
export default function IndexRoute() {
  const { isPermissionScreenDone, isLoading } = useAuth() as any;

  // Don't redirect until we know the completion status
  if (isLoading) return null;

  if (!isPermissionScreenDone) {
    // Show permission request screen first
    return <Redirect href="/Permission" />;
  }

  // Go to main app after permissions are requested
  return <Redirect href="/(tabs)" />;
}
