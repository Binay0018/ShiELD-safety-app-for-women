import CryptoJS from 'crypto-js';

/**
 * Lightweight proof system using SHA-256 hashing
 * 
 * Generates cryptographic proof of SOS events without blockchain dependency.
 * Proof can be verified offline and is suitable for evidence documentation.
 */

export type EvidenceProof = {
  proofId: string;      // First 12 chars of hash (display format)
  hash: string;         // Full SHA-256 hash
  timestamp: number;
  location?: { latitude: number; longitude: number };
  mediaUrl?: string | null;
};

/**
 * Generates a cryptographic proof ID for SOS evidence.
 * 
 * Creates a SHA-256 hash from event data to create an immutable proof.
 * The hash can be verified by re-hashing the same data.
 * 
 * @param latitude - GPS latitude coordinate
 * @param longitude - GPS longitude coordinate
 * @param timestamp - Event timestamp (ms since epoch)
 * @param mediaUrl - Cloudinary media URL (if available)
 * @returns EvidenceProof with full hash and display ID
 */
export async function generateEvidenceHash(
  latitude: number | null,
  longitude: number | null,
  timestamp: number,
  mediaUrl: string | null
): Promise<EvidenceProof> {
  try {
    // Create deterministic payload from all event data
    const payload = JSON.stringify({
      latitude,
      longitude,
      timestamp,
      mediaUrl,
    });

    // Generate SHA-256 hash (pure JS, no native modules required)
    const fullHash = CryptoJS.SHA256(payload).toString(CryptoJS.enc.Hex);

    // Create short proof ID (first 12 chars) for display
    const proofId = fullHash.substring(0, 12).toUpperCase();

    console.log(`✅ Evidence proof generated: ${proofId}`);
    console.log(`   Full hash: ${fullHash}`);

    return {
      proofId,
      hash: fullHash,
      timestamp,
      location: latitude && longitude ? { latitude, longitude } : undefined,
      mediaUrl: mediaUrl || undefined,
    };
  } catch (error) {
    console.error('❌ Failed to generate evidence proof:', error);
    throw new Error('Could not generate evidence proof');
  }
}

/**
 * Verifies an evidence proof by re-hashing the data.
 * 
 * Two evidence records are identical if they produce the same hash.
 * This allows verification without blockchain access.
 * 
 * @param latitude - Original latitude
 * @param longitude - Original longitude
 * @param timestamp - Original timestamp
 * @param mediaUrl - Original media URL
 * @param expectedProofId - Expected proof ID to match
 * @returns true if proof matches, false otherwise
 */
export function verifyEvidenceProof(
  latitude: number | null,
  longitude: number | null,
  timestamp: number,
  mediaUrl: string | null,
  expectedProofId: string
): boolean {
  try {
    const payload = JSON.stringify({
      latitude,
      longitude,
      timestamp,
      mediaUrl,
    });

    const fullHash = CryptoJS.SHA256(payload).toString(CryptoJS.enc.Hex);
    const proofId = fullHash.substring(0, 12).toUpperCase();

    const isValid = proofId === expectedProofId.toUpperCase();
    console.log(`🔍 Evidence proof verification: ${isValid ? '✅ Valid' : '❌ Invalid'}`);

    return isValid;
  } catch (error) {
    console.error('❌ Failed to verify evidence proof:', error);
    return false;
  }
}

