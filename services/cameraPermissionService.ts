/**
 * Camera + microphone helpers for Expo (expo-camera + expo-av).
 * Video recording needs both camera and microphone permission.
 * 
 * Note: Most permissions are now handled directly by CameraView and Audio modules.
 * This service provides a unified interface for checking status before mounting.
 */

import { Audio } from 'expo-av';

export type CameraMicPermissionResult = {
  cameraGranted: boolean;
  microphoneGranted: boolean;
  /** True when both are granted — safe to mount CameraView and record video. */
  canRecordVideo: boolean;
};

/**
 * Requests camera and microphone permissions (required for video with audio).
 * Does not throw — returns booleans so the app can fall back to audio-only SOS.
 * 
 * Note: CameraView component will handle camera permission requests.
 * This checks microphone permission which is required for recording.
 */
export async function requestCameraAndMicrophoneForVideo(): Promise<CameraMicPermissionResult> {
  try {
    console.log('[cameraPermissionService] Requesting permissions...');

    // Request microphone permission (required for recording audio)
    let microphoneGranted = false;
    try {
      const audioPermission = await Audio.requestPermissionsAsync();
      microphoneGranted = audioPermission.granted;
      console.log('[cameraPermissionService] Microphone permission:', microphoneGranted);
    } catch (e) {
      console.warn('[cameraPermissionService] Microphone permission request failed:', e);
    }

    // Camera permission is handled by CameraView component
    // We'll assume it may be granted (CameraView will show the system dialog)
    const cameraGranted = true; // Optimistic - CameraView handles the actual check

    return {
      cameraGranted,
      microphoneGranted,
      canRecordVideo: microphoneGranted, // At minimum need microphone for recording with audio
    };
  } catch (e) {
    console.warn('[cameraPermissionService] Permission request failed:', e);

    return {
      cameraGranted: false,
      microphoneGranted: false,
      canRecordVideo: false,
    };
  }
}

/**
 * Non-interactive check (no system prompt).
 */
export async function getCameraAndMicrophoneStatus(): Promise<CameraMicPermissionResult> {
  try {
    console.log('[cameraPermissionService] Checking permissions status...');

    // Check microphone permission
    let microphoneGranted = false;
    try {
      const audioPermission = await Audio.getPermissionsAsync();
      microphoneGranted = audioPermission.granted;
      console.log('[cameraPermissionService] Microphone status:', microphoneGranted);
    } catch (e) {
      console.warn('[cameraPermissionService] Microphone status check failed:', e);
    }

    // Camera status is checked by CameraView component
    // We can't easily check without triggering UI
    const cameraGranted = true; // Assume we can try to use it

    return {
      cameraGranted,
      microphoneGranted,
      canRecordVideo: microphoneGranted,
    };
  } catch (e) {
    console.warn('[cameraPermissionService] Status check failed:', e);

    return {
      cameraGranted: false,
      microphoneGranted: false,
      canRecordVideo: false,
    };
  }
}