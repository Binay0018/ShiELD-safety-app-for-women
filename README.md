<div align="center">

<img src="assets/icon.jpg" alt="SHEild Logo" width="120" height="120" style="border-radius: 20px"/>

# 🛡️ SHEild

### *Blockchain-Secured Women's Safety Application*

[![React Native](https://img.shields.io/badge/React%20Native-Expo%20SDK%2051+-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Polygon](https://img.shields.io/badge/Polygon-8247E5?style=for-the-badge&logo=polygon&logoColor=white)](https://polygon.technology)
[![Solidity](https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white)](https://soliditylang.org)
[![Twilio](https://img.shields.io/badge/Twilio-F22F46?style=for-the-badge&logo=twilio&logoColor=white)](https://twilio.com)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com)

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg?style=flat-square)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-lightgrey?style=flat-square)](https://expo.dev)
[![Status](https://img.shields.io/badge/Status-Active%20Development-brightgreen?style=flat-square)]()

**SHEild** empowers women with instant emergency alerts, real-time GPS tracking, tamper-proof evidence recording, and blockchain-verified proof of every incident — all in one app.

[Features](#-key-features) · [Tech Stack](#-tech-stack) · [Setup](#-setup-instructions) · [Architecture](#-architecture) · [Usage](#-usage) · [Roadmap](#-roadmap)

</div>

---

## 📸 Screenshots

<div align="center">

### Core Screens

| Home & SOS | Contacts | Settings |
|:-----------:|:--------:|:--------:|
| ![Home](assets/screenshots/home.jpeg) | ![Contacts](assets/screenshots/contact.jpeg) | ![Settings](assets/screenshots/setting.jpeg) |

### Evidence & Blockchain

| Evidence Log | Evidence Details | Blockchain Metadata |
|:------------:|:----------------:|:-------------------:|
| ![Evidence](assets/screenshots/evidence.jpeg) | ![Details](assets/screenshots/evidenceDetails.jpeg) | ![Blockchain](assets/screenshots/blockchainMetaData.jpeg) |

### Location Tracking

| Map View |
|:--------:|
| ![Map](assets/screenshots/location.jpeg) |

</div>

---

## 🎯 Overview

SHEild is a **mobile safety platform** designed from the ground up to protect women in threatening situations. It combines multiple safety layers into a single, easy-to-use application:

| Layer | What It Does |
|-------|-------------|
| 🚨 **Instant SOS** | Shake, voice, or tap to trigger emergency alerts in seconds |
| 📍 **GPS Tracking** | Real-time location shared with trusted contacts via Google Maps links |
| 🎙️ **Evidence Capture** | Automatic audio/video recording uploaded to the cloud |
| ⛓️ **Blockchain Proof** | Evidence cryptographically anchored on Polygon — tamper-proof forever |
| 📲 **SMS Dispatch** | Emergency contacts notified immediately via Twilio with location + media links |
| 🧠 **Risk Monitoring** | ML-powered real-time risk assessment based on location, time, and movement |

---

## ✨ Key Features

### 🚨 Multi-Trigger SOS System

Three ways to activate an emergency — whichever is fastest in the moment:

- **🏃 Shake Detection** — Rapidly shake your device 3+ times; recording starts instantly
- **🎤 Voice Activation** — Say "SOS" or a custom phrase to trigger hands-free
- **👆 Manual Button** — One tap on the home screen; zero delay

Every SOS trigger automatically:
1. Records 15 seconds of audio evidence
2. Captures exact GPS coordinates
3. Uploads media to Cloudinary
4. Anchors evidence hash on Polygon blockchain
5. Sends SMS alerts to up to 5 emergency contacts
6. Stores everything locally in an evidence log

> A 5-second cooldown prevents accidental false alarms.

---

### 📍 Real-Time Location Tracking

- Highest-accuracy GPS via `expo-location`
- Google Maps integration with visual location display
- Emergency contacts receive a direct Google Maps link via SMS
- Safety indicators overlay on the map view

---

### 📲 SMS Emergency Alerts (Twilio)

Each alert SMS includes:

```
🚨 EMERGENCY ALERT
Name: [User Name]
Time: [Timestamp]
Location: [Coordinates]
Maps: https://maps.google.com/?q=[lat],[lng]
Evidence: [Cloudinary URL]
Blockchain Proof: [Transaction Hash]
```

- Supports up to **5 emergency contacts**
- Auto-formats phone numbers to E.164 international standard
- Gracefully fails silently — SOS continues even if SMS fails

---

### 🎥 Media Recording & Cloud Storage

| Feature | Detail |
|---------|--------|
| Audio recording | 15 seconds, auto-triggered via `expo-av` |
| Video recording | Emergency camera stream (when available) |
| Cloud hosting | Cloudinary — public URLs for sharing in SMS |
| Local fallback | Evidence saved locally if upload fails |
| Free tier | 25 GB storage + 25 GB bandwidth/month |

---

### ⛓️ Blockchain Evidence Verification (Polygon Amoy)

Every SOS event produces a **cryptographic proof**:

```
Evidence Hash → Polygon Amoy Testnet → Transaction Hash
```

- Smart contract: `SOSEvidence.sol` deployed on Polygon Amoy
- Evidence is hashed and stored on-chain — cannot be altered retroactively
- Transaction hash and proof ID recorded in the evidence log
- Falls back to a demo hash if blockchain sync fails (non-blocking)
- Get test MATIC from [Polygon Faucet](https://faucet.polygon.technology/)

---

### 🧠 ML Risk Monitoring

Real-time risk assessment runs every 10 seconds, factoring in:

| Factor | What's Measured |
|--------|----------------|
| Location Type | Safe zone vs. potentially risky area |
| Time of Day | Evening/night flagged as higher risk |
| Movement Pattern | Stationary vs. moving; unusual patterns |
| Incident History | Prior SOS events in the area |

**Risk Levels:** `LOW` · `MEDIUM` · `HIGH` · `CRITICAL`

Emoji-based recommendations display on the home screen.

---

### 📋 Evidence Log

A complete, searchable history of every SOS event:

- Chronological list with evidence cards
- Each card shows: timestamp, location, media status, blockchain status
- "View Full Details" modal includes:
  - Exact location with Google Maps link
  - Audio playback controls
  - Blockchain proof hashes
  - Full SMS message sent to contacts
  - Complete metadata

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| React Native (Expo SDK 51+) | Cross-platform mobile framework |
| Expo Router | File-based routing and navigation |
| TypeScript | Type-safe development |
| expo-av | Audio and video recording |
| expo-location | GPS positioning |
| expo-camera | Camera access |
| expo-blur | Glassmorphism UI effects |
| AsyncStorage | Local device persistence |

### Cloud & Services
| Service | Purpose |
|---------|---------|
| Twilio | SMS delivery to emergency contacts |
| Cloudinary | Media file hosting and public URLs |
| Firebase | Authentication (optional) |

### Blockchain
| Technology | Purpose |
|-----------|---------|
| Polygon Amoy Testnet | Smart contract deployment |
| ethers.js | Blockchain interaction from JS |
| Hardhat | Local testing and contract deployment |
| Solidity | Smart contract language |

### Backend (Optional)
| Technology | Purpose |
|-----------|---------|
| Node.js + Express | Secure SMS proxy API |
| CORS | Cross-origin request handling |

### ML
| Technology | Purpose |
|-----------|---------|
| Python (scikit-learn) | Risk model training |
| Flask | ML prediction API server |
| risk_model.pkl | Pre-trained risk classifier |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  React Native App (Expo)                │
│                                                         │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────┐  │
│   │  Home    │  │Evidence  │  │Contacts  │  │  Map  │  │
│   │ + SOS    │  │   Log    │  │ Manager  │  │ View  │  │
│   └────┬─────┘  └──────────┘  └──────────┘  └───────┘  │
└────────┼────────────────────────────────────────────────┘
         │ SOS Trigger (shake / voice / button)
         ▼
┌─────────────────────────────────────────────────────────┐
│                     SOS Handler                         │
│         (sosHandler.ts + emergencyNotificationService)  │
└───────┬─────────────┬──────────────────┬────────────────┘
        │             │                  │
        ▼             ▼                  ▼
┌──────────────┐ ┌──────────┐  ┌─────────────────┐
│  Location    │ │  Media   │  │   Evidence      │
│  Service     │ │ Service  │  │   Storage       │
│ (GPS coords) │ │(audio/   │  │ (AsyncStorage)  │
└──────┬───────┘ │ video)   │  └─────────────────┘
       │         └────┬─────┘
       │              │
       │         ┌────▼──────────────┐
       │         │  Cloudinary       │
       │         │  (media upload)   │
       │         └────┬──────────────┘
       │              │ public URL
       └──────────────┼──────────────┐
                      ▼              ▼
              ┌──────────────┐  ┌──────────────┐
              │  Twilio SMS  │  │  Blockchain  │
              │  (contacts)  │  │  (Polygon)   │
              └──────────────┘  └──────────────┘
```

**Complete Data Flow:**

```
① SOS Trigger        →  Shake / Voice / Button
② Location Capture   →  GPS coordinates (expo-location)
③ Media Recording    →  15s audio via expo-av
④ Cloud Upload       →  Cloudinary (public URL)
⑤ Blockchain Hash    →  Evidence proof on Polygon Amoy
⑥ Evidence Saved     →  Local AsyncStorage + full metadata
⑦ SMS Dispatch       →  Twilio → up to 5 contacts
⑧ UI Updated         →  Evidence card appears in log
```

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js 16+ and npm
- Expo CLI: `npm install -g expo-cli`
- Android emulator or physical device with [Expo Go](https://expo.dev/go)
- Accounts: [Twilio](https://twilio.com), [Cloudinary](https://cloudinary.com)

---

### Step 1 — Clone & Install

```bash
git clone https://github.com/your-username/ShiELD-safety-app-for-women.git
cd ShiELD-safety-app-for-women

npm install

# iOS only (macOS required)
cd ios && pod install && cd ..
```

---

### Step 2 — Configure Environment Variables

```bash
cp .env.example .env
```

Then open `.env` and fill in your credentials:

```env
# ─── Twilio (SMS Alerts) ─────────────────────────────────
EXPO_PUBLIC_TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
EXPO_PUBLIC_TWILIO_AUTH_TOKEN=your_auth_token_here
EXPO_PUBLIC_TWILIO_PHONE_NUMBER=+1234567890

# ─── Cloudinary (Media Storage) ──────────────────────────
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

# ─── Blockchain (Polygon Amoy Testnet) ───────────────────
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
POLYGON_CHAIN_ID=80002

# ─── Firebase (Optional — future auth) ───────────────────
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
```

<details>
<summary><b>📖 How to get each credential</b></summary>

**Twilio**
1. Go to [console.twilio.com](https://console.twilio.com)
2. Copy **Account SID** and **Auth Token** from the dashboard
3. Under "Verified Caller IDs", add and verify your Twilio phone number
4. Use that number as `TWILIO_PHONE_NUMBER`

**Cloudinary**
1. Go to [cloudinary.com](https://cloudinary.com) and sign up
2. Copy your **Cloud Name** from the dashboard
3. Go to **Settings → Upload → Upload Presets** → create a new preset
4. Copy the preset name as `CLOUDINARY_UPLOAD_PRESET`

**Polygon Amoy**
- The RPC URL is already provided above — no account needed
- To deploy the smart contract, get free test MATIC from the [Polygon Faucet](https://faucet.polygon.technology/)

</details>

---

### Step 3 — Start the App

```bash
# Clear cache and start Expo
npx expo start -c
```

| Key | Action |
|-----|--------|
| `a` | Open on Android emulator |
| `i` | Open on iOS simulator (macOS only) |
| `w` | Open in browser (limited features) |

**On physical device:** Open Expo Go → scan the QR code shown in terminal.

---

### Step 4 — (Optional) Deploy Smart Contract

```bash
cd blockchain
npm install

# Compile contract
npx hardhat compile

# Deploy to Polygon Amoy
npx hardhat ignition deploy ./ignition/modules/SOSEvidence.js --network amoy
```

---

## 💡 Usage

### Triggering SOS

**Shake:** Rapidly shake your device 3+ times → recording starts automatically

**Voice:** Say "SOS" (if voice trigger is enabled in Settings) → hands-free activation

**Button:** Tap the large red SOS button on the home screen → instant activation

---

### Managing Emergency Contacts

1. Go to **Contacts** tab
2. Tap **Add Contact** → enter name + phone number → Save
3. First 5 contacts (by priority) receive SMS alerts
4. Long-press a contact to edit or remove

---

### Viewing Evidence

1. Go to **Evidence** tab
2. Browse chronological list of all SOS events
3. Tap a card → **"View Full Details"** for:
   - Location + Google Maps link
   - Audio playback
   - Blockchain proof hash
   - SMS message sent to contacts

---

### Checking Your Safety Score

The **Risk Assessment** card on the home screen updates every 10 seconds:

```
🟢 LOW      — Area is generally safe; continue normally
🟡 MEDIUM   — Stay alert; share location with a contact
🔴 HIGH     — Consider moving to a public space
🚨 CRITICAL — Trigger SOS or call emergency services
```

---

## 📁 Folder Structure

```
ShiELD-safety-app-for-women/
│
├── app/                          # Expo Router pages
│   ├── _layout.tsx               # Root layout & error boundary
│   ├── index.tsx                 # Entry point (redirect)
│   ├── Login.tsx                 # Login screen
│   ├── Signup.tsx                # Registration screen
│   ├── Permission.tsx            # Permission request screen
│   └── (tabs)/                   # Tab navigation
│       ├── _layout.tsx           # Tab router config
│       ├── index.tsx             # Home tab
│       ├── contacts.tsx          # Contacts tab
│       ├── evidence.tsx          # Evidence log tab
│       ├── map.tsx               # Map tab
│       └── settings.tsx          # Settings tab
│
├── screens/                      # Full-page screen components
│   ├── HomeScreen.tsx            # SOS button + risk card
│   ├── EvidenceScreen.tsx        # Evidence list
│   ├── EvidenceDetailsScreen.tsx # Evidence detail modal
│   ├── ContactsScreen.tsx        # Contact management
│   ├── MapScreen.tsx             # GPS map view
│   └── SettingsScreen.tsx        # User preferences
│
├── components/                   # Reusable UI components
│   ├── SOSButton.tsx             # Animated SOS trigger button
│   ├── EvidenceCard.tsx          # Evidence list item
│   ├── ContactCard.tsx           # Contact list item
│   ├── EmergencyCameraView.tsx   # Camera component
│   ├── LocationBadge.tsx         # Location display chip
│   ├── GlassCard.tsx             # Glassmorphism card
│   └── ...
│
├── services/                     # Business logic & API integrations
│   ├── sosHandler.ts             # Core SOS event orchestrator
│   ├── emergencyNotificationService.ts  # Contact notification
│   ├── smsService.ts             # Twilio SMS (direct API)
│   ├── blockchainService.ts      # Polygon interaction
│   ├── cloudinaryService.ts      # Media upload
│   ├── mediaRecordingService.ts  # Audio/video recording
│   ├── locationService.ts        # GPS positioning
│   ├── storageService.ts         # AsyncStorage wrapper
│   ├── permissionsHandler.ts     # Permission requests
│   ├── authService.js            # Auth logic
│   └── authContext.js            # Auth React context
│
├── hooks/                        # Custom React hooks
│   ├── useRiskMonitoring.ts      # ML risk calculation
│   ├── useMultiShakeDetection.ts # Multi-shake event
│   ├── useShakeDetection.ts      # Single shake event
│   └── useVoiceTrigger.ts        # Voice "SOS" detection
│
├── constants/
│   └── theme.ts                  # Colors, spacing, typography
│
├── blockchain/                   # Smart contract
│   ├── contracts/
│   │   └── SOSEvidence.sol       # Evidence storage contract
│   ├── hardhat.config.js         # Hardhat config
│   ├── ignition/modules/         # Deployment scripts
│   └── package.json
│
├── ml/                           # Machine learning risk model
│   ├── train_model.py            # Model training script
│   ├── risk_model.pkl            # Trained model artifact
│   └── server.py                 # Flask prediction API
│
├── backend/                      # Optional secure SMS backend
│   ├── server.js                 # Express proxy server
│   ├── package.json
│   └── .env
│
├── assets/
│   ├── screenshots/              # App screenshots (used in README)
│   ├── icon.jpg                  # App icon
│   └── adaptive-icon.jpg         # Android adaptive icon
│
├── .env                          # Environment variables (not committed)
├── .env.example                  # Environment variable template
├── app.json                      # Expo configuration
├── package.json
├── tsconfig.json
└── babel.config.js
```

---

## 🔐 Permissions Required

```json
{
  "android": {
    "permissions": [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION",
      "CAMERA",
      "RECORD_AUDIO",
      "READ_CONTACTS",
      "VIBRATE"
    ]
  }
}
```

All permissions are requested at first launch with clear explanations of why each is needed.

---

## 📝 Important Notes

<details>
<summary><b>Twilio SMS</b></summary>

- Required for SMS functionality
- Free tier provides **$15 credit** (~2,000 messages at $0.0075/SMS)
- Test phone numbers must be added to "Verified Caller IDs" in the Twilio console
- App continues functioning (evidence saved, blockchain anchored) even if SMS fails

</details>

<details>
<summary><b>Blockchain (Polygon Amoy)</b></summary>

- Fully optional — app works without it
- If blockchain sync fails, a demo hash is generated so the UI is unaffected
- Requires free test MATIC from the [Polygon Faucet](https://faucet.polygon.technology/)
- Evidence hashes are immutable once anchored — proof cannot be disputed

</details>

<details>
<summary><b>Cloudinary Media Storage</b></summary>

- Optional — evidence is saved locally if upload fails
- Public URLs are required for including media links in SMS
- Free tier: **25 GB storage + 25 GB bandwidth/month**

</details>

<details>
<summary><b>Troubleshooting</b></summary>

```bash
# App won't start or behaves oddly
npx expo start -c        # Clear Expo cache

# Module errors after pulling latest code
rm -rf node_modules && npm install

# SMS not sending
# → Check Twilio credentials in .env
# → Verify recipient number is in "Verified Caller IDs"

# Blockchain errors
# → Ensure your wallet has test MATIC
# → Confirm POLYGON_RPC_URL is reachable

# Location not working
# → Ensure location permissions are granted in device Settings
```

</details>

---

## 🗺️ Roadmap

### Near Term
- [ ] Photo evidence capture (in addition to audio/video)
- [ ] Custom SOS voice phrases in Settings
- [ ] Live location sharing duration control
- [ ] Emergency contact approval / confirmation system
- [ ] Incident categorization (accident, harassment, medical, etc.)

### Medium Term
- [ ] Firebase cloud backup for evidence log
- [ ] Push notifications for in-app SOS acknowledgments
- [ ] Offline mode with local caching and sync on reconnect
- [ ] Multi-language support (Hindi, Marathi, Tamil, etc.)
- [ ] Community-sourced safety heat map

### Long Term
- [ ] Web portal for evidence review by authorities
- [ ] Police department integration APIs
- [ ] Predictive safety routing ("avoid this area at night")
- [ ] Behavioral pattern analysis for proactive alerts
- [ ] Wearable integration (Apple Watch / WearOS SOS)

---

## 🤝 Contributing

Contributions that improve safety outcomes are welcome.

1. Fork the repositor
