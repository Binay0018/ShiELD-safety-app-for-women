/**
 * useMLRiskPrediction Hook
 * Real-time ML-based risk prediction with API integration
 * Integrates with location service and ML backend
 */

import { useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import type { MLRiskInput, MLRiskPrediction } from '../services/mlApiService';
import { getMLApi, initMLApi } from '../services/mlApiService';
import { sosHandler } from '../services/sosHandler';

// ============ Types ============

interface MLMonitoringState {
  currentPrediction: MLRiskPrediction | null;
  isMonitoring: boolean;
  isLoading: boolean;
  lastUpdate: number;
  hasTriggeredAutoSOS: boolean;
  error: string | null;
  apiConnected: boolean;
  previousLocation: { latitude: number; longitude: number } | null;
}

interface UseMLRiskPredictionOptions {
  apiBaseUrl?: string;
  enableAutoSOS?: boolean;
  updateIntervalMs?: number;
  movementThresholdMeters?: number;
  autoInitialize?: boolean;
}

// ============ Helper Functions ============

function getCurrentTimeOfDay(): number {
  return new Date().getHours();
}

function haversineDistance(
  loc1: { latitude: number; longitude: number },
  loc2: { latitude: number; longitude: number }
): number {
  const R = 6371000; // Earth's radius in meters
  const φ1 = (loc1.latitude * Math.PI) / 180;
  const φ2 = (loc2.latitude * Math.PI) / 180;
  const Δφ = ((loc2.latitude - loc1.latitude) * Math.PI) / 180;
  const Δλ = ((loc2.longitude - loc1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) *
      Math.cos(φ2) *
      Math.sin(Δλ / 2) *
      Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Detect movement pattern based on GPS points
 */
function detectMovementPattern(
  currentLoc: { latitude: number; longitude: number },
  prevLoc: { latitude: number; longitude: number } | null,
  movementThresholdMeters: number = 50
): 'stationary' | 'walking' | 'fast_movement' | 'irregular' {
  if (!prevLoc) return 'stationary';

  const distance = haversineDistance(prevLoc, currentLoc);

  if (distance < 5) return 'stationary';
  if (distance < movementThresholdMeters) return 'walking';
  if (distance > movementThresholdMeters * 2) return 'irregular';
  return 'fast_movement';
}

/**
 * Determine location type (requires actual reverse geocoding in production)
 */
function detectLocationType(): 'crowded' | 'residential' | 'isolated' | 'unknown' {
  // TODO: Integrate with reverse geocoding API (Google Maps, Mapbox, etc.)
  // For now, return unknown
  return 'unknown';
}

// ============ Hook ============

export function useMLRiskPrediction(
  options: UseMLRiskPredictionOptions = {}
) {
  const {
    apiBaseUrl = 'http://localhost:8000',
    enableAutoSOS = true,
    updateIntervalMs = 5000,
    movementThresholdMeters = 50,
    autoInitialize = true,
  } = options;

  const [state, setState] = useState<MLMonitoringState>({
    currentPrediction: null,
    isMonitoring: false,
    isLoading: false,
    lastUpdate: 0,
    hasTriggeredAutoSOS: false,
    error: null,
    apiConnected: false,
    previousLocation: null,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const locationWatchRef = useRef<Location.LocationSubscription | null>(null);
  const currentLocationRef = useRef<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const mlApiRef = useRef<ReturnType<typeof getMLApi> | null>(null);

  /**
   * Initialize ML API client
   */
  const initializeAPI = async () => {
    try {
      console.log('[useMLRiskPrediction] Initializing ML API...');

      // Initialize if not already done
      try {
        mlApiRef.current = getMLApi();
      } catch {
        mlApiRef.current = initMLApi({
          baseUrl: apiBaseUrl,
          timeout: 5000,
          retries: 2,
        });
      }

      // Test connection
      const connected = await mlApiRef.current.testConnection();
      setState((prev) => ({ ...prev, apiConnected: connected }));

      if (connected) {
        console.log('[useMLRiskPrediction] ✅ API connected');
      } else {
        console.warn('[useMLRiskPrediction] ⚠️ API not responding');
      }

      return connected;
    } catch (error) {
      const errorMsg = `API init failed: ${error}`;
      console.error('[useMLRiskPrediction]', errorMsg);
      setState((prev) => ({ ...prev, error: errorMsg, apiConnected: false }));
      return false;
    }
  };

  /**
   * Trigger auto-SOS on high risk
   */
  const checkAutoSOS = async (prediction: MLRiskPrediction) => {
    if (!enableAutoSOS || state.hasTriggeredAutoSOS) return;

    if (prediction.riskLevel === 'HIGH') {
      console.log(
        '[useMLRiskPrediction] 🚨 Auto-SOS triggered - HIGH RISK detected by ML model'
      );

      try {
        await sosHandler.triggerSOS();
        setState((prev) => ({ ...prev, hasTriggeredAutoSOS: true }));
      } catch (error) {
        console.error('[useMLRiskPrediction] Auto-SOS trigger failed:', error);
      }
    }
  };

  /**
   * Get current risk prediction from ML API
   */
  const updateMLPrediction = async () => {
    if (!currentLocationRef.current || !mlApiRef.current || !state.apiConnected) {
      return;
    }

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Prepare input features
      const input: MLRiskInput = {
        timeOfDay: getCurrentTimeOfDay(),
        locationType: detectLocationType(),
        movementPattern: detectMovementPattern(
          currentLocationRef.current,
          state.previousLocation,
          movementThresholdMeters
        ),
        incidentHistory: 'none', // TODO: Get from user profile
        isAlone: true, // TODO: Get from actual context
        hasEmergencyContacts: true,
      };

      // Get prediction from ML API
      const prediction = await mlApiRef.current.predictRisk(input);

      // Check for auto-SOS
      await checkAutoSOS(prediction);

      // Update state
      setState((prev) => ({
        ...prev,
        currentPrediction: prediction,
        lastUpdate: Date.now(),
        previousLocation: currentLocationRef.current,
        isLoading: false,
        error: null,
      }));

      console.log(
        `[useMLRiskPrediction] ML Prediction: ${prediction.riskLevel} (${prediction.riskScore}%) - Confidence: ${(prediction.confidence * 100).toFixed(1)}%`
      );
    } catch (error) {
      const errorMsg = `Prediction error: ${error}`;
      console.error('[useMLRiskPrediction]', errorMsg);
      setState((prev) => ({ ...prev, error: errorMsg, isLoading: false }));
    }
  };

  /**
   * Start monitoring with location tracking and periodic predictions
   */
  const startMonitoring = async () => {
    try {
      console.log('[useMLRiskPrediction] Starting ML risk monitoring...');
      setState((prev) => ({ ...prev, isMonitoring: true }));

      // Initialize API
      const connected = await initializeAPI();
      if (!connected) {
        console.warn('[useMLRiskPrediction] ⚠️ Continuing without API connection');
      }

      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission denied');
      }

      // Get initial location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      currentLocationRef.current = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      // Initial prediction
      await updateMLPrediction();

      // Set up location tracking
      locationWatchRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 1000 },
        (location) => {
          currentLocationRef.current = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
        }
      );

      // Set up periodic predictions
      intervalRef.current = setInterval(updateMLPrediction, updateIntervalMs);

      console.log('[useMLRiskPrediction] ✅ ML Monitoring started');
    } catch (error) {
      const errorMsg = `Failed to start monitoring: ${error}`;
      console.error('[useMLRiskPrediction]', errorMsg);
      setState((prev) => ({
        ...prev,
        isMonitoring: false,
        error: errorMsg,
      }));
    }
  };

  /**
   * Stop monitoring
   */
  const stopMonitoring = () => {
    if (locationWatchRef.current) {
      locationWatchRef.current.remove();
      locationWatchRef.current = null;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setState((prev) => ({ ...prev, isMonitoring: false }));
    console.log('[useMLRiskPrediction] ✅ ML Monitoring stopped');
  };

  /**
   * Get a single prediction without continuous monitoring
   */
  const getPrediction = async (input: MLRiskInput): Promise<MLRiskPrediction | null> => {
    try {
      if (!mlApiRef.current) {
        await initializeAPI();
      }

      if (!mlApiRef.current || !state.apiConnected) {
        console.warn('[useMLRiskPrediction] API not available for prediction');
        return null;
      }

      return await mlApiRef.current.predictRisk(input);
    } catch (error) {
      console.error('[useMLRiskPrediction] Single prediction failed:', error);
      return null;
    }
  };

  /**
   * Reset auto-SOS flag
   */
  const resetAutoSOSFlag = () => {
    setState((prev) => ({ ...prev, hasTriggeredAutoSOS: false }));
  };

  /**
   * Clear error state
   */
  const clearError = () => {
    setState((prev) => ({ ...prev, error: null }));
  };

  // Auto-initialize if enabled
  useEffect(() => {
    if (autoInitialize) {
      initializeAPI();
    }
  }, [autoInitialize]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMonitoring();
    };
  }, []);

  return {
    // State
    currentPrediction: state.currentPrediction,
    isMonitoring: state.isMonitoring,
    isLoading: state.isLoading,
    lastUpdate: state.lastUpdate,
    hasTriggeredAutoSOS: state.hasTriggeredAutoSOS,
    error: state.error,
    apiConnected: state.apiConnected,

    // Controls
    startMonitoring,
    stopMonitoring,
    resetAutoSOSFlag,
    clearError,
    getPrediction,

    // Utilities
    manualUpdate: updateMLPrediction,
  };
}

export default useMLRiskPrediction;
