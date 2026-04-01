import { useEffect, useState, useRef } from 'react';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import { Platform, PermissionsAndroid } from 'react-native';

const KEYWORDS = ['help me', 'emergency'];

export function useVoiceEmergencyTrigger(onDetect: () => void) {
  const [isListening, setIsListening] = useState(false);
  const restartTimeout = useRef<NodeJS.Timeout | null>(null);
  const [voiceAvailable, setVoiceAvailable] = useState(false);

  useEffect(() => {
    let mounted = true;

    if (Platform.OS === 'web') {
      console.log('🎙️ Voice trigger: Web platform detected, skipping');
      return;
    }

    const requestPermissions = async () => {
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
          );
          const hasPermission = granted === PermissionsAndroid.RESULTS.GRANTED;
          console.log(`🎙️ Android mic permission: ${hasPermission ? 'GRANTED' : 'DENIED'}`);
          return hasPermission;
        } catch (error) {
          console.error('🎙️ Permission request error:', error);
          return false;
        }
      }
      return true;
    };

    const restartListening = async () => {
      if (!mounted) return;
      try {
        await Voice.stop();
        if (restartTimeout.current) clearTimeout(restartTimeout.current);
        restartTimeout.current = setTimeout(async () => {
          if (mounted) {
            try { 
              await Voice.start('en-US');
              if (mounted) setIsListening(true);
            } catch (error) {
              console.warn('🎙️ Failed to restart voice listening:', error);
            }
          }
        }, 500);
      } catch (error) {
        console.warn('🎙️ Error stopping voice:', error);
      }
    };

    const start = async () => {
      try {
        // Check native module availability first BEFORE assigning any handlers
        console.log('🎙️ Checking Voice module availability...');
        const isAvailable = await Voice.isAvailable();
        
        if (!isAvailable) {
          console.warn('🎙️ Voice module not available (expected in Expo Go). Voice trigger disabled.');
          setVoiceAvailable(false);
          return;
        }

        console.log('🎙️ Voice module is available!');
        setVoiceAvailable(true);

        // Only assign handlers once we KNOW the native module is available
        Voice.onSpeechResults = (e: SpeechResultsEvent) => {
          const phrases = (e.value as string[]) || [];
          console.log('🎙️ Detected phrases:', phrases);
          const triggered = phrases.some((phrase: string) =>
            KEYWORDS.some((kw) => phrase.toLowerCase().includes(kw))
          );
          if (triggered) {
            console.log('🎙️ Emergency keyword detected! Triggering SOS...');
            onDetect();
            restartListening();
          }
        };

        Voice.onSpeechEnd = () => {
          console.log('🎙️ Speech ended, restarting...');
          restartListening();
        };

        Voice.onSpeechError = (e: SpeechErrorEvent) => {
          console.warn('🎙️ Speech error:', e.error);
          restartListening();
        };

        const hasPerms = await requestPermissions();
        if (!hasPerms) {
          console.warn('🎙️ Microphone permissions not granted');
          return;
        }

        try {
          console.log('🎙️ Starting voice recognition...');
          await Voice.start('en-US');
          if (mounted) {
            setIsListening(true);
            console.log('🎙️ Voice listening activated');
          }
        } catch (error) {
          console.error('🎙️ Failed to start voice recognition:', error);
        }
      } catch (error) {
        console.error('🎙️ Voice initialization failed:', error);
        setVoiceAvailable(false);
      }
    };

    start();

    return () => {
      mounted = false;
      if (restartTimeout.current) clearTimeout(restartTimeout.current);
      
      // Prevent "Uncaught (in promise) TypeError: Cannot set property 'onSpeechStart' of null"
      // by thoroughly catching the destroy promise and skipping if in Expo Go
      if (Platform.OS !== 'web') {
        try {
          Voice.isAvailable()
            .then((avail) => {
              if (avail) {
                Voice.destroy()
                  .then(() => {
                    try { Voice.removeAllListeners(); } catch { /* ignore */ }
                  })
                  .catch(() => {});
              }
            })
            .catch(() => {});
        } catch { /* ignore */ }
      }
    };
  }, [onDetect]);

  return isListening;
}
