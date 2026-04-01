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
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    loadInitial();
  }, []);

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
  statsCard: { marginTop: SPACING.sm },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { color: COLORS.primary, fontSize: 22, fontWeight: '800' },
  statLabel: { color: COLORS.textMuted, fontSize: 10, marginTop: 2 },
  statDivider: { width: 1, height: 40, backgroundColor: COLORS.glassBorder },
});
