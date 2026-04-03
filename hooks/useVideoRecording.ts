/**
 * useVideoRecording Hook
 * Complete video recording with permissions, lifecycle, and error handling
 * Integrates with mediaRecordingService for camera and audio recording
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraView } from 'expo-camera';
import {
  requestCameraAndMicrophoneForVideo,
  getCameraAndMicrophoneStatus,
} from '../services/cameraPermissionService';
import { mediaRecordingService } from '../services/mediaRecordingService';

/**
 * Video recording states and lifecycle
 */
export interface VideoRecordingState {
  isReady: boolean; // Permissions granted, camera mounted
  isRecording: boolean;
  isPaused: boolean;
  duration: number; // Seconds
  error: string | null;
  recordedUri: string | null;
  canRecordVideo: boolean; // Permissions + camera available
  cameraPermissionGranted: boolean;
  microphonePermissionGranted: boolean;
}

interface UseVideoRecordingOptions {
  maxDurationSeconds?: number;
  onRecordingStop?: (uri: string | null) => void;
  onError?: (error: string) => void;
  autoRequestPermissions?: boolean;
}

/**
 * Hook for video recording with full lifecycle management
 */
export function useVideoRecording(options: UseVideoRecordingOptions = {}) {
  const {
    maxDurationSeconds = 300, // 5 minutes
    onRecordingStop,
    onError,
    autoRequestPermissions = true,
  } = options;

  const cameraRef = useRef<CameraView>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [state, setState] = useState<VideoRecordingState>({
    isReady: false,
    isRecording: false,
    isPaused: false,
    duration: 0,
    error: null,
    recordedUri: null,
    canRecordVideo: false,
    cameraPermissionGranted: false,
    microphonePermissionGranted: false,
  });

  /**
   * Initialize camera and request permissions if needed
   */
  const initializeCamera = useCallback(async () => {
    try {
      console.log('[useVideoRecording] Initializing camera...');
      setState((prev) => ({ ...prev, error: null }));

      // Request permissions if auto-request is enabled
      if (autoRequestPermissions) {
        const permResult = await requestCameraAndMicrophoneForVideo();
        setState((prev) => ({
          ...prev,
          cameraPermissionGranted: permResult.cameraGranted,
          microphonePermissionGranted: permResult.microphoneGranted,
          canRecordVideo: permResult.canRecordVideo,
          isReady: permResult.canRecordVideo,
        }));

        if (!permResult.canRecordVideo) {
          const errorMsg = !permResult.cameraGranted
            ? 'Camera permission denied'
            : 'Microphone permission denied';
          console.warn('[useVideoRecording]', errorMsg);
          setState((prev) => ({ ...prev, error: errorMsg }));
          onError?.(errorMsg);
          return;
        }
      } else {
        // Just check status without requesting
        const status = await getCameraAndMicrophoneStatus();
        setState((prev) => ({
          ...prev,
          cameraPermissionGranted: status.cameraGranted,
          microphonePermissionGranted: status.microphoneGranted,
          canRecordVideo: status.canRecordVideo,
          isReady: status.canRecordVideo,
        }));
      }

      console.log('[useVideoRecording] Camera initialized successfully');
    } catch (error) {
      const errorMsg = `Failed to initialize camera: ${error}`;
      console.error('[useVideoRecording]', errorMsg);
      setState((prev) => ({ ...prev, error: errorMsg, isReady: false }));
      onError?.(errorMsg);
    }
  }, [autoRequestPermissions, onError]);

  /**
   * Handle camera mount
   */
  const handleCameraMount = useCallback(
    (camera: CameraView | null) => {
      console.log('[useVideoRecording] Camera mounted:', camera ? 'yes' : 'no');
      cameraRef.current = camera;
      
      if (camera && state.canRecordVideo) {
        setState((prev) => ({ ...prev, isReady: true }));
      }
    },
    [state.canRecordVideo]
  );

  /**
   * Start video recording
   */
  const startRecording = useCallback(async () => {
    try {
      if (!state.isReady || !cameraRef.current) {
        const errorMsg = 'Camera not ready';
        console.warn('[useVideoRecording]', errorMsg);
        setState((prev) => ({ ...prev, error: errorMsg }));
        onError?.(errorMsg);
        return;
      }

      if (state.isRecording) {
        console.warn('[useVideoRecording] Already recording');
        return;
      }

      console.log('[useVideoRecording] Starting video recording...');
      setState((prev) => ({ ...prev, duration: 0, error: null }));

      // Start recording with mediaRecordingService
      const success = await mediaRecordingService.startVideoRecording(cameraRef.current);

      if (!success) {
        const errorMsg = 'Failed to start video recording';
        console.error('[useVideoRecording]', errorMsg);
        setState((prev) => ({ ...prev, error: errorMsg }));
        onError?.(errorMsg);
        return;
      }

      setState((prev) => ({ ...prev, isRecording: true }));

      // Start duration timer
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }

      durationIntervalRef.current = setInterval(() => {
        setState((prev) => {
          const newDuration = prev.duration + 1;

          // Auto-stop at max duration
          if (newDuration >= maxDurationSeconds) {
            stopRecording();
            return prev;
          }

          return { ...prev, duration: newDuration };
        });
      }, 1000);

      console.log('[useVideoRecording] Video recording started');
    } catch (error) {
      const errorMsg = `Error starting recording: ${error}`;
      console.error('[useVideoRecording]', errorMsg);
      setState((prev) => ({ ...prev, error: errorMsg }));
      onError?.(errorMsg);
    }
  }, [state.isReady, state.isRecording, maxDurationSeconds, onError]);

  /**
   * Stop video recording and get URI
   */
  const stopRecording = useCallback(async () => {
    try {
      if (!state.isRecording) {
        console.warn('[useVideoRecording] Not recording');
        return null;
      }

      console.log('[useVideoRecording] Stopping video recording...');

      // Clear duration timer
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }

      // Stop recording and get URI
      const uri = await mediaRecordingService.stopVideoRecording();

      setState((prev) => ({
        ...prev,
        isRecording: false,
        recordedUri: uri,
        duration: 0,
      }));

      // Call callback
      onRecordingStop?.(uri);

      console.log('[useVideoRecording] Video recording stopped:', uri);
      return uri;
    } catch (error) {
      const errorMsg = `Error stopping recording: ${error}`;
      console.error('[useVideoRecording]', errorMsg);
      setState((prev) => ({ ...prev, error: errorMsg }));
      onError?.(errorMsg);
      return null;
    }
  }, [state.isRecording, onRecordingStop, onError]);

  /**
   * Clear the last recorded URI (to allow new recording)
   */
  const clearRecordedUri = useCallback(() => {
    setState((prev) => ({ ...prev, recordedUri: null }));
  }, []);

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  /**
   * Format duration for display (MM:SS)
   */
  const formatDuration = useCallback(() => {
    const mins = Math.floor(state.duration / 60);
    const secs = state.duration % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [state.duration]);

  /**
   * Initialize on mount
   */
  useEffect(() => {
    initializeCamera();
  }, [initializeCamera]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      if (state.isRecording) {
        mediaRecordingService.stopVideoRecording();
      }
    };
  }, [state.isRecording]);

  return {
    // State
    ...state,
    
    // Controls
    startRecording,
    stopRecording,
    clearRecordedUri,
    clearError,
    
    // Camera ref
    cameraRef,
    handleCameraMount,
    
    // Utilities
    formatDuration,
    initializeCamera,
  };
}

export default useVideoRecording;
