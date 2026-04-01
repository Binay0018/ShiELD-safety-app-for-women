# SOS Safety Feature - Quick Reference Guide

## 🚀 Quick Start

### For Users:

1. **Tap SOS Button**: Red button in center → Single tap triggers emergency
2. **Or Shake Device**: Shake 3 times in 2.5 seconds → Automatic SOS
3. **Grant Permissions**: When asked, allow microphone/location access
4. **Recording Active**: See "🔴 RECORDING" status
5. **Stop When Safe**: Tap "Stop Recording" in modal when safe

### For Developers:

#### Import Services:

```typescript
import { sosHandler } from "../services/sosHandler";
import { mediaRecordingService } from "../services/mediaRecordingService";
import { permissionsHandler } from "../services/permissionsHandler";
```

#### Import Hooks:

```typescript
import { useMultiShakeDetection } from "../hooks/useMultiShakeDetection";
```

---

## 📁 File Locations

```
NEW FILES CREATED:
├── hooks/useMultiShakeDetection.ts      (3-shake detection)
├── services/permissionsHandler.ts       (Permission management)
├── services/mediaRecordingService.ts    (Audio recording)
├── services/sosHandler.ts               (SOS coordination)
├── SOS_FEATURE_DOCUMENTATION.md         (Full documentation)
└── SOS_QUICK_REFERENCE.md               (This file)

MODIFIED FILES:
├── components/SOSButton.tsx             (Single-tap instead of long-press)
└── screens/HomeScreen.tsx               (Integrated new SOS system)

REMOVED/DEPRECATED:
└── Voice trigger (useVoiceTrigger.ts)   (Unavailable in Expo Go)
```

---

## ⚙️ Configuration

### Multi-Shake Detection Settings:

```typescript
{
  shakeCount: 3,          // Shakes required
  timeWindow: 2500,       // Milliseconds (2.5 seconds)
  threshold: 1.5,         // G-force acceleration
  updateInterval: 100,    // Accelerometer update rate (ms)
  enableHaptics: true     // Vibration feedback
}
```

### SOS Handler Settings:

```typescript
{
  SOS_COOLDOWN_MS: 5000; // 5 seconds between triggers
}
```

### Audio Recording:

```typescript
Audio.RecordingOptionsPresets.HIGH_QUALITY
  ├─ Sample Rate: 44100 Hz
  ├─ Quality: High
  └─ Format: .m4a (AAC)
```

---

## 🎯 Usage Examples

### Example 1: Basic SOS Button Usage

```typescript
import SOSButton from '../components/SOSButton';
import { sosHandler } from '../services/sosHandler';
import { mediaRecordingService } from '../services/mediaRecordingService';

export default function MyScreen() {
  const handleTrigger = async () => {
    const response = await sosHandler.triggerSOS();
    if (response.success) {
      console.log('SOS started');
    }
  };

  const handleStop = async () => {
    const uri = await sosHandler.stopEmergencyRecording();
    if (uri) {
      console.log('Recording saved:', uri);
    }
  };

  return (
    <SOSButton
      onTrigger={handleTrigger}
      onStop={handleStop}
    />
  );
}
```

### Example 2: Multi-Shake Detection Only

```typescript
import { useMultiShakeDetection } from '../hooks/useMultiShakeDetection';

export default function ShakeScreen() {
  const handleShake = () => {
    console.log('3 shakes detected!');
    // Trigger emergency action
  };

  const { detectedShakes, totalRequired } = useMultiShakeDetection({
    onMultiShake: handleShake,
    shakeCount: 3,
    timeWindow: 2500,
  });

  return (
    <Text>Shakes: {detectedShakes}/{totalRequired}</Text>
  );
}
```

### Example 3: Manual Permission Control

```typescript
import { permissionsHandler } from '../services/permissionsHandler';

export default function PermissionDebug() {
  const checkStatus = async () => {
    const status = await permissionsHandler.checkPermissionStatus();
    console.log('Permissions:', status);
  };

  const requestAll = async () => {
    const perms = await permissionsHandler.requestAllEmergencyPermissions();
    console.log('Requested:', perms);
  };

  return (
    <>
      <Button title="Check Status" onPress={checkStatus} />
      <Button title="Request All" onPress={requestAll} />
    </>
  );
}
```

### Example 4: Recording Control

```typescript
import { mediaRecordingService } from '../services/mediaRecordingService';

export default function RecordingScreen() {
  const startRecord = async () => {
    const uri = await mediaRecordingService.startAudioRecording();
    console.log('Recording at:', uri);
  };

  const stopRecord = async () => {
    const uri = await mediaRecordingService.stopAudioRecording();
    const duration = mediaRecordingService.getRecordingDuration();
    console.log('Recorded for:', duration, 'seconds');
  };

  return (
    <>
      <Button title="Start" onPress={startRecord} />
      <Button title="Stop" onPress={stopRecord} />
    </>
  );
}
```

---

## 🐛 Debugging

### Enable Verbose Logging:

All services already include detailed console logs. Watch for:

```
📱 Multi-shake detection initialized
🔀 Shake detected! (1/3) Magnitude: X.XXg
🔀 Shake detected! (2/3) Magnitude: X.XXg
🔀 Shake detected! (3/3) Magnitude: X.XXg
🚨 MULTI-SHAKE DETECTED! Triggering SOS...
🚨 SOS TRIGGERED!
📋 Requesting all emergency permissions...
📹 Requesting camera permission...
🎤 Requesting microphone permission...
📍 Requesting location permission...
📍 Capturing emergency location...
✅ Location captured: 40.7128, -74.0060
🎙️ Starting audio recording...
✅ Audio recording started
```

### Test Multi-Shake:

1. Run: `expo start -c`
2. Include console logs in watch: `Press `j` to debug`
3. Shake device rapidly 3 times
4. Watch console for progression: 1/3 → 2/3 → 3/3

### Test SOS Button:

1. Run: `expo start -c`
2. Tap red "🚨 SOS" button
3. Grant permissions when prompted
4. Verify modal shows "🔴 RECORDING"
5. Check console for "✅ Audio recording started"

### Test Permissions:

1. Remove permissions from app in phone settings
2. Trigger SOS
3. Should see permission request dialogs
4. Grant each permission
5. Confirm in console logs with "✅" messages

---

## 🔒 Privacy Checklist

Use this privacy checklist to ensure compliance:

- [ ] No permissions requested on app startup
- [ ] No background audio listening
- [ ] No location tracking without permission
- [ ] Microphone only accessed after SOS trigger
- [ ] Permissions requested clearly with context
- [ ] User can deny without breaking functionality
- [ ] Recording can be stopped anytime
- [ ] No automatic uploads without user confirmation
- [ ] Data cleaned up after use
- [ ] Clear UI indicating recording status

---

## ⚒️ Common Modifications

### Change Shake Count:

```typescript
// File: screens/HomeScreen.tsx
useMultiShakeDetection({
  shakeCount: 5, // Changed from 3 to 5
  // ...
});
```

### Change Time Window:

```typescript
// File: screens/HomeScreen.tsx
useMultiShakeDetection({
  timeWindow: 3000, // Changed from 2500 to 3000 (3 seconds)
  // ...
});
```

### Change Cooldown:

```typescript
// File: services/sosHandler.ts
const SOS_COOLDOWN_MS = 3000; // Changed from 5000 to 3000 (3 seconds)
```

### Enable Button Only (No Shake):

```typescript
// File: screens/HomeScreen.tsx
// Remove or comment out:
// useMultiShakeDetection({ ... });

// Button will still work for single-tap trigger
```

### Disable Haptics:

```typescript
// File: screens/HomeScreen.tsx
useMultiShakeDetection({
  enableHaptics: false, // Changed from true
  // ...
});
```

---

## 📊 Data Flow

```
User Interaction
    ↓
┌─────────────────┬──────────────────┐
│ Shake 3 Times   │ Tap SOS Button   │
└─────────────────┴──────────────────┘
    ↓
    sosHandler.triggerSOS()
    ↓
    Check Cooldown
    ↓
    permissionsHandler.requestAllEmergencyPermissions()
    ├─ Camera (optional)
    ├─ Microphone (required)
    └─ Location (optional)
    ↓
    mediaRecordingService.startAudioRecording()
    ├─ Initialize audio mode
    ├─ Create recording instance
    └─ Begin capture
    ↓
    Show Modal UI
    ├─ Status: 🔴 RECORDING
    └─ Controls: Stop / Keep Recording
    ↓
    User Decision
    ├─ Stop → sosHandler.stopEmergencyRecording()
    └─ Keep → Continue recording
    ↓
    Save Recording
    ├─ Save metadata
    ├─ Return URI
    └─ Ready for upload
```

---

## 🧠 Memory Management

All cleanup is automatic:

```typescript
// useMultiShakeDetection cleanup:
useEffect(() => {
  // Initialize

  return () => {
    // Automatic cleanup on unmount
    subscriptionRef.current?.remove();
  };
}, []);

// sosHandler cleanup:
async cancelSOS() {
  await mediaRecordingService.cleanupRecording();
  this.recordingUri = null;
}

// mediaRecordingService cleanup:
async cleanupRecording() {
  if (this.audioRecording) {
    await this.audioRecording.stopAndUnloadAsync();
    this.audioRecording = null;
  }
}
```

---

## 🎨 UI/UX Elements

### SOS Button States:

| State     | Color   | Text      | Icon | Action         |
| --------- | ------- | --------- | ---- | -------------- |
| Idle      | #FF3B30 | SOS       | 🚨   | Tap to trigger |
| Pressed   | #E63221 | SOS       | 🚨   | Feedback       |
| Recording | #FF1744 | RECORDING | 🔴   | Hold for modal |

### Recording Modal:

```
┌─────────────────────────────────┐
│ 🔴 Emergency Recording Active   │
│ Capturing audio and location... │
├─────────────────────────────────┤
│ Keep your device close...       │
│                                 │
│ [  Stop Recording  ]            │
│ [ Keep Recording ]              │
└─────────────────────────────────┘
```

### Status Card Display:

```
Live Tracking Active
Your location is being monitored in real-time

Multi-Shake Detection: 2/3
Shake device 3 times in 2.5 seconds

Recording Active
Tap SOS button or shake device to start
```

---

## 📞 Support & Troubleshooting

### SOS Not Triggering:

1. ✅ Check permissions in phone settings
2. ✅ Verify app is in foreground (Expo Go)
3. ✅ Check cooldown timer (wait 5 seconds)
4. ✅ Look for console errors
5. ✅ Force reload: press `r` in terminal

### Shake Detection Not Working:

1. ✅ Shake more vigorously (need 3 shakes in 2.5s)
2. ✅ Check accelerometer in console logs
3. ✅ Verify threshold (1.5 g-force)
4. ✅ Try increasing timeWindow to 3000ms
5. ✅ Restart app

### Audio Not Recording:

1. ✅ Grant microphone permission
2. ✅ Check phone volume is not muted
3. ✅ Verify app has microphone permission in settings
4. ✅ Close other audio apps
5. ✅ Restart device

### Permission Dialogs Not Showing:

1. ✅ Check permissions in app settings
2. ✅ Reset app permissions: Settings → Apps → SHEild → Permissions → Reset
3. ✅ Restart phone
4. ✅ Reinstall app from Expo

---

## 📚 Additional Resources

- **Full Documentation**: See `SOS_FEATURE_DOCUMENTATION.md`
- **Expo Docs**: https://docs.expo.dev/
- **React Native**: https://reactnative.dev/
- **TypeScript**: https://www.typescriptlang.org/

---

## 🎓 Summary

Your SOS safety feature provides:

✅ **Privacy-First Design** - Permissions only on trigger  
✅ **Multi-Trigger System** - Button + Shake detection  
✅ **Professional UX** - Clear status and controls  
✅ **Production Ready** - Error handling + logging  
✅ **Easy Integration** - Modular, reusable code  
✅ **Fully Documented** - Complete guides + examples

Ready to deploy! 🛡️
