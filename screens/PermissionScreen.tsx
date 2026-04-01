import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { permissionsModule } from '../services/permissionsModule';
import { useAuth } from '../services/authContext';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import SOSButton from '../components/SOSButton';
import { sosHandler } from '../services/sosHandler';

export default function PermissionScreen() {
  const router = useRouter();
  const [permissions, setPermissions] = useState<Record<string, any>>({
    location: { granted: null, canAskAgain: true },
    camera: { granted: null, canAskAgain: true },
    microphone: { granted: null, canAskAgain: true },
    notifications: { granted: null, canAskAgain: true },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRequesting, setIsRequesting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const { user, markPermissionScreenDone } = useAuth() as any;

  const descriptions: Record<string, any> = permissionsModule.getPermissionDescriptions();

  useEffect(() => {
    checkCurrentPermissions();
  }, []);

  const checkCurrentPermissions = async () => {
    setIsLoading(true);
    try {
      // Automatically request all permissions on app open
      console.log('🔐 Requesting all permissions on app startup...');
      await permissionsModule.requestCameraPermission();
      await permissionsModule.requestMicrophonePermission();
      await permissionsModule.requestLocationPermission();
      await permissionsModule.requestNotificationPermission();

      // Check the final status
      const status = await permissionsModule.checkPermissionStatus();
      setPermissions(status);

      // Auto-proceed if critical permissions are granted
      if (status.camera.granted && status.microphone.granted) {
        console.log('✅ Critical permissions granted, proceeding to home...');
        await markPermissionScreenDone();
        router.replace('/(tabs)');
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProceed = useCallback(async () => {
    // Mark that we've requested permissions (even if user skipped)
    await markPermissionScreenDone();
    router.replace('/(tabs)');
  }, [markPermissionScreenDone, router]);

  const handleSOSTrigger = useCallback(async () => {
    try {
      const response = await sosHandler.triggerSOS();
      if (response.success) {
        setIsRecording(true);
      }
    } catch (error) {
      console.error('SOS trigger failed:', error);
    }
  }, []);

  const handleSTOPRecording = async () => {
    await sosHandler.stopEmergencyRecording();
    setIsRecording(false);
  };

  const requestSinglePermission = useCallback(
    async (type: string) => {
      if (permissions[type]?.granted) return;
      if (permissions[type]?.granted === false && !permissions[type]?.canAskAgain) {
        showSettingsAlert(type);
        return;
      }

      setIsRequesting(true);
      try {
        let granted = false;
        switch (type) {
          case 'location': granted = await permissionsModule.requestLocationPermission(); break;
          case 'camera': granted = await permissionsModule.requestCameraPermission(); break;
          case 'microphone': granted = await permissionsModule.requestMicrophonePermission(); break;
          case 'notifications': granted = await permissionsModule.requestNotificationPermission(); break;
        }

        const status = await permissionsModule.checkPermissionStatus();
        setPermissions(status);

        if (!granted) {
          Alert.alert(
            '⚠️ Permission Required',
            `${descriptions[type]?.title || 'This feature'} is needed for safety features.`,
            [{ text: 'OK' }]
          );
        }
      } catch (error) {
        console.error(`Error requesting ${type} permission:`, error);
      } finally {
        setIsRequesting(false);
      }
    },
    [permissions, descriptions]
  );

  const requestAllPermissions = async () => {
    setIsRequesting(true);
    try {
      await permissionsModule.requestCameraPermission();
      await permissionsModule.requestMicrophonePermission();
      await permissionsModule.requestLocationPermission();
      await permissionsModule.requestNotificationPermission();

      const status = await permissionsModule.checkPermissionStatus();
      setPermissions(status);

      if (status.camera.granted && status.microphone.granted) {
        // Auto-proceed if critical permissions are granted
        await markPermissionScreenDone();
        router.replace('/(tabs)');
      } else {
        const missing = [];
        if (!status.camera.granted) missing.push('Camera');
        if (!status.microphone.granted) missing.push('Microphone');
        
        Alert.alert(
          '⚠️ Some Permissions Denied',
          `${missing.join(', ')} permissions are required for full functionality.`,
          [
            { text: 'Retry', onPress: requestAllPermissions },
            { text: 'Continue Anyway', onPress: handleProceed, style: 'destructive' }
          ]
        );
      }
    } catch (error) {
      console.error('Error in requestAllPermissions:', error);
    } finally {
      setIsRequesting(false);
    }
  };

  const openSettings = () => {
    if (Platform.OS === 'ios') Linking.openURL('app-settings:');
    else Linking.openSettings();
  };

  const showSettingsAlert = (type: string) => {
    Alert.alert(
      '🔐 Permission Blocked',
      `Please enable ${descriptions[type]?.title} in settings.`,
      [{ text: 'Cancel', style: 'cancel' }, { text: 'Open Settings', onPress: openSettings }]
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Checking permissions...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient
        colors={[COLORS.gradientA, COLORS.bg]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.8 }}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.sosBanner}>
          <SOSButton
            onTrigger={handleSOSTrigger}
            onStop={handleSTOPRecording}
            isRecording={isRecording}
          />
          <Text style={styles.sosBannerText}>
            {isRecording ? '🔴 SOS ACTIVE' : 'SOS available during setup'}
          </Text>
        </View>

        <View style={styles.header}>
          <Text style={styles.welcomeText}>Welcome, {user?.displayName || 'User'}! 👋</Text>
          <Text style={styles.title}>Enable Permissions</Text>
          <Text style={styles.subtitle}>
            SHEild needs these permissions to record evidence and alert your emergency contacts.
          </Text>
        </View>

        <View style={styles.permissionsContainer}>
          {Object.entries(descriptions).map(([type, desc]: [string, any]) => {
            const status = permissions[type] || { granted: null, canAskAgain: true };
            const isGranted = status.granted === true;
            const isBlocked = status.granted === false && !status.canAskAgain;

            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.permissionCard,
                  isGranted && styles.permissionGranted,
                  isBlocked && styles.permissionDenied,
                  SHADOWS.card,
                ]}
                onPress={() => requestSinglePermission(type)}
                disabled={isRequesting || isGranted}
              >
                <View style={styles.permissionHeader}>
                  <Text style={styles.permissionIcon}>{desc.icon}</Text>
                  <View style={styles.permissionInfo}>
                    <Text style={styles.permissionTitle}>{desc.title}</Text>
                    <Text style={styles.permissionDescription}>{desc.description}</Text>
                  </View>
                  <View style={styles.statusIcon}>
                    {isGranted ? (
                      <Text style={styles.checkmark}>✅</Text>
                    ) : isBlocked ? (
                      <Text style={styles.cross}>🚫</Text>
                    ) : (
                      <Text style={styles.question}>⏳</Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.primaryButton, isRequesting && styles.buttonDisabled]}
            onPress={requestAllPermissions}
            disabled={isRequesting}
          >
            {isRequesting ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Text style={styles.primaryButtonIcon}>🔐</Text>
                <Text style={styles.primaryButtonText}>Grant All Permissions</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={handleProceed} disabled={isRequesting}>
            <Text style={styles.secondaryButtonText}>I'll do this later</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  center: { justifyContent: 'center', alignItems: 'center' },
  scroll: { flexGrow: 1, padding: SPACING.lg },
  sosBanner: { alignItems: 'center', marginBottom: SPACING.xl, marginTop: SPACING.md },
  sosBannerText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600', marginTop: 8 },
  header: { marginBottom: SPACING.xl },
  welcomeText: { fontSize: 16, color: COLORS.primary, fontWeight: '600', marginBottom: SPACING.xs },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.xs },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  permissionsContainer: { marginBottom: SPACING.xl },
  permissionCard: {
    backgroundColor: 'rgba(233,30,140,0.05)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    borderColor: 'rgba(233,30,140,0.1)',
  },
  permissionGranted: { backgroundColor: 'rgba(0,229,160,0.1)', borderColor: 'rgba(0,229,160,0.3)' },
  permissionDenied: { backgroundColor: 'rgba(255,59,86,0.1)', borderColor: 'rgba(255,59,86,0.3)' },
  permissionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  permissionIcon: { fontSize: 32 },
  permissionInfo: { flex: 1 },
  permissionTitle: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 2 },
  permissionDescription: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 16 },
  statusIcon: { width: 30, alignItems: 'center' },
  checkmark: { fontSize: 20 },
  cross: { fontSize: 20 },
  question: { fontSize: 20 },
  loadingText: { color: COLORS.textPrimary, marginTop: 12, fontSize: 14 },
  buttonContainer: { gap: SPACING.md, marginBottom: SPACING.xl },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    ...SHADOWS.card,
  },
  primaryButtonIcon: { fontSize: 18 },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondaryButton: { borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  secondaryButtonText: { color: COLORS.textSecondary, fontSize: 15, fontWeight: '500' },
  buttonDisabled: { opacity: 0.6 },
});
