import { ref, uploadBytes, getDownloadURL, deleteObject, UploadResult } from 'firebase/storage';
import { storage } from '../config/firebase';

/**
 * Upload a file to Firebase Storage
 * @param file - File to upload
 * @param path - Storage path (e.g., 'logos/company-logo.png')
 * @returns Promise with download URL
 */
export const uploadFile = async (
  file: File,
  path: string
): Promise<string> => {
  try {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw new Error(`Failed to upload file: ${error}`);
  }
};

/**
 * Upload a base64 image to Firebase Storage
 * @param base64String - Base64 encoded image string
 * @param path - Storage path
 * @param mimeType - MIME type (e.g., 'image/png', 'image/jpeg')
 * @returns Promise with download URL
 */
export const uploadBase64Image = async (
  base64String: string,
  path: string,
  mimeType: string = 'image/png'
): Promise<string> => {
  try {
    // Convert base64 to blob
    const base64Response = await fetch(base64String);
    const blob = await base64Response.blob();
    
    // If blob conversion fails, try manual conversion
    if (!blob || blob.size === 0) {
      const byteCharacters = atob(base64String.split(',')[1] || base64String);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    }
    
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading base64 image:', error);
    throw new Error(`Failed to upload image: ${error}`);
  }
};

/**
 * Delete a file from Firebase Storage
 * @param path - Storage path of the file to delete
 */
export const deleteFile = async (path: string): Promise<void> => {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting file:', error);
    throw new Error(`Failed to delete file: ${error}`);
  }
};

/**
 * Get download URL for a file
 * @param path - Storage path
 * @returns Promise with download URL
 */
export const getFileURL = async (path: string): Promise<string> => {
  try {
    const storageRef = ref(storage, path);
    return await getDownloadURL(storageRef);
  } catch (error) {
    console.error('Error getting file URL:', error);
    throw new Error(`Failed to get file URL: ${error}`);
  }
};

/**
 * Upload company logo
 * @param file - Logo file or base64 string
 * @param companyId - Company identifier
 * @returns Promise with download URL
 */
export const uploadCompanyLogo = async (
  file: File | string,
  companyId: string = 'default'
): Promise<string> => {
  const timestamp = Date.now();
  const path = `company-logos/${companyId}-${timestamp}.png`;
  
  if (typeof file === 'string') {
    // Base64 string
    return await uploadBase64Image(file, path, 'image/png');
  } else {
    // File object
    return await uploadFile(file, path);
  }
};
