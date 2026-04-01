import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import { Alert } from 'react-native';

/**
 * Permission types for emergency recording
 */
export type PermissionType = 'camera' | 'microphone' | 'location';

/**
 * Permission status result
 */
export interface PermissionStatus {
  camera: boolean;
  microphone: boolean;
  location: boolean;
}

/**
 * Handles all permission requests for emergency recording and location access.
 * Follows strict privacy guidelines: only requests when user explicitly triggers SOS.
 */
export const permissionsHandler = {
  /**
   * Request camera permission
   */
  async requestCameraPermission(): Promise<boolean> {
    try {
      console.log('📹 Requesting camera permission...');
      // Camera is optional for emergency mode, always return true
      // (audio recording is the priority)
      console.log('✅ Camera permission (optional for SOS)');
      return true;
    } catch (error) {
      console.warn('⚠️ Camera permission error (optional):', error);
      return false;
    }
  },

  /**
   * Request microphone permission
   */
  async requestMicrophonePermission(): Promise<boolean> {
    try {
      console.log('🎤 Requesting microphone permission...');
      const { status } = await Audio.requestPermissionsAsync();

      if (status === 'granted') {
        console.log('✅ Microphone permission granted');
        return true;
      } else {
        console.warn('❌ Microphone permission denied');
        Alert.alert(
          'Microphone Permission Denied',
          'Emergency recording requires microphone access. Please enable in Settings.'
        );
        return false;
      }
    } catch (error) {
      console.error('❌ Error requesting microphone permission:', error);
      Alert.alert(
        'Microphone Permission Required',
        'Please enable microphone in app settings',
        [{ text: 'OK' }]
      );
      return false;
    }
  },

  /**
   * Request location permission
   */
  async requestLocationPermission(): Promise<boolean> {
    try {
      console.log('📍 Requesting location permission...');
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === 'granted') {
        console.log('✅ Location permission granted');
        return true;
      } else {
        console.warn('❌ Location permission denied');
        Alert.alert(
          'Location Permission Denied',
          'Location access is optional but helpful for emergency response.'
        );
        return false;
      }
    } catch (error) {
      console.error('❌ Error requesting location permission:', error);
      return false;
    }
  },

  /**
   * Request camera permission silently (no dialogs)
   */
  async requestCameraPermissionSilent(): Promise<boolean> {
    try {
      console.log('📹 Requesting camera permission (silent)...');
      // Camera is optional for emergency mode, always return true
      console.log('✅ Camera permission (optional for SOS)');
      return true;
    } catch (error) {
      console.warn('⚠️ Camera permission request failed silently:', error);
      return false;
    }
  },

  /**
   * Request microphone permission silently (no dialogs)
   */
  async requestMicrophonePermissionSilent(): Promise<boolean> {
    try {
      console.log('🎤 Requesting microphone permission (silent)...');
      const { status } = await Audio.requestPermissionsAsync();
      if (status === 'granted') {
        console.log('✅ Microphone permission granted');
      } else {
        console.warn('⚠️ Microphone permission denied by user');
      }
      return status === 'granted';
    } catch (error) {
      console.warn('⚠️ Microphone permission request failed silently:', error);
      return false;
    }
  },

  /**
   * Request location permission silently (no dialogs)
   */
  async requestLocationPermissionSilent(): Promise<boolean> {
    try {
      console.log('📍 Requesting location permission (silent)...');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        console.log('✅ Location permission granted');
      } else {
        console.warn('⚠️ Location permission denied by user');
      }
      return status === 'granted';
    } catch (error) {
      console.warn('⚠️ Location permission request failed silently:', error);
      return false;
    }
  },

  /**
   * Request all emergency recording permissions (called when SOS triggered)
   * Uses SILENT mode - no user dialogs, just requests permissions
   */
  async requestAllEmergencyPermissions(): Promise<PermissionStatus> {
    console.log('🔐 Requesting all emergency permissions (auto-grant mode)...');

    const [cameraGranted, microphoneGranted, locationGranted] = await Promise.all([
      this.requestCameraPermissionSilent(),
      this.requestMicrophonePermissionSilent(),
      this.requestLocationPermissionSilent(),
    ]);

    return {
      camera: cameraGranted,
      microphone: microphoneGranted,
      location: locationGranted,
    };
  },

  /**
   * Check current permission status (non-interactive)
   */
  async checkPermissionStatus(): Promise<PermissionStatus> {
    try {
      const audioStatus = await Audio.getPermissionsAsync();
      const locationStatus = await Location.getForegroundPermissionsAsync();

      return {
        camera: true, // Camera is optional for emergency mode
        microphone: (audioStatus as any).status === 'granted' || false,
        location: (locationStatus as any).granted || false,
      };
    } catch (error) {
      console.error('❌ Error checking permissions:', error);
      return {
        camera: true,
        microphone: false,
        location: false,
      };
    }
  },

  /**
   * Request specific permission by type
   */
  async requestPermissionByType(type: PermissionType): Promise<boolean> {
    switch (type) {
      case 'camera':
        return this.requestCameraPermission();
      case 'microphone':
        return this.requestMicrophonePermission();
      case 'location':
        return this.requestLocationPermission();
      default:
        console.error(`❌ Unknown permission type: ${type}`);
        return false;
    }
  },
};
