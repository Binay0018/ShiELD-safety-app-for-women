# 🔐 Firebase Authentication & Permission System Setup Guide

## Overview

This guide explains the complete authentication system implemented for the SHEild Safety App, including Firebase Auth, permission flow, and app navigation.

---

## Architecture

### Components

1. **Firebase Configuration** (`services/firebaseConfig.js`)
   - Initializes Firebase with environment variables
   - Manages Auth persistence using AsyncStorage

2. **Authentication Service** (`services/authService.js`)
   - `signup()` - Create new account
   - `login()` - Sign in to existing account
   - `logout()` - Sign out user
   - `getCurrentUser()` - Get current auth user
   - `onAuthStateChanged()` - Listen to auth state changes
   - `getIdToken()` - Get JWT token for API calls

3. **Auth Context** (`services/authContext.js`)
   - Global auth state management
   - Provides to entire app via `useAuth()` hook
   - Manages:
     - `user` - Current authenticated user
     - `isLoading` - Auth state check in progress
     - `isPermissionScreenDone` - Whether permissions were granted
     - `signup()`, `login()`, `logout()` functions
     - `markPermissionScreenDone()` - Set permission flag

4. **Permission Module** (`services/permissionsModule.js`)
   - Request location, camera, microphone, notifications
   - Check current permission status
   - Get permission descriptions for UI
   - Show permission alerts

5. **Screens**
   - `LoginScreen` - Email/password login
   - `SignupScreen` - Account creation
   - `PermissionScreen` - Permission grant UI
   - `HomeScreen` - Main app (SOS features)
   - `SettingsScreen` - Logout and settings
   - `ProfileScreen` - User profile info

---

## Setup Instructions

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create Project"
3. Enter project name: "SHEild Safety App"
4. Enable Google Analytics (optional)
5. Click "Create Project"

### Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication** (left sidebar)
2. Click **"Get Started"**
3. Select **"Email/Password"** as sign-in method
4. Enable it and click **"Save"**

### Step 3: Get Firebase Config

1. Go to **Project Settings** (gear icon, top-left)
2. Scroll down to **"Your apps"** section
3. Click on **Web** app (or create one if needed)
4. Copy the entire config object
5. Create `.env` file in project root (copy from `.env.example`)
6. Paste Firebase credentials into `.env`

Example `.env` file:

```bash
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyDxZ_abc123...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=sheild-app-abc123.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=sheild-app-abc123
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=sheild-app-abc123.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abc123def456
```

### Step 4: Test Authentication

After configuring Firebase:

1. **Restart Expo** for env variables to load
2. **Test Signup:**
   - Click "Create Account" on Login screen
   - Enter: email, full name, password, confirm password
   - Should redirect to Permission Screen on success

3. **Test Login:**
   - Click "Sign In"
   - Use email/password from signup
   - Should redirect to Permission Screen on success

4. **Test Permissions:**
   - On Permission Screen, click "Allow All Permissions"
   - Grant permissions when prompted by OS
   - Should redirect to Home Screen (SOS app)

5. **Test Logout:**
   - Go to Settings tab
   - Click "Logout"
   - Should redirect to Login Screen

---

## App Flow

```
App Launch
    ↓
Check Firebase Auth State (loading)
    ↓
┌─────────────────────────────────────┐
│ Is user authenticated?              │
├─────────────┬───────────────────────┤
│ NO          │ YES                   │
│             │                       │
↓             ↓                       ↓
Login     ┌─────────────────────┐
Screen    │ Has completed       │
  ↓       │ permission screen?  │
Signup    ├────────┬────────────┤
Screen    │ NO     │ YES        │
  ↓       │        │            │
Auth      ↓        ↓            ↓
State  Permission  Home      Home
Update  Screen    Screen    Screen
  ↓        ↓        ↓
  └────────┴────────┘
  [Same flow continues]
```

---

## File Structure

```
services/
├── firebaseConfig.js          # Firebase initialization
├── authService.js             # Firebase auth functions
├── authContext.js             # Global auth state (useAuth hook)
├── permissionsModule.js       # Permission request logic
├── sosHandler.ts              # SOS trigger (existing)
└── ...                        # Other services

screens/
├── LoginScreen.tsx            # Login UI
├── SignupScreen.tsx           # Signup UI
├── PermissionScreen.tsx       # Permission request UI
├── HomeScreen.tsx             # Main SOS app
├── SettingsScreen.tsx         # Settings/logout
└── ...

app/
├── _layout.tsx                # Root layout with Auth routing
├── Login.tsx                  # Login route
├── Signup.tsx                 # Signup route
├── Permission.tsx             # Permission route
├── Home.tsx                   # Home/app route
├── settings.tsx               # Settings route
├── profile.tsx                # Profile route
├── (tabs)/                    # Tab-based navigation
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── contacts.tsx
│   ├── evidence.tsx
│   ├── map.tsx
│   └── settings.tsx
└── ...
```

---

## Usage in Components

### Get Auth State

```typescript
import { useAuth } from '../services/authContext';

function MyComponent() {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return <Text>Loading...</Text>;
  }

  if (!user) {
    return <Text>Not logged in</Text>;
  }

  return (
    <View>
      <Text>Welcome, {user.displayName}</Text>
      <TouchableOpacity onPress={logout}>
        <Text>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}
```

### Make Authenticated API Calls

```typescript
import { authService } from "../services/authService";

async function callBackendAPI() {
  try {
    const token = await authService.getIdToken();

    const response = await fetch("https://your-api.com/data", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("API error:", error);
  }
}
```

### Check Permissions

```typescript
import { permissionsModule } from "../services/permissionsModule";

async function checkAndRequestPermissions() {
  const status = await permissionsModule.checkPermissionStatus();

  if (!status.location) {
    console.log("Location permission not granted");
  }
}
```

---

## Security Best Practices

### 1. Email Verification

Add email verification after signup:

```typescript
await user.sendEmailVerification();
```

### 2. Password Security

- Minimum 6 characters (enforced by Firebase)
- Consider adding stronger requirements
- Never store passwords client-side

### 3. Data Validation

```typescript
// Always validate input before sending to auth
if (email.length < 5) {
  Alert.alert("Invalid email");
  return;
}
```

### 4. Token Handling

- ID tokens are automatically refreshed by Firebase
- Use `getIdToken()` for API calls
- Never manually manage token expiry

### 5. Secure Storage

- Firebase uses asyncStorage by default
- Data encrypted at rest
- Session persists across app restarts

### 6. CORS Configuration

In Firebase Console → Firestore/Storage → Security & Rules:

```
// Restrict to your domain only
rules_version = '2';
service firebase.storagebucket.com {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## Error Handling

### Common Auth Errors

| Error Code                  | Meaning                  | Solution                     |
| --------------------------- | ------------------------ | ---------------------------- |
| `auth/email-already-in-use` | Email registered         | Direct users to login screen |
| `auth/invalid-email`        | Invalid email format     | Show email format hint       |
| `auth/weak-password`        | Password < 6 chars       | Ask for stronger password    |
| `auth/user-not-found`       | Email not registered     | Suggest signup               |
| `auth/wrong-password`       | Incorrect password       | Ask to try again or reset    |
| `auth/too-many-requests`    | Too many failed attempts | Show retry timer             |

### Handle in Components

```typescript
const { login } = useAuth();

const handleLogin = async () => {
  const result = await login(email, password);

  if (result.error) {
    // User-friendly error message
    Alert.alert("Login Failed", result.error);
  } else {
    // Success - navigation handled by AuthContext
  }
};
```

---

## Testing

### Test Credentials

During development, use these for quick testing:

```
Email: test@example.com
Password: password123
Full Name: Test User
```

### Test Scenarios

1. **First Time User**
   - Sign up → Permission Screen → Home

2. **Returning User**
   - Login → Home (skips permission screen)

3. **Invalid Credentials**
   - Login with wrong password → Error message

4. **Permission Denial**
   - Skip permissions → Home (with limited features)

5. **Session Persistence**
   - Login → Close app → Open app → Still logged in

6. **Logout**
   - Logout → Login Screen → New login starts permission flow again

---

## Troubleshooting

### Firebase Not Initializing

```
Error: Firebase app not initialized
Fix: Check .env file has all required keys
```

### Auth State Not Updating

```
Error: useAuth() returning null after login
Fix: Ensure AuthProvider wraps RootNavigator
```

### Permissions Not Requesting

```
Error: Permission modal not appearing
Fix: Ensure user is on PermissionScreen (not Home)
```

### Token Expired

```
Error: 401 Unauthorized on API calls
Fix: Firebase auto-refreshes tokens, check network
```

---

## Next Steps

1. **Email Verification**
   - Send verification email on signup
   - Block features until verified

2. **Password Reset**
   - Add "Forgot Password" link
   - Send password reset email

3. **Social Login**
   - Add Google login option
   - Add Facebook login option

4. **Multi-factor Authentication**
   - Add phone number verification
   - Add authenticator app support

5. **Analytics**
   - Track signup/login events
   - Monitor auth error rates

6. **Backend Integration**
   - Store user profile in Firestore
   - Save emergency contacts
   - Store SOS recordings metadata

---

## More Information

- [Firebase Auth Docs](https://firebase.google.com/docs/auth)
- [Firebase React Native Guide](https://rnfirebase.io/)
- [Expo Auth Documentation](https://docs.expo.dev/guides/authentication/)
- [React Navigation Documentation](https://reactnavigation.org/)

---

## Support

For issues or questions:

1. Check Firebase Console for error logs
2. Enable Firebase debug logging in console
3. Check network tab for API errors
4. Review error messages in auth.js catch blocks
