import React, { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import type { EvidenceEntry } from '../services/storageService';
import EvidenceDetailsScreen from '../screens/EvidenceDetailsScreen';

type Props = {
  entry: EvidenceEntry;
  onDelete: (id: string) => void;
};

const TYPE_META: Record<string, { icon: string; label: string; color: string }> = {
  photo: { icon: '📸', label: 'Photo', color: COLORS.primary },
  video: { icon: '🎥', label: 'Video', color: '#7c4dff' },
  audio: { icon: '🎙️', label: 'Audio', color: COLORS.success },
  sos: { icon: '🚨', label: 'SOS Alert', color: COLORS.danger },
};

function formatDate(ts: number): string {
  const d = new Date(ts);
  return (
    d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
    '  ' +
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  );
}

/** Proof ID from entry or first 12 chars of evidence hash (legacy rows). */
function resolveProofId(entry: EvidenceEntry): string | null {
  if (entry.proofId) return entry.proofId;
  if (entry.evidenceHash && entry.evidenceHash.length >= 12) {
    return entry.evidenceHash.substring(0, 12).toUpperCase();
  }
  return null;
}

export default function EvidenceCard({ entry, onDelete }: Props) {
  const [showDetails, setShowDetails] = useState(false);
  const meta = TYPE_META[entry.type] || TYPE_META.photo;
  const proofId = resolveProofId(entry);
  const displayHash = entry.displayTxHash || entry.txHash;

  // Legacy rows may only have txHash (no blockchainStatus)
  const chainStored =
    !!entry.txHash &&
    (entry.blockchainStatus === 'stored_on_chain' || entry.blockchainStatus === undefined);
  const chainPending =
    entry.blockchainStatus === 'pending_sync' ||
    (!chainStored && !!entry.displayTxHash) ||
    (!chainStored && !entry.txHash && !!entry.evidenceHash);

  const confirmDelete = () =>
    Alert.alert('Delete Evidence', 'Remove this evidence entry?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(entry.id) },
    ]);

  const openExplorer = () => {
    if (!entry.txHash) return;

    if (entry.blockchainMode === 'polygon' && chainStored) {
      Linking.openURL(`https://amoy.polygonscan.com/tx/${entry.txHash}`);
    } else if (entry.blockchainMode === 'hardhat' && chainStored) {
      // Hardhat local - no public explorer
      Alert.alert('Hardhat Local', 'This is stored on local Hardhat blockchain.\n\nNo public explorer available.');
    } else if (entry.blockchainMode === 'local') {
      Alert.alert(
        'Local Storage',
        'This evidence is stored locally and awaiting blockchain sync.\n\nNo public explorer available.'
      );
    }
  };

  return (
    <>
      <View style={styles.cardOuter}>
        <BlurView
          intensity={Platform.OS === 'ios' ? 48 : 32}
          tint="dark"
          experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          style={styles.blur}
        >
          <View style={styles.cardInner}>
            <View style={[styles.thumb, { backgroundColor: `${meta.color}22` }]}>
              {entry.type === 'photo' ? (
                <Image source={{ uri: entry.uri }} style={styles.thumbImage} />
              ) : (
                <Text style={styles.thumbIcon}>{meta.icon}</Text>
              )}
            </View>

            <View style={styles.info}>
              <View style={[styles.typeBadge, { backgroundColor: `${meta.color}18` }]}>
                <Text style={[styles.typeLabel, { color: meta.color }]}>
                  {meta.icon} {meta.label}
                </Text>
              </View>

              {chainStored ? (
                <View style={[styles.statusBadge, styles.badgeStored]}>
                  <Text style={styles.badgeStoredText}>
                    ⛓️ Stored on {entry.blockchainMode === 'hardhat' ? 'Hardhat' : entry.blockchainMode === 'polygon' ? 'Polygon' : 'Blockchain'}
                  </Text>
                </View>
              ) : chainPending ? (
                <View style={[styles.statusBadge, styles.badgePending]}>
                  <Text style={styles.badgePendingText}>
                    ⏳ Pending {entry.blockchainMode ? `(${entry.blockchainMode})` : '(sync)'}
                  </Text>
                </View>
            ) : null}

            <Text style={styles.timestamp}>{formatDate(entry.timestamp)}</Text>
            {entry.note ? (
              <Text style={styles.note} numberOfLines={2}>
                {entry.note}
              </Text>
            ) : null}
            {entry.location ? (
              <Text style={styles.coords}>
                📍 {entry.location.latitude.toFixed(4)}, {entry.location.longitude.toFixed(4)}
              </Text>
            ) : null}

            {(proofId || displayHash || entry.evidenceHash) && (
              <View style={styles.proofSection}>
                {proofId ? (
                  <View style={styles.proofRow}>
                    <Text style={styles.proofLabel}>Proof ID</Text>
                    <Text style={styles.proofValue} selectable>
                      {proofId}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.proofRow}>
                  <Text style={styles.proofLabel}>Blockchain</Text>
                  <View style={{ gap: 4 }}>
                    <Text style={styles.proofSub}>
                      {chainStored
                        ? entry.blockchainMode === 'hardhat'
                          ? '✅ Hardhat Local'
                          : entry.blockchainMode === 'polygon'
                            ? '✅ Polygon Amoy'
                            : '✅ On-Chain'
                        : chainPending
                          ? entry.blockchainMode === 'hardhat'
                            ? '⏳ Hardhat (pending)'
                            : entry.blockchainMode === 'polygon'
                              ? '⏳ Polygon (pending)'
                              : entry.blockchainMode === 'local'
                                ? '💾 Local Storage'
                                : '⏳ Sync Pending'
                          : 'Proof hash only'}
                    </Text>
                  </View>
                </View>

                {displayHash ? (
                  <>
                    <Text style={styles.hashLabel}>
                      {entry.blockchainMode === 'local' ? 'Demo' : 'Tx'} Hash
                    </Text>
                    <Text style={styles.blockchainHash} numberOfLines={1} ellipsizeMode="middle" selectable>
                      {displayHash}
                    </Text>
                    {chainStored && entry.blockchainMode !== 'hardhat' ? (
                      <TouchableOpacity onPress={openExplorer} style={styles.explorerBtn}>
                        <Text style={styles.explorerBtnText}>
                          {entry.blockchainMode === 'polygon' ? 'View on Polygon Explorer ↗' : 'View Details ↗'}
                        </Text>
                      </TouchableOpacity>
                    ) : chainStored ? (
                      <TouchableOpacity onPress={openExplorer} style={styles.explorerBtn}>
                        <Text style={styles.explorerBtnText}>Hardhat Local (no explorer)</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity onPress={openExplorer} style={styles.explorerBtn}>
                        <Text style={styles.explorerBtnText}>
                          {entry.blockchainMode === 'local'
                            ? 'Local Storage Info'
                            : 'View Status ↗'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </>
                ) : null}
              </View>
            )}

            {/* View Details Button */}
            <TouchableOpacity onPress={() => setShowDetails(true)} style={styles.viewDetailsBtn}>
              <Text style={styles.viewDetailsBtnText}>📋 View Full Details</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={confirmDelete} style={styles.deleteBtn}>
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>

      {/* Details Modal */}
      <Modal
        visible={showDetails}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowDetails(false)}
      >
        <EvidenceDetailsScreen entry={entry} />
        <TouchableOpacity
          style={styles.modalCloseBtn}
          onPress={() => setShowDetails(false)}
        >
          <Text style={styles.modalCloseBtnText}>✕ Close</Text>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  blur: {
    borderRadius: RADIUS.lg,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    gap: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  thumbImage: { width: '100%', height: '100%' },
  thumbIcon: { fontSize: 32 },
  info: { flex: 1 },
  typeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  typeLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 8,
  },
  badgeStored: {
    backgroundColor: 'rgba(0, 229, 160, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 160, 0.45)',
  },
  badgeStoredText: {
    color: COLORS.success,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  badgePending: {
    backgroundColor: 'rgba(255, 193, 7, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.45)',
  },
  badgePendingText: {
    color: '#ffc107',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  timestamp: { color: '#94a3b8', fontSize: 12, marginBottom: 4, fontWeight: '500' },
  note: { color: '#f8fafc', fontSize: 14, lineHeight: 20 },
  coords: {
    color: '#cbd5e1',
    fontSize: 12,
    marginTop: 6,
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  proofSection: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(124, 77, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(124, 77, 255, 0.2)',
    gap: 6,
  },
  proofRow: { gap: 2 },
  proofLabel: { color: '#a78bfa', fontSize: 10, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  proofValue: { color: '#f1f5f9', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  proofSub: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  hashLabel: { color: '#a78bfa', fontSize: 10, fontWeight: '700', marginTop: 4 },
  blockchainHash: { color: '#94a3b8', fontSize: 11, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  explorerBtn: {
    marginTop: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(124, 77, 255, 0.22)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(124, 77, 255, 0.45)',
  },
  explorerBtnText: { color: '#c4b5fd', fontSize: 12, fontWeight: '800' },
  pendingHint: { color: COLORS.textMuted, fontSize: 11, marginTop: 4, fontStyle: 'italic' },
  viewDetailsBtn: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(124, 77, 255, 0.18)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(124, 77, 255, 0.35)',
  },
  viewDetailsBtnText: {
    color: '#c4b5fd',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalCloseBtn: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(255, 59, 86, 0.15)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 86, 0.3)',
  },
  modalCloseBtnText: {
    color: '#ff3b56',
    fontWeight: '700',
    fontSize: 14,
  },
  deleteBtn: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 59, 86, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 86, 0.25)',
  },
  deleteIcon: { fontSize: 20 },
});
