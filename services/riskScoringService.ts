/**
 * SAFETY RISK SCORING SYSTEM
 * Predicts real-time safety risk based on location, time, movement, and history
 */

/**
 * INPUT TYPES
 */
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';
export type LocationType = 'crowded' | 'residential' | 'isolated' | 'unknown';
export type MovementPattern = 'stationary' | 'walking' | 'fast_movement' | 'irregular';
export type IncidentHistory = 'none' | 'low' | 'medium' | 'high';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

/**
 * RISK SCORE INPUT
 */
export interface RiskInput {
  timeOfDay: TimeOfDay;
  locationType: LocationType;
  movementPattern: MovementPattern;
  incidentHistory: IncidentHistory;
  additionalFactors?: {
    isPhoneCharging?: boolean;
    isBatteryLow?: boolean;
    isLocationSharingActive?: boolean;
    proximityToContacts?: number; // distance in km
  };
}

/**
 * RISK SCORE OUTPUT
 */
export interface RiskScore {
  score: number; // 0-100
  level: RiskLevel;
  breakdown: {
    timeScore: number;
    locationScore: number;
    movementScore: number;
    historyScore: number;
    additionalScore: number;
  };
  factors: string[];
  recommendation: string;
}

/**
 * RISK THRESHOLDS
 */
const RISK_THRESHOLDS = {
  LOW: { min: 0, max: 35 },
  MEDIUM: { min: 36, max: 65 },
  HIGH: { min: 66, max: 100 },
};

/**
 * SCORING WEIGHTS
 */
const WEIGHTS = {
  time: 0.2,
  location: 0.35,
  movement: 0.25,
  history: 0.15,
  additional: 0.05,
};

/**
 * Get current time of day
 */
export function getCurrentTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

/**
 * Calculate time-based risk (0-100)
 * Night > Evening > Afternoon > Morning
 */
function calculateTimeScore(timeOfDay: TimeOfDay): number {
  const scores: Record<TimeOfDay, number> = {
    morning: 15,
    afternoon: 20,
    evening: 45,
    night: 70,
  };
  return scores[timeOfDay];
}

/**
 * Calculate location-based risk (0-100)
 * Isolated > Crowded > Residential > Unknown
 */
function calculateLocationScore(locationType: LocationType): number {
  const scores: Record<LocationType, number> = {
    isolated: 75,      // Most dangerous - alone in isolated area
    crowded: 25,       // Safest - in crowd of people
    residential: 40,   // Medium - in residential area
    unknown: 55,       // Uncertain - unmarked area
  };
  return scores[locationType];
}

/**
 * Calculate movement-based risk (0-100)
 * Irregular > Fast Movement > Walking > Stationary
 */
function calculateMovementScore(movementPattern: MovementPattern): number {
  const scores: Record<MovementPattern, number> = {
    stationary: 20,       // Lower risk when stationary
    walking: 35,          // Normal movement
    fast_movement: 55,    // Unusual/suspicious
    irregular: 70,        // Erratic/dangerous pattern
  };
  return scores[movementPattern];
}

/**
 * Calculate history-based risk (0-100)
 * High history > Medium history > Low history > None
 */
function calculateHistoryScore(incidentHistory: IncidentHistory): number {
  const scores: Record<IncidentHistory, number> = {
    none: 5,
    low: 25,
    medium: 50,
    high: 80,
  };
  return scores[incidentHistory];
}

/**
 * Calculate additional factors risk (0-100)
 */
function calculateAdditionalScore(factors?: RiskInput['additionalFactors']): number {
  if (!factors) return 0;

  let score = 0;

  // Battery risk
  if (factors.isBatteryLow) score += 25; // Can't call for help
  if (factors.isPhoneCharging) score -= 15; // Safer at home

  // Location sharing
  if (!factors.isLocationSharingActive) score += 20; // No one knows where you are

  // Proximity to contacts
  if (factors.proximityToContacts !== undefined) {
    if (factors.proximityToContacts > 5) score += 30; // Far from help
    else if (factors.proximityToContacts < 1) score -= 20; // Very close to help
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Generate risk factors explanation
 */
function generateRiskFactors(input: RiskInput, scores: Record<string, number>): string[] {
  const factors: string[] = [];

  // Time factors
  if (input.timeOfDay === 'night') factors.push('⏰ Late night - higher risk');
  if (input.timeOfDay === 'evening') factors.push('🌆 Evening - elevated risk');

  // Location factors
  if (input.locationType === 'isolated') factors.push('📍 Isolated location - critical risk');
  if (input.locationType === 'unknown') factors.push('❓ Unknown area - uncertain risk');
  if (input.locationType === 'crowded') factors.push('👥 Crowded area - safer');

  // Movement factors
  if (input.movementPattern === 'irregular') factors.push('🚨 Irregular movement detected');
  if (input.movementPattern === 'fast_movement') factors.push('⚡ Unusual fast movement');

  // History factors
  if (input.incidentHistory === 'high') factors.push('⚠️ High incident history in area');
  if (input.incidentHistory === 'medium') factors.push('⚠️ Medium incident history');

  // Additional factors
  if (input.additionalFactors?.isBatteryLow) factors.push('🔋 Low battery - emergency communication at risk');
  if (!input.additionalFactors?.isLocationSharingActive) factors.push('📴 Location sharing disabled');
  if (input.additionalFactors?.proximityToContacts && input.additionalFactors.proximityToContacts > 5) {
    factors.push(`📏 Far from contacts (${input.additionalFactors.proximityToContacts}km)`);
  }

  return factors;
}

/**
 * Generate safety recommendation
 */
function generateRecommendation(level: RiskLevel, factors: string[]): string {
  const recommendations: Record<RiskLevel, string> = {
    LOW: '✅ You are in a safe situation. Stay alert and maintain awareness.',
    MEDIUM: '⚠️ Exercise caution. Keep location sharing active, inform contacts of your whereabouts.',
    HIGH: '🚨 HIGH RISK DETECTED. Activate emergency mode. Ready to send SOS alert.',
  };
  return recommendations[level];
}

/**
 * MAIN FUNCTION: Calculate Risk Score with detailed logging
 */
export function calculateRiskScore(input: RiskInput): RiskScore {
  console.log('[ML] 🧠 Calculating risk score...');
  console.log('[ML] INPUT:', {
    timeOfDay: input.timeOfDay,
    locationType: input.locationType,
    movementPattern: input.movementPattern,
    incidentHistory: input.incidentHistory,
  });

  // Calculate individual scores (0-100)
  const timeScore = calculateTimeScore(input.timeOfDay);
  const locationScore = calculateLocationScore(input.locationType);
  const movementScore = calculateMovementScore(input.movementPattern);
  const historyScore = calculateHistoryScore(input.incidentHistory);
  const additionalScore = calculateAdditionalScore(input.additionalFactors);

  console.log('[ML] COMPONENT SCORES:', {
    timeScore,
    locationScore,
    movementScore,
    historyScore,
    additionalScore,
  });

  // Weighted average
  const finalScore = Math.round(
    timeScore * WEIGHTS.time +
    locationScore * WEIGHTS.location +
    movementScore * WEIGHTS.movement +
    historyScore * WEIGHTS.history +
    additionalScore * WEIGHTS.additional
  );

  console.log('[ML] WEIGHTED CALCULATION:', {
    'time (20%)': timeScore * WEIGHTS.time,
    'location (35%)': locationScore * WEIGHTS.location,
    'movement (25%)': movementScore * WEIGHTS.movement,
    'history (15%)': historyScore * WEIGHTS.history,
    'additional (5%)': additionalScore * WEIGHTS.additional,
    'FINAL SCORE': finalScore,
  });

  // Determine risk level
  const level = getRiskLevel(finalScore);

  console.log('[ML] 🎯 RISK LEVEL:', level);

  // Generate factors and recommendation
  const factors = generateRiskFactors(input, {
    time: timeScore,
    location: locationScore,
    movement: movementScore,
    history: historyScore,
    additional: additionalScore,
  });

  const recommendation = generateRecommendation(level, factors);

  console.log('[ML] 📋 FACTORS:', factors);
  console.log('[ML] 💡 RECOMMENDATION:', recommendation);

  return {
    score: finalScore,
    level,
    breakdown: {
      timeScore,
      locationScore,
      movementScore,
      historyScore,
      additionalScore,
    },
    factors,
    recommendation,
  };
}

/**
 * Convert score to risk level
 */
export function getRiskLevel(score: number): RiskLevel {
  if (score <= RISK_THRESHOLDS.LOW.max) return 'LOW';
  if (score <= RISK_THRESHOLDS.MEDIUM.max) return 'MEDIUM';
  return 'HIGH';
}

/**
 * Get risk level color and emoji
 */
export function getRiskLevelDisplay(level: RiskLevel): {
  color: string;
  emoji: string;
  label: string;
} {
  const display: Record<RiskLevel, { color: string; emoji: string; label: string }> = {
    LOW: { color: '#22C55E', emoji: '🟢', label: 'Safe' },
    MEDIUM: { color: '#EAB308', emoji: '🟡', label: 'Caution' },
    HIGH: { color: '#E53E3E', emoji: '🔴', label: 'Danger' },
  };
  return display[level];
}

/**
 * EXAMPLE USAGE
 */
export function exampleUsage(): void {
  console.log('=== RISK SCORING SYSTEM EXAMPLES ===\n');

  // Example 1: Safe scenario
  const safeScenario: RiskInput = {
    timeOfDay: 'morning',
    locationType: 'crowded',
    movementPattern: 'walking',
    incidentHistory: 'none',
    additionalFactors: {
      isPhoneCharging: false,
      isBatteryLow: false,
      isLocationSharingActive: true,
      proximityToContacts: 2,
    },
  };

  const safeResult = calculateRiskScore(safeScenario);
  console.log('✅ Safe Scenario:');
  console.log(`Score: ${safeResult.score} | Level: ${safeResult.level}`);
  console.log(`Recommendation: ${safeResult.recommendation}\n`);

  // Example 2: Medium risk scenario
  const mediumScenario: RiskInput = {
    timeOfDay: 'evening',
    locationType: 'residential',
    movementPattern: 'walking',
    incidentHistory: 'low',
    additionalFactors: {
      isLocationSharingActive: true,
      proximityToContacts: 3,
    },
  };

  const mediumResult = calculateRiskScore(mediumScenario);
  console.log('⚠️ Medium Risk Scenario:');
  console.log(`Score: ${mediumResult.score} | Level: ${mediumResult.level}`);
  console.log(`Recommendation: ${mediumResult.recommendation}\n`);

  // Example 3: High risk scenario
  const highScenario: RiskInput = {
    timeOfDay: 'night',
    locationType: 'isolated',
    movementPattern: 'irregular',
    incidentHistory: 'high',
    additionalFactors: {
      isBatteryLow: true,
      isLocationSharingActive: false,
      proximityToContacts: 8,
    },
  };

  const highResult = calculateRiskScore(highScenario);
  console.log('🚨 High Risk Scenario:');
  console.log(`Score: ${highResult.score} | Level: ${highResult.level}`);
  console.log(`Recommendation: ${highResult.recommendation}`);
  console.log(`Factors: ${highResult.factors.join(', ')}\n`);
}
