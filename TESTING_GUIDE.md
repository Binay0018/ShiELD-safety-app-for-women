# SHEild Safety App - Complete Testing Guide

## ✅ FIXES APPLIED

### 1. **SOS Flow Integration (CRITICAL)**

- ✅ Added Cloudinary upload to `sosHandler.autoStopRecordingAndNotify()`
- ✅ Added blockchain hash creation and storage to Polygon Amoy
- ✅ Added evidence entry logging to AsyncStorage
- ✅ Both auto-stop (15s timer) and manual stop flows now include full flow

**Files Modified:**

- `services/sosHandler.ts` - Added imports and full workflow
- `services/permissionsHandler.ts` - Fixed camera API errors

### 2. **SMS Delivery (Twilio)**

- ✅ Fixed phone number formatting (removed spaces, proper E.164 format)
- ✅ Added better error handling with error codes
- ✅ Added message length logging
- ✅ Added emergency message formatting with location link

**Files Modified:**

- `services/smsService.ts` - Improved error handling and phone formatting

### 3. **Package Dependencies**

- ✅ Fixed expo-crypto version (55.0.11-canary → ~15.0.8)
- ✅ Fixed expo-notifications version (55.0.14 → ~0.32.16)
- ✅ Ran `npm install` to sync versions

**Files Modified:**

- `package.json` - Updated dependency versions

### 4. **UI & Settings**

- ✅ Settings screen displays app wallet address
- ✅ "Copy wallet address" button available in Settings
- ✅ Instructions for funding wallet on Polygon Amoy

**Already Implemented:**

- `screens/SettingsScreen.tsx` - Wallet display with copy button

### 5. **Permissions Handling**

- ✅ Permissions auto-requested on app startup
- ✅ Auto-proceeds to home when critical permissions granted
- ✅ Fallback handling if permissions denied

**Already Implemented:**

- `screens/PermissionScreen.tsx` - Auto-request and auto-proceed logic

---

## 📋 MANUAL TESTING CHECKLIST

### **TEST 1: App Startup & Permissions**

- [ ] Open app in Expo Go or Android emulator
- [ ] Verify permission screen appears (auto-requests all permissions)
- [ ] Accept camera, microphone, location permissions
- [ ] Verify app proceeds to home screen automatically
- [ ] Check console logs for permission grant messages

**Expected Logs:**

```
🔐 Requesting all permissions on app startup...
✅ Location permission granted
✅ Camera permission granted (optional for SOS)
✅ Microphone permission granted
✅ Critical permissions granted, proceeding to home...
```

---

### **TEST 2: Wallet Setup**

- [ ] Navigate to Settings tab (bottom navigation)
- [ ] Verify wallet address is displayed
- [ ] Click "Copy wallet address" button
- [ ] Verify address copied to clipboard
- [ ] Note the wallet address for funding

**Expected:**

- Wallet address format: `0x...` (42 characters, hex)
- Example: `0x742d35Cc6634C0532925a3b844Bc92f27eef9A14`

**Next Step:** Fund wallet with test MATIC from https://faucet.polygon.technology/

- Select network: Polygon Amoy
- Need ~0.5+ test MATIC for gas

---

### **TEST 3: SOS Button - Basic Trigger**

- [ ] Go to Home screen
- [ ] Tap SOS button (large red button with "🚨")
- [ ] Verify permission auto-grant
- [ ] Verify recording starts
- [ ] Check console for logs:

**Expected Logs:**

```
🚨 SOS TRIGGERED!
📋 Auto-granting emergency permissions...
🎙️ Starting emergency audio recording (15 seconds)...
📍 Capturing emergency location...
✅ Location captured: {lat: X, lon: Y}
⏱️ 15-second recording timer set...
```

---

### **TEST 4: 15-Second Auto-Stop Recording**

- [ ] Wait 15 seconds after SOS button press
- [ ] Verify recording stops automatically
- [ ] Verify Cloudinary upload starts

**Expected Logs (in order):**

```
⏰ Recording time reached (15 seconds), auto-stopping...
✅ Recording stopped automatically
📤 Uploading recording to Cloudinary...
🚀 Starting Cloudinary upload via FileSystem...
✅ Upload successful: https://res.cloudinary.com/...
⛓️ Creating evidence hash for blockchain...
⛓️ Storing on Polygon blockchain...
💾 Saving evidence entry...
✅ Evidence entry saved
📢 Sending emergency alerts to contacts...
```

---

### **TEST 5: Contact SMS Notification**

- [ ] Ensure you have at least 1 emergency contact saved
- [ ] Go to Contacts tab and add a contact with valid number
- [ ] Trigger SOS again
- [ ] Check SMS sent logs:

**Expected Logs:**

```
📱 Sending emergency SMS to [Contact Name] ([Number])...
✅ SMS successfully sent to Twilio!
📌 SID: SM...
📊 Status: queued
```

**Verify:**

- Message appears in Twilio console: https://console.twilio.com/us1/monitor/logs/sms/logs
- Message format includes: timestamp, location link, recording status
- Example: "🚨 EMERGENCY ALERT - 02:30:15 PM 📍 Location: 12.9234, 77.6234 🗺️ https://maps.google.com/?q=12.9234,77.6234 🎙️ Audio Recording: YES"

---

### **TEST 6: Blockchain Storage**

- [ ] After SOS with funded wallet, check logs for blockchain message:

**Success Case (if wallet funded):**

```
⛓️ Connecting to Polygon Amoy...
⛓️ Sending storeEvidence transaction...
⛓️ Waiting for confirmation... tx: 0x...
✅ Evidence stored on Polygon! Block: 12345, Tx: 0x...
```

**Insufficient Funds Case:**

```
⚠️ Blockchain: not enough Amoy POL for gas...
   App wallet: 0x742d35...
   On-chain balance: 0.001 POL (need ~0.05+ POL)
   Faucet: https://faucet.polygon.technology/
```

---

### **TEST 7: Evidence Storage (Local)**

- [ ] Open Evidence tab
- [ ] Verify evidence entries appear after SOS trigger
- [ ] Each entry should show:
  - [ ] Type: "audio"
  - [ ] Timestamp
  - [ ] Location (if captured)
  - [ ] Media URL (Cloudinary link or local URI)
  - [ ] Blockchain TX hash (if stored successfully)

**Expected Entry Structure:**

```json
{
  "id": "1234567890",
  "type": "audio",
  "uri": "https://res.cloudinary.com/...",
  "note": "Emergency SOS Recording",
  "timestamp": 1704067200000,
  "location": { "latitude": 12.9234, "longitude": 77.6234 },
  "txHash": "0x...",
  "blockNumber": 12345,
  "evidenceHash": "..."
}
```

---

### **TEST 8: Manual Stop (Before 15s)**

- [ ] Tap SOS button
- [ ] Wait 5-10 seconds (before auto-stop)
- [ ] Tap "STOP Recording" button (in PermissionScreen or HomeScreen)
- [ ] Verify manual stop flow includes:
  - [ ] Cloudinary upload
  - [ ] Blockchain storage
  - [ ] Evidence logging
  - [ ] SMS notification

**Expected Alert:**

- "Recording Stopped"
- "Emergency alert sent with recorded evidence (uploaded to cloud)"
- "Blockchain: 0x..." (TX hash if successful)

---

### **TEST 9: Error Handling**

#### **9A: No Emergency Contacts**

- [ ] Delete all contacts from Contacts tab
- [ ] Trigger SOS
- [ ] Verify error alert: "No emergency contacts set. Please add contacts in the Contacts tab."
- [ ] SOS still records but doesn't send SMS

#### **9B: Location Permission Denied**

- [ ] Deny location permission when prompted
- [ ] Trigger SOS
- [ ] Verify logs show: "⚠️ Location permission not granted (optional)"
- [ ] SMS sent without location (fallback to timestamp only)

#### **9C: Cloudinary Upload Failure**

- [ ] Disable internet temporarily
- [ ] Trigger SOS
- [ ] Verify logs show: "❌ Cloudinary upload error: ..."
- [ ] Event continues: blockchain still attempted, SMS still sent
- [ ] Local URI used instead of Cloudinary URL

#### **9D: Blockchain Insufficient Funds**

- [ ] Keep wallet empty (no test MATIC)
- [ ] Trigger SOS with funded wallet later
- [ ] Verify logs show graceful fallback
- [ ] App continues without on-chain storage

---

### **TEST 10: Shake Detection**

- [ ] Go to Home screen
- [ ] Perform 3 rapid shakes (physical or simulator gesture)
- [ ] Verify SOS triggers automatically (same flow as button press)

**Expected:**

- Same logs as button press
- Recording starts after 3 shakes
- 15-second auto-stop works

---

### **TEST 11: Permissions Edge Cases**

- [ ] **Microphone Denied:**
  - Trigger SOS
  - Deny microphone permission
  - Alert: "Microphone Access Required"
  - SOS should not proceed

- [ ] **Camera Optional:**
  - Trigger SOS with camera denied
  - Should still work (camera is optional)
  - No alert shown

- [ ] **Location Optional:**
  - Trigger SOS with location denied
  - Recording proceeds without location
  - SMS includes "Location: UNABLE TO DETERMINE"

---

## 🔧 CONFIGURATION CHECKLIST

### **Before Testing:**

- [ ] Twilio Account SID configured: `AC24d5a433180722a4858c15942f230d01`
- [ ] Twilio Auth Token configured: `55eece17879eb8d795c21712c809885c`
- [ ] Twilio Phone: `+14788126254` ✅
- [ ] Cloudinary Cloud: `dtavhsc1b` ✅
- [ ] Cloudinary Upload Preset: `sheild_upload` ✅
- [ ] Polygon Amoy RPC: `https://rpc-amoy.polygon.technology` ✅
- [ ] Contract Address: `0xd8b934580fcE35a11B58C6D73aDeE468a2833fa8` ✅

### **Wallet Funding:**

1. Copy wallet address from Settings tab
2. Go to https://faucet.polygon.technology/
3. Select network: "Polygon Amoy"
4. Paste wallet address
5. Request 0.5+ test MATIC
6. Wait for confirmation (1-2 minutes)

---

## 🐛 TROUBLESHOOTING

### **App Won't Start**

```bash
# Clear Metro cache and restart
npx expo start --clear
```

### **Port Already in Use**

```bash
# Kill process on port 8081 or use port 8082
# Press 'y' when prompted to use alternate port
```

### **Permissions Not Showing**

- Uninstall app from device/emulator
- Clear app cache: `npm install`
- Reinstall and test

### **SMS Not Arriving**

- Check Twilio console: https://console.twilio.com/us1/monitor/logs/sms/logs
- Verify "From" number: `+14788126254`
- Check message length (should be <160 chars or <480 for multi-part)
- Verify recipient number is valid with country code

### **Blockchain Transaction Failed**

- Check wallet has enough MATIC: https://faucet.polygon.technology/
- Verify contract address is deployed on Amoy testnet
- Check RPC status: https://status.polygon.technology/

### **Cloudinary Upload Not Working**

- Verify internet connection
- Check Cloudinary credentials
- Inspect console logs for error message
- Verify upload preset exists: `sheild_upload`

---

## 📊 LOG LEVELS

### **Critical Errors (Red):**

```
❌ SOS trigger failed
❌ Microphone permission required
❌ Failed to stop recording
❌ Twilio SMS failed (non-recoverable)
```

### **Warnings (Yellow):**

```
⚠️ Location permission not granted (optional)
⚠️ Camera permission error (optional)
⚠️ Cloudinary upload returned null
⚠️ Blockchain: insufficient funds (continues)
```

### **Success (Green):**

```
✅ SOS trigger successful
✅ Recording stopped automatically
✅ SMS sent
✅ Blockchain stored
✅ Evidence entry saved
```

---

## 🎯 FULL FLOW SUMMARY

```
1. User presses SOS button or shakes 3x
   ↓
2. Permissions auto-granted (silent)
   ↓
3. Audio recording starts (15s max)
   ↓
4. Location captured (Highest accuracy)
   ↓
5. Timer set for 15s auto-stop
   ↓
6. After 15 seconds (or manual stop):
   a) Recording stops
   b) Upload to Cloudinary
   c) Create blockchain hash
   d) Store on Polygon Amoy
   e) Save evidence entry locally
   f) Send SMS to top 5 contacts
   ↓
7. User receives confirmation alert
   ↓
8. Evidence visible in Evidence tab
```

---

## 📝 NOTES

- **Privacy First:** No permissions requested until user triggers SOS
- **Fallback Handling:** App continues even if any single component fails
- **Evidence Preservation:** All data (recording, location, logs) saved locally AND on blockchain
- **Async Operations:** Blockchain storage doesn't block SMS delivery
- **Rate Limiting:** SMS sent sequentially with 100ms delay between contacts

---

## 🚀 NEXT STEPS (Post-Testing)

1. Test on real Android device via Expo Go
2. Deploy to Android via `eas build`
3. Test shake detection on real device (not simulator)
4. Implement video recording as optional feature
5. Add contact management UI (if not present)
6. Add evidence playback (listen to recorded audio)
