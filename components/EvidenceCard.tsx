import React from 'react';
import { Alert, Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import type { EvidenceEntry } from '../services/storageService';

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

export default function EvidenceCard({ entry, onDelete }: Props) {
  const meta = TYPE_META[entry.type] || TYPE_META.photo;

  const confirmDelete = () =>
    Alert.alert('Delete Evidence', 'Remove this evidence entry?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(entry.id) },
    ]);

  const openExplorer = () => {
    if (entry.txHash) {
      Linking.openURL(`https://amoy.polygonscan.com/tx/${entry.txHash}`);
    }
  };

  return (
    <View style={styles.card}>
      {/* Thumbnail */}
      <View style={[styles.thumb, { backgroundColor: `${meta.color}22` }]}>
        {entry.type === 'photo' ? (
          <Image source={{ uri: entry.uri }} style={styles.thumbImage} />
        ) : (
          <Text style={styles.thumbIcon}>{meta.icon}</Text>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <View style={[styles.typeBadge, { backgroundColor: `${meta.color}22` }]}>
          <Text style={[styles.typeLabel, { color: meta.color }]}>
            {meta.icon} {meta.label}
          </Text>
        </View>
        <Text style={styles.timestamp}>{formatDate(entry.timestamp)}</Text>
        {entry.note ? (
          <Text style={styles.note} numberOfLines={1}>
            {entry.note}
          </Text>
        ) : null}
        {entry.location ? (
          <Text style={styles.coords}>
            📍 {entry.location.latitude.toFixed(4)}, {entry.location.longitude.toFixed(4)}
          </Text>
        ) : null}

        {/* Blockchain proof */}
        {entry.txHash ? (
          <View style={styles.blockchainRow}>
            <Text style={styles.blockchainLabel}>⛓️ On-Chain Proof</Text>
            <Text style={styles.blockchainHash} numberOfLines={1} ellipsizeMode="middle">
              {entry.txHash}
            </Text>
            <TouchableOpacity onPress={openExplorer} style={styles.explorerBtn}>
              <Text style={styles.explorerBtnText}>View on Polygon Explorer ↗</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      {/* Delete */}
      <TouchableOpacity onPress={confirmDelete} style={styles.deleteBtn}>
        <Text style={styles.deleteIcon}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#0f172a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(124, 77, 255, 0.2)',
    marginHorizontal: 20,
    marginVertical: 8,
    padding: 16,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  thumbImage: { width: '100%', height: '100%' },
  thumbIcon: { fontSize: 32 },
  info: { flex: 1 },
  typeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  typeLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  timestamp: { color: '#94a3b8', fontSize: 12, marginBottom: 4, fontWeight: '500' },
  note: { color: '#f8fafc', fontSize: 14, lineHeight: 20 },
  coords: { 
    color: '#cbd5e1', 
    fontSize: 12, 
    marginTop: 6,
    backgroundColor: 'rgba(255,255,255,0.03)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  blockchainRow: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(124, 77, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(124, 77, 255, 0.25)',
    gap: 6,
  },
  blockchainLabel: { color: '#a78bfa', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  blockchainHash: { color: '#94a3b8', fontSize: 11, fontFamily: 'monospace' },
  explorerBtn: {
    marginTop: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(124, 77, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(124, 77, 255, 0.4)',
  },
  explorerBtnText: { color: '#c4b5fd', fontSize: 12, fontWeight: '800' },
  deleteBtn: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 59, 86, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 86, 0.2)',
  },
  deleteIcon: { fontSize: 20 },
});
