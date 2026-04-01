import { getContacts, type Contact } from './storageService';
import { sendTwilioSMS, shortenUrl } from './smsService';
import { Alert } from 'react-native';

/**
 * Emergency Notification Service
 * Handles sending emergency alerts with location and media files to top 5 contacts
 */
export const emergencyNotificationService = {
  /**
   * Get top 5 emergency contacts sorted by priority
   */
  async getTopEmergencyContacts(): Promise<Contact[]> {
    try {
      const contacts = await getContacts();
      
      if (contacts.length === 0) {
        console.warn('⚠️ No emergency contacts found');
        return [];
      }

      // Return top 5 contacts (or all if less than 5)
      const topContacts = contacts.slice(0, 5);
      console.log(`📞 Top emergency contacts retrieved: ${topContacts.length} contacts`);
      
      return topContacts;
    } catch (error) {
      console.error('❌ Error retrieving emergency contacts:', error);
      return [];
    }
  },

  /**
   * Format emergency message with location and recording info
   * Includes Cloudinary recording URL if available
   */
  formatEmergencyMessage(
    location: { latitude: number; longitude: number } | null,
    hasAudio: boolean = false,
    hasVideo: boolean = false,
    mediaUrl?: string | null
  ): string {
    const timestamp = new Date().toLocaleTimeString('en-US', { 
      hour12: true,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    
    let message = `🚨 SOS ALERT ${timestamp}`;
    
    if (location) {
      const mapsUrl = `https://maps.google.com/?q=${location.latitude.toFixed(4)},${location.longitude.toFixed(4)}`;
      message += `\n📍 ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
      message += `\n🗺️ ${mapsUrl}`;
    } else {
      message += `\n📍 Location unavailable`;
    }

    if (mediaUrl) {
      message += `\n🎙️ Evidence: ${mediaUrl}`;
    } else if (hasAudio) {
      message += `\n🎙️ Recording: YES`;
    }

    message += `\n⚡ Emergency Activated`;
    
    return message;
  },

  /**
   * Send emergency SMS to a single contact
   */
  async sendEmergencySMS(
    contact: Contact,
    location: { latitude: number; longitude: number } | null,
    hasAudio: boolean = false,
    hasVideo: boolean = false,
    mediaUrl?: string | null
  ): Promise<boolean> {
    try {
      const message = this.formatEmergencyMessage(location, hasAudio, hasVideo, mediaUrl);
      
      console.log(`📱 Sending emergency SMS to ${contact.name} (${contact.phone})...`);
      const success = await sendTwilioSMS(contact.phone, message);
      
      if (success) {
        console.log(`✅ Emergency SMS sent successfully to ${contact.name}`);
        return true;
      } else {
        console.warn(`⚠️ Failed to send SMS to ${contact.name}, but continuing...`);
        return false;
      }
    } catch (error) {
      console.error(`❌ Error sending SMS to ${contact.name}:`, error);
      return false;
    }
  },

  /**
   * Send emergency alerts to top 5 contacts
   */
  async notifyEmergencyContacts(
    location: { latitude: number; longitude: number } | null,
    hasAudio: boolean = false,
    hasVideo: boolean = false,
    mediaUrl?: string | null
  ): Promise<{ sent: number; failed: number }> {
    console.log('📢 Notifying top 5 emergency contacts...');

    try {
      const contacts = await this.getTopEmergencyContacts();

      if (contacts.length === 0) {
        console.warn('⚠️ No emergency contacts found to notify');
        return { sent: 0, failed: 0 };
      }

      let sentCount = 0;
      let failedCount = 0;

      // Send SMS to each contact
      for (const contact of contacts) {
        const success = await this.sendEmergencySMS(contact, location, hasAudio, hasVideo, mediaUrl);
        if (success) {
          sentCount++;
        } else {
          failedCount++;
        }
        // Small delay between SMS to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      console.log(`📊 Emergency notification complete: ${sentCount}/${contacts.length} sent successfully`);
      
      if (sentCount > 0) {
        console.log(`✅ Emergency alerts sent to ${sentCount} contact(s)`);
      }

      return { sent: sentCount, failed: failedCount };
    } catch (error) {
      console.error('❌ Error notifying emergency contacts:', error);
      return { sent: 0, failed: 0 };
    }
  },
};
