// Root layout for expo-router
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, Text, ActivityIndicator } from 'react-native';
import React, { Component, ReactNode } from 'react';
import { AuthProvider, useAuth } from '../services/authContext';
import { COLORS } from '../constants/theme';
import { Camera } from 'expo-camera';

/**
 * ✅ SAFE CAMERA FALLBACK PATCH (TypeScript-safe)
 */
const CameraAny = Camera as any;

if (typeof CameraAny.getCameraPermissionsAsync !== 'function') {
  console.warn("⚠️ Camera API not available → using fallback");

  CameraAny.getCameraPermissionsAsync = async () => ({
    granted: false,
    status: 'denied',
    canAskAgain: false,
    expires: 'never',
  });

  CameraAny.requestCameraPermissionsAsync = async () => ({
    granted: false,
    status: 'denied',
    canAskAgain: false,
    expires: 'never',
  });

  CameraAny.getMicrophonePermissionsAsync = async () => ({
    granted: false,
    status: 'denied',
    canAskAgain: false,
    expires: 'never',
  });

  CameraAny.requestMicrophonePermissionsAsync = async () => ({
    granted: false,
    status: 'denied',
    canAskAgain: false,
    expires: 'never',
  });
}

/**
 * ✅ ERROR BOUNDARY (prevents crash)
 */
class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View
          style={{
            flex: 1,
            backgroundColor: '#0a0a0f',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 18, marginBottom: 10 }}>
            Something went wrong
          </Text>
          <Text style={{ color: '#aaa', fontSize: 14, textAlign: 'center' }}>
            {this.state.error?.message || 'Unknown error'}
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

/**
 * ✅ NAVIGATION HANDLER
 */
function RootNavigator() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.bg,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text
          style={{
            color: COLORS.textPrimary,
            marginTop: 12,
            fontSize: 14,
          }}
        >
          Initializing SHEild...
        </Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="Permission" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

/**
 * ✅ ROOT LAYOUT
 */
export default function RootLayout() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}