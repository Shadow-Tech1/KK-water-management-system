# ⚡ Quick Setup Guide

## ✅ What's Done

1. ✅ **All page imports updated** to use Supabase
   - `BatchTracking.tsx` ✅
   - `SettingsPage.tsx` ✅
   - `SalesTracking.tsx` ✅
   - `integrationService.ts` ✅

2. ✅ **Supabase services created** and ready

3. ✅ **API key added** to config

## 🔧 What You Need to Do

### Step 1: Create `.env.local` File

Create a file named `.env.local` in your project root with:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_FdztO3cmT0UrKsjSUji4tw_v50XR6TL
```

**⚠️ IMPORTANT:** 
- Replace `https://your-project-id.supabase.co` with your actual Supabase Project URL
- Get it from: Supabase Dashboard → Settings → API → Project URL

### Step 2: Set Up Supabase Database

1. Go to your Supabase project: https://supabase.com/dashboard
2. Click **SQL Editor** (left sidebar)
3. Copy the SQL from `SUPABASE_MIGRATION_GUIDE.md` (Step 2)
4. Paste and run it

### Step 3: Create Storage Bucket

1. In Supabase Dashboard → **Storage**
2. Click **"New bucket"**
3. Name: `company-assets`
4. Make it **Public**
5. Create

### Step 4: Restart Dev Server

```bash
npm run dev
```

## 🎯 Testing

1. **Production Page**: Try creating a batch
2. **Settings Page**: Try saving settings and uploading a logo
3. Check browser console for any errors

## 📝 Your API Key

✅ Already configured: `sb_publishable_FdztO3cmT0UrKsjSUji4tw_v50XR6TL`

**You still need:**
- Your Supabase Project URL (get from dashboard)

---

**Everything is ready!** Just add your Project URL to `.env.local` and run the SQL schema.
