import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert } from 'react-native';

// ✅ Your Cloudinary credentials
export const CLOUDINARY_CLOUD_NAME = 'dtavhsc1b';
export const CLOUDINARY_UPLOAD_PRESET = 'sheild_upload';

/**
 * Uploads a local video/audio file to Cloudinary and returns the public secure URL.
 */
export async function uploadToCloudinary(localUri: string): Promise<string | null> {
  // If credentials aren't set, gracefully skip the upload to prevent crashing
  if (CLOUDINARY_CLOUD_NAME.includes('YOUR_CLOUDINARY')) {
    console.log('⚠️ Cloudinary: Credentials not configured. Skipping upload.');
    return null;
  }

  try {
    // We use the /auto/ endpoint so Cloudinary handles both audio and video automatically
    const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`;

    // Get the filename and mime type
    const filename = localUri.split('/').pop() || `sos_${Date.now()}.mp4`;
    const match = /\.(\w+)$/.exec(filename);
    
    // Better MIME type detection for Audio/Video
    let type = 'video/mp4';
    if (match) {
      const ext = match[1].toLowerCase();
      if (ext === 'mp3' || ext === 'wav' || ext === 'm4a') {
        type = `audio/${ext}`;
      } else {
        type = `video/${ext}`;
      }
    }

    console.log('🚀 Starting Cloudinary upload via FileSystem...');
    
    // Verify file exists before uploading
    const fileInfo = await FileSystem.getInfoAsync(localUri);
    if (!fileInfo.exists) {
      throw new Error(`File not found: ${localUri}`);
    }
    
    console.log(`📄 File size: ${(fileInfo.size / 1024 / 1024).toFixed(2)}MB`);

    // Use expo-file-system for reliable multipart uploads on Android/iOS
    const uploadResult = await FileSystem.uploadAsync(url, localUri, {
      httpMethod: 'POST',
      uploadType: 1, // MULTIPART
      fieldName: 'file',
      mimeType: type,
      parameters: {
        upload_preset: CLOUDINARY_UPLOAD_PRESET,
      },
    });

    if (!uploadResult.body) {
      throw new Error('Empty response from Cloudinary');
    }

    const data = JSON.parse(uploadResult.body);

    if (data.secure_url) {
      console.log('✅ Upload successful:', data.secure_url);
      return data.secure_url;
    } else if (data.error) {
      throw new Error(`Cloudinary error: ${data.error.message || JSON.stringify(data.error)}`);
    } else {
      throw new Error(`Unexpected Cloudinary response: ${JSON.stringify(data)}`);
    }
  } catch (error: any) {
    const errorMsg = error?.message || String(error);
    console.error('❌ Failed to upload media to Cloudinary:', errorMsg);
    
    // Log full error for debugging
    console.error('Full error details:', error);
    
    return null;
  }
}