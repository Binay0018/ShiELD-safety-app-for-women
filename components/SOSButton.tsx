import React, { useState } from 'react';
import {
  Pressable,
  Text,
  View,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';

interface SOSButtonProps {
  onTrigger: () => Promise<void>;
  onStop: () => Promise<void>;
  isRecording?: boolean;
}

/**
 * Emergency SOS Button Component
 * - Single tap to trigger emergency (not long press)
 * - Shows recording status
 * - Provides stop recording option
 */
export default function SOSButton({ onTrigger, onStop, isRecording = false }: SOSButtonProps) {
  const [isTriggering, setIsTriggering] = useState(false);
  const [showRecordingModal, setShowRecordingModal] = useState(false);

  const handleSOSPress = async () => {
    if (isTriggering) return;

    console.log('🔴 SOS Button pressed - single tap');

    try {
      // Trigger strong haptic feedback for SOS
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      setIsTriggering(true);
      await onTrigger();
      setShowRecordingModal(true);
    } catch (error) {
      console.error('❌ SOS trigger failed:', error);
      Alert.alert('Error', 'Failed to trigger SOS');
    } finally {
      setIsTriggering(false);
    }
  };

  const handleStopRecording = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await onStop();
      setShowRecordingModal(false);
    } catch (error) {
      console.error('❌ Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to stop recording');
    }
  };

  return (
    <>
      {/* Main SOS Button */}
      <Pressable
        style={({ pressed }) => [
          styles.sosButton,
          pressed && styles.sosButtonPressed,
          isRecording && styles.sosButtonActive,
        ]}
        onPress={handleSOSPress}
        disabled={isTriggering}
      >
        <View style={styles.sosButtonContent}>
          <Text style={styles.sosButtonText}>
            {isRecording ? '🔴 RECORDING' : '🚨 SOS'}
          </Text>
          <Text style={styles.sosButtonSubtext}>
            {isRecording ? 'Emergency Mode Active' : 'Tap to Emergency'}
          </Text>
        </View>

        {/* Pulse animation indicator */}
        {isRecording && <View style={styles.pulseAnimation} />}
      </Pressable>

      {/* Recording Modal */}
      <Modal
        visible={showRecordingModal && isRecording}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          /* prevent dismiss */
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.recordingCard}>
            <View style={styles.recordingHeader}>
              <Text style={styles.recordingTitle}>🔴 Emergency Recording Active</Text>
              <Text style={styles.recordingStatus}>Capturing audio and location...</Text>
            </View>

            <View style={styles.recordingInfo}>
              <Text style={styles.infoText}>
                Keep your device close to capture clear audio for help arrive faster.
              </Text>
            </View>

            <Pressable style={styles.stopButton} onPress={handleStopRecording}>
              <Text style={styles.stopButtonText}>Stop Recording</Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setShowRecordingModal(false)}
            >
              <Text style={styles.cancelButtonText}>Keep Recording</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  sosButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  sosButtonPressed: {
    backgroundColor: '#E63221',
    transform: [{ scale: 0.95 }],
  },
  sosButtonActive: {
    backgroundColor: '#FF1744',
    borderWidth: 3,
    borderColor: '#FFB71C',
  },
  sosButtonContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
  },
  sosButtonSubtext: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 10,
    marginTop: 4,
  },
  pulseAnimation: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#FFB71C',
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  recordingCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 32,
  },
  recordingHeader: {
    marginBottom: 16,
  },
  recordingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF3B30',
    marginBottom: 8,
  },
  recordingStatus: {
    fontSize: 14,
    color: '#666',
  },
  recordingInfo: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 13,
    color: '#D97706',
    lineHeight: 18,
  },
  stopButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 14,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  stopButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
});
