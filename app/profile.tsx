/**
 * Profile Screen - Route: /profile
 * User profile and account management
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
import { useAuth } from '../services/authContext';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export default function ProfileScreen() {
  const { user } = useAuth();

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
        <Text style={styles.title}>👤 Profile</Text>

        {/* Profile Card */}
        <View style={[styles.profileCard, SHADOWS.lg]}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>
              {user?.displayName?.charAt(0).toUpperCase() || '👤'}
            </Text>
          </View>

          <Text style={styles.displayName}>{user?.displayName || 'User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>✅ Account Active</Text>
          </View>
        </View>

        {/* Account Details */}
        <View style={[styles.section, SHADOWS.sm]}>
          <Text style={styles.sectionTitle}>Account Details</Text>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Email Address</Text>
            <Text style={styles.detailValue}>{user?.email}</Text>
          </View>

          <View style={[styles.detailItem, styles.borderBottom]}>
            <Text style={styles.detailLabel}>User ID</Text>
            <Text style={styles.detailValue}>{user?.uid?.substring(0, 16)}...</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Account Creation</Text>
            <Text style={styles.detailValue}>Recent</Text>
          </View>
        </View>

        {/* Safety Status */}
        <View style={[styles.section, SHADOWS.sm]}>
          <Text style={styles.sectionTitle}>Safety Status</Text>

          <View style={styles.statusItem}>
            <View style={styles.statusIndicator}>
              <Text style={styles.statusIcon}>📍</Text>
            </View>
            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>Location Tracking</Text>
              <Text style={styles.statusDesc}>Enabled during emergencies</Text>
            </View>
            <Text style={styles.statusBadgeGreen}>Active</Text>
          </View>

          <View style={[styles.statusItem, styles.borderBottom]}>
            <View style={styles.statusIndicator}>
              <Text style={styles.statusIcon}>🎤</Text>
            </View>
            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>Emergency Recording</Text>
              <Text style={styles.statusDesc}>Audio & video capture ready</Text>
            </View>
            <Text style={styles.statusBadgeGreen}>Ready</Text>
          </View>

          <View style={styles.statusItem}>
            <View style={styles.statusIndicator}>
              <Text style={styles.statusIcon}>🔔</Text>
            </View>
            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>Notifications</Text>
              <Text style={styles.statusDesc}>Critical alerts enabled</Text>
            </View>
            <Text style={styles.statusBadgeGreen}>On</Text>
          </View>
        </View>

        {/* Quick Links */}
        <View style={[styles.section, SHADOWS.sm]}>
          <Text style={styles.sectionTitle}>Quick Links</Text>

          <TouchableOpacity style={styles.linkItem}>
            <Text style={styles.linkIcon}>❓</Text>
            <Text style={styles.linkText}>Help & Support</Text>
            <Text style={styles.linkArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.linkItem, styles.borderBottom]}>
            <Text style={styles.linkIcon}>📋</Text>
            <Text style={styles.linkText}>Terms of Service</Text>
            <Text style={styles.linkArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkItem}>
            <Text style={styles.linkIcon}>🔒</Text>
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Text style={styles.linkArrow}>→</Text>
          </TouchableOpacity>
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
  profileCard: {
    backgroundColor: `${COLORS.primary}15`,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: `${COLORS.primary}30`,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatar: {
    fontSize: 40,
  },
  displayName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  email: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  statusBadge: {
    backgroundColor: `${COLORS.success}20`,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: `${COLORS.success}40`,
  },
  statusText: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '600',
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
  detailItem: {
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
  detailLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  detailValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '500',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  statusIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${COLORS.success}20`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusIcon: {
    fontSize: 20,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  statusDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  statusBadgeGreen: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '600',
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  linkIcon: {
    fontSize: 18,
    width: 30,
  },
  linkText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  linkArrow: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
});
