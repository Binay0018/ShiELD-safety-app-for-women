import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { Alert } from 'react-native';
import * as Camera from 'expo-camera';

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

/**
 * Media recording service - handles audio and video recording for emergency events
 * PRIVACY FIRST: Only records AFTER user explicitly triggers SOS
 */
export const mediaRecordingService = {
  // State
  audioRecording: null as any,
  videoRecording: null as any,
  recordingStartTime: 0,
  cameraRef: null as any,

  /**
   * Initialize audio mode for emergency recording
   */
  async initializeAudioMode(): Promise<void> {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });
      console.log('🔊 Audio mode initialized for recording');
    } catch (error) {
      console.error('❌ Failed to initialize audio mode:', error);
      throw new Error('Failed to initialize audio recording');
    }
  },

  /**
   * Start audio recording (called after SOS trigger)
   */
  async startAudioRecording(): Promise<string | null> {
    try {
      console.log('🎙️ Starting audio recording...');

      // Clean up any existing recording first
      if (this.audioRecording) {
        console.log('🧹 Cleaning up existing audio recording...');
        try {
          await this.audioRecording.stopAndUnloadAsync();
          this.audioRecording = null;
        } catch (e) {
          console.warn('⚠️ Error cleaning up old recording:', e);
          this.audioRecording = null;
        }
      }

      // Initialize audio mode
      await this.initializeAudioMode();

      // Create recording instance
      const recording = new Audio.Recording();

      // Prepare recording with emergency settings
      await recording.prepareToRecordAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      // Start recording
      await recording.startAsync();
      this.audioRecording = recording;
      this.recordingStartTime = Date.now();

      console.log('✅ Audio recording started');
      return recording.getURI() || null;
    } catch (error) {
      console.error('❌ Failed to start audio recording:', error);
      Alert.alert('Recording Error', 'Failed to start audio recording');
      return null;
    }
  },

  /**
   * Stop audio recording and return URI
   */
  async stopAudioRecording(): Promise<string | null> {
    try {
      if (!this.audioRecording) {
        console.warn('⚠️ No audio recording in progress');
        return null;
      }

      console.log('⏹️ Stopping audio recording...');
      await this.audioRecording.stopAndUnloadAsync();
      const uri = this.audioRecording.getURI();
      console.log('✅ Audio recording stopped:', uri);

      this.audioRecording = null;
      return uri || null;
    } catch (error) {
      console.error('❌ Failed to stop audio recording:', error);
      return null;
    }
  },

  /**
   * Start video recording (requires camera permission)
   */
  async startVideoRecording(cameraRef: any): Promise<string | null> {
    try {
      console.log('📹 Starting video recording...');

      if (!cameraRef) {
        console.warn('⚠️ Camera ref not available');
        return null;
      }

      this.cameraRef = cameraRef;
      
      const videoRecording = await cameraRef.recordAsync({
        maxDuration: 300, // 5 min max
      });

      this.videoRecording = videoRecording;
      this.recordingStartTime = Date.now();

      console.log('✅ Video recording started');
      return videoRecording?.uri || null;
    } catch (error) {
      console.error('❌ Failed to start video recording:', error);
      return null;
    }
  },

  /**
   * Stop video recording and return URI
   */
  async stopVideoRecording(): Promise<string | null> {
    try {
      if (!this.videoRecording || !this.cameraRef) {
        console.warn('⚠️ No video recording in progress');
        return null;
      }

      console.log('⏹️ Stopping video recording...');
      await this.cameraRef.stopRecording();
      const uri = this.videoRecording?.uri;
      
      console.log('✅ Video recording stopped:', uri);
      this.videoRecording = null;
      this.cameraRef = null;

      return uri || null;
    } catch (error) {
      console.error('❌ Failed to stop video recording:', error);
      return null;
    }
  },

  /**
   * Get current recording duration
   */
  getRecordingDuration(): number {
    if (!this.audioRecording) return 0;
    return Math.floor((Date.now() - this.recordingStartTime) / 1000);
  },

  /**
   * Clean up recording resources
   */
  async cleanupRecording(): Promise<void> {
    try {
      if (this.audioRecording) {
        await this.audioRecording.stopAndUnloadAsync();
        this.audioRecording = null;
      }

      console.log('🧹 Recording resources cleaned up');
    } catch (error) {
      console.warn('⚠️ Error cleaning up recording:', error);
    }
  },

  /**
   * Save recording data with metadata (both audio and video)
   */
  async saveRecordingMetadata(
    audioUri: string | null,
    videoUri?: string | null,
    location?: { latitude: number; longitude: number }
  ): Promise<{ audioPath?: string; videoPath?: string; metadata: any } | null> {
    try {
      if (!audioUri && !videoUri) {
        console.warn('⚠️ No audio or video URI provided');
        return null;
      }

      // Use caching storage with fallback
      const cacheDir = (FileSystem as any).cacheDirectory || (FileSystem as any).documentDirectory || '';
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
      console.log('💾 Recording metadata saved:', metadataPath);

      return {
        audioPath: audioUri || undefined,
        videoPath: videoUri || undefined,
        metadata,
      };
    } catch (error) {
      console.error('❌ Failed to save recording metadata:', error);
      return null;
    }
  },

  /**
   * Delete recording file
   */
  async deleteRecording(uri: string): Promise<void> {
    try {
      await FileSystem.deleteAsync(uri);
      console.log('🗑️ Recording deleted:', uri);
    } catch (error) {
      console.warn('⚠️ Failed to delete recording:', error);
    }
  },
};
