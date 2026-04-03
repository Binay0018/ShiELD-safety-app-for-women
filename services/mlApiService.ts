/**
 * ML API Service
 * Handles communication with the ML risk prediction backend
 * Encodes features and makes predictions
 */

import axios, { AxiosInstance } from 'axios';

// ============ Types ============

export interface MLRiskInput {
  timeOfDay: number;          // 0-23 (hour)
  locationType: string;       // 'crowded' | 'residential' | 'isolated' | 'unknown'
  movementPattern: string;    // 'stationary' | 'walking' | 'fast_movement' | 'irregular'
  incidentHistory: string;    // 'none' | 'low' | 'medium' | 'high'
  isAlone?: boolean;
  hasEmergencyContacts?: boolean;
}

export interface MLRiskPrediction {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  riskScore: number;          // 0-100
  probability: {
    LOW: number;
    MEDIUM: number;
    HIGH: number;
  };
  confidence: number;         // 0-1
  message: string;
}

export interface MLApiConfig {
  baseUrl: string;
  timeout?: number;
  retries?: number;
}

// ============ Feature Encoding ============

const LOCATION_TYPE_MAP = {
  'crowded': 0,
  'residential': 1,
  'isolated': 2,
  'unknown': 3,
};

const MOVEMENT_PATTERN_MAP = {
  'stationary': 0,
  'walking': 1,
  'fast_movement': 2,
  'irregular': 3,
};

const INCIDENT_HISTORY_MAP = {
  'none': 0,
  'low': 1,
  'medium': 2,
  'high': 3,
};

/**
 * Encode string features to numeric values for ML model
 */
function encodeFeatures(input: MLRiskInput) {
  return {
    time_of_day: input.timeOfDay,
    location_type: LOCATION_TYPE_MAP[input.locationType as keyof typeof LOCATION_TYPE_MAP] ?? 3,
    movement_pattern: MOVEMENT_PATTERN_MAP[input.movementPattern as keyof typeof MOVEMENT_PATTERN_MAP] ?? 0,
    incident_history: INCIDENT_HISTORY_MAP[input.incidentHistory as keyof typeof INCIDENT_HISTORY_MAP] ?? 0,
    is_alone: input.isAlone ? 1 : 0,
    has_emergency_contacts: input.hasEmergencyContacts ? 1 : 0,
  };
}

// ============ ML API Service ============

class MLApiService {
  private client: AxiosInstance;
  private baseUrl: string;
  private retries: number;

  constructor(config: MLApiConfig) {
    this.baseUrl = config.baseUrl;
    this.retries = config.retries ?? 3;

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: config.timeout ?? 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add retry logic
    this.client.interceptors.response.use(undefined, async (error) => {
      const config = error.config;

      if (!config || !config.retryCount) {
        config.retryCount = 0;
      }

      config.retryCount += 1;

      if (config.retryCount <= this.retries && error.response?.status >= 500) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * config.retryCount));
        return this.client(config);
      }

      return Promise.reject(error);
    });
  }

  /**
   * Check API health
   */
  async health(): Promise<{ status: string; model_loaded: boolean }> {
    try {
      const response = await this.client.get('/health');
      return response.data;
    } catch (error) {
      console.error('[MLApiService] Health check failed:', error);
      throw error;
    }
  }

  /**
   * Get model information
   */
  async getModelInfo() {
    try {
      const response = await this.client.get('/model-info');
      return response.data;
    } catch (error) {
      console.error('[MLApiService] Failed to get model info:', error);
      throw error;
    }
  }

  /**
   * Predict risk based on input features
   * Handles encoding of string features to numeric format
   */
  async predictRisk(input: MLRiskInput): Promise<MLRiskPrediction> {
    try {
      console.log('[MLApiService] Predicting risk for:', input);

      // Encode string features to numbers
      const encodedInput = encodeFeatures(input);

      // Make prediction request
      const response = await this.client.post<MLRiskPrediction>(
        '/predict',
        encodedInput
      );

      console.log('[MLApiService] Prediction received:', response.data);
      return response.data;
    } catch (error) {
      console.error('[MLApiService] Prediction failed:', error);
      throw error;
    }
  }

  /**
   * Batch predictions for multiple inputs
   */
  async predictRiskBatch(inputs: MLRiskInput[]): Promise<MLRiskPrediction[]> {
    try {
      const encodedInputs = inputs.map((input) => encodeFeatures(input));

      const response = await this.client.post<MLRiskPrediction[]>(
        '/predict-batch',
        encodedInputs
      );

      return response.data;
    } catch (error) {
      console.error('[MLApiService] Batch prediction failed:', error);
      throw error;
    }
  }

  /**
   * Test connection to API
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/');
      return response.status === 200;
    } catch (error) {
      console.error('[MLApiService] Connection test failed:', error);
      return false;
    }
  }

  /**
   * Get prediction with fallback to rule-based scoring if API fails
   * Useful for graceful degradation
   */
  async predictRiskWithFallback(
    input: MLRiskInput,
    fallbackFn?: () => MLRiskPrediction
  ): Promise<MLRiskPrediction & { source: 'ml' | 'fallback' }> {
    try {
      const prediction = await this.predictRisk(input);
      return { ...prediction, source: 'ml' };
    } catch (error) {
      console.warn('[MLApiService] Using fallback prediction:', error);

      if (fallbackFn) {
        const fallback = fallbackFn();
        return { ...fallback, source: 'fallback' };
      }

      throw error;
    }
  }
}

// ============ Singleton Instance ============

let mlApiInstance: MLApiService | null = null;

export function initMLApi(config: MLApiConfig): MLApiService {
  if (!mlApiInstance) {
    mlApiInstance = new MLApiService(config);
  }
  return mlApiInstance;
}

export function getMLApi(): MLApiService {
  if (!mlApiInstance) {
    throw new Error(
      'ML API not initialized. Call initMLApi() first.'
    );
  }
  return mlApiInstance;
}

export default MLApiService;
