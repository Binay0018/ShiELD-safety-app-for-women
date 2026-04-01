import React, { useCallback, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import EvidenceCard from '../components/EvidenceCard';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import {
  deleteEvidenceEntry,
  getEvidence,
  type EvidenceEntry,
} from '../services/storageService';

export default function EvidenceScreen() {
  const [entries, setEntries] = useState<EvidenceEntry[]>([]);
  const fadeIn = useRef(new Animated.Value(0)).current;

  const load = async () => {
    const data = await getEvidence();
    setEntries(data);
  };

  useFocusEffect(
    useCallback(() => {
      load();
      Animated.timing(fadeIn, { toValue: 1, duration: 800, useNativeDriver: true }).start();
    }, [])
  );

  const handleDelete = async (id: string) => {
    await deleteEvidenceEntry(id);
    load();
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      
      {/* Immersive Deep Gradient Background */}
      <LinearGradient
        colors={['#0f172a', '#020617']}
        style={StyleSheet.absoluteFillObject}
      />
      <LinearGradient
        colors={['rgba(124, 77, 255, 0.15)', 'transparent']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
      />

      {/* Premium Header */}
      <Animated.View style={[styles.header, { opacity: fadeIn }]}>
        <View>
          <Text style={styles.title}>Evidence Log</Text>
          <Text style={styles.subtitle}>
            Secure immutable records of SOS events
          </Text>
        </View>
        <View style={styles.shieldBadge}>
          <Text style={styles.shieldIcon}>🛡️</Text>
          {entries.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{entries.length}</Text>
            </View>
          )}
        </View>
      </Animated.View>

      {/* Evidence List */}
      <Animated.View style={[{ flex: 1 }, { opacity: fadeIn }]}>
        {entries.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Text style={styles.emptyIcon}>📭</Text>
            </View>
            <Text style={styles.emptyTitle}>No Records Found</Text>
            <Text style={styles.emptyText}>
              When an SOS is triggered, your automated media evidence, location, and blockchain proof will be securely archived here.
            </Text>
          </View>
        ) : (
          <FlatList
            data={entries}
            keyExtractor={(e) => e.id}
            renderItem={({ item, index }) => (
              <Animated.View
                style={{
                  opacity: fadeIn,
                  transform: [{
                    translateY: fadeIn.interpolate({
                      inputRange: [0, 1],
                      outputRange: [50 + (index * 10), 0]
                    })
                  }]
                }}
              >
                <EvidenceCard entry={item} onDelete={handleDelete} />
              </Animated.View>
            )}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#020617' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: 65,
    paddingBottom: SPACING.xl,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  title: { 
    color: '#f8fafc', 
    fontSize: 28, 
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  subtitle: { 
    color: '#94a3b8', 
    fontSize: 14, 
    marginTop: 4,
    fontWeight: '500',
  },
  shieldBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(124, 77, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(124, 77, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7c4dff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  shieldIcon: { fontSize: 22 },
  countBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.danger,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#020617',
  },
  countText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  listContainer: { 
    paddingTop: SPACING.md, 
    paddingBottom: 120,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { 
    color: '#f8fafc', 
    fontSize: 22, 
    fontWeight: '800', 
    marginBottom: SPACING.sm 
  },
  emptyText: { 
    color: '#94a3b8', 
    fontSize: 15, 
    textAlign: 'center', 
    lineHeight: 24,
    paddingHorizontal: 20,
  },
});
