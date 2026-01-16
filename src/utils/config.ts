// Environment configuration utility
export const config = {
  // API Configuration
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '10000'),
  },

  // Application Configuration
  app: {
    name: import.meta.env.VITE_APP_NAME || 'Water Manufacturing IMS',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    environment: import.meta.env.VITE_APP_ENVIRONMENT || 'development',
  },

  // Feature Flags
  features: {
    analytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    debugMode: import.meta.env.VITE_ENABLE_DEBUG_MODE === 'true',
    mockData: import.meta.env.VITE_ENABLE_MOCK_DATA === 'true',
  },

  // Security
  security: {
    jwtSecret: import.meta.env.VITE_JWT_SECRET || 'default-secret',
    sessionTimeout: parseInt(import.meta.env.VITE_SESSION_TIMEOUT || '3600000'),
  },

  // External Services
  services: {
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    sentryDsn: import.meta.env.VITE_SENTRY_DSN || '',
  },

  // Build Information
  build: {
    timestamp: import.meta.env.VITE_BUILD_TIMESTAMP || new Date().toISOString(),
    gitCommitHash: import.meta.env.VITE_GIT_COMMIT_HASH || 'unknown',
  },

  // Development helpers
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  isStaging: import.meta.env.VITE_APP_ENVIRONMENT === 'staging',
};

// Validate required environment variables
export const validateConfig = () => {
  const requiredVars = [
    'VITE_API_BASE_URL',
  ];

  const missingVars = requiredVars.filter(
    (varName) => !import.meta.env[varName]
  );

  if (missingVars.length > 0 && config.isProduction) {
    console.error('Missing required environment variables:', missingVars);
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }

  if (config.isDevelopment) {
    console.log('Configuration loaded:', {
      environment: config.app.environment,
      apiBaseUrl: config.api.baseUrl,
      features: config.features,
    });
  }
};

// Initialize configuration validation
validateConfig();
