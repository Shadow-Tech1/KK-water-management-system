# Firebase Configuration & API Keys

## 📍 Current Firebase Configuration Location

Your Firebase configuration is located in:
```
src/config/firebase.ts
```

The configuration currently uses these values:
- **Project ID:** `kk-water-management`
- **API Key:** `AIzaSyAs2rZtnukav5yHu2yfJvBCaHV9ajuyO3E`
- **Auth Domain:** `kk-water-management.firebaseapp.com`
- **Storage Bucket:** `kk-water-management.firebasestorage.app`
- **App ID:** `1:247514600775:web:b76f35461e5276a191e862`

## 🔑 How to Find Your Firebase Credentials

### Method 1: Firebase Console (Recommended)

1. **Go to Firebase Console:**
   - Visit: https://console.firebase.google.com/
   - Sign in with your Google account

2. **Select Your Project:**
   - Click on your project: `kk-water-management`

3. **Get Web App Configuration:**
   - Click the **⚙️ Settings icon** (gear) in the left sidebar
   - Click **Project settings**
   - Scroll down to **Your apps** section
   - If you see a web app, click on it
   - If no web app exists, click **Add app** → select **</> (Web)** icon
   - Register your app with a nickname (e.g., "Water Management Web")
   - Copy the `firebaseConfig` object

4. **Your config will look like this:**
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "kk-water-management.firebaseapp.com",
     projectId: "kk-water-management",
     storageBucket: "kk-water-management.firebasestorage.app",
     messagingSenderId: "247514600775",
     appId: "1:247514600775:web:...",
     measurementId: "G-..."
   };
   ```

### Method 2: Current Code

Your current Firebase configuration is already in:
- **File:** `src/config/firebase.ts` (lines 9-17)

## 🔒 Using Environment Variables (Recommended)

For better security, you can use environment variables instead of hardcoding credentials.

### Step 1: Create `.env.local` file

Create a file named `.env.local` in your project root directory:

```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain-here
VITE_FIREBASE_PROJECT_ID=your-project-id-here
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket-here
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id-here
VITE_FIREBASE_APP_ID=your-app-id-here
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id-here
```

### Step 2: Replace with Your Values

Replace the placeholder values with your actual Firebase credentials from the Firebase Console.

### Step 3: Restart Dev Server

After creating `.env.local`, restart your development server:
```bash
npm run dev
```

⚠️ **Important:** 
- Never commit `.env.local` to version control (it should be in `.gitignore`)
- The `.env.local` file is already configured to be ignored by Git

## 📝 Current Configuration Details

Based on your current config, your Firebase project details are:

| Property | Value |
|----------|-------|
| **Project ID** | `kk-water-management` |
| **Project URL** | https://console.firebase.google.com/project/kk-water-management |
| **API Key** | `AIzaSyAs2rZtnukav5yHu2yfJvBCaHV9ajuyO3E` |
| **Auth Domain** | `kk-water-management.firebaseapp.com` |
| **Storage Bucket** | `kk-water-management.firebasestorage.app` |
| **Messaging Sender ID** | `247514600775` |
| **App ID** | `1:247514600775:web:b76f35461e5276a191e862` |
| **Measurement ID** | `G-METXVRC2KF` |

## 🛠️ Firebase Services Enabled

Your app uses these Firebase services:
- ✅ **Cloud Firestore** (Database)
- ✅ **Firebase Auth** (Authentication - currently not used, but initialized)
- ✅ **Firebase Storage** (File storage for logos)
- ✅ **Firebase Analytics** (Usage tracking)

## 📚 Additional Resources

- **Firebase Console:** https://console.firebase.google.com/project/kk-water-management
- **Firebase Documentation:** https://firebase.google.com/docs
- **Firestore Console:** https://console.firebase.google.com/project/kk-water-management/firestore
- **Storage Console:** https://console.firebase.google.com/project/kk-water-management/storage
