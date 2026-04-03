/**
 * ML Risk Prediction UI Components
 * Display ML-based risk predictions with full features
 * Shows ML confidence, probabilities, and source indicator
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import GlassCard from './GlassCard';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import useMLRiskPrediction from '../hooks/useMLRiskPrediction';
import type { MLRiskInput } from '../services/mlApiService';

// ============ ML Risk Status Widget ============

export interface MLRiskStatusWidgetProps {
  showProbabilities?: boolean;
  showConfidence?: boolean;
  showError?: boolean;
  onRefresh?: () => void;
}

export function MLRiskStatusWidget({
  showProbabilities = true,
  showConfidence = true,
  showError = true,
  onRefresh,
}: MLRiskStatusWidgetProps) {
  const {
    currentPrediction,
    isLoading,
    error,
    apiConnected,
    manualUpdate,
  } = useMLRiskPrediction({
    apiBaseUrl: 'http://192.168.1.5:8000', // Change to your ML server IP
    enableAutoSOS: true,
    updateIntervalMs: 5000,
    autoInitialize: true,
  });

  if (!currentPrediction) {
    return (
      <GlassCard style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={[styles.loadingText, { color: COLORS.textSecondary }]}>Loading ML predictions...</Text>
        </View>
      </GlassCard>
    );
  }

  const getRiskEmoji = () => {
    switch (currentPrediction.riskLevel) {
      case 'HIGH':
        return '🔴';
      case 'MEDIUM':
        return '🟡';
      default:
        return '🟢';
    }
  };

  const getRiskColor = () => {
    switch (currentPrediction.riskLevel) {
      case 'HIGH':
        return '#FF6B6B';
      case 'MEDIUM':
        return '#FFD93D';
      default:
        return '#6BCB77';
    }
  };

  return (
    <GlassCard style={{
      ...styles.container,
      borderLeftColor: getRiskColor(),
      borderLeftWidth: 4,
    }}>
      {/* API Status */}
      {!apiConnected && (
        <Text style={styles.warningText}>⚠️ ML API offline - Using fallback</Text>
      )}

      {/* Risk Level Header */}
      <View style={styles.header}>
        <Text style={styles.emoji}>{getRiskEmoji()}</Text>
        <View style={styles.headerInfo}>
          <Text style={styles.riskLabel}>{currentPrediction.riskLevel}</Text>
          <Text style={styles.riskScore}>{currentPrediction.riskScore}/100</Text>
        </View>
      </View>

      {/* Confidence */}
      {showConfidence && (
        <View style={styles.confidenceContainer}>
          <Text style={styles.confidenceLabel}>
            ML Confidence: {(currentPrediction.confidence * 100).toFixed(1)}%
          </Text>
          <View style={styles.confidenceBar}>
            <View
              style={[
                styles.confidenceFill,
                { width: `${currentPrediction.confidence * 100}%` },
              ]}
            />
          </View>
        </View>
      )}

      {/* Recommendation */}
      <Text style={styles.message}>{currentPrediction.message}</Text>

      {/* Class Probabilities */}
      {showProbabilities && (
        <View style={styles.probabilitiesContainer}>
          <Text style={styles.probabilitiesTitle}>Prediction Breakdown:</Text>
          <View style={styles.probabilityRow}>
            <Text style={styles.probabilityLabel}>🟢 LOW:</Text>
            <View style={styles.probabilityBar}>
              <View
                style={[
                  styles.probabilityFill,
                  { width: `${currentPrediction.probability.LOW * 100}%`, backgroundColor: '#6BCB77' },
                ]}
              />
            </View>
            <Text style={styles.probabilityValue}>{(currentPrediction.probability.LOW * 100).toFixed(1)}%</Text>
          </View>
          <View style={styles.probabilityRow}>
            <Text style={styles.probabilityLabel}>🟡 MED:</Text>
            <View style={styles.probabilityBar}>
              <View
                style={[
                  styles.probabilityFill,
                  { width: `${currentPrediction.probability.MEDIUM * 100}%`, backgroundColor: '#FFD93D' },
                ]}
              />
            </View>
            <Text style={styles.probabilityValue}>{(currentPrediction.probability.MEDIUM * 100).toFixed(1)}%</Text>
          </View>
          <View style={styles.probabilityRow}>
            <Text style={styles.probabilityLabel}>🔴 HIGH:</Text>
            <View style={styles.probabilityBar}>
              <View
                style={[
                  styles.probabilityFill,
                  { width: `${currentPrediction.probability.HIGH * 100}%`, backgroundColor: '#FF6B6B' },
                ]}
              />
            </View>
            <Text style={styles.probabilityValue}>{(currentPrediction.probability.HIGH * 100).toFixed(1)}%</Text>
          </View>
        </View>
      )}

      {/* Error State */}
      {showError && error && (
        <Text style={styles.errorText}>❌ Error: {error}</Text>
      )}

      {/* Refresh Button */}
      {onRefresh && (
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={() => {
            onRefresh();
            manualUpdate();
          }}
          disabled={isLoading}
        >
          <Text style={styles.refreshButtonText}>
            {isLoading ? '⟳ Updating...' : '🔄 Refresh'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Loading Indicator */}
      {isLoading && (
        <View style={styles.miniLoader}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      )}
    </GlassCard>
  );
}

// ============ ML Dashboard (Full Featured) ============

export function MLRiskDashboard() {
  const {
    currentPrediction,
    isMonitoring,
    isLoading,
    error,
    apiConnected,
    startMonitoring,
    stopMonitoring,
  } = useMLRiskPrediction({
    apiBaseUrl: 'http://192.168.1.5:8000',
    enableAutoSOS: false,
    updateIntervalMs: 5000,
  });

  return (
    <View style={styles.dashboardContainer}>
      <Text style={styles.dashboardTitle}>🤖 ML Risk Dashboard</Text>

      {/* Status */}
      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Monitoring:</Text>
        <Text style={[styles.statusValue, { color: isMonitoring ? '#6BCB77' : '#FF6B6B' }]}>
          {isMonitoring ? '🟢 Active' : '🔴 Inactive'}
        </Text>
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>API:</Text>
        <Text style={[styles.statusValue, { color: apiConnected ? '#6BCB77' : '#FF6B6B' }]}>
          {apiConnected ? '🟢 Connected' : '🔴 Offline'}
        </Text>
      </View>

      {/* Prediction Card */}
      <MLRiskStatusWidget showProbabilities={true} />

      {/* Control Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, isMonitoring && styles.buttonDisabled]}
          onPress={startMonitoring}
          disabled={isMonitoring}
        >
          <Text style={styles.buttonText}>Start Monitoring</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonDanger, !isMonitoring && styles.buttonDisabled]}
          onPress={stopMonitoring}
          disabled={!isMonitoring}
        >
          <Text style={styles.buttonText}>Stop Monitoring</Text>
        </TouchableOpacity>
      </View>

      {/* Error Display */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorMessage}>{error}</Text>
        </View>
      )}
    </View>
  );
}

// ============ Single Prediction Component ============

export interface MLSinglePredictionProps {
  input: MLRiskInput;
  onPrediction?: (prediction: any) => void;
}

export function MLSinglePrediction({ input, onPrediction }: MLSinglePredictionProps) {
  const { getPrediction } = useMLRiskPrediction({
    apiBaseUrl: 'http://192.168.1.5:8000',
    autoInitialize: true,
  });

  const [prediction, setPrediction] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);

  const handlePredict = async () => {
    setLoading(true);
    const result = await getPrediction(input);
    if (result) {
      setPrediction(result);
      onPrediction?.(result);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    handlePredict();
  }, [input]);

  if (!prediction) {
    return <ActivityIndicator />;
  }

  return (
    <View style={styles.predictionContainer}>
      <Text style={styles.predictionEmoji}>
        {prediction.riskLevel === 'HIGH' ? '🔴' : prediction.riskLevel === 'MEDIUM' ? '🟡' : '🟢'}
      </Text>
      <Text style={styles.predictionLabel}>{prediction.riskLevel}</Text>
      <Text style={styles.predictionScore}>{prediction.riskScore}/100</Text>
    </View>
  );
}

// ============ Styles ============

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.md,
    padding: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  emoji: {
    fontSize: 36,
    marginRight: SPACING.md,
  },
  headerInfo: {
    flex: 1,
  },
  riskLabel: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  riskScore: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: SPACING.lg,
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    fontSize: 12,
  },
  message: {
    color: COLORS.textPrimary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  warningText: {
    color: COLORS.warning,
    fontSize: 12,
    marginBottom: SPACING.sm,
    fontWeight: '500',
  },
  confidenceContainer: {
    marginVertical: SPACING.md,
  },
  confidenceLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 6,
  },
  confidenceBar: {
    height: 6,
    backgroundColor: `${COLORS.primary}20`,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  probabilitiesContainer: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: `${COLORS.textPrimary}10`,
  },
  probabilitiesTitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  probabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  probabilityLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    width: 50,
  },
  probabilityBar: {
    flex: 1,
    height: 4,
    backgroundColor: `${COLORS.textPrimary}10`,
    borderRadius: RADIUS.sm,
    marginHorizontal: SPACING.sm,
    overflow: 'hidden',
  },
  probabilityFill: {
    height: '100%',
  },
  probabilityValue: {
    color: COLORS.textSecondary,
    fontSize: 11,
    width: 40,
    textAlign: 'right',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: SPACING.md,
  },
  refreshButton: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: `${COLORS.primary}20`,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  miniLoader: {
    position: 'absolute',
    bottom: SPACING.md,
    right: SPACING.md,
  },
  dashboardContainer: {
    padding: SPACING.md,
  },
  dashboardTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: SPACING.md,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: `${COLORS.textPrimary}10`,
  },
  statusLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  button: {
    flex: 1,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonDanger: {
    backgroundColor: COLORS.danger,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  errorContainer: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: `${COLORS.danger}20`,
    borderRadius: RADIUS.md,
    borderLeftColor: COLORS.danger,
    borderLeftWidth: 3,
  },
  errorTitle: {
    color: COLORS.danger,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  errorMessage: {
    color: COLORS.textPrimary,
    fontSize: 12,
    lineHeight: 18,
  },
  predictionContainer: {
    alignItems: 'center',
    padding: SPACING.md,
  },
  predictionEmoji: {
    fontSize: 44,
    marginBottom: SPACING.sm,
  },
  predictionLabel: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  predictionScore: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: SPACING.sm,
  },
});
