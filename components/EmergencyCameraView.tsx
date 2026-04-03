import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CameraView } from 'expo-camera';
import { requestCameraAndMicrophoneForVideo } from '../services/cameraPermissionService';

type Props = {
  /** Called with the CameraView ref when ready (use with mediaRecordingService.startVideoRecording). */
  onCameraReady?: (ref: CameraView | null) => void;
  /** If false, children / fallback UI can be shown instead. */
  enabled?: boolean;
};

/**
 * Minimal hidden (or small) camera preview for SOS video.
 * If permissions fail, onCameraReady receives null — continue with audio-only.
 */
export default function EmergencyCameraView({ onCameraReady, enabled = true }: Props) {
  const [permissionOk, setPermissionOk] = useState<boolean | null>(null);
  const [mountError, setMountError] = useState<string | null>(null);

  const setRef = useCallback(
    (r: CameraView | null) => {
      if (!enabled) {
        onCameraReady?.(null);
        return;
      }
      onCameraReady?.(r);
    },
    [enabled, onCameraReady]
  );

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!enabled) {
        setPermissionOk(false);
        return;
      }
      const { canRecordVideo } = await requestCameraAndMicrophoneForVideo();
      if (!cancelled) {
        setPermissionOk(canRecordVideo);
        if (!canRecordVideo) onCameraReady?.(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [enabled, onCameraReady]);

  if (!enabled || permissionOk === false) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>Camera unavailable — audio-only mode</Text>
      </View>
    );
  }

  if (permissionOk !== true) {
    return <View style={styles.placeholder} />;
  }

  if (mountError) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>{mountError}</Text>
      </View>
    );
  }

  return (
    <CameraView
      ref={setRef}
      style={styles.camera}
      facing="back"
      mode="video"
      onMountError={(e) => {
        const msg = e?.message || 'Camera failed';
        console.warn('[EmergencyCameraView]', msg);
        setMountError(msg);
        onCameraReady?.(null);
      }}
    />
  );
}

const styles = StyleSheet.create({
  camera: { width: 1, height: 1, opacity: 0 },
  placeholder: { width: 1, height: 1 },
  fallback: { padding: 8 },
  fallbackText: { color: 'rgba(255,255,255,0.5)', fontSize: 11 },
});
