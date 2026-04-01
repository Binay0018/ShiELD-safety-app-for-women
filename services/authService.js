import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { auth } from './firebaseConfig';

/**
 * Authentication Service
 * Handles all Firebase Auth operations: signup, login, logout
 */

export const authService = {
  /**
   * Create a new user account with email and password
   * @param {string} email - User email
   * @param {string} password - User password (minimum 6 characters)
   * @param {string} displayName - User's display name (optional)
   * @returns {Promise<{user: object, error: null} | {user: null, error: string}>}
   */
  async signup(email, password, displayName = '') {
    try {
      console.log('📝 Creating new account:', email);

      // Create user account
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      console.log('✅ Account created:', user.uid);

      // Update profile with display name if provided
      if (displayName) {
        await updateProfile(user, { displayName });
        console.log('👤 Display name set:', displayName);
      }

      return {
        user: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || '',
        },
        error: null,
      };
    } catch (error) {
      console.error('❌ Signup failed:', error.code, error.message);

      // Handle specific Firebase errors
      let errorMessage = 'Signup failed. Please try again.';

      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Please login instead.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password must be at least 6 characters.';
      }

      return {
        user: null,
        error: errorMessage,
      };
    }
  },

  /**
   * Sign in user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<{user: object, error: null} | {user: null, error: string}>}
   */
  async login(email, password) {
    try {
      console.log('🔑 Attempting login:', email);

      const { user } = await signInWithEmailAndPassword(auth, email, password);
      console.log('✅ Login successful:', user.uid);

      return {
        user: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || '',
        },
        error: null,
      };
    } catch (error) {
      console.error('❌ Login failed:', error.code, error.message);

      // Handle specific Firebase errors
      let errorMessage = 'Login failed. Please try again.';

      if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed login attempts. Please try again later.';
      }

      return {
        user: null,
        error: errorMessage,
      };
    }
  },

  /**
   * Sign out current user
   * @returns {Promise<{success: boolean, error: null} | {success: false, error: string}>}
   */
  async logout() {
    try {
      console.log('👋 Logging out...');
      await signOut(auth);
      console.log('✅ Logout successful');

      return {
        success: true,
        error: null,
      };
    } catch (error) {
      console.error('❌ Logout failed:', error);
      return {
        success: false,
        error: 'Logout failed',
      };
    }
  },

  /**
   * Get current authenticated user
   * @returns {object|null} Current user object or null
   */
  getCurrentUser() {
    return auth.currentUser;
  },

  /**
   * Subscribe to auth state changes
   * Called when user logs in/out or app restarts
   * @param {function} callback - Function called with (user) when auth state changes
   * @returns {function} Unsubscribe function
   */
  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log('👤 User authenticated:', user.email);
        callback({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || '',
        });
      } else {
        console.log('👤 No user authenticated');
        callback(null);
      }
    });
  },

  /**
   * Get current user's ID token (useful for backend API calls)
   * @returns {Promise<string|null>}
   */
  async getIdToken() {
    try {
      const user = auth.currentUser;
      if (user) {
        return await user.getIdToken();
      }
      return null;
    } catch (error) {
      console.error('❌ Failed to get ID token:', error);
      return null;
    }
  },
};
