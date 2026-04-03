/**
 * Video Recording UI Components
 * Camera preview and recording controls for manual video recording
 * Easy integration into any screen
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { CameraView } from 'expo-camera';
import GlassCard from './GlassCard';
import useVideoRecording from '../hooks/useVideoRecording';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

/**
 * Props for VideoRecorderWidget
 */
interface VideoRecorderWidgetProps {
  onVideoSaved?: (uri: string) => void;
  onError?: (error: string) => void;
  showPreview?: boolean;
  maxDurationSeconds?: number;
  autoStartRecord?: boolean;
  compact?: boolean; // Smaller/minimal version
}

/**
 * Full-featured video recorder component
 * Handles camera preview, recording controls, and playback
 */
export function VideoRecorderWidget({
  onVideoSaved,
  onError,
  showPreview = true,
  maxDurationSeconds = 60,
  autoStartRecord = false,
  compact = false,
}: VideoRecorderWidgetProps) {
  const {
    isReady,
    isRecording,
    canRecordVideo,
    duration,
    error,
    recordedUri,
    cameraRef,
    handleCameraMount,
    startRecording,
    stopRecording,
    clearRecordedUri,
    clearError,
    formatDuration,
  } = useVideoRecording({
    maxDurationSeconds,
    onError,
  });

  const [recordingStarted, setRecordingStarted] = useState(false);

  // Auto-start recording if requested
  React.useEffect(() => {
    if (autoStartRecord && isReady && !recordingStarted) {
      startRecording();
      setRecordingStarted(true);
    }
  }, [isReady, autoStartRecord, recordingStarted, startRecording]);

  const handleStartPress = useCallback(async () => {
    if (!isReady) {
      Alert.alert('Camera Not Ready', 'Please wait for camera to initialize');
      return;
    }
    await startRecording();
  }, [isReady, startRecording]);

  const handleStopPress = useCallback(async () => {
    const uri = await stopRecording();
    if (uri) {
      onVideoSaved?.(uri);
    }
  }, [stopRecording, onVideoSaved]);

  // If camera is not available, show fallback
  if (!canRecordVideo) {
    return (
      <GlassCard style={styles.errorContainer}>
        <Text style={styles.errorTitle}>📸 Camera Unavailable</Text>
        <Text style={[styles.errorText, { color: COLORS.textPrimary }]}>
          Camera and microphone permissions are required for video recording.
        </Text>
        <Text style={[styles.errorHint, { color: COLORS.textSecondary }]}>
          Please enable these permissions in Settings → Apps → ShiELD.
        </Text>
      </GlassCard>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera Preview */}
      {showPreview && isReady && (
        <View style={styles.previewContainer}>
          <CameraView
            ref={handleCameraMount}
            style={styles.camera}
            facing="back"
            mode="video"
          />

          {/* Recording Indicator Overlay */}
          {isRecording && (
            <View style={styles.recordingOverlay}>
              <View style={styles.redDotLarge} />
              <Text style={styles.recordingText}>REC</Text>
              <Text style={styles.durationLargeText}>{formatDuration()}</Text>
            </View>
          )}
        </View>
      )}

      {/* Loading State */}
      {!isReady && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.spinner}
          />
          <Text style={[styles.loadingText, { color: COLORS.textSecondary }]}>Initializing camera...</Text>
        </View>
      )}

      {/* Error State */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>❌ Error</Text>
          <Text style={[styles.errorText, { color: COLORS.textPrimary }]}>{error}</Text>
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={clearError}
          >
            <Text style={styles.dismissText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Recording Controls */}
      <View style={styles.controlsContainer}>
        {isRecording ? (
          <>
            {/* Recording in progress */}
            <View style={styles.recordingInfo}>
              <View style={styles.recordingDot} />
              <Text style={[styles.recordingLabel, { color: COLORS.textPrimary }]}>
                Recording...
              </Text>
              <Text style={[styles.durationDisplay, { color: COLORS.danger }]}>
                {formatDuration()}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.controlButton, styles.stopButtonLarge]}
              onPress={handleStopPress}
            >
              <Text style={styles.controlButtonText}>⏹ Stop Recording</Text>
            </TouchableOpacity>
          </>
        ) : recordedUri ? (
          <>
            {/* Video saved state */}
            <GlassCard style={styles.savedCard}>
              <Text style={styles.savedIcon}>✅</Text>
              <Text style={[styles.savedTitle, { color: COLORS.success }]}>Video Saved!</Text>
              <Text style={[styles.savedPath, { color: COLORS.textSecondary }]}>{recordedUri}</Text>
            </GlassCard>

            <View style={styles.savedControls}>
              <TouchableOpacity
                style={[styles.controlButton, styles.clearButton]}
                onPress={clearRecordedUri}
              >
                <Text style={styles.controlButtonText}>🔄 Record Again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.controlButton, styles.shareButton]}
                onPress={() => onVideoSaved?.(recordedUri)}
              >
                <Text style={styles.controlButtonText}>📤 Use Video</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {/* Ready to record */}
            <TouchableOpacity
              style={[styles.controlButton, styles.startButtonLarge]}
              onPress={handleStartPress}
              disabled={!isReady}
            >
              <Text style={styles.controlButtonText}>🎥 Start Recording</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Info Card */}
      {!isRecording && !recordedUri && (
        <GlassCard style={styles.infoCard}>
          <Text style={[styles.infoTitle, { color: COLORS.textPrimary }]}>📹 Video Recording</Text>
          <Text style={[styles.infoText, { color: COLORS.textSecondary }]}>
            • Max duration: {maxDurationSeconds}s{'\n'}
            • Requires camera & microphone{'\n'}
            • Saves to device storage
          </Text>
        </GlassCard>
      )}
    </View>
  );
}

/**
 * Minimal video recording button
 * Just a button to start/stop recording, no preview
 */
export function VideoRecordButton({
  onVideoSaved,
  onError,
  label = 'Record Video',
}: {
  onVideoSaved?: (uri: string) => void;
  onError?: (error: string) => void;
  label?: string;
}) {
  const {
    isReady,
    isRecording,
    canRecordVideo,
    startRecording,
    stopRecording,
  } = useVideoRecording({
    onError,
  });

  const handlePress = useCallback(async () => {
    if (isRecording) {
      const uri = await stopRecording();
      if (uri) {
        onVideoSaved?.(uri);
      }
    } else {
      await startRecording();
    }
  }, [isRecording, startRecording, stopRecording, onVideoSaved]);

  if (!canRecordVideo) {
    return null;
  }

  return (
    <TouchableOpacity
      style={[styles.floatingButton, isRecording && styles.floatingButtonRecording]}
      onPress={handlePress}
      disabled={!isReady}
    >
      <Text style={styles.floatingButtonText}>
        {isRecording ? '⏹' : '🎥'}
      </Text>
    </TouchableOpacity>
  );
}

/**
 * Hidden camera component for background recording
 */
export const HiddenCameraRef = React.forwardRef<CameraView>((props, ref: any) => (
  <CameraView
    ref={ref}
    style={styles.hiddenCamera}
    facing="back"
    mode="video"
  />
));

// ============ Styles ============

const { height: screenHeight } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bg,
  },
  previewContainer: {
    height: Math.min(screenHeight * 0.5, 400),
    backgroundColor: '#000',
    position: 'relative',
    overflow: 'hidden',
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  camera: {
    flex: 1,
  },
  recordingOverlay: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
  },
  redDotLarge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF3B30',
    marginBottom: SPACING.sm,
  },
  recordingText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  durationLargeText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  spinner: {
    marginBottom: SPACING.md,
  },
  loadingText: {
    fontSize: 14,
  },
  errorContainer: {
    backgroundColor: `${COLORS.danger}15`,
    borderLeftColor: COLORS.danger,
    borderLeftWidth: 4,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginVertical: SPACING.md,
  },
  errorTitle: {
    color: COLORS.danger,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: SPACING.sm,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  errorHint: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  dismissButton: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.danger,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  dismissText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 12,
  },
  controlsContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  recordingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: `${COLORS.danger}20`,
    borderRadius: RADIUS.md,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.danger,
    marginRight: SPACING.sm,
  },
  recordingLabel: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  durationDisplay: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  controlButton: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.sm,
  },
  startButtonLarge: {
    backgroundColor: COLORS.success,
  },
  stopButtonLarge: {
    backgroundColor: COLORS.danger,
  },
  clearButton: {
    backgroundColor: COLORS.primary,
    flex: 1,
    marginRight: SPACING.sm,
  },
  shareButton: {
    backgroundColor: COLORS.primary,
    flex: 1,
    marginLeft: SPACING.sm,
  },
  controlButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  savedCard: {
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
    backgroundColor: `${COLORS.success}15`,
  },
  savedIcon: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  savedTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: SPACING.sm,
  },
  savedPath: {
    fontSize: 11,
    backgroundColor: COLORS.bg,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  savedControls: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  infoCard: {
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.md,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  infoText: {
    fontSize: 12,
    lineHeight: 18,
  },
  floatingButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  floatingButtonRecording: {
    backgroundColor: COLORS.danger,
  },
  floatingButtonText: {
    fontSize: 24,
  },
  hiddenCamera: {
    width: 0,
    height: 0,
    opacity: 0,
  },
});

export default VideoRecorderWidget;
