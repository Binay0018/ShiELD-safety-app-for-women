# 🚀 Quick Start Guide - Authentication System

## 5-Minute Setup

### 1. Create `.env` File

Create a file named `.env` in project root:

```bash
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyDxZ_YourKeyHere
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

👉 **Get these values from:** [Firebase Console](https://console.firebase.google.com)

### 2. Restart Expo

```bash
# Stop current Expo server (Ctrl+C)
# Clear cache
npx expo start -c
```

### 3. Test the App

1. **Signup:**
   - Tap "Create Account"
   - Enter email, name, password
   - Should show Permission Screen ✅

2. **Permissions:**
   - Tap "Allow All Permissions"
   - Grant OS permissions
   - Should show Home Screen ✅

3. **Logout & Login:**
   - Go to Settings → Logout
   - Login with same credentials
   - Should go straight to Home ✅

---

## What Was Built

### 🔐 Authentication System

- ✅ Firebase signup with email & password
- ✅ Persistent login (survives app restart)
- ✅ Automatic logout
- ✅ Error handling for common cases

### 📋 Permission Flow

- ✅ Location, camera, microphone, notifications
- ✅ Shown ONLY after login
- ✅ Beautiful UI explaining each permission
- ✅ Graceful handling if permissions denied

### 🧭 Navigation

- ✅ Smart routing based on auth state
- ✅ Login → Permissions → Home flow
- ✅ Persistent session

### 👤 User Screens

- ✅ Login Screen
- ✅ Signup Screen
- ✅ Permission Screen
- ✅ Settings (with logout)
- ✅ Profile

---

## File Reference

### Core Auth Files

| File                            | Purpose                         |
| ------------------------------- | ------------------------------- |
| `services/firebaseConfig.js`    | Firebase setup                  |
| `services/authService.js`       | Login/signup/logout logic       |
| `services/authContext.js`       | Global auth state (`useAuth()`) |
| `services/permissionsModule.js` | Permission requests             |
| `app/_layout.tsx`               | Navigation logic                |

### Screen Files

| File                           | Route         | Purpose              |
| ------------------------------ | ------------- | -------------------- |
| `screens/LoginScreen.tsx`      | `/Login`      | Email/password login |
| `screens/SignupScreen.tsx`     | `/Signup`     | Create account       |
| `screens/PermissionScreen.tsx` | `/Permission` | Request permissions  |
| `app/settings.tsx`             | `/settings`   | Settings & logout    |
| `app/profile.tsx`              | `/profile`    | User profile         |

---

## Common Tasks

### Get Current User

```typescript
import { useAuth } from "../services/authContext";

function MyScreen() {
  const { user } = useAuth();

  console.log(user?.email); // User email
  console.log(user?.displayName); // Full name
  console.log(user?.uid); // Unique ID
}
```

### Login User Programmatically

```typescript
const { login } = useAuth();

const result = await login("user@example.com", "password123");

if (result.error) {
  Alert.alert("Login failed", result.error);
} else {
  // Auto-navigates to Permission screen
}
```

### Create New User

```typescript
const { signup } = useAuth();

const result = await signup("user@example.com", "password123", "John Doe");

// Shows Permission screen on success
```

### Check Permissions

```typescript
import { permissionsModule } from "../services/permissionsModule";

const permissions = await permissionsModule.checkPermissionStatus();

if (permissions.location) {
  console.log("Location enabled");
}
```

### Get User's Auth Token

```typescript
import { authService } from "../services/authService";

const token = await authService.getIdToken();
// Use in API call headers: Authorization: Bearer {token}
```

---

## Testing Without Firebase

For quick testing without Firebase:

1. Comment out Firebase initialization in `_layout.tsx`
2. Mock the `useAuth()` hook:

```typescript
// services/authContext.js - Add mock mode
const mockUser = {
  uid: "12345",
  email: "test@example.com",
  displayName: "Test User",
};

// Then in development, return mock user
```

---

## Important Notes

⚠️ **Must Do First:**

1. Create Firebase project
2. Enable Email/Password auth
3. Create `.env` file with credentials
4. Restart Expo with `-c` flag

✅ **Security:**

- Firebase auto-protects passwords (SHA-256)
- Auth tokens auto-refresh
- No manual password storage needed
- HTTPS enforced on all connections

🔄 **Session Persistence:**

- User stays logged in after app restart
- Stored securely in AsyncStorage
- Session automatically expires after 1 hour of inactivity
- New login extends session

---

## Next Steps

1. **Setup Backend**
   - Create API endpoints for user data
   - Store profile, contacts, recordings

2. **Add Features**
   - Email verification on signup
   - Forgot password flow
   - Update profile picture
   - Save emergency contacts

3. **Enhance Security**
   - Add multi-factor authentication
   - Implement password strength requirements
   - Add session timeout

---

## Debugging

### Check Auth State

```typescript
// In console
import { authService } from "./services/authService";
authService.getCurrentUser(); // Should return user object
```

### View Firebase Logs

Firebase Console → Authentication → All users
Shows signup/login activity and errors

### Enable Debug Mode

```javascript
// In firebaseConfig.js
firebase.auth().setPersistence(AUTH.Persistence.LOCAL);
firebase.auth().useEmulator("http://localhost:9099");
```

---

## Support

If something doesn't work:

1. **Check `.env` file** - All keys present and correct?
2. **Restart Expo** - App didn't pick up new env vars?
3. **Check Firebase Console** - Project created and auth enabled?
4. **Clear cache** - `npx expo start -c`
5. **Check terminal** - Any Firebase errors shown?

---

See [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md) for detailed setup instructions.
