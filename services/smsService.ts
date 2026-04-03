import { encode as btoa } from 'base-64';

// ⚠️ HARD-CODED CREDENTIALS (ONLY FOR TESTING)
const TWILIO_ACCOUNT_SID = "AC24d5a433180722a4858c15942f230d01";
const TWILIO_AUTH_TOKEN = "fb4778ae156ff72ee04df189087dc787";
const TWILIO_PHONE_NUMBER = "+14788126254";

// Check if credentials exist
const TWILIO_CONFIGURED = Boolean(TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN);

export async function sendTwilioSMS(to: string, messageBody: string): Promise<boolean> {
  if (!TWILIO_CONFIGURED) {
    console.warn('⚠️ Twilio credentials not configured.');
    return false;
  }

  // Format phone number to E.164
  let formattedTo = to.replace(/[\s-()]/g, '');

  if (!formattedTo.startsWith('+')) {
    if (formattedTo.length === 10) {
      formattedTo = `+91${formattedTo}`; // India default
    } else if (formattedTo.length < 12) {
      formattedTo = `+1${formattedTo}`; // US fallback
    } else {
      formattedTo = `+${formattedTo}`;
    }
  }

  const url = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;

  const body = new URLSearchParams();
  body.append('To', formattedTo);
  body.append('From', TWILIO_PHONE_NUMBER);
  body.append('Body', messageBody);

  try {
    console.log(`📱 Sending SMS to ${formattedTo}`);
    console.log(`📝 Message length: ${messageBody.length}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': 'Basic ' + btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`)
      },
      body: body.toString()
    });

    const responseText = await response.text();

    if (!response.ok) {
      console.error('❌ Twilio SMS failed. Status:', response.status);
      console.error('Response:', responseText);
      return false;
    }

    const data = JSON.parse(responseText);

    console.log('✅ SMS sent successfully');
    console.log('SID:', data.sid);

    return true;

  } catch (error) {
    console.error('❌ Twilio Error:', error);
    return false;
  }
}

export function isTwilioConfigured(): boolean {
  return TWILIO_CONFIGURED;
}

/**
 * Shorten long URL using TinyURL
 */
export async function shortenUrl(longUrl: string): Promise<string> {
  try {
    const response = await fetch(
      `https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`
    );

    if (response.ok) {
      const shortUrl = await response.text();
      return shortUrl.trim();
    }
  } catch (error) {
    console.warn('⚠️ URL shortening failed:', error);
  }

  return longUrl;
}