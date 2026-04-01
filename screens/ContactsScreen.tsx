import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import ContactCard from '../components/ContactCard';
import GlassCard from '../components/GlassCard';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import {
  addContact,
  deleteContact,
  getContacts,
  updateContact,
  type Contact,
} from '../services/storageService';

const RELATIONS = ['Mother', 'Father', 'Sister', 'Brother', 'Friend', 'Partner', 'Other'];

type FormData = { name: string; phone: string; relation: string };

const EMPTY_FORM: FormData = { name: '', phone: '', relation: 'Friend' };

export default function ContactsScreen() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const fadeIn = useRef(new Animated.Value(0)).current;

  const load = async () => {
    const data = await getContacts();
    setContacts(data);
  };

  useFocusEffect(
    useCallback(() => {
      load();
      Animated.timing(fadeIn, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    }, [])
  );

  const openAdd = () => {
    if (contacts.length >= 5) {
      Alert.alert('Limit Reached', 'You can only add up to 5 emergency contacts.');
      return;
    }
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalVisible(true);
  };

  const openEdit = (contact: Contact) => {
    setEditing(contact);
    setForm({ name: contact.name, phone: contact.phone, relation: contact.relation });
    setModalVisible(true);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Remove Contact', 'Remove this emergency contact?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await deleteContact(id);
          load();
        },
      },
    ]);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.phone.trim()) {
      Alert.alert('Missing info', 'Please fill in name and phone number.');
      return;
    }
    if (editing) {
      await updateContact({ ...editing, ...form });
    } else {
      await addContact(form);
    }
    setModalVisible(false);
    load();
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient
        colors={[COLORS.gradientA, COLORS.bg]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
      />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeIn }]}>
        <View>
          <Text style={styles.title}>Emergency Contacts</Text>
          <Text style={styles.subtitle}>{contacts.length} contact{contacts.length !== 1 ? 's' : ''} saved</Text>
        </View>
        <TouchableOpacity style={[styles.addBtn, SHADOWS.primary]} onPress={openAdd}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Contacts list */}
      <Animated.View style={[{ flex: 1 }, { opacity: fadeIn }]}>
        {contacts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyTitle}>No contacts yet</Text>
            <Text style={styles.emptyText}>
              Add emergency contacts who will be alerted when you trigger SOS.
            </Text>
            <TouchableOpacity style={[styles.addBtn, SHADOWS.primary, styles.emptyBtn]} onPress={openAdd}>
              <Text style={styles.addBtnText}>Add First Contact</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={contacts}
            keyExtractor={(c) => c.id}
            renderItem={({ item }) => (
              <ContactCard contact={item} onDelete={handleDelete} onEdit={openEdit} />
            )}
            contentContainerStyle={{ paddingTop: SPACING.sm, paddingBottom: 120 }}
          />
        )}
      </Animated.View>

      {/* Add/Edit Overlay (Using an absolute view instead of native Modal to guarantee touch responsiveness on Android) */}
      {modalVisible && (
        <View style={[StyleSheet.absoluteFillObject, { zIndex: 999 }]}>
          <TouchableOpacity 
            style={StyleSheet.absoluteFillObject} 
            activeOpacity={1} 
            onPress={() => setModalVisible(false)} 
          >
            <View style={styles.modalBg} />
          </TouchableOpacity>

          <View style={styles.modalSheetWrapper}>
              <View style={styles.modalSheet}>
                <LinearGradient
                  colors={['#1a003d', '#0f0f1a']}
                  style={StyleSheet.absoluteFillObject}
                />
                <Text style={styles.modalTitle}>
                  {editing ? '✏️ Edit Contact' : '➕ Add Contact'}
                </Text>

                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Priya Sharma"
                  placeholderTextColor={COLORS.textMuted}
                  value={form.name}
                  onChangeText={(v) => setForm((f) => ({ ...f, name: v }))}
                  returnKeyType="next"
                />

                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+91 98765 43210"
                  placeholderTextColor={COLORS.textMuted}
                  value={form.phone}
                  onChangeText={(v) => setForm((f) => ({ ...f, phone: v }))}
                  keyboardType="phone-pad"
                  returnKeyType="done"
                />

                <Text style={styles.label}>Relation</Text>
                <View style={styles.relationRow}>
                  {RELATIONS.map((r) => (
                    <TouchableOpacity
                      key={r}
                      style={[
                        styles.relationChip,
                        form.relation === r && styles.relationChipActive,
                      ]}
                      onPress={() => setForm((f) => ({ ...f, relation: r }))}
                    >
                      <Text
                        style={[
                          styles.relationChipText,
                          form.relation === r && styles.relationChipTextActive,
                        ]}
                      >
                        {r}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.modalBtns}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.saveBtn, SHADOWS.primary]} onPress={handleSave}>
                    <Text style={styles.saveBtnText}>Save Contact</Text>
                  </TouchableOpacity>
                </View>
              </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: 60,
    paddingBottom: SPACING.md,
  },
  title: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '800' },
  subtitle: { color: COLORS.textMuted, fontSize: 13, marginTop: 2 },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyIcon: { fontSize: 64, marginBottom: SPACING.lg },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '700', marginBottom: SPACING.sm },
  emptyText: { color: COLORS.textMuted, fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.lg },
  emptyBtn: { paddingHorizontal: SPACING.xl },
  // Overlays
  modalBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.75)',
  },
  modalSheetWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    pointerEvents: 'box-none',
  },
  modalSheet: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: 40,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderBottomWidth: 0,
  },
  modalTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: SPACING.lg,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  input: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    color: COLORS.textPrimary,
    fontSize: 15,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
  },
  relationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  relationChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  relationChipActive: {
    backgroundColor: COLORS.primaryGlow,
    borderColor: COLORS.primary,
  },
  relationChipText: { color: COLORS.textMuted, fontSize: 13 },
  relationChipTextActive: { color: COLORS.primary, fontWeight: '700' },
  modalBtns: {
    flexDirection: 'row',
    gap: 12,
    marginTop: SPACING.xl,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    alignItems: 'center',
  },
  cancelBtnText: { color: COLORS.textSecondary, fontWeight: '600' },
  saveBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
