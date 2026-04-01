import { encode as btoa } from 'base-64';

// ⚠️ IMPORTANT: Replace these with your actual Twilio API credentials to enable SMS
const TWILIO_ACCOUNT_SID = 'AC24d5a433180722a4858c15942f230d01';
const TWILIO_AUTH_TOKEN = '55eece17879eb8d795c21712c809885c';
// Remove spaces from phone number to ensure E.164 format
const TWILIO_PHONE_NUMBER = '+14788126254';

export async function sendTwilioSMS(to: string, messageBody: string): Promise<boolean> {
  if (TWILIO_ACCOUNT_SID.includes('YOUR_TWILIO')) {
    console.warn('🚨 Twilio credentials not configured. Skipping automated SMS.');
    return false;
  }

  // Format the phone number to E.164 if necessary
  let formattedTo = to.replace(/[\s-()]/g, '');
  if (!formattedTo.startsWith('+')) {
    // Assume Indian phone by default (if it's just 10 digits)
    if (formattedTo.length === 10) {
      formattedTo = `+91${formattedTo}`;
    } else if (formattedTo.length < 12) {
      // US number without country code
      formattedTo = `+1${formattedTo}`;
    } else if (!formattedTo.startsWith('91') && !formattedTo.startsWith('1')) {
      // Add + if missing
      formattedTo = `+${formattedTo}`;
    }
  }

  const url = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;

  const body = new URLSearchParams();
  body.append('To', formattedTo);
  body.append('From', TWILIO_PHONE_NUMBER);
  body.append('Body', messageBody);

  try {
    console.log(`📱 Sending SMS to ${formattedTo} from ${TWILIO_PHONE_NUMBER}...`);
    console.log(`📝 Message length: ${messageBody.length} chars (limit: 160 per SMS)`);
    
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
      console.error('Response body:', responseText);
      
      try {
        const errorData = JSON.parse(responseText);
        if (errorData.message) {
          console.error('Error message:', errorData.message);
        }
        if (errorData.code) {
          console.error('Error code:', errorData.code);
          // Error codes: 20003 = Auth failed, 30044 = Message too long, 21211 = Invalid To number
          if (errorData.code === 21211) {
            console.error('⚠️ Invalid phone number format. Make sure it includes country code (+country code number)');
          } else if (errorData.code === 30044) {
            console.error('⚠️ Message too long. Keep it under 160 characters.');
          }
        }
      } catch (parseError) {
        // Response wasn't JSON
      }
      
      return false;
    }
    
    // Parse the success response to get the SID
    const responseData = JSON.parse(responseText);
    console.log(`✅ SMS successfully sent to Twilio!`);
    console.log(`📌 SID: ${responseData.sid}`);
    console.log(`📊 Status: ${responseData.status}`);
    console.log(`ℹ️ Monitor delivery at: https://console.twilio.com/us1/monitor/logs/sms/logs`);
    
    return true;
  } catch (error) {
    console.error('❌ Twilio fetch error:', error);
    return false;
  }
}

export function isTwilioConfigured(): boolean {
  return !TWILIO_ACCOUNT_SID.includes('YOUR_TWILIO');
}

/**
 * Shortens long URLs to fit within 160 character SMS limits.
 * Falls back to the original URL if shortening fails.
 */
export async function shortenUrl(longUrl: string): Promise<string> {
  try {
    const response = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`);
    if (response.ok) {
      const shortUrl = await response.text();
      return shortUrl.trim();
    }
  } catch (error) {
    console.warn('⚠️ Failed to shorten URL, using long format:', error);
  }
  return longUrl;
}

