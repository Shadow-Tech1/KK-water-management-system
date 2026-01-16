import { supabase } from '../../config/supabase';

const TABLE_NAME = 'settings';
const SETTINGS_DOC_ID = 'app-settings';

export interface CompanySettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  logo: string;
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

export const getAppSettings = async (): Promise<AppSettings | null> => {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('id', SETTINGS_DOC_ID)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data ? data as AppSettings : null;
  } catch (error) {
    console.error('Error getting app settings:', error);
    throw error;
  }
};

export const saveAppSettings = async (settings: AppSettings): Promise<void> => {
  try {
    const { error } = await supabase
      .from(TABLE_NAME)
      .upsert({
        id: SETTINGS_DOC_ID,
        ...settings,
        lastUpdated: new Date().toISOString()
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error saving app settings:', error);
    throw error;
  }
};

export const initializeDefaultSettings = async (): Promise<void> => {
  try {
    const existing = await getAppSettings();
    if (existing) return;

    const defaultSettings: AppSettings = {
      company: {
        name: 'KayKay Natural Mineral Water',
        address: '',
        phone: '',
        email: '',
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
        emailReports: false
      },
      security: {
        requirePassword: false,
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

let storageService: any = null;
const loadStorageService = async () => {
  if (!storageService) {
    try {
      storageService = await import('./storageService');
    } catch (error) {
      console.log('Storage service not available - using base64 storage for logos');
    }
  }
  return storageService;
};

export const updateCompanyLogo = async (logoUrl: string): Promise<void> => {
  try {
    const settings = await getAppSettings();
    if (!settings) throw new Error('Settings not found');

    settings.company.logo = logoUrl;
    await saveAppSettings(settings);
  } catch (error) {
    console.error('Error updating company logo:', error);
    throw error;
  }
};

export const deleteCompanyLogo = async (): Promise<void> => {
  try {
    const settings = await getAppSettings();
    if (!settings) return;

    settings.company.logo = '';
    await saveAppSettings(settings);

    const storage = await loadStorageService();
    if (storage && settings.company.logo && settings.company.logo.startsWith('http')) {
      try {
        const logoPath = settings.company.logo.split('/').pop();
        if (logoPath) await storage.deleteFile(`company-logos/${logoPath}`);
      } catch (err) {
        console.warn('Could not delete logo from storage:', err);
      }
    }
  } catch (error) {
    console.error('Error deleting company logo:', error);
    throw error;
  }
};
