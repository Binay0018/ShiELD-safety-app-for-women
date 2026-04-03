import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';
import { useRouter } from 'expo-router';
import GlassCard from '../components/GlassCard';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import type { EvidenceEntry } from '../services/storageService';

type Props = {
  entry: EvidenceEntry;
};

export default function EvidenceDetailsScreen({ entry }: Props) {
  const router = useRouter();
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Format timestamp
  const formatDate = (ts: number): string => {
    const d = new Date(ts);
    return (
      d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
      '  ' +
      d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
  };

  // Load and play audio
  const handlePlayAudio = async () => {
    try {
      if (isPlayingAudio && sound) {
        await sound.stopAsync();
        setIsPlayingAudio(false);
        return;
      }

      if (!entry.uri) {
        Alert.alert('No Audio', 'No audio file found for this evidence');
        return;
      }

      console.log('[EvidenceDetails] Loading audio from:', entry.uri);

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: entry.uri },
        { shouldPlay: true }
      );

      setSound(newSound);
      setIsPlayingAudio(true);

      newSound.setOnPlaybackStatusUpdate(async (status: any) => {
        if (status.didJustFinish) {
          setIsPlayingAudio(false);
          await newSound.unloadAsync();
          setSound(null);
        }
      });
    } catch (error) {
      console.error('[EvidenceDetails] Audio playback error:', error);
      Alert.alert('Playback Error', 'Failed to play audio recording');
    }
  };

  // Copy to clipboard
  const copyToClipboard = (text: string) => {
    // React Native doesn't have native clipboard API in Expo without additional library
    Alert.alert('Copy', text);
  };

  // Construct SMS data that was sent
  const getSMSData = (): string => {
    let smsContent = '';

    // Timestamp
    smsContent += `🚨 SOS ALERT ${formatDate(entry.timestamp)}\n\n`;

    // Location
    if (entry.location) {
      smsContent += `📍 Location:\n`;
      smsContent += `Lat: ${entry.location.latitude.toFixed(6)}\n`;
      smsContent += `Lon: ${entry.location.longitude.toFixed(6)}\n`;
      smsContent += `Maps: https://maps.google.com/?q=${entry.location.latitude},${entry.location.longitude}\n\n`;
    } else {
      smsContent += `📍 Location unavailable\n\n`;
    }

    // Media evidence
    if (entry.type === 'audio') {
      smsContent += `🎙️ Audio Recording: YES\n`;
    } else if (entry.type === 'video') {
      smsContent += `🎥 Video Recording: YES\n`;
    }

    // Evidence link
    if (entry.uri) {
      smsContent += `📎 Evidence: ${entry.uri.substring(0, 50)}...\n\n`;
    }

    // Blockchain proof
    if (entry.displayTxHash) {
      smsContent += `⛓️ Blockchain Proof: ${entry.displayTxHash}\n`;
    }

    smsContent += `\n⚡ Emergency Activated`;

    return smsContent;
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      {/* Background */}
      <LinearGradient
        colors={['#0f172a', '#020617']}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backIcon}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Evidence Details</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* 📍 LOCATION SECTION */}
        {entry.location && (
          <GlassCard style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>📍 Location</Text>
            </View>
            <View style={styles.sectionContent}>
              <View style={styles.dataRow}>
                <Text style={styles.label}>Latitude</Text>
                <Text style={styles.value} selectable>
                  {entry.location.latitude.toFixed(6)}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.dataRow}>
                <Text style={styles.label}>Longitude</Text>
                <Text style={styles.value} selectable>
                  {entry.location.longitude.toFixed(6)}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => {
                  if (entry.location) {
                    Linking.openURL(
                      `https://maps.google.com/?q=${entry.location.latitude},${entry.location.longitude}`
                    );
                  }
                }}
              >
                <Text style={styles.actionBtnText}>🗺️ Open in Google Maps</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        )}

        {/* 🎥 VIDEO SECTION */}
        {entry.type === 'video' && (
          <GlassCard style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🎥 Video Evidence</Text>
            </View>
            <View style={styles.sectionContent}>
              <View style={styles.mediaBox}>
                <Text style={styles.mediaIcon}>🎬</Text>
                <Text style={styles.mediaText}>Video recording available</Text>
                <Text style={styles.mediaSubText}>{entry.uri ? 'Ready to play' : 'No video file'}</Text>
              </View>
              {entry.uri && (
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => {
                    Linking.openURL(entry.uri);
                  }}
                >
                  <Text style={styles.actionBtnText}>▶️ Play Video</Text>
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>
        )}

        {/* 🎤 AUDIO SECTION */}
        {(entry.type === 'audio' || entry.type === 'sos') && (
          <GlassCard style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🎤 Audio Evidence</Text>
            </View>
            <View style={styles.sectionContent}>
              <View style={styles.mediaBox}>
                <Text style={styles.mediaIcon}>🎵</Text>
                <Text style={styles.mediaText}>Audio recording captured</Text>
                <Text style={styles.mediaSubText}>{isPlayingAudio ? '▶️ Playing...' : 'Ready to play'}</Text>
              </View>
              {entry.uri && (
                <TouchableOpacity
                  style={[styles.actionBtn, isPlayingAudio && styles.actionBtnActive]}
                  onPress={handlePlayAudio}
                >
                  <Text style={styles.actionBtnText}>
                    {isPlayingAudio ? '⏸️ Stop' : '▶️ Play Audio'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>
        )}

        {/* 🔗 BLOCKCHAIN SECTION */}
        {(entry.txHash || entry.displayTxHash || entry.evidenceHash) && (
          <GlassCard style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🔗 Blockchain Hash</Text>
            </View>
            <View style={styles.sectionContent}>
              {entry.txHash && (
                <>
                  <View style={styles.dataRow}>
                    <Text style={styles.label}>Transaction Hash</Text>
                    <Text style={[styles.value, styles.hash]} selectable>
                      {entry.txHash}
                    </Text>
                  </View>
                  <View style={styles.divider} />
                </>
              )}

              {entry.displayTxHash && (
                <>
                  <View style={styles.dataRow}>
                    <Text style={styles.label}>Display Hash</Text>
                    <Text style={[styles.value, styles.hash]} selectable>
                      {entry.displayTxHash}
                    </Text>
                  </View>
                  <View style={styles.divider} />
                </>
              )}

              {entry.evidenceHash && (
                <>
                  <View style={styles.dataRow}>
                    <Text style={styles.label}>Evidence Hash</Text>
                    <Text style={[styles.value, styles.hash]} selectable>
                      {entry.evidenceHash}
                    </Text>
                  </View>
                  <View style={styles.divider} />
                </>
              )}

              {entry.proofId && (
                <View style={styles.dataRow}>
                  <Text style={styles.label}>Proof ID</Text>
                  <Text style={styles.value} selectable>
                    {entry.proofId}
                  </Text>
                </View>
              )}

              {entry.blockchainStatus && (
                <>
                  <View style={styles.divider} />
                  <View style={styles.statusRow}>
                    <Text style={styles.label}>Status</Text>
                    <Text
                      style={[
                        styles.value,
                        entry.blockchainStatus === 'stored_on_chain'
                          ? styles.statusStored
                          : styles.statusPending,
                      ]}
                    >
                      {entry.blockchainStatus === 'stored_on_chain' ? '✅ Stored on Chain' : '⏳ Pending Sync'}
                    </Text>
                  </View>
                </>
              )}
            </View>
          </GlassCard>
        )}

        {/* 📡 SMS DATA SECTION */}
        <GlassCard style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📡 SMS Data Sent</Text>
          </View>
          <View style={styles.sectionContent}>
            <Text style={styles.smsLabel}>
              Exact SMS content sent to emergency contacts:
            </Text>
            <BlurView intensity={40} style={styles.smsBox}>
              <Text style={styles.smsContent} selectable>
                {getSMSData()}
              </Text>
            </BlurView>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => copyToClipboard(getSMSData())}
            >
              <Text style={styles.actionBtnText}>📋 Copy SMS Content</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>

        {/* 📋 METADATA SECTION */}
        <GlassCard style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📋 Metadata</Text>
          </View>
          <View style={styles.sectionContent}>
            <View style={styles.dataRow}>
              <Text style={styles.label}>Type</Text>
              <Text style={styles.value} selectable>
                {entry.type.toUpperCase()}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.dataRow}>
              <Text style={styles.label}>Timestamp</Text>
              <Text style={styles.value} selectable>
                {formatDate(entry.timestamp)}
              </Text>
            </View>
            {entry.note && (
              <>
                <View style={styles.divider} />
                <View style={styles.dataRow}>
                  <Text style={styles.label}>Note</Text>
                  <Text style={styles.value} selectable>
                    {entry.note}
                  </Text>
                </View>
              </>
            )}
            {entry.id && (
              <>
                <View style={styles.divider} />
                <View style={styles.dataRow}>
                  <Text style={styles.label}>ID</Text>
                  <Text style={[styles.value, styles.idText]} selectable>
                    {entry.id}
                  </Text>
                </View>
              </>
            )}
          </View>
        </GlassCard>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flex: 1 },
  scrollContent: { paddingVertical: SPACING.lg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: 50,
    paddingBottom: SPACING.lg,
  },
  backBtn: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  backIcon: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  headerTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800' },

  section: { marginHorizontal: SPACING.lg, marginBottom: SPACING.lg },
  sectionHeader: { paddingBottom: SPACING.md, borderBottomWidth: 1, borderBottomColor: `${COLORS.primary}33` },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  sectionContent: { paddingTop: SPACING.md, gap: SPACING.md },

  dataRow: { paddingVertical: SPACING.sm },
  label: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600', marginBottom: 4 },
  value: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '600' },
  hash: { fontSize: 11, fontFamily: 'Courier New' },
  idText: { fontSize: 12 },
  divider: { height: 1, backgroundColor: `${COLORS.primary}22` },

  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.sm },
  statusStored: { color: COLORS.success, fontWeight: '700' },
  statusPending: { color: COLORS.warning, fontWeight: '700' },

  mediaBox: { alignItems: 'center', paddingVertical: SPACING.lg, backgroundColor: `${COLORS.primary}15`, borderRadius: RADIUS.md, gap: 8 },
  mediaIcon: { fontSize: 48 },
  mediaText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  mediaSubText: { color: COLORS.textMuted, fontSize: 12 },

  actionBtn: { backgroundColor: `${COLORS.primary}33`, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center' },
  actionBtnActive: { backgroundColor: `${COLORS.primary}55` },
  actionBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },

  smsLabel: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600', marginBottom: SPACING.sm },
  smsBox: { backgroundColor: `${COLORS.bg}99`, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 1, borderColor: `${COLORS.primary}33` },
  smsContent: { color: COLORS.textPrimary, fontSize: 12, fontFamily: 'Courier New', lineHeight: 18 },
});
