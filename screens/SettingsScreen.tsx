import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import GlassCard from '../components/GlassCard';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

export default function SettingsScreen() {
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient
        colors={[COLORS.gradientA, COLORS.bg]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.55 }}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>
          SHEild Safety App uses lightweight cryptographic proofs to secure emergency evidence.
          No wallet or blockchain funding required.
        </Text>

        <GlassCard style={styles.card}>
          <Text style={styles.label}>Security</Text>
          <Text style={styles.description}>
            All SOS events are secured with SHA-256 cryptographic proofs and timestamped locally. Evidence is uploaded to
            secure cloud storage for tamper-proof archival.
          </Text>
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={styles.label}>Privacy</Text>
          <Text style={styles.description}>
            Permissions are requested only when needed. Your location, recordings, and messages are encrypted and transmitted securely.
          </Text>
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={styles.label}>Emergency Contacts</Text>
          <Text style={styles.description}>
            Manage your emergency contacts from the Contacts tab. When triggered, SOS will notify all contacts with your location and recorded evidence.
          </Text>
        </GlassCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl + 8,
    paddingBottom: SPACING.xxl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  card: {
    marginTop: SPACING.md,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
});
