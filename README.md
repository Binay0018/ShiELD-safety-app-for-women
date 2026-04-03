# 🛡️ SHEild – Blockchain Secured Safety App

**A comprehensive women's safety application combining real-time location tracking, emergency alerts, media evidence capture, and blockchain-verified proof of incidents.**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [Usage](#usage)
- [Folder Structure](#folder-structure)
- [Important Notes](#important-notes)
- [Future Improvements](#future-improvements)

---

## 🎯 Overview

**SHEild** is a mobile safety application designed to empower women by providing:

- **Instant Emergency Alerts**: Send SOS signals via shake detection, voice activation, or button press
- **Location Tracking**: Real-time GPS tracking with emergency contacts notified immediately
- **Evidence Collection**: Automatic audio/video recording during SOS events
- **Blockchain Verification**: All evidence is cryptographically hashed and anchored to Polygon blockchain
- **SMS Notifications**: Emergency contacts receive detailed SOS alerts via Twilio
- **Risk Assessment**: ML-based risk monitoring based on location, time, and movement patterns
- **Contact Management**: Add and manage emergency contacts with priority levels

---

## 📸 Screenshots

### 🏠 Main Features

| Home Screen | Contacts | Settings |
|------------|----------|----------|
| ![](assets/screenshots/home.jpeg) | ![](assets/screenshots/contact.jpeg) | ![](assets/screenshots/setting.jpeg) |

---

### 🚨 Emergency & Evidence System

| SOS / Evidence Log | Evidence Details | Blockchain Metadata |
|-------------------|------------------|---------------------|
| ![](assets/screenshots/evidence.jpeg) | ![](assets/screenshots/evidenceDetails.jpeg) | ![](assets/screenshots/blockchainMetaData.jpeg) |

---

### 📍 Location Tracking

| Map / Location View |
|---------------------|
| ![](assets/screenshots/location.jpeg) |

---

## ✨ Key Features

### 🚨 SOS System

- **Multiple Trigger Methods**:
  - 🏃 Shake detection (device shake triggers emergency)
  - 🎤 Voice trigger (say "SOS" or predefined phrase)
  - 👆 Manual button press on home screen
- **Auto-Recording**: Captures 15 seconds of audio when triggered
- **Location Capture**: Records exact GPS coordinates at time of emergency
- **Cooldown Prevention**: 5-second cooldown between triggers to avoid false alarms

### 📍 Location Tracking

- Real-time GPS positioning (highest accuracy)
- Google Maps integration for visual location display
- Location sharing with emergency contacts via SMS
- Map view with safety indicators

### 📱 SMS Alerts (Twilio)

- Emergency contacts receive detailed SMS with:
  - Timestamp of incident
  - Exact location coordinates
  - Google Maps link
  - Media evidence URL
  - Blockchain proof reference
- Supports up to 5 emergency contacts
- Automatic phone number formatting (E.164)

### 🎥 Media Recording

- **Audio Recording**: 15-second automatic capture using expo-av
- **Video Recording**: Emergency camera stream (if available)
- **Cloud Storage**: Uploaded to Cloudinary with public URLs
- **Graceful Fallback**: App continues if recording fails

### 🗄️ Cloudinary Storage

- Secure media hosting for evidence files
- Public URLs for easy sharing in SMS
- Automatic URL shortening to fit SMS character limit

### ⛓️ Blockchain Integration (Polygon Amoy)

- **Smart Contract**: SOSEvidence.sol deployed on Polygon
- **Evidence Hashing**: Cryptographic proof of incident
- **On-Chain Storage**: Transaction hash and proof ID recorded
- **Fallback**: Demo hash if blockchain sync fails (non-blocking)
- **Network**: Polygon Amoy Testnet

### 👛 Wallet System

- Hardhat configuration for local blockchain testing
- Contract deployment scripts in `blockchain/ignition/modules/`
- Demo transaction hash generation for UI

### 📋 Evidence Log UI

- Chronological list of all SOS events
- Evidence cards showing:
  - Timestamp and location
  - Media status (audio/video recorded)
  - Blockchain status (on-chain or pending)
- "View Details" modal with:
  - Full location information
  - Audio/video playback
  - SMS message sent to contacts
  - Blockchain proof hashes
  - Metadata

### 🧠 ML Risk Monitoring

- Real-time risk assessment every 10 seconds
- Factors evaluated:
  - Location type (safe/risky area)
  - Time of day (evening/night higher risk)
  - Movement pattern (stationary/moving)
  - Incident history
- Risk levels: LOW, MEDIUM, HIGH, CRITICAL
- Emoji-based recommendations on HomeScreen

---

## 🛠️ Tech Stack

### Frontend

- **React Native** (Expo) - Cross-platform mobile framework
- **Expo Router** - File-based routing and navigation
- **TypeScript** - Type-safe development
- **expo-av** - Audio and video recording
- **expo-location** - GPS positioning
- **expo-camera** - Camera access
- **expo-blur** - UI effects

### Backend (Optional)

- **Node.js + Express** - Secure SMS API
- **CORS** - Cross-origin requests

### Cloud & Services

- **Twilio** - SMS delivery to contacts
- **Cloudinary** - Media file hosting
- **Firebase** - Authentication (optional)

### Blockchain

- **Polygon Amoy Testnet** - Smart contract deployment
- **ethers.js** - Blockchain interaction
- **Hardhat** - Local testing and deployment
- **Solidity** - Smart contract language

### Storage

- **AsyncStorage** - Local device storage
- **Expo FileSystem** - File management

---

## 🏗️ Project Architecture

```
┌─────────────────────────────────────────────────┐
│     React Native App (Expo)                     │
├─────────────────────────────────────────────────┤
│  Home Screen                                    │
│  ├─ SOS Button                                  │
│  ├─ Risk Monitor Card                           │
│  ├─ Emergency Contacts Quick Access             │
│  └─ Evidence Log                                │
└──────────────┬──────────────────────────────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
    ▼          ▼          ▼
┌────────┐ ┌────────┐ ┌──────────┐
│Location│ │Media   │ │Emergency │
│Service │ │Service │ │Notify    │
└────────┘ └────────┘ └──────┬───┘
    │          │             │
    └──────────┼─────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
    ┌────────┐  ┌──────────┐
    │Twilio  │  │Blockchain│
    │SMS API │  │(Polygon) │
    └────────┘  └──────────┘
```

**Data Flow:**

1. **SOS Trigger** → Shake, voice, or button
2. **Location Capture** → GPS coordinates
3. **Media Recording** → Audio/video via expo-av
4. **Cloud Upload** → Cloudinary hosting
5. **Blockchain Hash** → Evidence proof on Polygon
6. **Evidence Save** → Local storage + metadata
7. **SMS Dispatch** → Twilio to emergency contacts
8. **UI Display** → Evidence card in Evidence Screen

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js 16+ and npm
- Expo CLI: `npm install -g expo-cli`
- Android emulator or physical Android device with Expo Go app
- Twilio account (for SMS functionality)
- Cloudinary account (for media storage)

### Step 1: Install Dependencies

```bash
cd ShiELD-safety-app-for-women

# Install npm packages
npm install

# Install iOS pods (macOS only)
cd ios && pod install && cd ..
```

### Step 2: Configure Environment Variables

Copy template and add your credentials:

```bash
# From the root directory
cp .env.example .env
```

Edit `.env` with your credentials (see [Environment Variables](#environment-variables) section)

### Step 3: Start the App

```bash
# Terminal 1: Start Expo server
npx expo start -c

# In the terminal:
# Press 'a' for Android
# Press 'i' for iOS
# Press 'w' for web (limited functionality)
```

### Step 4: Open on Phone/Emulator

**Android:**

- Open Expo Go app on your phone
- Scan the QR code shown in terminal
- App will load in ~30 seconds

**iOS:**

- Open Camera app on iPhone
- Scan the QR code shown in terminal
- Follow the link that appears

**Android Emulator:**

- Emulator must be running
- Press 'a' in terminal
- App will auto-deploy

---

## 🔧 Environment Variables

### Create `.env` File

```bash
# Twilio Configuration (SMS alerts)
EXPO_PUBLIC_TWILIO_ACCOUNT_SID=your_account_sid_here
EXPO_PUBLIC_TWILIO_AUTH_TOKEN=your_auth_token_here
EXPO_PUBLIC_TWILIO_PHONE_NUMBER=+1234567890

# Cloudinary Configuration (Media storage)
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

# Blockchain Configuration (Polygon Amoy)
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
POLYGON_CHAIN_ID=80002

# Firebase (Optional, for future authentication)
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
```

### How to Get Credentials

**Twilio:**

1. Go to https://console.twilio.com
2. Copy "Account SID" and "Auth Token"
3. Create a verified phone number in "Verified Caller IDs"
4. Use that number as TWILIO_PHONE_NUMBER

**Cloudinary:**

1. Go to https://cloudinary.com
2. Sign up and copy "Cloud Name"
3. Create an upload preset in Settings
4. Copy the preset name

**Polygon Amoy:**

- RPC URL: https://rpc-amoy.polygon.technology (already provided)
- Get test MATIC from faucet: https://faucet.polygon.technology/

---

## 💡 Usage

### Triggering SOS

**Method 1: Shake Detection**

- Rapidly shake your device 3+ times
- Automatic 15-second recording starts
- Location captured and SMS sent

**Method 2: Voice Activation**

- Say "SOS" or predefined phrase (if voice trigger enabled)
- Same as shake: records, captures location, sends alert

**Method 3: Manual Button**

- Tap red "SOS" button on HomeScreen
- Instant emergency activation
- No delay

### Managing Emergency Contacts

1. Navigate to **Contacts** screen
2. Tap **Add Contact**
3. Enter name and phone number
4. Confirm and save
5. Contacts automatically sorted by priority (first 5 sent alerts)

### Viewing Evidence

1. Navigate to **Evidence** screen
2. See chronological list of all SOS events
3. Tap any evidence card to expand
4. Tap **"View Full Details"** for:
   - Exact location with map link
   - Audio playback controls
   - Blockchain proof hashes
   - SMS message that was sent
   - Metadata (timestamp, type, note)

### Checking Safety Score

1. Open **Home** screen
2. Below SOS button, see **Risk Assessment** card
3. Shows:
   - Current risk level (LOW/MEDIUM/HIGH/CRITICAL)
   - Factors contributing to risk
   - Recommendation for your situation

---

## 📁 Folder Structure

```
ShiELD-safety-app-for-women/
├── app/                              # Expo Router pages
│   ├── _layout.tsx                   # Root layout & error boundary
│   ├── index.tsx                     # Entry point
│   ├── Login.tsx, Signup.tsx          # Auth screens
│   ├── Permission.tsx                # Permission request
│   └── (tabs)/                       # Tab-based navigation (main app)
│       ├── _layout.tsx               # Tab router
│       ├── index.tsx                 # Home screen
│       ├── contacts.tsx              # Emergency contacts
│       ├── evidence.tsx              # Evidence log
│       ├── map.tsx                   # Location map
│       └── settings.tsx              # App settings
│
├── screens/                          # Full-page screens
│   ├── HomeScreen.tsx                # Home with SOS + risk card
│   ├── EvidenceScreen.tsx            # Evidence log list
│   ├── EvidenceDetailsScreen.tsx     # Evidence details modal
│   ├── ContactsScreen.tsx            # Contact management
│   ├── MapScreen.tsx                 # Map with location
│   └── SettingsScreen.tsx            # User preferences
│
├── components/                       # Reusable UI components
│   ├── SOSButton.tsx                 # Red SOS button
│   ├── EvidenceCard.tsx              # Evidence list item
│   ├── ContactCard.tsx               # Contact list item
│   ├── EmergencyCameraView.tsx       # Camera component
│   ├── LocationBadge.tsx             # Location display
│   ├── GlassCard.tsx                 # Glassmorphism card
│   └── ...
│
├── services/                         # Business logic
│   ├── authContext.js                # Authentication context
│   ├── authService.js                # Auth logic
│   ├── smsService.ts                 # Twilio SMS (direct API)
│   ├── sosHandler.ts                 # SOS event handler
│   ├── emergencyNotificationService.ts # Contact notification
│   ├── blockchainService.ts          # Blockchain interaction
│   ├── cloudinaryService.ts          # Media upload
│   ├── mediaRecordingService.ts      # Audio/video recording
│   ├── cameraPermissionService.ts    # Camera permissions
│   ├── locationService.ts            # GPS location
│   ├── permissionsHandler.ts         # Permission requests
│   ├── storageService.ts             # Local storage (AsyncStorage)
│   └── ...
│
├── hooks/                            # Custom React hooks
│   ├── useRiskMonitoring.ts          # ML risk calculation
│   ├── useMultiShakeDetection.ts     # Shake detection
│   ├── useShakeDetection.ts          # Single shake event
│   └── useVoiceTrigger.ts            # Voice "SOS" detection
│
├── constants/                        # App constants
│   └── theme.ts                      # Colors, spacing, fonts
│
├── assets/                           # Images, icons, fonts
│   ├── icon.jpg, splash.jpg          # App branding
│   └── adaptive-icon.jpg             # Android icon
│
├── blockchain/                       # Smart contract code
│   ├── contracts/
│   │   └── SOSEvidence.sol           # Evidence storage contract
│   ├── hardhat.config.js             # Hardhat configuration
│   ├── ignition/
│   │   └── modules/                  # Deployment scripts
│   └── package.json                  # Hardhat dependencies
│
├── ml/                               # Machine learning (risk model)
│   ├── train_model.py                # Model training script
│   ├── risk_model.pkl                # Trained model
│   └── server.py                     # ML prediction API
│
├── backend/ (Optional)               # Secure SMS backend
│   ├── server.js                     # Express API
│   ├── package.json                  # Backend dependencies
│   └── .env                          # Backend credentials
│
├── .env                              # Frontend environment variables
├── app.json                          # Expo configuration
├── package.json                      # Project dependencies
├── tsconfig.json                     # TypeScript config
├── babel.config.js                   # Babel transpiler config
└── README.md                         # This file
```

---

## 📝 Important Notes

### Twilio Configuration

- ✅ **Required** for SMS functionality
- Free tier provides $15 credit
- Each SMS costs ~$0.0075
- Without valid credentials, SMS silently fails (app continues)
- Test numbers must be in "Verified Caller IDs"

### Blockchain (Polygon Amoy)

- ✅ **Optional** - app works without it
- Fallback generates demo hashes if sync fails
- Requires test MATIC tokens from faucet
- Non-critical failures (doesn't block SOS)

### Cloudinary Media Storage

- ✅ **Optional** - app records video locally if upload fails
- Public URLs needed for SMS sharing
- Free tier: 25 GB storage, 25 GB bandwidth/month

### Permissions Required

```json
{
  "permissions": [
    "ACCESS_COARSE_LOCATION",
    "ACCESS_FINE_LOCATION",
    "CAMERA",
    "RECORD_AUDIO",
    "READ_CONTACTS"
  ]
}
```

### React Native Version

- Expo SDK 51+
- Compatible with iOS 12+, Android 6+
- Tested on Android emulator and physical devices

---

## 🔮 Future Improvements

### Short Term

- [ ] Add photo evidence capture
- [ ] Implement live location sharing duration control
- [ ] Add custom SOS phrases for voice trigger
- [ ] Create emergency contact approval system
- [ ] Add incident categorization (accident, harassment, etc.)

### Medium Term

- [ ] Cloud backup of evidence to Firebase
- [ ] Push notifications for in-app alerts
- [ ] Offline mode with local caching
- [ ] Multi-language support (Hindi, Marathi, etc.)
- [ ] Community safety heat map

### Long Term

- [ ] In-app web portal for authorities
- [ ] Police integration APIs
- [ ] Predictive safety routing
- [ ] Behavioral pattern analysis
- [ ] Integration with wearables (smartwatch SOS)

---

## 📞 Support

For issues or questions:

1. **Check the logs**: Restart with `npx expo start -c`
2. **Verify `.env`**: Ensure all credentials are correct
3. **Clear cache**: `rm -rf .expo && npm install`
4. **Test SMS directly**: Use Twilio console to test credentials

---

## 📄 License

This project is proprietary software for women's safety. Unauthorized distribution is prohibited.

---

## 🙏 Acknowledgments

Built with ❤️ for women's safety and empowerment.

Technologies: React Native, Expo, Blockchain, Twilio, Cloudinary
