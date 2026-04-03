/**
 * Risk Scoring System - Integration Examples
 * Shows how to integrate real-time risk monitoring with SOS
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRiskMonitoring } from './hooks/useRiskMonitoring';
import { calculateRiskScore, getRiskLevelDisplay } from './services/riskScoringService';
import type { RiskInput } from './services/riskScoringService';

/**
 * EXAMPLE 1: Simple Risk Display Component
 * Shows current risk level and updates in real-time
 */
export const RiskDisplayWidget = () => {
  const { currentRisk, isMonitoring, startMonitoring, stopMonitoring } = useRiskMonitoring({
    enableAutoSOS: true,
    updateIntervalMs: 5000,
    incidentHistory: 'none',
  });

  if (!currentRisk) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Loading risk assessment...</Text>
      </View>
    );
  }

  const display = getRiskLevelDisplay(currentRisk.level);

  return (
    <View style={[styles.container, { borderColor: display.color }]}>
      <Text style={styles.emoji}>{display.emoji}</Text>
      <Text style={styles.title}>{display.label}</Text>
      <Text style={styles.score}>Risk Score: {currentRisk.score}/100</Text>
      <Text style={styles.recommendation}>{currentRisk.recommendation}</Text>

      <View style={styles.factors}>
        {currentRisk.factors.map((factor: string, idx: number) => (
          <Text key={idx} style={styles.factor}>
            • {factor}
          </Text>
        ))}
      </View>
    </View>
  );
};

/**
 * EXAMPLE 2: Full Risk Dashboard Screen
 * Comprehensive view with detailed breakdown and controls
 */
export const RiskDashboard = () => {
  const {
    currentRisk,
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    hasTriggeredAutoSOS,
    resetAutoSOSFlag,
    manualUpdate,
  } = useRiskMonitoring({
    enableAutoSOS: true,
    incidentHistory: 'low',
  });

  return (
    <View style={styles.dashboard}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Safety Risk Status</Text>
        <Text style={styles.monitoringStatus}>
          {isMonitoring ? '🟢 Live' : '⏸️ Paused'}
        </Text>
      </View>

      {/* Risk Card */}
      {currentRisk && (
        <View
          style={[
            styles.card,
            {
              borderLeftColor: currentRisk.level === 'HIGH' ? '#EF4444' :
                             currentRisk.level === 'MEDIUM' ? '#F59E0B' : '#10B981',
            },
          ]}
        >
          <Text style={styles.riskLabel}>{currentRisk.level}</Text>
          <Text style={styles.riskScore}>{currentRisk.score}</Text>
          <View style={styles.scoreBreakdown}>
            <ScoreBreakdownItem label="Time" value={currentRisk.breakdown.timeScore} />
            <ScoreBreakdownItem label="Location" value={currentRisk.breakdown.locationScore} />
            <ScoreBreakdownItem label="Movement" value={currentRisk.breakdown.movementScore} />
            <ScoreBreakdownItem label="History" value={currentRisk.breakdown.historyScore} />
          </View>
        </View>
      )}

      {/* Auto-SOS Status */}
      {hasTriggeredAutoSOS && (
        <View style={styles.sosAlert}>
          <Text style={styles.sosText}>🚨 Auto-SOS Activated</Text>
          <Text style={styles.sosSubtext}>Emergency contacts notified</Text>
        </View>
      )}

      {/* Control Buttons */}
      <View style={styles.controls}>
        <Button
          title={isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          onPress={isMonitoring ? stopMonitoring : startMonitoring}
          color={isMonitoring ? '#EF4444' : '#10B981'}
        />
        <Button title="Manual Update" onPress={manualUpdate} color="#3B82F6" />
        {hasTriggeredAutoSOS && (
          <Button title="Reset SOS" onPress={resetAutoSOSFlag} color="#F59E0B" />
        )}
      </View>
    </View>
  );
};

/**
 * EXAMPLE 3: Minimal Header Widget
 * For embedding in home screen or main view
 */
export const RiskStatusHeader = () => {
  const { currentRisk } = useRiskMonitoring();

  if (!currentRisk) return null;

  const display = getRiskLevelDisplay(currentRisk.level);

  return (
    <View style={[styles.header, { backgroundColor: display.color }]}>
      <Text style={styles.headerEmoji}>{display.emoji}</Text>
      <View>
        <Text style={styles.headerRiskLevel}>{display.label}</Text>
        <Text style={styles.headerRiskScore}>Score: {currentRisk.score}/100</Text>
      </View>
    </View>
  );
};

/**
 * EXAMPLE 4: Manual Risk Calculation
 * Direct usage without hooks - for custom scenarios
 */
export const calculateCustomRisk = (scenario: RiskInput) => {
  const result = calculateRiskScore(scenario);

  console.log('=== Custom Risk Calculation ===');
  console.log(`Level: ${result.level} ${getRiskLevelDisplay(result.level).emoji}`);
  console.log(`Score: ${result.score}/100`);
  console.log(`Time: ${scenario.timeOfDay}`);
  console.log(`Location: ${scenario.locationType}`);
  console.log(`Movement: ${scenario.movementPattern}`);
  console.log(`History: ${scenario.incidentHistory}`);
  console.log('Factors:');
  result.factors.forEach((f: string) => console.log(`  ${f}`));
  console.log(`Recommendation: ${result.recommendation}`);

  return result;
};

/**
 * EXAMPLE 5: Scenario Testing
 * Pre-built scenarios for testing
 */
export const riskScenarios = {
  safe: {
    timeOfDay: 'morning' as const,
    locationType: 'crowded' as const,
    movementPattern: 'stationary' as const,
    incidentHistory: 'none' as const,
  },

  moderate: {
    timeOfDay: 'evening' as const,
    locationType: 'residential' as const,
    movementPattern: 'walking' as const,
    incidentHistory: 'low' as const,
  },

  danger: {
    timeOfDay: 'night' as const,
    locationType: 'isolated' as const,
    movementPattern: 'irregular' as const,
    incidentHistory: 'high' as const,
  },
};

/**
 * Helper component to display score breakdown
 */
const ScoreBreakdownItem = ({ label, value }: { label: string; value: number }) => (
  <View style={styles.scoreItem}>
    <Text style={styles.scoreItemLabel}>{label}</Text>
    <Text style={styles.scoreItemValue}>{value}</Text>
  </View>
);

/**
 * Simple button component (if not using react-native-paper)
 */
const Button = ({
  title,
  onPress,
  color,
}: {
  title: string;
  onPress: () => void;
  color: string;
}) => (
  <View
    style={[
      styles.button,
      { backgroundColor: color },
    ]}
  >
    <Text style={styles.buttonText} onPress={onPress}>
      {title}
    </Text>
  </View>
);

// Styles
const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 2,
    borderColor: '#D1D5DB',
  },
  text: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  emoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  score: {
    fontSize: 16,
    textAlign: 'center',
    color: '#374151',
    marginBottom: 8,
  },
  recommendation: {
    fontSize: 14,
    textAlign: 'center',
    color: '#6B7280',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  factors: {
    gap: 4,
  },
  factor: {
    fontSize: 13,
    color: '#4B5563',
    marginBottom: 4,
  },
  dashboard: {
    padding: 16,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F0F9FF',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerEmoji: {
    fontSize: 28,
  },
  headerRiskLevel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerRiskScore: {
    fontSize: 12,
    color: '#6B7280',
  },
  monitoringStatus: {
    marginLeft: 'auto',
    fontSize: 12,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderLeftWidth: 4,
  },
  riskLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  riskScore: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  scoreBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreItemLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  scoreItemValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  sosAlert: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  sosText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#DC2626',
  },
  sosSubtext: {
    fontSize: 12,
    color: '#991B1B',
    marginTop: 4,
  },
  controls: {
    gap: 8,
  },
  button: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
