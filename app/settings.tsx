/**
 * Settings Screen - Route: /settings
 * App configuration (no account / sign-in)
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export default function SettingsScreen() {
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
        <Text style={styles.title}>⚙️ Settings</Text>

        <View style={[styles.section, SHADOWS.sm]}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Text style={styles.infoLine}>
            SHEild works on your device without sign-in. Your contacts and evidence stay on the phone
            unless you use cloud features.
          </Text>
        </View>

        <View style={[styles.section, SHADOWS.sm]}>
          <Text style={styles.sectionTitle}>App Information</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>App Version</Text>
            <Text style={styles.settingValue}>1.0.0</Text>
          </View>

          <View style={[styles.settingItem, styles.borderBottom]}>
            <Text style={styles.settingLabel}>Privacy Policy</Text>
            <TouchableOpacity>
              <Text style={styles.link}>View Policy →</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.section, SHADOWS.sm]}>
          <Text style={styles.sectionTitle}>Notifications</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Emergency Alerts</Text>
            <Text style={styles.badge}>Always On</Text>
          </View>

          <View style={[styles.settingItem, styles.borderBottom]}>
            <Text style={styles.settingLabel}>Sound Notifications</Text>
            <Text style={styles.badge}>Enabled</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  section: {
    backgroundColor: `${COLORS.primary}15`,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: `${COLORS.primary}30`,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  infoLine: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: `${COLORS.textMuted}20`,
  },
  settingLabel: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  settingValue: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  badge: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '600',
  },
  link: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500',
  },
});
