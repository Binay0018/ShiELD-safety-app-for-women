import { useEffect, useState, useRef } from 'react';
import { Accelerometer } from 'expo-sensors';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Configuration
const SHAKE_THRESHOLD = 1.4; // g-force (more sensitive than 2.5)
const DEBOUNCE_DELAY = 1000; // 1 second debounce to prevent rapid triggers
const UPDATE_INTERVAL = 100; // 100ms for optimal performance

interface ShakeDetectionOptions {
  onShake: () => void;
  threshold?: number;
  debounceDelay?: number;
  enableHaptics?: boolean;
}

/**
 * Custom hook for detecting shake gestures using accelerometer.
 * 
 * @param options - Configuration options
 * @param options.onShake - Callback function to execute when shake is detected
 * @param options.threshold - Acceleration magnitude threshold (default: 1.4 g-force)
 * @param options.debounceDelay - Delay between shake detections in ms (default: 1000)
 * @param options.enableHaptics - Whether to trigger haptic feedback (default: true)
 * 
 * @returns isShaking - Boolean state indicating if device is currently shaking
 * 
 * @example
 * const { isShaking } = useShakeDetection({
 *   onShake: () => console.log('Device shaken!'),
 *   threshold: 1.4,
 *   debounceDelay: 1000,
 *   enableHaptics: true
 * });
 */
export function useShakeDetection({
  onShake,
  threshold = SHAKE_THRESHOLD,
  debounceDelay = DEBOUNCE_DELAY,
  enableHaptics = true,
}: ShakeDetectionOptions) {
  const [isShaking, setIsShaking] = useState(false);
  const lastShakeTimeRef = useRef<number>(0);
  const subscriptionRef = useRef<any>(null);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    let currentSubscription: any = null;

    const initializeAccelerometer = async () => {
      // Skip on web platform
      if (Platform.OS === 'web') {
        console.log('⚠️ Shake detection: Web platform detected, skipping');
        return;
      }

      try {
        // Set update interval for optimal performance
        Accelerometer.setUpdateInterval(UPDATE_INTERVAL);
        console.log('📱 Initialized accelerometer with 100ms update interval');

        // Subscribe to accelerometer data
        currentSubscription = Accelerometer.addListener(({ x, y, z }) => {
          if (!mountedRef.current) return;

          // Calculate acceleration magnitude
          const magnitude = Math.sqrt(x * x + y * y + z * z);

          // Check if shake threshold exceeded
          if (magnitude > threshold) {
            const now = Date.now();
            const timeSinceLastShake = now - lastShakeTimeRef.current;

            // Apply debounce: only trigger if enough time has passed
            if (timeSinceLastShake > debounceDelay) {
              lastShakeTimeRef.current = now;
              setIsShaking(true);

              // Execute callback
              console.log(`🔀 Shake detected! Magnitude: ${magnitude.toFixed(2)}g`);
              onShake();

              // Trigger haptic feedback if enabled
              if (enableHaptics) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
                  .catch((err) => console.warn('⚠️ Haptic feedback failed:', err));
              }

              // Reset shaking state after a short delay
              setTimeout(() => {
                if (mountedRef.current) {
                  setIsShaking(false);
                }
              }, 100);
            }
          }
        });

        subscriptionRef.current = currentSubscription;
      } catch (error) {
        console.error('❌ Failed to initialize accelerometer:', error);
      }
    };

    initializeAccelerometer();

    // Cleanup on unmount
    return () => {
      mountedRef.current = false;

      if (subscriptionRef.current) {
        try {
          subscriptionRef.current.remove();
          subscriptionRef.current = null;
          console.log('📱 Accelerometer listener cleaned up');
        } catch (error) {
          console.warn('⚠️ Error cleaning up accelerometer listener:', error);
        }
      }
    };
  }, [onShake, threshold, debounceDelay, enableHaptics]);

  return { isShaking };
}
