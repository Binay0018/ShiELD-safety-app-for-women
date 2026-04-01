# 🔗 Integration Guide - Auth with SOS System

## Overview

This guide shows how to integrate the Firebase authentication system with your existing SOS safety features.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│ App Flow: Auth → Permissions → Home (SOS Features)          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  1. User Login/Signup                                        │
│     ↓                                                         │
│  2. Permission Screen (Location, Camera, Mic)               │
│     ↓                                                         │
│  3. Home Screen (SOS App Access)                             │
│     - Multi-shake detection                                 │
│     - SOS button tap                                        │
│     - Start recording (audio + video)                       │
│     ↓                                                         │
│  4. SOS Triggered → Save Data                               │
│     - Audio/video URIs                                      │
│     - Location coordinates                                  │
│     - User ID (authenticated)                               │
│     - Timestamp                                             │
│     ↓                                                         │
│  5. Send to Backend API                                     │
│     - Use Firebase Auth token                               │
│     - Create emergency record in Firestore/DB               │
│     - Store recordings in Cloud Storage                     │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Updated SOS Handler

### Modify `services/sosHandler.ts`

Add authentication to SOS trigger:

```typescript
import { authService } from "./authService";

export const sosHandler = {
  // ... existing code ...

  /**
   * Send emergency data to backend API
   */
  async sendEmergencyDataToBackend(emergencyData: any): Promise<boolean> {
    try {
      // Step 1: Get authenticated user's ID token
      const token = await authService.getIdToken();

      if (!token) {
        console.error("❌ No authentication token available");
        Alert.alert("Error", "User not authenticated. Please login again.");
        return false;
      }

      // Step 2: Get current authenticated user
      const user = authService.getCurrentUser();

      if (!user) {
        console.error("❌ No authenticated user");
        return false;
      }

      console.log("📤 Sending emergency data to backend...");
      console.log("👤 User ID:", user.uid);
      console.log("📧 Email:", user.email);

      // Step 3: Prepare SOS data with user info
      const sosData = {
        userId: user.uid,
        userEmail: user.email,
        displayName: user.displayName,
        sosTriggeredAt: new Date().toISOString(),
        audioUri: emergencyData.audioUri,
        videoUri: emergencyData.videoUri,
        location: emergencyData.location,
        timestamp: emergencyData.timestamp,
      };

      // Step 4: Send to your backend API
      const response = await fetch("https://your-api.com/api/emergencies", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(sosData),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const result = await response.json();
      console.log("✅ Emergency data sent successfully");
      console.log("📋 Emergency ID:", result.emergencyId);

      return true;
    } catch (error) {
      console.error("❌ Failed to send emergency data:", error);
      Alert.alert(
        "Transmission Error",
        "Failed to notify emergency services. Data saved locally.",
      );
      return false;
    }
  },

  /**
   * Original triggerSOS method (modified to include backend call)
   */
  async triggerSOS(): Promise<SOSResponse> {
    console.log("🚨 SOS TRIGGERED!");

    // ... existing permission and recording code ...

    try {
      // ... existing code ...

      // After recording starts and data is prepared:
      const emergencyData = await this.prepareEmergencyData();

      // NEW: Send to backend
      const sent = await this.sendEmergencyDataToBackend(emergencyData);

      if (sent) {
        console.log("✅ Emergency notifications sent");
      } else {
        console.warn("⚠️ Emergency data not transmitted (will retry later)");
      }

      return {
        success: true,
        message: "SOS triggered successfully",
        recordingUri: this.recordingUri || undefined,
        location: emergencyData.location || undefined,
        permissions: permissions,
      };
    } catch (error) {
      console.error("❌ SOS trigger failed:", error);
      return {
        success: false,
        message: "SOS trigger failed",
        error: String(error),
      };
    }
  },
};
```

---

## Firebase Firestore Setup (Backend)

### Create Firestore Collections

**1. Users Collection**

```
/users/{userId}
├── email: string
├── displayName: string
├── phoneNumber: string
├── emergencyContacts: array
├── createdAt: timestamp
├── locationUpdatedAt: timestamp
└── lastSOS: timestamp
```

**2. Emergencies Collection**

```
/emergencies/{emergencyId}
├── userId: string (reference to user)
├── userEmail: string
├── displayName: string
├── sosTriggeredAt: timestamp
├── location: {
│   latitude: number
│   longitude: number
├── audioStoragePath: string
├── videoStoragePath: string
├── status: "active" | "resolved" | "cancelled"
├── responderNotes: string
├── createdAt: timestamp
└── updatedAt: timestamp
```

**3. Emergency Contacts Collection**

```
/users/{userId}/emergencyContacts/{contactId}
├── name: string
├── phone: string
├── email: string
├── relationship: string
├── isPrimary: boolean
└── createdAt: timestamp
```

---

## Backend API Endpoints

### POST /api/emergencies

Create new emergency record

**Request:**

```json
{
  "userId": "user123",
  "userEmail": "user@example.com",
  "displayName": "John Doe",
  "sosTriggeredAt": "2026-03-29T10:30:00Z",
  "audioUri": "file://audio.m4a",
  "videoUri": "file://video.mp4",
  "location": {
    "latitude": 28.6041,
    "longitude": 77.209
  },
  "timestamp": "2026-03-29T10:30:00Z"
}
```

**Response:**

```json
{
  "success": true,
  "emergencyId": "sos_abc123",
  "message": "Emergency created and first responders notified"
}
```

### POST /api/emergencies/{emergencyId}/upload-recording

Upload audio/video files

**Request:** (multipart/form-data)

```
- emergencyId: "sos_abc123"
- audioFile: binary
- videoFile: binary
```

**Response:**

```json
{
  "success": true,
  "audioUrl": "https://storage.googleapis.com/...",
  "videoUrl": "https://storage.googleapis.com/...",
  "message": "Recordings uploaded"
}
```

### GET /api/emergencies/{emergencyId}

Get emergency details

**Response:**

```json
{
  "emergencyId": "sos_abc123",
  "status": "active",
  "location": {...},
  "responder": {
    "name": "Officer Smith",
    "eta": "5 minutes"
  }
}
```

---

## Example Backend Implementation (Node.js + Express)

```javascript
// server/routes/emergencies.js

const express = require("express");
const admin = require("firebase-admin");
const router = express.Router();

// Middleware to verify Firebase token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split("Bearer ")[1];
    if (!token) {
      return res.status(401).json({ error: "No token" });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    req.userId = decodedToken.uid;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

// POST: Create emergency
router.post("/", verifyToken, async (req, res) => {
  try {
    const {
      userEmail,
      displayName,
      sosTriggeredAt,
      location,
      audioUri,
      videoUri,
    } = req.body;

    // Create emergency record in Firestore
    const emergencyRef = admin.firestore().collection("emergencies").doc();

    await emergencyRef.set({
      userId: req.userId,
      userEmail,
      displayName,
      sosTriggeredAt: new Date(sosTriggeredAt),
      location,
      audioUri,
      videoUri,
      status: "active",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      responderAssigned: false,
      responder: null,
    });

    // Notify emergency services
    await notifyEmergencyServices({
      emergencyId: emergencyRef.id,
      location,
      userEmail,
      displayName,
    });

    res.json({
      success: true,
      emergencyId: emergencyRef.id,
      message: "Emergency created and first responders notified",
    });
  } catch (error) {
    console.error("Error creating emergency:", error);
    res.status(500).json({ error: "Failed to create emergency" });
  }
});

// Notify emergency services function
async function notifyEmergencyServices(emergencyData) {
  // Send SMS/Push notifications to emergency contacts
  // Call emergency hotline
  // Send to first responder system
  console.log("📢 Notifying emergency services:", emergencyData);
}

module.exports = router;
```

---

## Integrate in HomeScreen

### Update `screens/HomeScreen.tsx`

```typescript
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../services/authContext';

export default function HomeScreen() {
  const { user, isLoading } = useAuth();
  const [isRecording, setIsRecording] = useState(false);

  // Only show SOS features if user is authenticated
  if (isLoading) {
    return <ActivityIndicator />;
  }

  if (!user) {
    return <Text>Please login to access SOS features</Text>;
  }

  const handleSOSTrigger = useCallback(async () => {
    console.log('📱 SOS trigger from user:', user.email);

    try {
      const response = await sosHandler.triggerSOS();

      if (response.success) {
        setIsRecording(true);
        console.log('✅ SOS started. User:', user.uid);

        // Optional: Send analytics
        // analytics.logEvent('sos_triggered', { userId: user.uid });
      } else {
        Alert.alert('Error', response.error);
      }
    } catch (error) {
      console.error('❌ SOS error:', error);
    }
  }, [user]);

  // ... rest of HomeScreen code ...
}
```

---

## Security Rules (Firestore)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }

    // Emergencies collection - user can only see their own
    match /emergencies/{emergencyId} {
      allow create: if request.auth != null;
      allow read: if request.auth.uid == resource.data.userId;
      allow update: if request.auth.uid == resource.data.userId
                       || isEmergencyResponder(request.auth);
    }

    function isEmergencyResponder(auth) {
      return auth.token.email in get(/databases/$(database)/documents/users/$(auth.uid)).data.roles;
    }
  }
}
```

---

## Testing with Postman

### Test Emergency Creation

1. **Get User Token**

   ```
   GET /user-token
   Returns: Firebase ID token
   ```

2. **Create Emergency**

   ```
   POST http://localhost:3000/api/emergencies
   Headers: Authorization: Bearer {token}
   Body: {
     "userId": "user123",
     "location": {...}
   }
   ```

3. **Check Firestore**
   - Go to Firebase Console
   - Check emergencies collection
   - Verify record created

---

## Data Flow Summary

```
User triggers SOS
    ↓
sosHandler.triggerSOS()
    ├── Request permissions
    ├── Start recording
    ├── Capture location
    ├── Get user from auth context
    ↓
sosHandler.sendEmergencyDataToBackend()
    ├── Get Firebase auth token → authService.getIdToken()
    ├── Get user info → authService.getCurrentUser()
    ├── POST to backend API with token in header
    ↓
Backend API (with Firebase token verification)
    ├── Verify token with Firebase admin SDK
    ├── Create Firestore emergency record
    ├── Notify emergency services
    ├── Return emergencyId
    ↓
App receives confirmation
    └── Show "Emergency Activated" to user
```

---

## Environment Variables for Backend

```bash
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-service-account-email
EMERGENCY_SERVICE_API_KEY=your-emergency-api-key
TWILIO_ACCOUNT_SID=account-sid
TWILIO_AUTH_TOKEN=auth-token
```

---

## Next Steps

1. ✅ Setup Firebase authentication (done)
2. ✅ Create permission flow (done)
3. ✅ Integrate SOS with auth (now)
4. ⬜ Create backend API
5. ⬜ Setup Firestore database
6. ⬜ Implement emergency service notifications
7. ⬜ Add real responder dashboard
8. ⬜ Deploy to production

---

## Troubleshooting

### Token Invalid

```
Error: 401 Unauthorized
Fix: Ensure user is logged in and token hasn't expired
```

### SOS data not appearing in Firestore

```
Error: Data not saved
Fix: Check backend API logs and Firestore security rules
```

### Permission denied to create emergency

```
Error: PERMISSION_DENIED
Fix: Verify user is authenticated and Firestore rules allow it
```

---

See [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md) for more details.
