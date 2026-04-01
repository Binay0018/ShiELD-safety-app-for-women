import * as Location from 'expo-location';
import * as Camera from 'expo-camera';
import { Audio } from 'expo-av';
import { Alert } from 'react-native';

// Mock notifications for Expo Go compatibility
// expo-notifications not supported in Expo Go SDK 53+
const Notifications = {
  requestPermissionsAsync: async () => ({ granted: true, canAskAgain: false }),
  getPermissionsAsync: async () => ({ granted: true, canAskAgain: false }),
  setNotificationHandler: () => {},
};

/**
 * Permission Handling Module
 * Manages location, camera, microphone, and notification permissions
 * Called ONLY after successful login, not before
 */

export const permissionsModule = {
  /**
   * Request location permission
   * @returns {Promise<boolean>} - true if granted, false if denied
   */
  async requestLocationPermission() {
    try {
      console.log('📍 Requesting location permission...');
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === 'granted') {
        console.log('✅ Location permission granted');
        return true;
      } else {
        console.warn('⚠️ Location permission denied');
        return false;
      }
    } catch (error) {
      console.error('❌ Error requesting location:', error);
      return false;
    }
  },

  /**
   * Request camera permission
   * @returns {Promise<boolean>} - true if granted, false if denied
   */
  async requestCameraPermission() {
    try {
      console.log('📹 Requesting camera permission...');
      const { granted } = await Camera.requestCameraPermissionsAsync();

      if (granted) {
        console.log('✅ Camera permission granted');
        return true;
      } else {
        console.warn('⚠️ Camera permission denied');
        return false;
      }
    } catch (error) {
      console.error('❌ Error requesting camera:', error);
      return false;
    }
  },

  /**
   * Request microphone permission
   * @returns {Promise<boolean>} - true if granted, false if denied
   */
  async requestMicrophonePermission() {
    try {
      console.log('🎤 Requesting microphone permission...');
      const { status, canAskAgain } = await Audio.requestPermissionsAsync();

      if (status === 'granted') {
        console.log('✅ Microphone permission granted');
        return true;
      } else {
        console.warn('⚠️ Microphone permission denied');
        return false;
      }
    } catch (error) {
      console.error('❌ Error requesting microphone:', error);
      return false;
    }
  },

  /**
   * Request notification permission
   * @returns {Promise<boolean>} - true if granted, false if denied
   */
  async requestNotificationPermission() {
    try {
      console.log('🔔 Requesting notification permission...');
      const { granted, canAskAgain } = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
        },
      });

      if (granted) {
        console.log('✅ Notification permission granted');

        // Set up default notification handler for iOS
        if (granted) {
          Notifications.setNotificationHandler({
            handleNotification: async () => ({
              shouldShowAlert: true,
              shouldPlaySound: true,
              shouldSetBadge: true,
            }),
          });
        }

        return true;
      } else {
        console.warn('⚠️ Notification permission denied');
        return false;
      }
    } catch (error) {
      console.error('❌ Error requesting notification:', error);
      return false;
    }
  },

  /**
   * Request all permissions at once
   * @returns {Promise<object>} - Object with permission statuses
   */
  async requestAllPermissions() {
    console.log('🔐 Requesting all permissions...');

    try {
      const [
        locationGranted,
        cameraGranted,
        microphoneGranted,
        notificationGranted,
      ] = await Promise.all([
        this.requestLocationPermission(),
        this.requestCameraPermission(),
        this.requestMicrophonePermission(),
        this.requestNotificationPermission(),
      ]);

      const permissions = {
        location: locationGranted,
        camera: cameraGranted,
        microphone: microphoneGranted,
        notifications: notificationGranted,
      };

      console.log('📊 Permission results:', permissions);
      return permissions;
    } catch (error) {
      console.error('❌ Error requesting all permissions:', error);
      return {
        location: false,
        camera: false,
        microphone: false,
        notifications: false,
      };
    }
  },

  /**
   * Check current permission status (non-interactive)
   * Details: returns full results including canAskAgain
   */
  async checkPermissionStatus() {
    try {
      // Camera permission check - use try-catch as expo-camera may not have this method in all versions
      let cameraStatus = { granted: false, canAskAgain: true };
      try {
        if (typeof Camera.getCameraPermissionsAsync === 'function') {
          cameraStatus = await Camera.getCameraPermissionsAsync();
        } else {
          console.warn('⚠️ Camera.getCameraPermissionsAsync not available (camera is optional)');
          cameraStatus = { granted: false, canAskAgain: true };
        }
      } catch (camErr) {
        console.warn('⚠️ Cannot check camera permission (optional):', camErr.message);
        cameraStatus = { granted: false, canAskAgain: true };
      }

      const [locationStatus, micStatus, notifyStatus] = await Promise.all([
        Location.getForegroundPermissionsAsync(),
        Audio.getPermissionsAsync(),
        Notifications.getPermissionsAsync(),
      ]);

      return {
        location: { granted: locationStatus.granted, canAskAgain: locationStatus.canAskAgain },
        camera: { granted: cameraStatus.granted, canAskAgain: cameraStatus.canAskAgain },
        microphone: { granted: micStatus.granted, canAskAgain: micStatus.canAskAgain },
        notifications: { granted: notifyStatus.granted, canAskAgain: notifyStatus.canAskAgain },
      };
    } catch (error) {
      console.error('❌ Error checking permissions:', error);
      return {
        location: { granted: false, canAskAgain: true },
        camera: { granted: false, canAskAgain: true },
        microphone: { granted: false, canAskAgain: true },
        notifications: { granted: false, canAskAgain: true },
      };
    }
  },

  /**
   * Get permission descriptions for UI
   * @returns {object} - Permission descriptions and explanations
   */
  getPermissionDescriptions() {
    return {
      location: {
        title: '📍 Location Access',
        description: 'Used to share your location during emergencies and to track safe routes.',
        icon: '📍',
      },
      camera: {
        title: '📹 Camera Access',
        description: 'Allows video recording for emergency evidence and video calls with support.',
        icon: '📹',
      },
      microphone: {
        title: '🎤 Microphone Access',
        description: 'Used to record audio during emergencies and for voice calls.',
        icon: '🎤',
      },
      notifications: {
        title: '🔔 Notifications',
        description: 'Receive important alerts and emergency updates even when app is closed.',
        icon: '🔔',
      },
    };
  },

  /**
   * Show alert for permission feedback
   * @param {string} title - Alert title
   * @param {string} message - Alert message
   * @param {string} retryAction - Action on retry (optional)
   */
  showPermissionAlert(title, message, retryAction = null) {
    const buttons = [{ text: 'OK', onPress: () => {} }];

    if (retryAction) {
      buttons.unshift({
        text: 'Retry',
        onPress: retryAction,
      });
    }

    Alert.alert(title, message, buttons);
  },
};
