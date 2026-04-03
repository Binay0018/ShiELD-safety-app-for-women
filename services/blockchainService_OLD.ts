import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';
import { getAppWallet } from './walletService';

const HARDHAT_RPC = process.env.EXPO_PUBLIC_HARDHAT_RPC || 'http://127.0.0.1:8545';

const HARDHAT_PRIVATE_KEY =
  process.env.EXPO_PUBLIC_HARDHAT_PRIVATE_KEY ||
  '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';

const PENDING_CHAIN_KEY = '@sheild_pending_chain_proofs';
const LOCAL_STORAGE_BLOCKCHAIN_KEY = '@sheild_blockchain_stores';

const SOSEVIDENCE_ABI = [
  'function storeEvidence(string memory hash) public',
];

export type EvidenceProof = {
  proofId: string;
  hash: string;
  timestamp: number;
  location?: { latitude: number; longitude: number };
  mediaUrl?: string | null;
};

export type AnchorEvidenceResult = {
  success: boolean;
  status: 'stored_on_chain' | 'pending_sync';
  mode: 'hardhat' | 'polygon' | 'local';
  txHash?: string;
  displayTxHash: string;
  errorMessage?: string;
};

// ✅ FIXED: HASH GENERATION
export async function generateEvidenceHash(
  latitude: number | null,
  longitude: number | null,
  timestamp: number,
  mediaUrl: string | null
): Promise<EvidenceProof> {
  const payload = JSON.stringify({
    latitude,
    longitude,
    timestamp,
    mediaUrl,
  });

  const fullHash = CryptoJS.SHA256(payload).toString(CryptoJS.enc.Hex);
  const proofId = fullHash.substring(0, 12).toUpperCase();

  return {
    proofId,
    hash: fullHash,
    timestamp,
    location:
      latitude !== null && longitude !== null
        ? { latitude, longitude }
        : undefined,
    mediaUrl: mediaUrl || null,
  };
}

// ✅ DEMO TX HASH
function generateDemoTxHash(hash: string) {
  return '0x' + CryptoJS.SHA256(hash + Date.now()).toString().slice(0, 64);
}

// ✅ SAVE LOCAL
async function saveLocal(data: any) {
  const raw = await AsyncStorage.getItem(LOCAL_STORAGE_BLOCKCHAIN_KEY);
  const list = raw ? JSON.parse(raw) : [];
  list.unshift(data);
  await AsyncStorage.setItem(LOCAL_STORAGE_BLOCKCHAIN_KEY, JSON.stringify(list));
}

// ✅ MAIN FUNCTION
export async function anchorEvidenceOnChain(
  evidenceHash: string,
  proofId: string
): Promise<AnchorEvidenceResult> {
  try {
    const ethers = require('ethers');

    // HARDHAT TRY
    try {
      const provider = new ethers.providers.JsonRpcProvider(HARDHAT_RPC);
      await provider.getBlockNumber();

      const wallet = new ethers.Wallet(HARDHAT_PRIVATE_KEY, provider);

      const contract = new ethers.Contract(
        process.env.EXPO_PUBLIC_CONTRACT_ADDRESS || '',
        SOSEVIDENCE_ABI,
        wallet
      );

      const tx = await contract.storeEvidence(evidenceHash);
      const receipt = await tx.wait();

      return {
        success: true,
        status: 'stored_on_chain',
        mode: 'hardhat',
        txHash: tx.hash,
        displayTxHash: tx.hash,
      };
    } catch (err) {
      console.warn('Hardhat failed, fallback to local');
    }

    // FALLBACK → LOCAL
    const demoTx = generateDemoTxHash(evidenceHash);

    await saveLocal({
      proofId,
      evidenceHash,
      tx: demoTx,
      timestamp: Date.now(),
    });

    return {
      success: false,
      status: 'pending_sync',
      mode: 'local',
      displayTxHash: demoTx,
      errorMessage: 'Stored locally (no blockchain)',
    };
  } catch (error: any) {
    return {
      success: false,
      status: 'pending_sync',
      mode: 'local',
      displayTxHash: '',
      errorMessage: error.message,
    };
  }
}