/**
 * useRiskMonitoring Hook
 * Real-time safety risk monitoring with auto-SOS trigger
 * Integrates with location service and risk scoring
 * FIXED: Prevents infinite loop by using useCallback and useRef correctly
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import type { RiskScore, RiskInput } from '../services/riskScoringService';
import { calculateRiskScore } from '../services/riskScoringService';
import { sosHandler } from '../services/sosHandler';

interface RiskMonitoringState {
  currentRisk: RiskScore | null;
  isMonitoring: boolean;
  lastUpdate: number;
  hasTriggeredAutoSOS: boolean;
  previousLocation: { latitude: number; longitude: number } | null;
}

interface UseRiskMonitoringOptions {
  enableAutoSOS?: boolean;
  updateIntervalMs?: number;
  incidentHistory?: 'none' | 'low' | 'medium' | 'high';
  movementThresholdMeters?: number;
}

/**
 * Get current time of day
 */
function getCurrentTimeOfDay(): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function useRiskMonitoring(options: UseRiskMonitoringOptions = {}) {
  const {
    enableAutoSOS = true,
    updateIntervalMs = 5000,
    incidentHistory = 'none',
    movementThresholdMeters = 50,
  } = options;

  const [state, setState] = useState<RiskMonitoringState>({
    currentRisk: null,
    isMonitoring: false,
    lastUpdate: 0,
    hasTriggeredAutoSOS: false,
    previousLocation: null,
  });

  // Refs to prevent infinite loops - DO NOT include in dependencies
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const locationWatchRef = useRef<Location.LocationSubscription | null>(null);
  const currentLocationRef = useRef<{ latitude: number; longitude: number } | null>(null);
  const isMonitoringRef = useRef(false);
  const sosTriggeredRef = useRef(false);

  /**
   * Determine movement pattern based on location tracking
   */
  const detectMovementPattern = (
    currentLoc: { latitude: number; longitude: number },
    prevLoc: { latitude: number; longitude: number } | null
  ): 'stationary' | 'walking' | 'fast_movement' | 'irregular' => {
    if (!prevLoc) return 'stationary';

    // Calculate distance in meters
    const distance = getDistanceInMeters(prevLoc, currentLoc);

    // Update interval is 5 seconds by default
    const timeIntervalSeconds = updateIntervalMs / 1000;

    if (distance < 5) return 'stationary';
    if (distance < movementThresholdMeters) return 'walking';
    if (distance > movementThresholdMeters * 2) return 'irregular'; // Erratic movement
    return 'fast_movement';
  };

  /**
   * Determine location type based on context
   * In a real app, this would use reverse geocoding and venue data
   */
  const detectLocationType = async (
    lat: number,
    lon: number
  ): Promise<'crowded' | 'residential' | 'isolated' | 'unknown'> => {
    try {
      // TODO: Integrate with place recognition API (Google Maps, Mapbox)
      // For now, use simple heuristics based on location updates
      // Real implementation: check venue data, population density, etc.

      // Simulate venue detection
      // In production: use reverse geocoding API
      return 'unknown';
    } catch (err) {
      console.log('[useRiskMonitoring] Could not determine location type:', err);
      return 'unknown';
    }
  };

  /**
   * Calculate distance between two coordinates in meters
   */
  const getDistanceInMeters = (
    loc1: { latitude: number; longitude: number },
    loc2: { latitude: number; longitude: number }
  ): number => {
    const R = 6371000; // Earth's radius in meters
    const φ1 = (loc1.latitude * Math.PI) / 180;
    const φ2 = (loc2.latitude * Math.PI) / 180;
    const Δφ = ((loc2.latitude - loc1.latitude) * Math.PI) / 180;
    const Δλ = ((loc2.longitude - loc1.longitude) * Math.PI) / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  /**
   * Main risk monitoring loop - MEMOIZED to prevent infinite loop
   */
  const updateRiskScore = useCallback(async () => {
    if (!currentLocationRef.current || !isMonitoringRef.current) return;

    try {
      const timeOfDay = getCurrentTimeOfDay();
      const movementPattern = detectMovementPattern(
        currentLocationRef.current,
        currentLocationRef.current // Use ref instead of state
      );
      const locationType = await detectLocationType(
        currentLocationRef.current.latitude,
        currentLocationRef.current.longitude
      );

      const input: RiskInput = {
        timeOfDay,
        locationType,
        movementPattern,
        incidentHistory,
      };

      const riskScore = calculateRiskScore(input);

      // Update state without triggering infinite loop
      setState(prev => ({
        ...prev,
        currentRisk: riskScore,
        lastUpdate: Date.now(),
        previousLocation: currentLocationRef.current,
      }));

      console.log(
        `[useRiskMonitoring] Risk: ${riskScore.level} (${riskScore.score.toFixed(2)})`
      );

      // Check auto-SOS using ref to avoid closure issues
      if (enableAutoSOS && !sosTriggeredRef.current && riskScore.score >= 75) {
        sosTriggeredRef.current = true;
        console.log('[useRiskMonitoring] 🚨 Auto-SOS triggered');

        try {
          await sosHandler.triggerSOS();
          setState(prev => ({ ...prev, hasTriggeredAutoSOS: true }));
        } catch (err) {
          console.error('[useRiskMonitoring] SOS trigger failed:', err);
          sosTriggeredRef.current = false;
        }
      }
    } catch (err) {
      console.error('[useRiskMonitoring] Risk calculation error:', err);
    }
  }, [enableAutoSOS, incidentHistory]);

  /**
   * Start risk monitoring - MEMOIZED to prevent closure issues
   */
  const startMonitoring = useCallback(async () => {
    // Prevent duplicate monitoring
    if (isMonitoringRef.current) {
      console.log('[useRiskMonitoring] Already monitoring');
      return;
    }

    isMonitoringRef.current = true;
    sosTriggeredRef.current = false;

    console.log('[useRiskMonitoring] Starting monitoring...');

    setState(prev => ({ ...prev, isMonitoring: true }));

    try {
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('[useRiskMonitoring] Location permission denied');
        isMonitoringRef.current = false;
        return;
      }

      // Get initial location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      currentLocationRef.current = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      console.log('[useRiskMonitoring] Initial location obtained');

      // Initial risk calculation
      await updateRiskScore();

      // Set up location tracking
      locationWatchRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 5000, distanceInterval: movementThresholdMeters },
        location => {
          currentLocationRef.current = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
        }
      );

      // Set up periodic risk updates with memoized function
      intervalRef.current = setInterval(() => {
        if (isMonitoringRef.current) {
          updateRiskScore();
        }
      }, updateIntervalMs);

      console.log('[useRiskMonitoring] ✅ Monitoring started');
    } catch (err) {
      console.error('[useRiskMonitoring] Start monitoring error:', err);
      isMonitoringRef.current = false;
      setState(prev => ({ ...prev, isMonitoring: false }));
    }
  }, [updateRiskScore, updateIntervalMs, movementThresholdMeters]);

  /**
   * Stop risk monitoring - MEMOIZED
   */
  const stopMonitoring = useCallback(() => {
    isMonitoringRef.current = false;

    if (locationWatchRef.current) {
      locationWatchRef.current.remove();
      locationWatchRef.current = null;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setState(prev => ({ ...prev, isMonitoring: false }));
    console.log('[useRiskMonitoring] ✅ Monitoring stopped');
  }, []);

  /**
   * Reset auto-SOS flag
   */
  const resetAutoSOSFlag = () => {
    setState(prev => ({ ...prev, hasTriggeredAutoSOS: false }));
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMonitoring();
    };
  }, []);

  return {
    // State
    currentRisk: state.currentRisk,
    isMonitoring: state.isMonitoring,
    lastUpdate: state.lastUpdate,
    hasTriggeredAutoSOS: state.hasTriggeredAutoSOS,

    // Controls
    startMonitoring,
    stopMonitoring,
    resetAutoSOSFlag,

    // Utilities
    manualUpdate: updateRiskScore,
  };
}
