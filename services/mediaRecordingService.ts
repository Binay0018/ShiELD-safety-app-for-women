import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import type { CameraRecordingOptions } from 'expo-camera';

/**
 * Recording status
 */
export interface RecordingStatus {
  isRecording: boolean;
  audioUri?: string;
  videoUri?: string;
  duration: number;
  error?: string;
}
export const mediaRecordingService = {
  audioRecording: null as Audio.Recording | null,
  /** Promise from CameraView.recordAsync — resolves when recording finishes. */
  videoRecordingPromise: null as Promise<{ uri: string } | undefined> | null,
  /** Ref to CameraView instance (must expose recordAsync + stopRecording). */
  videoCameraRef: null as {
    recordAsync: (o?: CameraRecordingOptions) => Promise<{ uri: string } | undefined>;
    stopRecording: () => void;
  } | null,
  recordingStartTime: 0,

  async initializeAudioMode(): Promise<void> {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });
      console.log('[mediaRecording] Audio mode initialized for recording');
    } catch (error) {
      console.error('[mediaRecording] Failed to initialize audio mode:', error);
      throw new Error('Failed to initialize audio recording');
    }
  },

  /**
   * Start audio recording (called after SOS trigger)
   */
  async startAudioRecording(): Promise<string | null> {
    try {
      console.log('[mediaRecording] Starting audio recording...');

      if (this.audioRecording) {
        console.log('[mediaRecording] Cleaning up existing audio recording...');
        try {
          await this.audioRecording.stopAndUnloadAsync();
          this.audioRecording = null;
        } catch (e) {
          console.warn('[mediaRecording] Error cleaning up old recording:', e);
          this.audioRecording = null;
        }
      }

      await this.initializeAudioMode();

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();
      this.audioRecording = recording;
      this.recordingStartTime = Date.now();

      console.log('[mediaRecording] Audio recording started');
      return recording.getURI() || null;
    } catch (error) {
      console.error('[mediaRecording] Failed to start audio recording:', error);
      // No Alert — caller may fall back to location-only SOS
      return null;
    }
  },

  /**
   * Stop audio recording and return URI
   */
  async stopAudioRecording(): Promise<string | null> {
    try {
      if (!this.audioRecording) {
        console.warn('[mediaRecording] No audio recording in progress');
        return null;
      }

      console.log('[mediaRecording] Stopping audio recording...');
      await this.audioRecording.stopAndUnloadAsync();
      const uri = this.audioRecording.getURI();
      console.log('[mediaRecording] Audio recording stopped:', uri);

      this.audioRecording = null;
      return uri || null;
    } catch (error) {
      console.error('[mediaRecording] Failed to stop audio recording:', error);
      this.audioRecording = null;
      return null;
    }
  },

  /**
   * Start video recording with enhanced error handling
   */
  async startVideoRecording(
    cameraRef: {
      recordAsync: (o?: CameraRecordingOptions) => Promise<{ uri: string } | undefined>;
      stopRecording: () => void;
    } | null
  ): Promise<boolean> {
    try {
      console.log('[VIDEO] 📹 Attempting to start video recording...');

      if (!cameraRef) {
        console.warn('[VIDEO] ❌ Camera ref is null - camera not mounted');
        return false;
      }

      if (typeof cameraRef.recordAsync !== 'function') {
        console.warn('[VIDEO] ❌ Camera ref missing recordAsync method');
        return false;
      }

      console.log('[VIDEO] ✅ Camera ref validated');

      // Store camera ref
      this.videoCameraRef = cameraRef;

      // Start recording - DO NOT await immediately
      console.log('[VIDEO] 🔴 Recording started (maxDuration: 300s)');
      this.videoRecordingPromise = cameraRef.recordAsync({
        maxDuration: 300, // 5 minutes max
      });
      this.recordingStartTime = Date.now();

      console.log('[VIDEO] ✅ Video recording promise created');
      return true;
    } catch (error) {
      console.error('[VIDEO] ❌ Failed to start video recording:', error);
      this.videoRecordingPromise = null;
      this.videoCameraRef = null;
      return false;
    }
  },

  /**
   * Stop video recording with proper error handling
   */
  async stopVideoRecording(): Promise<string | null> {
    try {
      console.log('[VIDEO] ⏹️ Attempting to stop video recording...');

      if (!this.videoCameraRef) {
        console.warn('[VIDEO] ❌ No camera ref - recording not started');
        return null;
      }

      if (!this.videoRecordingPromise) {
        console.warn('[VIDEO] ❌ No recording promise - recording may not have started');
        return null;
      }

      console.log('[VIDEO] 🛑 Calling stopRecording on camera');
      this.videoCameraRef.stopRecording();

      console.log('[VIDEO] ⏳ Waiting for recording to finish...');
      const result = await this.videoRecordingPromise;
      const uri = result?.uri ?? null;

      console.log('[VIDEO] ✅ Video recording stopped');
      if (uri) {
        console.log('[VIDEO] 📁 Video file path:', uri);
        // Verify file exists
        try {
          const info = await FileSystem.getInfoAsync(uri);
          if (info.exists) {
            console.log(`[VIDEO] ✅ File verified - Size: ${info.size} bytes`);
          } else {
            console.warn('[VIDEO] ⚠️ File path returned but file does not exist');
          }
        } catch (e) {
          console.warn('[VIDEO] ⚠️ Could not verify file:', e);
        }
      } else {
        console.warn('[VIDEO] ⚠️ Video recording returned null URI');
      }

      this.videoRecordingPromise = null;
      this.videoCameraRef = null;

      return uri;
    } catch (error) {
      console.error('[VIDEO] ❌ Error stopping video recording:', error);
      this.videoRecordingPromise = null;
      this.videoCameraRef = null;
      return null;
    }
  },

  getRecordingDuration(): number {
    if (!this.audioRecording) return 0;
    return Math.floor((Date.now() - this.recordingStartTime) / 1000);
  },

  /**
   * Stops any active audio or video safely (no throw).
   */
  async cleanupRecording(): Promise<void> {
    try {
      if (this.audioRecording) {
        try {
          await this.audioRecording.stopAndUnloadAsync();
        } catch {
          /* ignore */
        }
        this.audioRecording = null;
      }

      if (this.videoCameraRef && this.videoRecordingPromise) {
        try {
          this.videoCameraRef.stopRecording();
          await this.videoRecordingPromise;
        } catch {
          /* ignore */
        }
        this.videoRecordingPromise = null;
        this.videoCameraRef = null;
      }

      console.log('[mediaRecording] Recording resources cleaned up');
    } catch (error) {
      console.warn('[mediaRecording] Error cleaning up recording:', error);
    }
  },

  async saveRecordingMetadata(
    audioUri: string | null,
    videoUri?: string | null,
    location?: { latitude: number; longitude: number }
  ): Promise<{ audioPath?: string; videoPath?: string; metadata: Record<string, unknown> } | null> {
    try {
      if (!audioUri && !videoUri) {
        console.warn('[mediaRecording] No audio or video URI provided');
        return null;
      }

      const cacheDir =
        (FileSystem as { cacheDirectory?: string; documentDirectory?: string }).cacheDirectory ||
        (FileSystem as { cacheDirectory?: string; documentDirectory?: string }).documentDirectory ||
        '';
      const metadataPath = `${cacheDir}sos_metadata_${Date.now()}.json`;

      const metadata = {
        timestamp: new Date().toISOString(),
        audioUri: audioUri || null,
        videoUri: videoUri || null,
        duration: this.getRecordingDuration(),
        location: location || null,
        sosTriggeredAt: new Date(this.recordingStartTime).toISOString(),
        mediaType: audioUri && videoUri ? 'both' : audioUri ? 'audio' : 'video',
      };

      await FileSystem.writeAsStringAsync(metadataPath, JSON.stringify(metadata));
      console.log('[mediaRecording] Recording metadata saved:', metadataPath);

      return {
        audioPath: audioUri || undefined,
        videoPath: videoUri || undefined,
        metadata,
      };
    } catch (error) {
      console.error('[mediaRecording] Failed to save recording metadata:', error);
      return null;
    }
  },

  async deleteRecording(uri: string): Promise<void> {
    try {
      await FileSystem.deleteAsync(uri);
      console.log('[mediaRecording] Recording deleted:', uri);
    } catch (error) {
      console.warn('[mediaRecording] Failed to delete recording:', error);
    }
  },
};
