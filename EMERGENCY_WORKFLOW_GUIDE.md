# SHEild Safety App - Complete Emergency Flow Guide

## Quick Setup Checklist

### 1. ✅ Twilio Credentials (Already Configured)

```
Account SID: AC24d5a433180722a4858c15942f230d01
Auth Token: 55eece17879eb8d795c21712c809885c
Phone: +1 478 812 6254
```

### 2. ✅ Add Emergency Contacts

- Open the app → Go to **Contacts** tab
- Add at least 5 contacts (name, phone number, relation)
- **Top 5 contacts will receive emergency alerts automatically**

### 3. ✅ Grant Permissions on App Launch

- App will ask for: Camera, Microphone, Location, Notifications
- **Grant all permissions** for full functionality

---

## Complete Emergency Flow (When SOS Triggered)

### Timeline:

```
T=0s    → SOS Button Pressed or Shake Detected (3 times)
         ✅ Permissions auto-requested (silent)
         ✅ Audio recording STARTS immediately
         ✅ Location captured
         ✅ Alert shown to user

T=15s   → AUTO-STOP (No user action needed)
         ✅ Audio recording STOPS automatically
         ✅ SMS sent to TOP 5 CONTACTS with:
            - Emergency alert message
            - Your exact location (latitude/longitude)
            - Google Maps link to your location
            - Confirmation audio was recorded

T=15s+  → User sees "Recording Stopped" confirmation
         ✅ Contacts receive location + recording confirmation
```

### SMS Format Sent to Contacts:

```
🚨 EMERGENCY ALERT (01:29:43 PM)

📍 Location: 19.10277, 72.83258
🗺️ View on Maps: https://maps.google.com/?q=19.10277,72.83258

📹 Evidence Recorded:
  🎙️ Audio: Yes

Check SHEild app for full details and to respond.
```

---

## How to Use

### Option 1: Manual SOS Button

1. Open app (permissions screen auto-requests)
2. Tap the big **🚨 SOS BUTTON** on home screen
3. Recording starts → Auto-stops in 15 seconds
4. Contacts receive SMS automatically

### Option 2: Shake Detection (3 Shakes)

1. Open app
2. Hold phone naturally
3. **Shake phone 3 times rapidly**
4. SOS triggers automatically (same as button)
5. 15-second recording starts
6. Auto-sends to top 5 contacts

---

## What Contacts Receive

Each contact gets ONE SMS with:

- ✅ Current timestamp
- ✅ Your exact GPS coordinates
- ✅ Clickable Google Maps link
- ✅ Confirmation that audio was recorded
- ✅ Date & time of emergency

---

## Testing the System

### Test Scenario:

1. **Add 5 test contacts** with real phone numbers (Twilio sandbox)
   - Use +1 (valid US number) or +91 (India)

2. **Press SOS Button**
   - Watch console logs
   - Recording should start
   - After 15 seconds, auto-stops
   - SMS should be sent to Twilio

3. **Check Twilio Console**
   - Go to https://www.twilio.com/console
   - Look under Messaging → Logs
   - Verify SMS was sent successfully

---

## Troubleshooting

### Issue: Audio recording not starting

**Fix:** Ensure microphone permission is granted

```
Settings → Apps → SHEild → Permissions → Microphone → Allow
```

### Issue: SMS not being sent

**Check:**

1. Are contacts saved? (need at least 1)
2. Phone numbers formatted with +country code?
3. Twilio account has credits?
4. Check Twilio Console for error messages

### Issue: Location not captured

**Fix:** Grant location permission

```
Settings → Apps → SHEild → Permissions → Location → Allow
```

### Issue: Multiple recordings triggering

**Fix:** Wait 5 seconds between SOS triggers (cooldown)

---

## Technical Details

### Services Used:

- **Audio Recording:** expo-av (15-second max)
- **Location:** expo-location (high accuracy)
- **SMS:** Twilio (with authentication)
- **Storage:** AsyncStorage (contacts & evidence)
- **Permissions:** expo-permissions

### Key Features:

- ✅ Auto-stop at exactly 15 seconds
- ✅ Automatic SMS to top 5 contacts
- ✅ No manual stop needed (but user can manually stop anytime)
- ✅ Location sent as clickable Google Maps link
- ✅ Recording confirmation in SMS
- ✅ Cooldown (5s) prevents accidental re-triggers

---

## Emergency Contacts Management

### How to Save Contacts:

1. TAP **Contacts** tab
2. TAP **+ Add Contact**
3. Enter: Name, Phone, Relation
4. TAP Save

### Which Contacts Get Notified:

- **First 5 saved contacts** automatically receive SMS
- If < 5 contacts: all of them get notified
- If 0 contacts: Alert shown to add them first

---

## What Happens if User Manually Stops

If user taps "Stop Recording" before 15 seconds:

1. Recording stops immediately
2. Another SMS sent to all 5 contacts with updated info
3. "Recording Stopped" confirmation shown

---

## Security & Privacy

✅ **Privacy First Approach:**

- No permissions requested until SOS triggered
- Location only captured AFTER SOS
- Audio recorded ONLY when emergency active
- All data stored locally (AsyncStorage)

---
