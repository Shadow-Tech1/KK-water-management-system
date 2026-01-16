import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { 
  getAppSettings, 
  saveAppSettings, 
  updateCompanyLogo,
  initializeDefaultSettings,
  AppSettings
} from '../../services/supabase/settingsService';
import { toast } from 'react-toastify';
import { 
  Save, 
  DollarSign, 
  Building, 
  User, 
  Bell,
  Shield,
  Upload,
  Image,
  X,
  Loader2
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>({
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
  });

  const [activeTab, setActiveTab] = useState('company');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load settings from Firebase on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        // Initialize default settings if they don't exist
        await initializeDefaultSettings();
        // Load settings from Firebase
        const savedSettings = await getAppSettings();
        if (savedSettings) {
          setSettings(savedSettings);
        }
      } catch (error) {
        console.error('Error loading settings:', error);
        toast.error('Failed to load settings. Using defaults.');
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      await saveAppSettings(settings);
      toast.success('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, JPEG, etc.)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    try {
      setUploadingLogo(true);
      
      // Convert to base64 for preview
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        
        // Update UI immediately with base64 for preview
        setSettings(prev => ({
          ...prev,
          company: {
            ...prev.company,
            logo: base64String
          }
        }));

        // Upload logo (uses Storage if available, otherwise base64)
        try {
          const currentLogoUrl = settings.company.logo;
          const logoUrl = await updateCompanyLogo(file, currentLogoUrl);
          
          // Update with logo URL or base64
          setSettings(prev => ({
            ...prev,
            company: {
              ...prev.company,
              logo: logoUrl
            }
          }));
          
          // Save settings to Firestore
          await saveAppSettings({
            ...settings,
            company: {
              ...settings.company,
              logo: logoUrl
            }
          });
          
          toast.success('Logo saved successfully!');
        } catch (error) {
          console.error('Error saving logo:', error);
          toast.error('Failed to save logo. Please try again.');
          // Revert to previous logo
          setSettings(prev => ({
            ...prev,
            company: {
              ...prev.company,
              logo: currentLogoUrl
            }
          }));
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error processing logo:', error);
      toast.error('Failed to process logo. Please try again.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    try {
      const currentLogoUrl = settings.company.logo;
      setSettings(prev => ({
        ...prev,
        company: {
          ...prev.company,
          logo: ''
        }
      }));
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Save settings without logo
      await saveAppSettings({
        ...settings,
        company: {
          ...settings.company,
          logo: ''
        }
      });

      toast.success('Logo removed successfully!');
    } catch (error) {
      console.error('Error removing logo:', error);
      toast.error('Failed to remove logo. Please try again.');
      // Revert on error
      setSettings(prev => ({
        ...prev,
        company: {
          ...prev.company,
          logo: settings.company.logo
        }
      }));
    }
  };

  const tabs = [
    { id: 'company', label: 'Company', icon: Building },
    { id: 'currency', label: 'Currency', icon: DollarSign },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">KayKay Natural Mineral Water</h1>
          <p className="text-gray-600 mt-1">Settings - Manage your application preferences</p>
        </div>
        <Button onClick={handleSave} disabled={saving || loading}>
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-0">
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-lg transition-colors ${
                        activeTab === tab.id
                          ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="mr-3 h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeTab === 'company' && (
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Company Logo Upload */}
                <div className="mb-8 pb-8 border-b border-gray-200">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Company Logo
                  </label>
                  <div className="flex items-start gap-6">
                    {/* Logo Preview */}
                    <div className="flex-shrink-0">
                      {settings.company.logo ? (
                        <div className="relative">
                          <img
                            src={settings.company.logo}
                            alt="Company Logo"
                            className="w-32 h-32 object-contain border border-gray-300 rounded-lg bg-gray-50 p-2"
                          />
                          <button
                            onClick={handleRemoveLogo}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                            title="Remove logo"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
                          <Image className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Upload Controls */}
                    <div className="flex-1">
                      <div className="space-y-3">
                        <p className="text-sm text-gray-600">
                          Upload your company logo. Recommended size: 200x200px or larger. 
                          Maximum file size: 5MB. Supported formats: PNG, JPG, JPEG, GIF, SVG.
                        </p>
                        <div className="flex gap-3">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="hidden"
                            id="logo-upload"
                            disabled={uploadingLogo}
                          />
                          <label htmlFor="logo-upload" className={`cursor-pointer ${uploadingLogo ? 'opacity-50 cursor-not-allowed' : ''}`}>
                            <span className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                              {uploadingLogo ? (
                                <>
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                  Uploading...
                                </>
                              ) : (
                                <>
                                  <Upload className="h-4 w-4 mr-2" />
                                  {settings.company.logo ? 'Change Logo' : 'Upload Logo'}
                                </>
                              )}
                            </span>
                          </label>
                          {settings.company.logo && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={handleRemoveLogo}
                            >
                              <X className="h-4 w-4 mr-2" />
                              Remove
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={settings.company.name}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      company: { ...prev.company, name: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <textarea
                    value={settings.company.address}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      company: { ...prev.company, address: e.target.value }
                    }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={settings.company.phone}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        company: { ...prev.company, phone: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={settings.company.email}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        company: { ...prev.company, email: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'currency' && (
            <Card>
              <CardHeader>
                <CardTitle>Currency Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Currency Symbol
                    </label>
                    <input
                      type="text"
                      value={settings.currency.symbol}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        currency: { ...prev.currency, symbol: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Currency Code
                    </label>
                    <input
                      type="text"
                      value={settings.currency.code}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        currency: { ...prev.currency, code: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Symbol Position
                  </label>
                  <select
                    value={settings.currency.position}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      currency: { ...prev.currency, position: e.target.value as 'before' | 'after' }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="before">Before amount (₵100)</option>
                    <option value="after">After amount (100₵)</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  {Object.entries(settings.notifications).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </label>
                        <p className="text-xs text-gray-500">
                          {key === 'salesAlerts' && 'Get notified about new sales'}
                          {key === 'expenseAlerts' && 'Get notified about new expenses'}
                          {key === 'lowProfitAlerts' && 'Get notified when profit is low'}
                          {key === 'emailReports' && 'Receive reports via email'}
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          notifications: { ...prev.notifications, [key]: e.target.checked }
                        }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Require Password
                      </label>
                      <p className="text-xs text-gray-500">
                        Require password for sensitive operations
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.security.requirePassword}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        security: { ...prev.security, requirePassword: e.target.checked }
                      }))}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Session Timeout (minutes)
                    </label>
                    <input
                      type="number"
                      value={settings.security.sessionTimeout}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        security: { ...prev.security, sessionTimeout: parseInt(e.target.value) }
                      }))}
                      min="5"
                      max="120"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Two-Factor Authentication
                      </label>
                      <p className="text-xs text-gray-500">
                        Add extra security to your account
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.security.twoFactorAuth}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        security: { ...prev.security, twoFactorAuth: e.target.checked }
                      }))}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
};