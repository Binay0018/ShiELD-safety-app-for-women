import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import * as Haptics from 'expo-haptics';

/**
 * Configuration for multi-shake detection
 */
interface MultiShakeDetectionOptions {
  onMultiShake: () => void;
  shakeCount?: number;           // Number of shakes required (default: 3)
  timeWindow?: number;           // Time window in ms (default: 2500)
  threshold?: number;            // Acceleration threshold (default: 1.5 g-force)
  updateInterval?: number;       // Accelerometer update interval (default: 100ms)
  enableHaptics?: boolean;       // Enable haptic feedback (default: true)
}

/**
 * Custom hook for detecting multiple shakes within a time window using accelerometer.
 * Detects when N shakes occur within a specified time window (e.g., 3 shakes in 2.5 seconds).
 * This prevents accidental SOS triggers from single shakes.
 *
 * @param options - Configuration options
 * @returns Object with shake detection state and stats
 *
 * @example
 * const {} = useMultiShakeDetection({
 *   onMultiShake: () => triggerSOS(),
 *   shakeCount: 3,
 *   timeWindow: 2500,
 *   threshold: 1.5,
 *   enableHaptics: true
 * });
 */
export function useMultiShakeDetection({
  onMultiShake,
  shakeCount = 3,
  timeWindow = 2500,        // 2.5 seconds
  threshold = 1.5,          // g-force
  updateInterval = 100,     // ms
  enableHaptics = true,
}: MultiShakeDetectionOptions) {
  const [detectedShakes, setDetectedShakes] = useState(0);
  const shakeTimestampsRef = useRef<number[]>([]);
  const lastShakeMagnitudeRef = useRef<number>(0);
  const subscriptionRef = useRef<any>(null);
  const mountedRef = useRef(true);
  const lastProcessedTimeRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    let currentSubscription: any = null;

    const initializeAccelerometer = async () => {
      // Skip on web platform
      if (Platform.OS === 'web') {
        console.log('⚠️ Multi-shake detection: Web platform detected, skipping');
        return;
      }

      try {
        // Set update interval
        Accelerometer.setUpdateInterval(updateInterval);
        console.log(
          `📱 Multi-shake detection initialized (${shakeCount} shakes in ${timeWindow}ms window)`
        );

        // Subscribe to accelerometer data
        currentSubscription = Accelerometer.addListener(({ x, y, z }) => {
          if (!mountedRef.current) return;

          // Calculate acceleration magnitude
          const magnitude = Math.sqrt(x * x + y * y + z * z);

          // Only process every 100ms to avoid duplicate detections
          const now = Date.now();
          if (now - lastProcessedTimeRef.current < 100) return;
          lastProcessedTimeRef.current = now;

          // Check if threshold exceeded
          if (magnitude > threshold) {
            // Debounce: ignore if it's the same shake event (magnitude similar to previous)
            if (Math.abs(magnitude - lastShakeMagnitudeRef.current) < 0.2) {
              return;
            }

            lastShakeMagnitudeRef.current = magnitude;

            // Add timestamp of this shake
            const currentTime = Date.now();
            shakeTimestampsRef.current.push(currentTime);

            // Remove old timestamps outside the time window
            shakeTimestampsRef.current = shakeTimestampsRef.current.filter(
              (timestamp) => currentTime - timestamp < timeWindow
            );

            const currentShakeCount = shakeTimestampsRef.current.length;
            setDetectedShakes(currentShakeCount);

            console.log(
              `🔀 Shake detected! (${currentShakeCount}/${shakeCount}) Magnitude: ${magnitude.toFixed(2)}g`
            );

            // Trigger haptic feedback for each shake
            if (enableHaptics) {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                .catch(() => {
                  /* silent fail */
                });
            }

            // Check if we've detected enough shakes
            if (currentShakeCount >= shakeCount) {
              console.log('🚨 MULTI-SHAKE DETECTED! Triggering SOS...');

              // Heavy haptic feedback for multi-shake trigger
              if (enableHaptics) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                  .catch(() => {
                    /* silent fail */
                  });
              }

              // Reset shake count
              shakeTimestampsRef.current = [];
              setDetectedShakes(0);

              // Trigger callback
              onMultiShake();
            }
          }
        });

        subscriptionRef.current = currentSubscription;
      } catch (error) {
        console.error('❌ Failed to initialize multi-shake detection:', error);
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
          console.log('📱 Multi-shake accelerometer listener cleaned up');
        } catch (error) {
          console.warn('⚠️ Error cleaning up listener:', error);
        }
      }

      // Also cleanup timestamps
      shakeTimestampsRef.current = [];
    };
  }, [onMultiShake, shakeCount, timeWindow, threshold, updateInterval, enableHaptics]);

  return {
    detectedShakes,
    totalRequired: shakeCount,
  };
}
