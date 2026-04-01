/**
 * Settings Screen - Route: /settings
 * User settings and app configuration
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../services/authContext';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export default function SettingsScreen() {
  const { logout, user } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      '👋 Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Logout',
          onPress: async () => {
            const result = await logout();
            if (result.success) {
              Alert.alert('✅ Logged Out', 'You have been successfully logged out');
            }
          },
        },
      ]
    );
  };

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
        {/* Header */}
        <Text style={styles.title}>⚙️ Settings</Text>

        {/* Account Section */}
        <View style={[styles.section, SHADOWS.sm]}>
          <Text style={styles.sectionTitle}>Account</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Email</Text>
            <Text style={styles.settingValue}>{user?.email}</Text>
          </View>

          <View style={[styles.settingItem, styles.borderBottom]}>
            <Text style={styles.settingLabel}>Display Name</Text>
            <Text style={styles.settingValue}>{user?.displayName || 'Not set'}</Text>
          </View>
        </View>

        {/* App Info Section */}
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

        {/* Notification Settings */}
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

        {/* Logout Button */}
        <TouchableOpacity style={[styles.logoutButton, SHADOWS.md]} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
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
  logoutButton: {
    backgroundColor: COLORS.warning,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
