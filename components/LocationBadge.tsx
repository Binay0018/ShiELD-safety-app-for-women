import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import type { LocationData } from '../services/locationService';

type Props = {
  location: LocationData | null;
  isTracking: boolean;
};

export default function LocationBadge({ location, isTracking }: Props) {
  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: isTracking ? COLORS.success : COLORS.textMuted }]} />
      <Text style={styles.text}>
        {isTracking
          ? location
            ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
            : 'Acquiring location…'
          : 'Tracking off'}
      </Text>
      {isTracking && location?.accuracy != null && (
        <View style={styles.accuracy}>
          <Text style={styles.accuracyText}>±{Math.round(location.accuracy)}m</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  accuracy: {
    backgroundColor: COLORS.successGlow,
    borderRadius: RADIUS.full,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  accuracyText: {
    color: COLORS.success,
    fontSize: 10,
    fontWeight: '600',
  },
});
