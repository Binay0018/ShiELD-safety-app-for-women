import { Alert, Linking } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getContacts, addEvidenceEntry } from './storageService';
import { getLastKnownLocation, getCurrentLocation, getGoogleMapsUrl } from './locationService';
import { uploadToCloudinary } from './mediaService';
import { sendTwilioSMS, isTwilioConfigured, shortenUrl } from './smsService';
import { generateEvidenceHash } from './blockchainService';

export async function triggerSOS(videoUri: string | null = null): Promise<void> {
  const contacts = await getContacts();

  if (contacts.length === 0) {
    Alert.alert(
      '🚨 SOS Triggered',
      'No emergency contacts set. Please add contacts in the Contacts tab.',
      [{ text: 'OK' }]
    );
    return;
  }

  // Haptic feedback burst indicating start
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 200);
  setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 400);

  console.log('🚨 SOS Flow Started');

  // Track what succeeded/failed for final report
  const statusReport = {
    mediaUploaded: false,
    locationObtained: false,
    proofGenerated: false,
    smsSent: 0,
    errors: [] as string[]
  };

  // 1. Upload Media
  let cloudinaryUrl: string | null = null;
  if (videoUri) {
    console.log('📹 Uploading SOS media...');
    try {
      cloudinaryUrl = await uploadToCloudinary(videoUri);
      if (cloudinaryUrl) {
        statusReport.mediaUploaded = true;
        console.log('✅ Media upload successful');
      } else {
        const uploadError = 'Media upload failed (network or server error)';
        statusReport.errors.push(uploadError);
        console.log('⚠️ ' + uploadError + ', but proceeding with location + SMS.');
      }
    } catch (error: any) {
      const uploadError = `Cloudinary upload error: ${error?.message || String(error)}`;
      statusReport.errors.push(uploadError);
      console.error('❌ ' + uploadError);
    }
  }

  // 2. Fetch Location
  console.log('📍 Fetching location...');
  const location = await getCurrentLocation() || getLastKnownLocation();
  if (location) {
    statusReport.locationObtained = true;
    console.log('✅ Location obtained:', location);
  } else {
    const locError = 'Location unavailable (permissions or GPS disabled)';
    statusReport.errors.push(locError);
    console.warn('⚠️ ' + locError);
  }

  // 3. Generate cryptographic proof (lightweight - no blockchain needed)
  console.log('🔐 Generating cryptographic proof...');
  let proofId = '';
  let evidenceHash = '';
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
    console.log('✅ Proof generated:', proofId);
  } catch (e: any) {
    const proofError = `Proof generation error: ${e?.message || String(e)}`;
    statusReport.errors.push(proofError);
    console.error('❌ ' + proofError);
  }

  // 4. Construct Split SMS Messages
  // Shorten URLs to prevent Twilio Trial Length Prefix limits (Error 30044)
  const shortLocationUrl = location ? await shortenUrl(getGoogleMapsUrl(location)) : '';
  const firstMessage = location 
    ? `SOS 🚨 Need help!\n${shortLocationUrl}` 
    : `SOS 🚨 Need help!\nLocation unavailable`;

  let secondMessage: string | null = null;
  if (cloudinaryUrl) {
    const shortMediaUrl = await shortenUrl(cloudinaryUrl);
    secondMessage = `Proof: ${shortMediaUrl}`;
  }

  // 4. Send SMS to ALL contacts sequentially
  console.log('💬 Sending sequential split SMS to contacts...');
  let smsSentCount = 0;
  for (const contact of contacts) {
    // Send SMS 1: Core Identity + Location
    const success1 = await sendTwilioSMS(contact.phone, firstMessage);
    
    // Send SMS 2: Media Evidence
    if (secondMessage) {
      // Sent regardless of SMS 1 success to ensure max delivery likelihood
      await sendTwilioSMS(contact.phone, secondMessage);
    }

    if (success1) smsSentCount++;
  }
  
  statusReport.smsSent = smsSentCount;

  // 5. Add Evidence Log
  if (location) {
    await addEvidenceEntry({
      type: 'sos',
      uri: videoUri || '',
      note: cloudinaryUrl ? `Emergency SOS with Media: ${cloudinaryUrl}` : 'Emergency SOS Triggered',
      timestamp: Date.now(),
      location: { latitude: location.latitude, longitude: location.longitude },
      evidenceHash: evidenceHash || undefined,
    });
  } else {
    await addEvidenceEntry({
      type: 'sos',
      uri: videoUri || '',
      note: cloudinaryUrl ? `Emergency SOS with Media: ${cloudinaryUrl} (Location Unknown)` : 'Emergency SOS (Location Unknown)',
      timestamp: Date.now(),
      evidenceHash: evidenceHash || undefined,
    });
  }

  // 6. Show User Alert with Status Report and Call First Contact
  const firstContact = contacts[0];
  const smsNotice = !isTwilioConfigured()
    ? '(Twilio not configured. Automated SMS skipped.)'
    : `SMS sent to ${statusReport.smsSent}/${contacts.length} contact(s).`;

  // Build detailed error/status message
  let detailMessage = `${smsNotice}\n`;
  detailMessage += statusReport.mediaUploaded ? '✅ Evidence recorded' : '⚠️ Video recording failed';
  detailMessage += '\n';
  detailMessage += statusReport.locationObtained ? '✅ Location tracked' : '⚠️ Location unavailable';
  detailMessage += '\n';
  detailMessage += statusReport.proofGenerated ? `✅ Proof generated: ${proofId}` : '⚠️ Proof generation failed';
  
  if (statusReport.errors.length > 0) {
    detailMessage += '\n\n⚠️ Issues:';
    statusReport.errors.forEach(err => {
      detailMessage += `\n• ${err}`;
    });
  }

  detailMessage += `\n\nCalling ${firstContact.name}...`;

  Alert.alert(
    '🚨 SOS ALERT INITIATED',
    detailMessage,
    [
      {
        text: 'Call Now',
        onPress: () => Linking.openURL(`tel:${firstContact.phone}`),
        style: 'destructive',
      },
      { text: 'OK' },
    ]
  );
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
