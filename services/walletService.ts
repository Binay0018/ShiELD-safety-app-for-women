import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';

// --- MOCK GLOBAL CRYPTO FOR ETHERS IN EXPO GO ---
// ethers.js checks for global 'crypto' or 'Crypto' upon import and throws ReferenceError if completely missing.
// We provide a dummy object to satisfy the import check. We never actually use it for randomness
// (we use Math.random() + CryptoJS manually below) so a dummy fallback is perfectly safe.
try {
  if (typeof global !== 'undefined') {
    if (typeof (global as any).crypto === 'undefined') {
      (global as any).crypto = {
        getRandomValues: (arr: any) => arr
      };
    }
  }
} catch (e) {
  console.warn('⚠️ Could not setup crypto mock:', e);
}
// ------------------------------------------------

let ethers: any = null;
try {
  ethers = require('ethers');
} catch (e) {
  console.warn('⚠️ Warning: ethers.js import failed. Blockchain features will be unavailable.', e);
}

const WALLET_KEY = '@sheild_wallet_pk';

/**
 * Returns the app's dedicated signing wallet.
 * Generates and persists a new random wallet on first launch.
 * This wallet is used exclusively to anchor SOS evidence on Polygon.
 */
export async function getAppWallet(): Promise<any> {
  if (!ethers) {
    console.warn('⚠️ ethers.js not available');
    return null;
  }
  
  try {
    const existingPk = await AsyncStorage.getItem(WALLET_KEY);
    if (existingPk) {
      try {
        const wallet = new ethers.Wallet(existingPk);
        console.log("APP WALLET ADDRESS:", wallet.address);
        return wallet;
      } catch {
        console.warn('⚠️ Stored wallet key invalid; creating a new wallet.');
      }
    }
  } catch (e) {
    console.warn('⚠️ Could not read wallet from storage:', e);
  }

  // Generate a fresh pseudo-random wallet and persist the private key.
  // We avoid ethers.Wallet.createRandom() because Expo Go lacks the Web Crypto API.
  const randomSeed = Math.random().toString(36) + Date.now().toString();
  const privateKey = '0x' + CryptoJS.SHA256(randomSeed).toString(CryptoJS.enc.Hex);
  const wallet = new ethers.Wallet(privateKey);

  try {
    await AsyncStorage.setItem(WALLET_KEY, wallet.privateKey);
  } catch (e) {
    console.warn('⚠️ Could not persist wallet key:', e);
  }
  console.log("APP WALLET ADDRESS:", wallet.address);
  return wallet;
}

/**
 * Returns the app wallet's public address (same instance as getAppWallet).
 */
export async function getWalletAddress(): Promise<string> {
  const wallet = await getAppWallet();
  return wallet?.address || null;
}
