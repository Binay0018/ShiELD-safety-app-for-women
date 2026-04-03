import { StyleSheet, Text, View, ScrollView, Dimensions } from 'react-native';
import { useState, useCallback } from 'react';
import { VideoRecorderWidget } from '../components/VideoRecorderWidget';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

interface VideoEvidence {
  id: string;
  uri: string;
  timestamp: number;
  duration: string;
}

/**
 * EXAMPLE: Evidence Screen with Video Recording
 * 
 * This shows how to integrate the VideoRecorderWidget into your Evidence screen.
 * 
 * The example includes:
 * - Video recording with the widget
 * - Displaying saved videos
 * - Handling errors
 * - Adding to evidence list
 */

export function EvidenceScreenWithVideoExample() {
  const [videoEvidence, setVideoEvidence] = useState<VideoEvidence[]>([]);
  const [recordingError, setRecordingError] = useState<string | null>(null);

  // Handle video saved
  const handleVideoSaved = useCallback((uri: string) => {
    console.log('✅ Video saved at:', uri);
    
    // Create evidence entry
    const newEvidence: VideoEvidence = {
      id: `video_${Date.now()}`,
      uri: uri,
      timestamp: Date.now(),
      duration: 'Recorded video', // You can parse actual duration if needed
    };

    // Add to list
    setVideoEvidence((prev) => [newEvidence, ...prev]);
    setRecordingError(null);
  }, []);

  // Handle recording error
  const handleRecordingError = useCallback((error: string) => {
    console.error('❌ Recording error:', error);
    setRecordingError(error);
  }, []);

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>📹 Evidence & Video</Text>
        <Text style={styles.subtitle}>Record and save evidence videos</Text>
      </View>

      {/* Recording Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎥 Record New Video</Text>
        
        <VideoRecorderWidget
          onVideoSaved={handleVideoSaved}
          onError={handleRecordingError}
          maxDurationSeconds={120} // 2 minutes max
          showPreview={true}
        />
      </View>

      {/* Error Display */}
      {recordingError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>⚠️ {recordingError}</Text>
        </View>
      )}

      {/* Saved Videos Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          📂 Saved Videos ({videoEvidence.length})
        </Text>

        {videoEvidence.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No videos recorded yet</Text>
            <Text style={styles.emptySubtext}>
              Use the recorder above to capture evidence
            </Text>
          </View>
        ) : (
          videoEvidence.map((video) => (
            <View key={video.id} style={styles.videoCard}>
              <View style={styles.videoCardContent}>
                <Text style={styles.videoTitle}>🎬 {video.id}</Text>
                <Text style={styles.videoPath}>{video.uri}</Text>
                <Text style={styles.videoTime}>
                  {new Date(video.timestamp).toLocaleString()}
                </Text>
              </View>
              <View style={styles.videoActions}>
                <Text style={styles.actionButton}>📤 Share</Text>
                <Text style={styles.actionButton}>🗑️ Delete</Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: SPACING.md,
  },
  header: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  errorBanner: {
    backgroundColor: `${COLORS.danger}20`,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  videoCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.bgCardBorder,
  },
  videoCardContent: {
    marginBottom: SPACING.md,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  videoPath: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    fontFamily: 'monospace',
  },
  videoTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  videoActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  actionButton: {
    flex: 1,
    textAlign: 'center',
    paddingVertical: SPACING.sm,
    backgroundColor: `${COLORS.primary}20`,
    color: COLORS.primary,
    borderRadius: RADIUS.md,
    fontWeight: '500',
    fontSize: 12,
  },
});
