import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import SOSButton from '../components/SOSButton';
import LocationBadge from '../components/LocationBadge';
import GlassCard from '../components/GlassCard';
import { useMultiShakeDetection } from '../hooks/useMultiShakeDetection';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { startTracking, stopTracking, type LocationData } from '../services/locationService';
import { sosHandler } from '../services/sosHandler';
import { mediaRecordingService } from '../services/mediaRecordingService';
import { permissionsModule } from '../services/permissionsModule';

const QUICK_ACTIONS = [
  { icon: '🗺️', label: 'Safe Route', color: '#7c4dff', desc: 'Navigate safely' },
  { icon: '📸', label: 'Evidence', color: COLORS.primary, desc: 'Log evidence' },
  { icon: '👥', label: 'Contacts', color: COLORS.success, desc: 'Emergency list' },
  { icon: '📞', label: 'Fake Call', color: COLORS.warning, desc: 'Fake call trick' },
];

export default function HomeScreen() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [permissions, setPermissions] = useState({
    location: false,
    camera: false,
    microphone: false,
    notifications: false,
  });
  const [isCheckingPermissions, setIsCheckingPermissions] = useState(false);

  useFocusEffect(
    useCallback(() => {
      checkPermissionStatus();
    }, [])
  );

  const checkPermissionStatus = useCallback(async () => {
    try {
      setIsCheckingPermissions(true);
      const permissionStatus = await permissionsModule.checkPermissionStatus();
      setPermissions({
        location: permissionStatus.location.granted,
        camera: permissionStatus.camera.granted,
        microphone: permissionStatus.microphone.granted,
        notifications: permissionStatus.notifications.granted,
      });
    } catch (error) {
      console.error('Error checking permissions:', error);
    } finally {
      setIsCheckingPermissions(false);
    }
  }, []);

  const handleRequestAllPermissions = useCallback(async () => {
    setIsCheckingPermissions(true);
    try {
      const result: any = await permissionsModule.requestAllPermissions();
      setPermissions({
        location: result.location,
        camera: result.camera,
        microphone: result.microphone,
        notifications: result.notifications,
      });
      Alert.alert('Permissions Updated', 'All permissions have been requested.');
    } catch (error) {
      console.error('Error requesting permissions:', error);
    } finally {
      setIsCheckingPermissions(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const initTracking = async () => {
      const ok = await startTracking((loc) => {
        if (!cancelled) setLocation(loc);
      });
      if (!cancelled) setIsTracking(ok);
    };
    initTracking();
    return () => {
      cancelled = true;
      stopTracking();
    };
  }, []);

  // Auto-reset recording status after 15 seconds (emergency recording duration)
  useEffect(() => {
    if (!isRecording) return;
    
    const timer = setTimeout(() => {
      console.log('⏰ Recording duration complete, resetting recording status...');
      setIsRecording(false);
    }, 15000); // 15 seconds matches EMERGENCY_RECORDING_DURATION_MS
    
    return () => clearTimeout(timer);
  }, [isRecording]);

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

  const { detectedShakes, totalRequired } = useMultiShakeDetection({
    onMultiShake: handleSOSTrigger,
    shakeCount: 3,
    timeWindow: 2500,
    threshold: 1.5,
    enableHaptics: true,
  });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient
        colors={[COLORS.gradientA, COLORS.bg]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.55 }}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header (Simplified) */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>SHEild</Text>
            <Text style={styles.tagline}>Your safety companion</Text>
          </View>
          <View style={styles.shieldBadge}>
            <Text style={styles.shieldIcon}>🛡️</Text>
          </View>
        </View>

        {/* Location badge */}
        <View style={styles.locationRow}>
          <LocationBadge location={location} isTracking={isTracking} />
        </View>

        {/* SOS Button Section (Made rock-solid) */}
        <View style={styles.sosSection}>
          <SOSButton
            onTrigger={handleSOSTrigger}
            onStop={handleSTOPRecording}
            isRecording={isRecording}
          />
          <Text style={styles.sosButtonHint}>
            {isRecording ? '🔴 SOS ACTIVE' : 'Trigger SOS or Shake Phone'}
          </Text>
        </View>

        {/* Status card showing Shake Tracker */}
        <View style={styles.statusSection}>
          <GlassCard style={styles.statusCard}>
            <Text style={styles.statusCardTitle}>📡 Live Monitoring</Text>
            
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: COLORS.success }]} />
              <Text style={styles.statusText}>
                Shake detected: {detectedShakes} / {totalRequired}
              </Text>
            </View>
            <Text style={styles.statusHint}>Shake 3 times to trigger emergency alert</Text>
            
            <View style={[styles.statusRow, { marginTop: SPACING.md }]}>
              <View style={[styles.statusDot, { backgroundColor: isTracking ? COLORS.success : COLORS.textMuted }]} />
              <Text style={styles.statusText}>
                {isTracking ? 'GPS Tracking Active' : 'Tracking Inactive'}
              </Text>
            </View>
          </GlassCard>
        </View>

        {/* Quick Actions (Simplified) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.grid}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={[styles.quickCard, { borderColor: `${action.color}44` }]}
                activeOpacity={0.75}
              >
                <Text style={styles.quickIcon}>{action.icon}</Text>
                <Text style={[styles.quickLabel, { color: action.color }]}>{action.label}</Text>
                <Text style={styles.quickDesc}>{action.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingTop: 60, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  appName: { color: COLORS.textPrimary, fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  tagline: { color: COLORS.textMuted, fontSize: 13, marginTop: 2 },
  shieldBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryGlow,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldIcon: { fontSize: 24 },
  locationRow: { alignItems: 'center', marginBottom: SPACING.lg },
  sosSection: { alignItems: 'center', marginVertical: SPACING.xl, minHeight: 160 },
  sosButtonHint: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 14, marginTop: 12 },
  statusSection: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.lg },
  statusCard: { padding: SPACING.md },
  statusCardTitle: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 16, marginBottom: 12 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusText: { color: COLORS.textPrimary, fontWeight: '600', fontSize: 14 },
  statusHint: { color: COLORS.textMuted, fontSize: 12, marginLeft: 18, marginBottom: 8 },
  section: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.lg },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: SPACING.md,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  quickCard: {
    width: '47%',
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    padding: SPACING.md,
  },
  quickIcon: { fontSize: 28, marginBottom: 6 },
  quickLabel: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
  quickDesc: { color: COLORS.textMuted, fontSize: 11 },
});
