import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Types ──────────────────────────────────────────────────────────────────

export type Contact = {
  id: string;
  name: string;
  phone: string;
  relation: string;
};

/** Real on-chain tx succeeded (Polygon Amoy). */
export type BlockchainSyncState = 'stored_on_chain' | 'pending_sync';

export type EvidenceEntry = {
  id: string;
  type: 'photo' | 'video' | 'audio' | 'sos';
  uri: string;
  note: string;
  timestamp: number;
  location?: { latitude: number; longitude: number };
  /** Short SHA-based ID shown in UI (same family as cryptographic proof). */
  proofId?: string;
  /** Set when a real chain transaction confirms. */
  txHash?: string;
  blockNumber?: number;
  evidenceHash?: string;
  /**
   * Whether the hash was anchored on-chain or queued locally (e.g. low gas).
   */
  blockchainStatus?: BlockchainSyncState;
  /**
   * Always safe to show: real tx hash on success, or demo-style hash for pending/failed anchor.
   */
  displayTxHash?: string;
  /**
   * Which blockchain system was used: 'hardhat' | 'polygon' | 'local'
   */
  blockchainMode?: 'hardhat' | 'polygon' | 'local';
};

// ── Keys ──────────────────────────────────────────────────────────────────

const CONTACTS_KEY = '@sheild_contacts';
const EVIDENCE_KEY = '@sheild_evidence';

// ── Contacts ──────────────────────────────────────────────────────────────

export async function getContacts(): Promise<Contact[]> {
  try {
    const raw = await AsyncStorage.getItem(CONTACTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveContacts(contacts: Contact[]): Promise<void> {
  await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
}

export async function addContact(contact: Omit<Contact, 'id'>): Promise<Contact> {
  const contacts = await getContacts();
  const newContact: Contact = { ...contact, id: Date.now().toString() };
  contacts.push(newContact);
  await saveContacts(contacts);
  return newContact;
}

export async function updateContact(updated: Contact): Promise<void> {
  const contacts = await getContacts();
  const idx = contacts.findIndex((c) => c.id === updated.id);
  if (idx !== -1) {
    contacts[idx] = updated;
    await saveContacts(contacts);
  }
}

export async function deleteContact(id: string): Promise<void> {
  const contacts = await getContacts();
  await saveContacts(contacts.filter((c) => c.id !== id));
}

// ── Evidence ──────────────────────────────────────────────────────────────

export async function getEvidence(): Promise<EvidenceEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(EVIDENCE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveEvidence(entries: EvidenceEntry[]): Promise<void> {
  await AsyncStorage.setItem(EVIDENCE_KEY, JSON.stringify(entries));
}

export async function addEvidenceEntry(
  entry: Omit<EvidenceEntry, 'id'>
): Promise<EvidenceEntry> {
  const entries = await getEvidence();
  const newEntry: EvidenceEntry = { ...entry, id: Date.now().toString() };
  entries.unshift(newEntry);
  await saveEvidence(entries);
  return newEntry;
}

export async function deleteEvidenceEntry(id: string): Promise<void> {
  const entries = await getEvidence();
  await saveEvidence(entries.filter((e) => e.id !== id));
}
