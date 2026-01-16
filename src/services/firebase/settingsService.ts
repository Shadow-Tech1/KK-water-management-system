import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  Timestamp
} from 'firebase/firestore';
import { db } from '../../config/firebase';

// Storage is optional - dynamically import if needed
let storageService: any = null;
const loadStorageService = async () => {
  if (!storageService) {
    try {
      storageService = await import('./storageService');
    } catch (error) {
      // Storage not available - will use base64 instead
      console.log('Storage service not available - using base64 storage for logos');
    }
  }
  return storageService;
};

export interface CompanySettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  logo: string; // URL or base64
}

export interface CurrencySettings {
  symbol: string;
  code: string;
  position: 'before' | 'after';
}

export interface NotificationSettings {
  salesAlerts: boolean;
  expenseAlerts: boolean;
  lowProfitAlerts: boolean;
  emailReports: boolean;
}

export interface SecuritySettings {
  requirePassword: boolean;
  sessionTimeout: number;
  twoFactorAuth: boolean;
}

export interface AppSettings {
  company: CompanySettings;
  currency: CurrencySettings;
  notifications: NotificationSettings;
  security: SecuritySettings;
  lastUpdated?: string;
}

const SETTINGS_DOC_ID = 'app-settings';
const COLLECTION_NAME = 'settings';

/**
 * Get app settings from Firestore
 */
export const getAppSettings = async (): Promise<AppSettings | null> => {
  try {
    const settingsRef = doc(db, COLLECTION_NAME, SETTINGS_DOC_ID);
    const settingsSnap = await getDoc(settingsRef);
    
    if (settingsSnap.exists()) {
      const data = settingsSnap.data();
      return {
        ...data,
        lastUpdated: data.lastUpdated?.toDate?.().toISOString() || data.lastUpdated
      } as AppSettings;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting app settings:', error);
    throw error;
  }
};

/**
 * Save app settings to Firestore
 */
export const saveAppSettings = async (settings: AppSettings): Promise<void> => {
  try {
    const settingsRef = doc(db, COLLECTION_NAME, SETTINGS_DOC_ID);
    await setDoc(settingsRef, {
      ...settings,
      lastUpdated: Timestamp.now()
    }, { merge: true });
  } catch (error) {
    console.error('Error saving app settings:', error);
    throw error;
  }
};

/**
 * Upload company logo and update settings
 * Uses Firebase Storage if available, otherwise stores as base64 in Firestore
 */
export const updateCompanyLogo = async (
  logoFile: File | string,
  currentLogoUrl?: string
): Promise<string> => {
  try {
    let logoURL: string;

    // Try to load Storage service
    const storage = await loadStorageService();
    
    // If Storage is available, use it
    if (storage && storage.uploadCompanyLogo) {
      try {
        // Upload new logo to Firebase Storage
        logoURL = await storage.uploadCompanyLogo(logoFile);
        
        // Delete old logo if it exists and is a Firebase Storage URL
        if (currentLogoUrl && currentLogoUrl.includes('firebasestorage') && storage.deleteFile) {
          try {
            // Extract path from URL
            const urlParts = currentLogoUrl.split('/');
            const pathIndex = urlParts.findIndex(part => part === 'o');
            if (pathIndex !== -1 && urlParts[pathIndex + 1]) {
              const encodedPath = urlParts[pathIndex + 1].split('?')[0];
              const path = decodeURIComponent(encodedPath);
              await storage.deleteFile(path);
            }
          } catch (error) {
            console.warn('Error deleting old logo:', error);
            // Continue even if deletion fails
          }
        }
      } catch (error) {
        console.warn('Storage upload failed, using base64 instead:', error);
        // Fall back to base64 if Storage fails
        logoURL = typeof logoFile === 'string' ? logoFile : await fileToBase64(logoFile);
      }
    } else {
      // Storage not available - use base64
      logoURL = typeof logoFile === 'string' ? logoFile : await fileToBase64(logoFile);
    }
    
    // Update settings with logo (URL or base64)
    const settings = await getAppSettings();
    if (settings) {
      settings.company.logo = logoURL;
      await saveAppSettings(settings);
    }
    
    return logoURL;
  } catch (error) {
    console.error('Error updating company logo:', error);
    throw error;
  }
};

/**
 * Convert File to base64 string
 */
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Initialize default settings if they don't exist
 */
export const initializeDefaultSettings = async (): Promise<void> => {
  try {
    const existingSettings = await getAppSettings();
    if (existingSettings) {
      return; // Settings already exist
    }
    
    const defaultSettings: AppSettings = {
      company: {
        name: 'KayKay Natural Mineral Water',
        address: '123 Water Street, City, State 12345',
        phone: '+1 (555) 123-4567',
        email: 'info@kaykaywater.com',
        logo: ''
      },
      currency: {
        symbol: '₵',
        code: 'GHS',
        position: 'before'
      },
      notifications: {
        salesAlerts: true,
        expenseAlerts: true,
        lowProfitAlerts: true,
        emailReports: true
      },
      security: {
        requirePassword: true,
        sessionTimeout: 30,
        twoFactorAuth: false
      }
    };
    
    await saveAppSettings(defaultSettings);
  } catch (error) {
    console.error('Error initializing default settings:', error);
    throw error;
  }
};
