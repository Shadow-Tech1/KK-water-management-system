import { supabase } from '../../config/supabase';

const BUCKET_NAME = 'company-assets'; // You'll need to create this bucket in Supabase

export const uploadFile = async (file: File, path: string): Promise<string> => {
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, file, { upsert: true });

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw new Error(`Failed to upload file: ${error}`);
  }
};

export const uploadBase64Image = async (
  base64String: string,
  path: string,
  mimeType: string = 'image/png'
): Promise<string> => {
  try {
    const base64Data = base64String.includes(',') 
      ? base64String.split(',')[1] 
      : base64String;
    
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });
    
    const file = new File([blob], path.split('/').pop() || 'image.png', { type: mimeType });
    return await uploadFile(file, path);
  } catch (error) {
    console.error('Error uploading base64 image:', error);
    throw new Error(`Failed to upload image: ${error}`);
  }
};

export const deleteFile = async (path: string): Promise<void> => {
  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([path]);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting file:', error);
    throw new Error(`Failed to delete file: ${error}`);
  }
};

export const getDownloadURLFromPath = async (path: string): Promise<string> => {
  try {
    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(path);

    return data.publicUrl;
  } catch (error) {
    console.error('Error getting file URL:', error);
    throw new Error(`Failed to get file URL: ${error}`);
  }
};

export const uploadCompanyLogo = async (
  file: File | string,
  companyId: string = 'default'
): Promise<string> => {
  const timestamp = Date.now();
  const path = `company-logos/${companyId}-${timestamp}.png`;

  if (typeof file === 'string') {
    return await uploadBase64Image(file, path, 'image/png');
  } else {
    return await uploadFile(file, path);
  }
};
