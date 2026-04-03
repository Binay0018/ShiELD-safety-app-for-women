import { Alert, Linking } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getContacts, addEvidenceEntry } from './storageService';
import { getLastKnownLocation, getCurrentLocation, getGoogleMapsUrl } from './locationService';
import { uploadToCloudinary } from './mediaService';
import { sendTwilioSMS, isTwilioConfigured, shortenUrl } from './smsService';
import { generateEvidenceHash, anchorEvidenceOnChain, generateDemoTxHashFromEvidenceHash } from './blockchainService';

/**
 * Alternate SOS pipeline (e.g. voice / future flows) with optional pre-recorded video URI.
 * Entire flow is wrapped so a failure in one step never crashes the app.
 */
export async function triggerSOS(videoUri: string | null = null): Promise<void> {
  console.log('[sosService] ========== SOS FLOW START ==========');

  try {
    const contacts = await getContacts();

    if (contacts.length === 0) {
      Alert.alert(
        '🚨 SOS Triggered',
        'No emergency contacts set. Please add contacts in the Contacts tab.',
        [{ text: 'OK' }]
      );
      return;
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 200);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 400);

    const statusReport = {
      mediaUploaded: false,
      locationObtained: false,
      proofGenerated: false,
      blockchain: 'skipped' as 'stored' | 'pending' | 'skipped',
      smsSent: 0,
      errors: [] as string[],
    };

    // 1. Upload media (optional)
    let cloudinaryUrl: string | null = null;
    if (videoUri) {
      console.log('[sosService] Step 1: Uploading SOS media...');
      try {
        cloudinaryUrl = await uploadToCloudinary(videoUri);
        if (cloudinaryUrl) {
          statusReport.mediaUploaded = true;
          console.log('[sosService] Media upload OK');
        } else {
          statusReport.errors.push('Media upload returned empty URL');
        }
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : String(error);
        statusReport.errors.push(`Upload: ${msg}`);
        console.warn('[sosService] Media upload failed (continuing):', msg);
      }
    } else {
      console.log('[sosService] Step 1: No video URI — skip upload');
    }

    // 2. Location (best effort)
    console.log('[sosService] Step 2: Fetching location...');
    let location = await getCurrentLocation();
    if (!location) {
      location = getLastKnownLocation();
    }
    if (location) {
      statusReport.locationObtained = true;
      console.log('[sosService] Location OK:', location.latitude, location.longitude);
    } else {
      statusReport.errors.push('Location unavailable');
      console.warn('[sosService] Location unavailable — SMS still sent if possible');
    }

    // 3. Cryptographic proof + optional chain anchor
    let proofId = '';
    let evidenceHash = '';
    console.log('[sosService] Step 3: Generating proof...');
    try {
      const proof = await generateEvidenceHash(
        location?.latitude ?? null,
        location?.longitude ?? null,
        Date.now(),
        cloudinaryUrl
      );
      proofId = proof.proofId;
      evidenceHash = proof.hash;
      statusReport.proofGenerated = true;
      console.log('[sosService] Proof ID:', proofId);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      statusReport.errors.push(`Proof: ${msg}`);
      console.warn('[sosService] Proof generation failed:', msg);
    }

    let displayTxHash: string | undefined;
    let chainTxHash: string | undefined;
    let blockchainStatus: 'stored_on_chain' | 'pending_sync' | undefined;
    let blockchainMode: 'hardhat' | 'polygon' | 'local' | undefined;

    if (evidenceHash && proofId) {
      console.log('[sosService] Step 3b: Anchoring on chain (non-blocking)...');
      try {
        const anchor = await anchorEvidenceOnChain(evidenceHash, proofId);
        displayTxHash = anchor.displayTxHash;
        chainTxHash = anchor.txHash;
        blockchainStatus = anchor.status;
        blockchainMode = anchor.mode;

        if (anchor.status === 'stored_on_chain') {
          statusReport.blockchain = 'stored';
          console.log(`[sosService] ✅ Stored on ${anchor.mode}`);
        } else {
          statusReport.blockchain = 'pending';
          console.log(`[sosService] ⏳ Pending (stored in ${anchor.mode})`);
          statusReport.errors.push(`Blockchain pending sync (mode: ${anchor.mode})`);
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        statusReport.errors.push(`Blockchain: ${msg}`);
        statusReport.blockchain = 'pending';
        displayTxHash = generateDemoTxHashFromEvidenceHash(evidenceHash);
        blockchainMode = 'local';
        blockchainStatus = 'pending_sync';
        console.warn('[sosService] Anchor exception (using fallback):', msg);
      }
    }

    // 4. SMS
    const shortLocationUrl = location ? await shortenUrl(getGoogleMapsUrl(location)) : '';
    const firstMessage = location
      ? `SOS 🚨 Need help!\n${shortLocationUrl}`
      : `SOS 🚨 Need help!\nLocation unavailable`;

    let secondMessage: string | null = null;
    if (cloudinaryUrl) {
      try {
        secondMessage = `Proof: ${await shortenUrl(cloudinaryUrl)}`;
      } catch {
        secondMessage = `Proof: ${cloudinaryUrl}`;
      }
    }

    console.log('[sosService] Step 4: Sending SMS to contacts...');
    let smsSentCount = 0;
    for (const contact of contacts) {
      try {
        const success1 = await sendTwilioSMS(contact.phone, firstMessage);
        if (secondMessage) {
          await sendTwilioSMS(contact.phone, secondMessage);
        }
        if (success1) smsSentCount++;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        statusReport.errors.push(`SMS to ${contact.phone}: ${msg}`);
        console.warn('[sosService] SMS error (continuing):', msg);
      }
    }
    statusReport.smsSent = smsSentCount;

    // 5. Evidence log
    console.log('[sosService] Step 5: Saving evidence entry...');
    try {
      await addEvidenceEntry({
        type: 'sos',
        uri: videoUri || '',
        note: cloudinaryUrl ? `Emergency SOS with Media: ${cloudinaryUrl}` : 'Emergency SOS Triggered',
        timestamp: Date.now(),
        location: location
          ? { latitude: location.latitude, longitude: location.longitude }
          : undefined,
        evidenceHash: evidenceHash || undefined,
        proofId: proofId || undefined,
        txHash: chainTxHash,
        blockchainStatus,
        displayTxHash,
        blockchainMode,
      });
      console.log('[sosService] Evidence saved');
    } catch (e: unknown) {
      console.warn('[sosService] Evidence save failed:', e);
      statusReport.errors.push('Could not save local evidence log');
    }

    // 6. Alert user
    const firstContact = contacts[0];
    const smsNotice = !isTwilioConfigured()
      ? '(Twilio not configured. Automated SMS skipped.)'
      : `SMS sent to ${statusReport.smsSent}/${contacts.length} contact(s).`;

    let detailMessage = `${smsNotice}\n`;
    detailMessage += statusReport.mediaUploaded ? '✅ Evidence uploaded\n' : '⚠️ Media upload skipped\n';
    detailMessage += statusReport.locationObtained ? '✅ Location tracked\n' : '⚠️ Location unavailable\n';
    detailMessage += statusReport.proofGenerated ? `✅ Proof: ${proofId}\n` : '⚠️ Proof step incomplete\n';
    if (statusReport.blockchain === 'stored') {
      detailMessage += `✅ Stored on blockchain (${blockchainMode})\n`;
    } else if (statusReport.blockchain === 'pending') {
      const modeLabel = blockchainMode ? ` - ${blockchainMode}` : '';
      detailMessage += `⏳ Blockchain pending${modeLabel} (proof saved locally)\n`;
    }

    if (statusReport.errors.length > 0) {
      detailMessage += '\n⚠️ Notes:\n';
      statusReport.errors.slice(0, 5).forEach((err) => {
        detailMessage += `• ${err}\n`;
      });
    }

    detailMessage += `\nCalling ${firstContact.name}...`;

    Alert.alert('🚨 SOS ALERT INITIATED', detailMessage, [
      {
        text: 'Call Now',
        onPress: () => {
          try {
            Linking.openURL(`tel:${firstContact.phone}`);
          } catch (e) {
            console.warn('[sosService] Could not open dialer:', e);
          }
        },
        style: 'destructive',
      },
      { text: 'OK' },
    ]);
  } catch (fatal: unknown) {
    const msg = fatal instanceof Error ? fatal.message : String(fatal);
    console.error('[sosService] Fatal SOS error (caught):', msg);
    Alert.alert(
      'SOS',
      'Something went wrong, but the app did not crash. Please check your contacts and try again if needed.',
      [{ text: 'OK' }]
    );
  } finally {
    console.log('[sosService] ========== SOS FLOW END ==========');
  }
}

export async function sendHapticFeedback(
  style: 'light' | 'medium' | 'heavy' = 'medium'
): Promise<void> {
  const map = {
    light: Haptics.ImpactFeedbackStyle.Light,
    medium: Haptics.ImpactFeedbackStyle.Medium,
    heavy: Haptics.ImpactFeedbackStyle.Heavy,
  };
  await Haptics.impactAsync(map[style]);
}
