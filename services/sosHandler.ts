import { Alert } from 'react-native';
import * as Location from 'expo-location';
import { permissionsHandler, PermissionStatus } from './permissionsHandler';
import { mediaRecordingService } from './mediaRecordingService';
import { emergencyNotificationService } from './emergencyNotificationService';
import { uploadToCloudinary } from './mediaService';
import {
  anchorEvidenceOnChain,
  generateDemoTxHashFromEvidenceHash,
  generateEvidenceHash,
} from './blockchainService';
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

/** Best-effort chain anchor — never throws. */
async function safeAnchorOnChain(
  evidenceHash: string,
  proofId: string
): Promise<{
  displayTxHash: string;
  txHash?: string;
  blockchainStatus: 'stored_on_chain' | 'pending_sync';
}> {
  try {
    const anchor = await anchorEvidenceOnChain(evidenceHash, proofId);
    return {
      displayTxHash: anchor.displayTxHash,
      txHash: anchor.txHash,
      blockchainStatus:
        anchor.status === 'stored_on_chain' ? 'stored_on_chain' : 'pending_sync',
    };
  } catch (e) {
    console.warn('[sosHandler] Anchor failed safely:', e);
    return {
      displayTxHash: generateDemoTxHashFromEvidenceHash(evidenceHash),
      blockchainStatus: 'pending_sync',
    };
  }
}

/**
 * SOS Trigger Handler - Coordinates emergency response
 * PRIVACY FIRST: Only accesses microphone/camera AFTER user triggers SOS
 */
export const sosHandler = {
  // State
  isSOSActive: false,
  lastSOSTime: 0,
  recordingUri: null as string | null,
  videoUri: null as string | null,
  currentLocation: null as { latitude: number; longitude: number } | null,
  recordingTimeoutId: null as any,
  cameraRef: null as any, // CameraView ref for video recording

  /**
   * Set camera ref for video recording (call from EmergencyCameraView)
   */
  setCameraRef(ref: any): void {
    this.cameraRef = ref;
    console.log('[sosHandler] Camera ref set for video recording');
  },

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
        
        // Step 1: Stop audio and video recording
        const audioUri = await mediaRecordingService.stopAudioRecording();
        this.recordingUri = audioUri;

        let videoUri: string | null = null;
        if (this.cameraRef) {
          videoUri = await mediaRecordingService.stopVideoRecording();
          this.videoUri = videoUri;
          if (videoUri) {
            console.log('✅ Video recording stopped');
          }
        }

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

        // Step 3: Cryptographic proof + optional blockchain anchor
        let proofId = '';
        let evidenceHash = '';
        let displayTxHash: string | undefined;
        let chainTxHash: string | undefined;
        let blockchainStatus: 'stored_on_chain' | 'pending_sync' | undefined;

        if (audioUri || this.currentLocation) {
          console.log('[sosHandler] Step 3: Generating evidence proof...');
          try {
            const proof = await generateEvidenceHash(
              this.currentLocation?.latitude ?? null,
              this.currentLocation?.longitude ?? null,
              Date.now(),
              cloudinaryUrl
            );

            proofId = proof.proofId;
            evidenceHash = proof.hash;
            console.log('[sosHandler] Proof ID:', proofId);

            if (evidenceHash) {
              console.log('[sosHandler] Step 3b: Blockchain anchor (non-fatal if it fails)...');
              const anchored = await safeAnchorOnChain(evidenceHash, proofId);
              displayTxHash = anchored.displayTxHash;
              chainTxHash = anchored.txHash;
              blockchainStatus = anchored.blockchainStatus;
            }
          } catch (proofError) {
            console.error('[sosHandler] Proof/chain step error (continuing):', proofError);
          }
        }

        // Step 4: Save evidence entry to local storage
        if (audioUri) {
          console.log('[sosHandler] Step 4: Saving evidence entry...');
          try {
            await addEvidenceEntry({
              type: 'audio',
              uri: cloudinaryUrl || audioUri,
              note: 'Emergency SOS Recording',
              timestamp: Date.now(),
              location: this.currentLocation || undefined,
              evidenceHash: evidenceHash || undefined,
              proofId: proofId || undefined,
              txHash: chainTxHash,
              blockchainStatus,
              displayTxHash,
            });
            console.log('[sosHandler] Evidence saved. Proof:', proofId);
          } catch (storageError) {
            console.error('[sosHandler] Error saving evidence:', storageError);
          }
        }

        // Step 5: Send emergency notifications to top 5 contacts
        if (this.currentLocation || audioUri) {
          console.log('[sosHandler] Step 5: Sending emergency alerts...');
          let shortenedMediaUrl: string | null = null;
          if (cloudinaryUrl) {
            try {
              shortenedMediaUrl = await shortenUrl(cloudinaryUrl);
            } catch (shortenError) {
              console.warn('[sosHandler] URL shorten failed:', shortenError);
              shortenedMediaUrl = cloudinaryUrl;
            }
          }

          try {
            const result = await emergencyNotificationService.notifyEmergencyContacts(
              this.currentLocation,
              !!audioUri,
              false,
              shortenedMediaUrl
            );
            console.log(
              `[sosHandler] Notifications: ${result.sent} ok, ${result.failed} failed`
            );
          } catch (notifyErr) {
            console.warn('[sosHandler] notifyEmergencyContacts error (ignored):', notifyErr);
          }
        }

        console.log('[sosHandler] SOS auto-stop flow complete:', {
          audioRecorded: !!audioUri,
          proofId,
          location: this.currentLocation,
        });
      } catch (error) {
        console.error('[sosHandler] Error in auto-stop recording:', error);
        try {
          await mediaRecordingService.stopAudioRecording();
        } catch {
          /* ignore */
        }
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

      // Step 3b: Start video recording if camera ref is available
      console.log('📹 Attempting to start video recording...');
      if (this.cameraRef) {
        const videoStarted = await mediaRecordingService.startVideoRecording(this.cameraRef);
        if (videoStarted) {
          console.log('✅ Video recording started');
        } else {
          console.warn('⚠️ Video recording not available - audio-only mode');
        }
      } else {
        console.warn('⚠️ Camera ref not available - audio-only mode');
      }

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
      
      // Stop audio recording
      const audioUri = await mediaRecordingService.stopAudioRecording();

      // Stop video recording
      let videoUri: string | null = null;
      if (this.cameraRef) {
        videoUri = await mediaRecordingService.stopVideoRecording();
        if (videoUri) {
          console.log('✅ Video recording stopped');
        }
      }

      if (audioUri || videoUri) {
        this.recordingUri = audioUri;
        this.videoUri = videoUri;
        console.log('✅ Emergency recording stopped');
        console.log('[sosHandler] Media URIs:', { audioUri, videoUri });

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

        // Step 2: Proof + blockchain
        let proofId = '';
        let evidenceHash = '';
        let displayTxHash: string | undefined;
        let chainTxHash: string | undefined;
        let blockchainStatus: 'stored_on_chain' | 'pending_sync' | undefined;

        console.log('[sosHandler] Manual stop: generating proof...');
        try {
          const proof = await generateEvidenceHash(
            this.currentLocation?.latitude ?? null,
            this.currentLocation?.longitude ?? null,
            Date.now(),
            cloudinaryUrl
          );

          proofId = proof.proofId;
          evidenceHash = proof.hash;
          if (evidenceHash) {
            const anchored = await safeAnchorOnChain(evidenceHash, proofId);
            displayTxHash = anchored.displayTxHash;
            chainTxHash = anchored.txHash;
            blockchainStatus = anchored.blockchainStatus;
          }
        } catch (proofError) {
          console.error('[sosHandler] Proof/chain error:', proofError);
        }

        console.log('[sosHandler] Saving evidence entry...');
        try {
          await addEvidenceEntry({
            type: 'audio',
            uri: cloudinaryUrl || audioUri,
            note: 'Manual Emergency Recording - Stopped',
            timestamp: Date.now(),
            location: this.currentLocation || undefined,
            evidenceHash: evidenceHash || undefined,
            proofId: proofId || undefined,
            txHash: chainTxHash,
            blockchainStatus,
            displayTxHash,
          });
        } catch (storageError) {
          console.error('[sosHandler] Error saving evidence:', storageError);
        }

        try {
          const result = await emergencyNotificationService.notifyEmergencyContacts(
            this.currentLocation,
            true,
            false
          );
          console.log(`[sosHandler] Final notifications: ${result.sent} ok`);
        } catch (notifyErr) {
          console.warn('[sosHandler] notifyEmergencyContacts error:', notifyErr);
        }

        const chainLine =
          blockchainStatus === 'stored_on_chain'
            ? '\n⛓️ Stored on blockchain'
            : '\n⏳ Pending blockchain sync (proof saved locally)';

        Alert.alert(
          'Recording Stopped',
          cloudinaryUrl
            ? `Emergency alert sent with recorded evidence (uploaded to cloud)\n\nProof ID: ${proofId}${chainLine}`
            : `Emergency alert sent to your contacts.\n\nProof ID: ${proofId}${chainLine}`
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
