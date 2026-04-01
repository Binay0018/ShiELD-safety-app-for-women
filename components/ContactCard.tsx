import React, { useRef } from 'react';
import {
  Animated,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import type { Contact } from '../services/storageService';

type Props = {
  contact: Contact;
  onDelete: (id: string) => void;
  onEdit: (contact: Contact) => void;
};

const RELATION_ICONS: Record<string, string> = {
  Mother: '👩',
  Father: '👨',
  Sister: '👧',
  Brother: '👦',
  Friend: '👫',
  Partner: '💑',
  Other: '👤',
};

export default function ContactCard({ contact, onDelete, onEdit }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () =>
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start();
  const pressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  const icon = RELATION_ICONS[contact.relation] || '👤';

  return (
    <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={styles.row}
      >
        {/* Avatar */}
        <View style={styles.avatar}>
          <Text style={styles.avatarIcon}>{icon}</Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.name}>{contact.name}</Text>
          <Text style={styles.phone}>{contact.phone}</Text>
          <Text style={styles.relation}>{contact.relation}</Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.callBtn]}
            onPress={() => Linking.openURL(`tel:${contact.phone}`)}
          >
            <Text style={styles.actionIcon}>📞</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.editBtn]}
            onPress={() => onEdit(contact)}
          >
            <Text style={styles.actionIcon}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => onDelete(contact.id)}
          >
            <Text style={styles.actionIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryGlow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  avatarIcon: { fontSize: 22 },
  info: { flex: 1, marginLeft: SPACING.md },
  name: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  phone: {
    color: COLORS.primary,
    fontSize: 13,
    marginBottom: 2,
  },
  relation: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtn: { backgroundColor: 'rgba(0,229,160,0.15)' },
  editBtn: { backgroundColor: 'rgba(255,255,255,0.08)' },
  deleteBtn: { backgroundColor: 'rgba(255,59,86,0.15)' },
  actionIcon: { fontSize: 16 },
});
