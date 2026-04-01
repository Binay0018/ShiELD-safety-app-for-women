import { Alert } from 'react-native';
import * as Location from 'expo-location';
import { permissionsHandler, PermissionStatus } from './permissionsHandler';
import { mediaRecordingService } from './mediaRecordingService';
import { emergencyNotificationService } from './emergencyNotificationService';
import { uploadToCloudinary } from './mediaService';
import { generateEvidenceHash } from './blockchainService';
import { addEvidenceEntry } from './storageService';
import { shortenUrl } from './smsService';

/**
 * SOS trigger response
 */
export interface SOSResponse {
  success: boolean;
  message: string;
  recordingUri?: string;
  location?: { latitude: number; longitude: number };
  permissions: PermissionStatus;
  error?: string;
}

/**
 * Emergency recording settings
 */
const EMERGENCY_RECORDING_DURATION_MS = 15000; // 15 seconds
const SOS_COOLDOWN_MS = 5000; // 5 second cooldown between SOS triggers

/**
 * SOS Trigger Handler - Coordinates emergency response
 * PRIVACY FIRST: Only accesses microphone/camera AFTER user triggers SOS
 */
export const sosHandler = {
  // State
  isSOSActive: false,
  lastSOSTime: 0,
  recordingUri: null as string | null,
  currentLocation: null as { latitude: number; longitude: number } | null,
  recordingTimeoutId: null as any,

  /**
   * Check if SOS is on cooldown (prevents rapid multiple triggers)
   */
  isOnCooldown(): boolean {
    const timeSinceLastSOS = Date.now() - this.lastSOSTime;
    return timeSinceLastSOS < SOS_COOLDOWN_MS;
  },

  /**
   * Get cooldown remaining time in seconds
   */
  getCooldownRemaining(): number {
    const remaining = SOS_COOLDOWN_MS - (Date.now() - this.lastSOSTime);
    return Math.max(0, Math.ceil(remaining / 1000));
  },

  /**
   * Auto-stop recording after 15 seconds and send to contacts
   */
  async autoStopRecordingAndNotify(): Promise<void> {
    console.log('⏱️ 15-second recording timer set...');
    
    this.recordingTimeoutId = setTimeout(async () => {
      try {
        console.log('⏰ Recording time reached (15 seconds), auto-stopping...');
        
        // Step 1: Stop recording
        const audioUri = await mediaRecordingService.stopAudioRecording();
        this.recordingUri = audioUri;
        console.log('✅ Recording stopped automatically');

        // Step 2: Upload to Cloudinary (if recording successful)
        let cloudinaryUrl: string | null = null;
        if (audioUri) {
          console.log('📤 Uploading recording to Cloudinary...');
          try {
            cloudinaryUrl = await uploadToCloudinary(audioUri);
            if (cloudinaryUrl) {
              console.log('✅ Upload successful:', cloudinaryUrl);
            } else {
              console.warn('⚠️ Upload returned null (may be due to network or misconfiguration)');
            }
          } catch (uploadError) {
            console.error('❌ Cloudinary upload error:', uploadError);
            // Continue with SMS even if upload fails
          }
        }

        // Step 3: Generate cryptographic proof (lightweight - no blockchain needed)
        let proofId = '';
        let evidenceHash = '';
        if (audioUri || this.currentLocation) {
          console.log('🔐 Generating evidence proof...');
          try {
            const proof = await generateEvidenceHash(
              this.currentLocation?.latitude ?? null,
              this.currentLocation?.longitude ?? null,
              Date.now(),
              cloudinaryUrl
            );
            
            proofId = proof.proofId;
            evidenceHash = proof.hash;
            console.log(`✅ Proof generated: ${proofId}`);
          } catch (proofError) {
            console.error('❌ Proof generation error:', proofError);
            // Continue even if proof generation fails
          }
        }

        // Step 4: Save evidence entry to local storage
        if (audioUri) {
          console.log('💾 Saving evidence entry...');
          try {
            await addEvidenceEntry({
              type: 'audio',
              uri: cloudinaryUrl || audioUri, // Use Cloudinary URL if available, fallback to local URI
              note: 'Emergency SOS Recording',
              timestamp: Date.now(),
              location: this.currentLocation || undefined,
              evidenceHash: evidenceHash || undefined,
            });
            console.log('✅ Evidence entry saved with Proof ID:', proofId);
          } catch (storageError) {
            console.error('❌ Error saving evidence:', storageError);
          }
        }

        // Step 5: Send emergency notifications to top 5 contacts
        if (this.currentLocation || audioUri) {
          console.log('📢 Sending emergency alerts to contacts...');
          
          // Shorten Cloudinary URL for SMS (so message fits in 160 chars for single SMS)
          let shortenedMediaUrl: string | null = null;
          if (cloudinaryUrl) {
            try {
              shortenedMediaUrl = await shortenUrl(cloudinaryUrl);
              console.log('✅ Media URL shortened for SMS');
            } catch (shortenError) {
              console.warn('⚠️ URL shortening failed, using full URL:', shortenError);
              shortenedMediaUrl = cloudinaryUrl;
            }
          }
          
          const result = await emergencyNotificationService.notifyEmergencyContacts(
            this.currentLocation,
            !!audioUri,
            false, // no video for now
            shortenedMediaUrl // Include shortened Cloudinary recording URL in SMS
          );
          
          console.log(`✅ Notifications sent: ${result.sent} successful, ${result.failed} failed`);
        }

        // Step 6: Show summary
        console.log('📊 SOS Flow Complete:', {
          audioRecorded: !!audioUri,
          cloudinaryUrl,
          proofId,
          location: this.currentLocation,
        });
        
      } catch (error) {
        console.error('❌ Error in auto-stop recording:', error);
      }
    }, EMERGENCY_RECORDING_DURATION_MS);
  },
  async captureLocation(): Promise<{ latitude: number; longitude: number } | null> {
    try {
      console.log('📍 Capturing emergency location...');

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      console.log('✅ Location captured:', coords);
      this.currentLocation = coords;
      return coords;
    } catch (error) {
      console.error('❌ Failed to capture location:', error);
      Alert.alert('Location Error', 'Failed to capture emergency location');
      return null;
    }
  },

  /**
   * Get all emergency contact info and prepare for sending
   */
  async prepareEmergencyData(): Promise<{
    audioUri: string | null;
    location: { latitude: number; longitude: number } | null;
    timestamp: string;
  }> {
    return {
      audioUri: this.recordingUri,
      location: this.currentLocation,
      timestamp: new Date().toISOString(),
    };
  },

  /**
   * Main SOS trigger handler - called when user triggers SOS (button tap or multi-shake)
   */
  async triggerSOS(): Promise<SOSResponse> {
    console.log('🚨 SOS TRIGGERED!');

    // Check cooldown
    if (this.isOnCooldown()) {
      const remaining = this.getCooldownRemaining();
      console.warn(`⏱️ SOS on cooldown. Remaining: ${remaining}s`);
      Alert.alert(
        'SOS on Cooldown',
        `Please wait ${remaining}s before triggering again`
      );
      return {
        success: false,
        message: `SOS is on cooldown for ${remaining}s`,
        permissions: await permissionsHandler.checkPermissionStatus(),
        error: `Cooldown active: ${remaining}s remaining`,
      };
    }

    // Prevent concurrent SOS triggers
    if (this.isSOSActive) {
      console.warn('⚠️ SOS already active');
      return {
        success: false,
        message: 'SOS already active',
        permissions: await permissionsHandler.checkPermissionStatus(),
        error: 'SOS trigger already in progress',
      };
    }

    this.isSOSActive = true;
    this.lastSOSTime = Date.now();

    try {
      // Step 1: Request emergency permissions (silent auto-grant, no dialogs)
      console.log('📋 Auto-granting emergency permissions...');
      const permissions = await permissionsHandler.requestAllEmergencyPermissions();

      // Step 2: If microphone NOT granted, show ONE critical alert
      if (!permissions.microphone) {
        console.warn('❌ Microphone permission required for emergency recording');
        Alert.alert(
          '⚠️ Microphone Access Required',
          'Please enable microphone in app settings to record emergency audio.\n\nSettings → Permissions → Microphone',
          [{ text: 'OK' }]
        );
        return {
          success: false,
          message: 'Missing microphone permission',
          permissions,
          error: 'Microphone permission denied',
        };
      }

      // Step 3: Start audio recording (microphone confirmed)
      console.log('🎙️ Starting emergency audio recording (15 seconds)...');
      this.recordingUri = await mediaRecordingService.startAudioRecording();

      // Step 4: Capture location if permission granted (silent, no alerts)
      let location = null;
      if (permissions.location) {
        location = await this.captureLocation();
      } else {
        console.warn('⚠️ Location permission not granted (optional)');
      }

      // Step 5: Start auto-stop timer for 15 seconds and auto-notify contacts
      await this.autoStopRecordingAndNotify();

      // Step 6: Prepare emergency data
      const emergencyData = await this.prepareEmergencyData();

      console.log('✅ SOS trigger successful');
      console.log('📊 Emergency data prepared:', emergencyData);

      // Show ONE compact alert with all important info
      const locationInfo = location
        ? `📍 ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
        : '📍 Location unavailable';
      
      Alert.alert(
        '🚨 EMERGENCY MODE ACTIVE',
        `🎙️ Recording (15 sec)... ${locationInfo}\n\nAutomatic alert sent to top 5 contacts`,
        [{ text: 'OK' }]
      );

      return {
        success: true,
        message: 'SOS trigger successful - 15 second recording started',
        recordingUri: this.recordingUri || undefined,
        location: location || undefined,
        permissions,
      };
    } catch (error) {
      console.error('❌ SOS trigger failed:', error);
      Alert.alert('SOS Error', `Failed to trigger emergency: ${error}`);
      return {
        success: false,
        message: 'SOS trigger failed',
        permissions: await permissionsHandler.checkPermissionStatus(),
        error: String(error),
      };
    } finally {
      this.isSOSActive = false;
    }
  },

  /**
   * Stop emergency recording and cleanup
   */
  async stopEmergencyRecording(): Promise<string | null> {
    try {
      // Clear auto-stop timer if still active
      if (this.recordingTimeoutId) {
        clearTimeout(this.recordingTimeoutId);
        this.recordingTimeoutId = null;
        console.log('⏹️ Recording timer cancelled (manual stop)');
      }

      console.log('⏹️ Stopping emergency recording...');
      const audioUri = await mediaRecordingService.stopAudioRecording();

      if (audioUri) {
        this.recordingUri = audioUri;
        console.log('✅ Emergency recording stopped');

        // Step 1: Upload to Cloudinary
        let cloudinaryUrl: string | null = null;
        console.log('📤 Uploading recording to Cloudinary...');
        try {
          cloudinaryUrl = await uploadToCloudinary(audioUri);
          if (cloudinaryUrl) {
            console.log('✅ Upload successful:', cloudinaryUrl);
          }
        } catch (uploadError) {
          console.error('❌ Cloudinary upload error:', uploadError);
        }

        // Step 2: Generate cryptographic proof
        let proofId = '';
        let evidenceHash = '';
        console.log('🔐 Generating evidence proof...');
        try {
          const proof = await generateEvidenceHash(
            this.currentLocation?.latitude ?? null,
            this.currentLocation?.longitude ?? null,
            Date.now(),
            cloudinaryUrl
          );
          
          proofId = proof.proofId;
          evidenceHash = proof.hash;
          console.log(`✅ Proof generated: ${proofId}`);
        } catch (proofError) {
          console.error('❌ Proof generation error:', proofError);
        }

        // Step 3: Save evidence entry
        console.log('💾 Saving evidence entry...');
        try {
          await addEvidenceEntry({
            type: 'audio',
            uri: cloudinaryUrl || audioUri,
            note: 'Manual Emergency Recording - Stopped',
            timestamp: Date.now(),
            location: this.currentLocation || undefined,
            evidenceHash: evidenceHash || undefined,
          });
          console.log('✅ Evidence entry saved with Proof ID:', proofId);
        } catch (storageError) {
          console.error('❌ Error saving evidence:', storageError);
        }

        // Step 4: Notify contacts with final recording
        const result = await emergencyNotificationService.notifyEmergencyContacts(
          this.currentLocation,
          true, // has audio
          false // no video
        );
        
        console.log(`✅ Final notifications sent: ${result.sent} successful`);
        
        Alert.alert(
          'Recording Stopped',
          cloudinaryUrl 
            ? `Emergency alert sent with recorded evidence (uploaded to cloud)\n\nProof ID: ${proofId}`
            : 'Emergency alert sent to your contacts with recorded evidence'
        );
        return audioUri;
      } else {
        console.warn('⚠️ No recording found');
        return null;
      }
    } catch (error) {
      console.error('❌ Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to stop recording');
      return null;
    }
  },

  /**
   * Cancel SOS and cleanup
   */
  async cancelSOS(): Promise<void> {
    try {
      // Clear auto-stop timer if still active
      if (this.recordingTimeoutId) {
        clearTimeout(this.recordingTimeoutId);
        this.recordingTimeoutId = null;
        console.log('⏹️ Recording timer cancelled');
      }

      console.log('❌ Cancelling SOS...');
      await mediaRecordingService.cleanupRecording();
      this.recordingUri = null;
      console.log('✅ SOS cancelled and cleaned up');
    } catch (error) {
      console.error('❌ Error cancelling SOS:', error);
    }
  },

  /**
   * Reset SOS state (for testing or forced reset)
   */
  resetSOSState(): void {
    this.isSOSActive = false;
    this.recordingUri = null;
    this.currentLocation = null;
    console.log('🔄 SOS state reset');
  },
};
