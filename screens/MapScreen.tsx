import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Linking,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import GlassCard from '../components/GlassCard';
import LocationBadge from '../components/LocationBadge';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { useRiskMonitoring } from '../hooks/useRiskMonitoring';
import {
  getCurrentLocation,
  startTracking,
  stopTracking,
  formatCoords,
  getGoogleMapsUrl,
  type LocationData,
} from '../services/locationService';
import { getContacts } from '../services/storageService';

export default function MapScreen() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [contacts, setContacts] = useState<number>(0);
  const [isTracking, setIsTracking] = useState(false);
  const [displayRisk, setDisplayRisk] = useState<any>(null);
  const fadeIn = useRef(new Animated.Value(0)).current;
  const riskMonitoring = useRiskMonitoring();

  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    loadInitial();
  }, []);

  useEffect(() => {
    // Sync risk state updates to displayRisk for UI rendering
    // Risk monitoring hook returns properties directly, not via .state
    if (riskMonitoring?.currentRisk) {
      setDisplayRisk(riskMonitoring.currentRisk);
    }
  }, [riskMonitoring?.currentRisk, riskMonitoring?.isMonitoring, riskMonitoring?.lastUpdate]);

  const loadInitial = async () => {
    const saved = await getContacts();
    setContacts(saved.length);

    const loc = await getCurrentLocation();
    if (loc) setLocation(loc);

    const ok = await startTracking((l) => setLocation(l));
    setIsTracking(ok);
  };

  useEffect(() => {
    return () => {
      stopTracking();
      setIsTracking(false);
    };
  }, []);

  useEffect(() => {
    // Start ML risk monitoring on mount
    if (riskMonitoring?.startMonitoring) {
      riskMonitoring.startMonitoring();
      console.log('[MapScreen] 🚀 Enabling ML risk monitoring...');
    }

    return () => {
      if (riskMonitoring?.stopMonitoring) {
        riskMonitoring.stopMonitoring();
      }
    };
  }, [riskMonitoring]);

  const openInMaps = () => {
    if (location) {
      Linking.openURL(getGoogleMapsUrl(location));
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      {/* Background gradient */}
      <LinearGradient
        colors={['#0d1b2a', '#1a1a2e', '#0a0a0f']}
        style={StyleSheet.absoluteFillObject}
      />

      <Animated.View style={[styles.container, { opacity: fadeIn }]}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.screenTitle}>Live Map</Text>
            <Text style={styles.screenSub}>Real-time tracking</Text>
          </View>
          <View style={styles.shieldBadge}>
            <Text>🛡️</Text>
          </View>
        </View>

        <LocationBadge location={location} isTracking={isTracking} />

        {/* Map placeholder card */}
        <GlassCard style={styles.mapCard}>
          <View style={styles.mapPlaceholder}>
            <Text style={styles.mapIcon}>🗺️</Text>
            {location ? (
              <>
                <Text style={styles.coordText}>📍 {formatCoords(location)}</Text>
                <Text style={styles.coordSub}>
                  Accuracy: {location.accuracy ? `±${Math.round(location.accuracy)}m` : 'unknown'}
                </Text>
                <TouchableOpacity style={styles.mapsBtn} onPress={openInMaps} activeOpacity={0.8}>
                  <Text style={styles.mapsBtnText}>Open in Google Maps →</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.noLocTitle}>Acquiring location…</Text>
                <Text style={styles.noLocSub}>Please enable location permissions</Text>
              </>
            )}
          </View>
        </GlassCard>

        {/* Risk Monitoring Card - Detailed Format */}
        {riskMonitoring?.isMonitoring && displayRisk && (
          <GlassCard style={[styles.riskDetailCard, { borderColor: getRiskBorderColor(displayRisk.level) }]}>
            {/* Risk Level */}
            <View style={styles.riskLevelRow}>
              <Text style={styles.riskLevelLabel}>🎯 RISK LEVEL:</Text>
              <Text style={[styles.riskLevelValue, { color: getRiskColor(displayRisk.level) }]}>
                {displayRisk.level}
              </Text>
              <Text style={styles.riskScore}>({Math.round(displayRisk.score)}/100)</Text>
            </View>

            {/* Factors */}
            {displayRisk.factors && displayRisk.factors.length > 0 && (
              <View style={styles.riskFactorsContainer}>
                <Text style={styles.riskFactorsLabel}>📋 FACTORS:</Text>
                {displayRisk.factors.map((factor: string, idx: number) => (
                  <Text key={idx} style={styles.riskFactorItem}>
                    • {factor}
                  </Text>
                ))}
              </View>
            )}

            {/* Recommendation */}
            {displayRisk.recommendation && (
              <View style={styles.riskRecommendationContainer}>
                <Text style={styles.riskRecommendationLabel}>💡 RECOMMENDATION:</Text>
                <Text style={styles.riskRecommendationText}>
                  {displayRisk.recommendation}
                </Text>
              </View>
            )}
          </GlassCard>
        )}

        {/* Stats */}
        <GlassCard style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{contacts}</Text>
              <Text style={styles.statLabel}>Emergency Contacts</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: isTracking ? COLORS.success : COLORS.textMuted }]}>
                {isTracking ? 'LIVE' : 'OFF'}
              </Text>
              <Text style={styles.statLabel}>Tracking</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {location ? `${location.accuracy ? Math.round(location.accuracy) : '?'}m` : '—'}
              </Text>
              <Text style={styles.statLabel}>Accuracy</Text>
            </View>
          </View>
        </GlassCard>
      </Animated.View>
    </View>
  );
}

/**
 * Get color for risk level
 */
function getRiskColor(level: string): string {
  switch (level.toUpperCase()) {
    case 'LOW':
      return '#10b981'; // green
    case 'MEDIUM':
      return '#f59e0b'; // amber
    case 'HIGH':
      return '#ef4444'; // red
    default:
      return '#6b7280'; // gray
  }
}

/**
 * Get border color for risk card
 */
function getRiskBorderColor(level: string): string {
  switch (level.toUpperCase()) {
    case 'LOW':
      return '#10b98144';
    case 'MEDIUM':
      return '#f59e0b44';
    case 'HIGH':
      return '#ef444444';
    default:
      return '#6b728044';
  }
}

/**
 * Get background color for risk score indicator
 */
function getRiskScoreBackground(level: string): string {
  switch (level.toUpperCase()) {
    case 'LOW':
      return '#10b98122';
    case 'MEDIUM':
      return '#f59e0b22';
    case 'HIGH':
      return '#ef444422';
    default:
      return '#6b728022';
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, paddingTop: 60, paddingHorizontal: SPACING.lg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  screenTitle: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '800' },
  screenSub: { color: COLORS.textMuted, fontSize: 12 },
  shieldBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryGlow,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapCard: { marginTop: SPACING.lg, marginBottom: SPACING.md },
  mapPlaceholder: { alignItems: 'center', paddingVertical: SPACING.xl },
  mapIcon: { fontSize: 72, marginBottom: SPACING.md },
  coordText: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  coordSub: { color: COLORS.textMuted, fontSize: 13, marginBottom: SPACING.lg },
  mapsBtn: {
    backgroundColor: COLORS.primaryGlow,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
  },
  mapsBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  noLocTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  noLocSub: { color: COLORS.textMuted, fontSize: 13 },
  riskDetailCard: { marginTop: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderRadius: RADIUS.md, backgroundColor: 'rgba(255,255,255,0.05)', padding: SPACING.lg, gap: SPACING.md },
  riskLevelRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  riskLevelLabel: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 13 },
  riskLevelValue: { fontWeight: '800', fontSize: 16 },
  riskScore: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },
  riskFactorsContainer: { marginTop: SPACING.sm },
  riskFactorsLabel: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 13, marginBottom: 6 },
  riskFactorItem: { color: COLORS.textMuted, fontSize: 12, lineHeight: 18, marginBottom: 4 },
  riskRecommendationContainer: { marginTop: SPACING.sm, paddingTop: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.glassBorder },
  riskRecommendationLabel: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 13, marginBottom: 6 },
  riskRecommendationText: { color: COLORS.textMuted, fontSize: 12, lineHeight: 18 },
  statsCard: { marginTop: SPACING.sm },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { color: COLORS.primary, fontSize: 22, fontWeight: '800' },
  statLabel: { color: COLORS.textMuted, fontSize: 10, marginTop: 2 },
  statDivider: { width: 1, height: 40, backgroundColor: COLORS.glassBorder },
});
