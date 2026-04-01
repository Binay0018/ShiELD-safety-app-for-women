# ✅ SHEild Safety App - Authentication Setup Checklist

Complete this checklist to get your authentication system up and running.

---

## PHASE 1: PRE-SETUP (What's Already Done) ✅

- [x] Firebase dependencies installed
- [x] React Navigation dependencies installed
- [x] All authentication code created
- [x] All UI screens created
- [x] Navigation routing configured
- [x] Documentation written

**STATUS**: Ready for your configuration!

---

## PHASE 2: FIREBASE SETUP (Complete These Steps)

### Step 1: Create Firebase Project

- [ ] Go to https://console.firebase.google.com
- [ ] Click "Create Project"
- [ ] Name: "SHEild Safety App"
- [ ] Accept terms and continue
- [ ] Disable Google Analytics (recommended)
- [ ] Wait for project creation (1-2 minutes)
- [ ] Project created successfully

**Google Cloud Project ID**: `___________________________` (save this)

### Step 2: Enable Email/Password Authentication

- [ ] In Firebase console, click "Build" → "Authentication"
- [ ] Click "Get Started"
- [ ] Select "Email/Password" provider
- [ ] Click "Enable"
- [ ] Click "Save"
- [ ] Verify "Email/Password" shows as "Enabled"

### Step 3: Get Firebase Configuration

- [ ] In Firebase console, click "Settings" (⚙️) → "Project Settings"
- [ ] Find "Your apps" section
- [ ] If no app listed:
  - [ ] Click "Add App"
  - [ ] Select "Web" platform
  - [ ] Name it "SHEild Web"
  - [ ] Register the app
- [ ] In "Firebase SDK snippet", select "Config"
- [ ] Copy the entire config object

**Configuration Object** (10 second copy):

```javascript
const firebaseConfig = {
  apiKey: "___________________________________",
  authDomain: "______________________________.firebaseapp.com",
  projectId: "______________________________",
  storageBucket: "______________________________.appspot.com",
  messagingSenderId: "______________________",
  appId: "1:___________________:web:____________________________",
};
```

Copy these 6 values exactly:

1. **apiKey**: `_________________________________`
2. **authDomain**: `_________________________________`
3. **projectId**: `_________________________________`
4. **storageBucket**: `_________________________________`
5. **messagingSenderId**: `_________________________________`
6. **appId**: `_________________________________`

---

## PHASE 3: APP CONFIGURATION (Set Up Environment)

### Step 4: Create .env File

- [ ] In project root, create file named `.env` (just ".env", nothing else)
- [ ] Copy contents from `.env.example`
- [ ] Paste your Firebase values (from Phase 2 Step 3)
- [ ] Save file (Ctrl+S)

**File Location**:

```
SHEild Safety App/
├── .env          ← Create this file
├── app/
├── services/
└── ...
```

**File Contents**:

```
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
EXPO_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
EXPO_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID
```

- [ ] Verify all 6 values are filled
- [ ] No quotes around values (just the values themselves)
- [ ] No spaces after = sign
- [ ] Save file

### Step 5: Restart Expo with Cache Clear

- [ ] Open terminal in project directory
- [ ] Run: `npx expo start -c`
- [ ] Wait for message "Expo server is running at..."
- [ ] Press `i` to open iOS simulator (macOS) OR `a` for Android emulator (Windows/Mac)
- [ ] App should be loading...

**Expected Output**:

```
✅ Expo server is running at http://localhost:8081
✅ App loaded successfully
✅ Firebase initialized
```

---

## PHASE 4: TESTING (Verify It Works)

### Step 6: Test Signup

- [ ] App loaded on simulator/device
- [ ] See "Login" screen
- [ ] Click "Create Account" button
- [ ] Fill form:
  - [ ] Full Name: "Test User"
  - [ ] Email: "test@example.com"
  - [ ] Password: "Test@123456"
  - [ ] Confirm: "Test@123456"
- [ ] Click "Sign Up"
- [ ] Account created successfully
- [ ] Automatically navigated to Permission screen

**Expected**: Permission screen with 4 cards (Location, Camera, Microphone, Notifications)

### Step 7: Test Permissions

- [ ] Permission screen visible
- [ ] See 4 permission cards
- [ ] Click "Allow All Permissions"
- [ ] Simulator prompts for each permission
- [ ] Grant all permissions (tap "Allow")
- [ ] All 4 permissions show ✅ status
- [ ] Click "Continue to App"
- [ ] Home screen displayed

**Expected**: Tabs showing Home, Settings, Profile

### Step 8: Test Home & Settings

- [ ] On Home tab, see existing SOS features
- [ ] Click "Settings" tab
- [ ] See your email address
- [ ] See "Logout" button
- [ ] Click "Profile" tab
- [ ] See your name displayed

### Step 9: Test Logout & Re-login

- [ ] Go to Settings tab
- [ ] Click "Logout"
- [ ] Confirmation dialog appears
- [ ] Tap "Yes, Logout"
- [ ] Back to Login screen

**Expected**: Should see Login screen with empty fields

- [ ] Enter email: "test@example.com"
- [ ] Enter password: "Test@123456"
- [ ] Click "Sign In"
- [ ] Successfully logged in
- [ ] Permission screen appears (you already granted, so ✅ on each)
- [ ] Can access home with all permissions granted
- [ ] Home screen shows (session remembered!)

### Step 10: Test Session Persistence

- [ ] On Home screen after login
- [ ] Stop Expo (Ctrl+C in terminal)
- [ ] Close simulator
- [ ] Run: `npx expo start -c` again
- [ ] App loads on simulator
- [ ] **EXPECTED**: Should be logged in already! Not on login screen

**Expected**: If session persists, you're on Home screen directly!

---

## PHASE 5: ADVANCED TESTING (Optional)

### Step 11: Test Error Handling

- [ ] Go to Login screen
- [ ] Try invalid email: "notanemail"
- [ ] Should show error message
- [ ] Try weak password during signup (less than 6 chars)
- [ ] Should show validation error
- [ ] Try signup with same email twice
- [ ] Should show "Email already in use" error

### Step 12: Test Profile Display

- [ ] Click Profile tab
- [ ] Verify name matches what you signed up with
- [ ] Verify email matches
- [ ] Verify permission statuses show (should all be ✅)

### Step 13: Test Shake Detection (If SOS Features Work)

- [ ] On Home screen
- [ ] Shake device/simulator vigorously
- [ ] SOS trigger works as before
- [ ] SOS handler has access to authenticated user

---

## PHASE 6: VERIFICATION (Make Sure Everything Works)

### Final Checklist

- [ ] Signup works
- [ ] Permissions screen appears after signup
- [ ] Can grant permissions
- [ ] Can login to home
- [ ] Can logout
- [ ] Can re-login with same credentials
- [ ] Session persists after app restart
- [ ] Profile shows correct user info
- [ ] Error messages are clear and helpful
- [ ] All 4 permissions have proper UI explanations

---

## TEST CREDENTIALS

**Email**: test@example.com  
**Password**: Test@123456  
**Name**: Test User

You can create multiple test accounts if needed:

- test2@example.com / Test@123456
- admin@example.com / Admin@123456
- etc.

---

## TROUBLESHOOTING

### Issue: "Firebase not initializing"

**Solution**:

1. Check .env file exists and has all 6 values
2. Restart Expo with: `npx expo start -c` (cache clear important!)
3. Verify EXPO*PUBLIC* prefix on all env vars

### Issue: "Can't login with test account"

**Solution**:

1. Check email and password are correct
2. Go to Firebase console → Authentication → Users
3. Verify test account is listed
4. If not: create account through signup first

### Issue: "Permission screen not showing"

**Solution**:

1. This is expected if you already granted permissions
2. Go to Settings → Logout
3. Signup again with different email
4. Permission screen will appear

### Issue: "Session not persisting after restart"

**Solution**:

1. Clear app storage: Long press app → "Clear Storage"
2. Login again
3. Check AsyncStorage is working (should show in console logs)

### Issue: "Build errors in TypeScript"

**Solution**:

1. Close Expo terminal
2. Run: `npx tsc --noEmit` to see all errors
3. Check .env file syntax (no quotes around values)
4. Restart Expo

### Issue: "Blank screen after login"

**Solution**:

1. Allow all permissions when prompted
2. Check that permissions were actually granted (check device settings)
3. Restart app
4. If still blank: Check console for errors (Shift+M in Expo)

---

## SUPPORT RESOURCES

**Need detailed setup?**
→ Read `AUTHENTICATION_SETUP.md`

**Quick start guide?**
→ Read `QUICK_START_AUTH.md`

**Want to build backend?**
→ Read `INTEGRATION_GUIDE.md`

**Overview of everything?**
→ Read `AUTH_IMPLEMENTATION_SUMMARY.md`

**Lost?**
→ Read `DOCUMENTATION_INDEX.md`

---

## SUCCESS! ✅

When you check all boxes in PHASE 4 and PHASE 5, your authentication system is working perfectly!

**Next Steps**:

1. ✅ Get authentication working (you are here)
2. → Read INTEGRATION_GUIDE.md for backend setup
3. → Create Firestore database
4. → Build backend API
5. → Deploy to production

---

**Estimated Time**: 15-20 minutes total  
**Difficulty**: Easy (Just copy-paste config)  
**Support**: All docs included in project

**Good luck! 🚀**
