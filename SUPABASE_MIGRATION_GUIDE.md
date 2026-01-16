# 🚀 Supabase Migration Guide

## ✅ What's Been Completed

1. ✅ **Supabase Package Installed** - `@supabase/supabase-js` added to dependencies
2. ✅ **Supabase Config Created** - `src/config/supabase.ts`
3. ✅ **All Services Migrated** - 7 services converted from Firebase to Supabase:
   - `productionService.ts`
   - `inventoryService.ts`
   - `salesService.ts`
   - `expenseService.ts`
   - `stockMovementService.ts`
   - `settingsService.ts`
   - `storageService.ts`

## 📋 Next Steps Required

### Step 1: Set Up Supabase Project

1. **Create Supabase Account**
   - Go to: https://supabase.com
   - Sign up for free account

2. **Create New Project**
   - Click "New Project"
   - Project name: `water-inventory-management`
   - Database password: (save this securely!)
   - Region: Choose closest to you
   - Wait for project to be created (~2 minutes)

3. **Get Your API Keys**
   - Go to: Settings → API
   - Copy:
     - **Project URL** (e.g., `https://xxxxx.supabase.co`)
     - **anon/public key** (starts with `eyJ...`)

4. **Create `.env.local` File**
   ```env
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

### Step 2: Create Database Tables

Run this SQL in Supabase SQL Editor (Settings → SQL Editor):

```sql
-- Production Batches Table
CREATE TABLE IF NOT EXISTS productionBatches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  batchNumber TEXT NOT NULL,
  productionDate DATE NOT NULL,
  productType TEXT NOT NULL CHECK (productType IN ('500ml', '1L', '5L', '10L')),
  targetQuantity INTEGER NOT NULL,
  actualQuantity INTEGER NOT NULL,
  productionLine TEXT NOT NULL,
  shift TEXT NOT NULL CHECK (shift IN ('morning', 'afternoon', 'night')),
  status TEXT NOT NULL CHECK (status IN ('planning', 'in_progress', 'completed', 'approved', 'rejected')),
  rawMaterials JSONB NOT NULL,
  waste JSONB NOT NULL,
  notes TEXT,
  createdBy TEXT NOT NULL,
  approvedBy TEXT,
  approvalDate DATE,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inventory Items Table
CREATE TABLE IF NOT EXISTS inventoryItems (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  productCode TEXT NOT NULL,
  productName TEXT NOT NULL,
  productType TEXT NOT NULL CHECK (productType IN ('500ml', '1L', '5L', '10L')),
  batchNumber TEXT NOT NULL,
  location TEXT NOT NULL CHECK (location IN ('factory', 'warehouse', 'vehicle', 'retail')),
  currentStock INTEGER NOT NULL DEFAULT 0,
  reservedStock INTEGER NOT NULL DEFAULT 0,
  availableStock INTEGER NOT NULL DEFAULT 0,
  minStockLevel INTEGER NOT NULL DEFAULT 0,
  maxStockLevel INTEGER NOT NULL DEFAULT 0,
  unitCost DECIMAL(10, 2) NOT NULL DEFAULT 0,
  sellingPrice DECIMAL(10, 2) NOT NULL DEFAULT 0,
  expiryDate DATE,
  productionDate DATE,
  supplier TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'damaged', 'reserved')),
  lastUpdated DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sales Records Table
CREATE TABLE IF NOT EXISTS salesRecords (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  customer TEXT NOT NULL,
  product TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unitPrice DECIMAL(10, 2) NOT NULL,
  totalAmount DECIMAL(10, 2) NOT NULL,
  paymentMethod TEXT NOT NULL CHECK (paymentMethod IN ('cash', 'card', 'bank_transfer')),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'cancelled')),
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  paymentMethod TEXT NOT NULL CHECK (paymentMethod IN ('cash', 'card', 'bank_transfer')),
  vendor TEXT,
  invoiceNumber TEXT,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'cancelled')),
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stock Movements Table
CREATE TABLE IF NOT EXISTS stockMovements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  movementType TEXT NOT NULL CHECK (movementType IN ('inbound', 'outbound', 'transfer', 'adjustment')),
  productId TEXT NOT NULL,
  productName TEXT NOT NULL,
  productType TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  fromLocation TEXT,
  toLocation TEXT,
  reference TEXT,
  date DATE NOT NULL,
  notes TEXT,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Settings Table
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY DEFAULT 'app-settings',
  company JSONB NOT NULL,
  currency JSONB NOT NULL,
  notifications JSONB NOT NULL,
  security JSONB NOT NULL,
  lastUpdated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE productionBatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventoryItems ENABLE ROW LEVEL SECURITY;
ALTER TABLE salesRecords ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE stockMovements ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (for now - you can restrict later)
CREATE POLICY "Allow all operations" ON productionBatches FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations" ON inventoryItems FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations" ON salesRecords FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations" ON expenses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations" ON stockMovements FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations" ON settings FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime for tables
ALTER PUBLICATION supabase_realtime ADD TABLE productionBatches;
ALTER PUBLICATION supabase_realtime ADD TABLE inventoryItems;
ALTER PUBLICATION supabase_realtime ADD TABLE salesRecords;
ALTER PUBLICATION supabase_realtime ADD TABLE expenses;
ALTER PUBLICATION supabase_realtime ADD TABLE stockMovements;
```

### Step 3: Create Storage Bucket

1. Go to: **Storage** → **Buckets**
2. Click **"New bucket"**
3. Name: `company-assets`
4. Make it **Public** (for logo access)
5. Click **"Create bucket"**

### Step 4: Update Page Imports

**Files to update:**
- `src/pages/production/BatchTracking.tsx`
- `src/pages/settings/SettingsPage.tsx`
- `src/pages/sales/SalesTracking.tsx` (when completed)
- `src/pages/expenses/ExpenseTracking.tsx` (when completed)
- `src/pages/inventory/InventoryManagement.tsx` (when completed)
- `src/services/integrationService.ts`

**Change import from:**
```typescript
import { ... } from '../../services/firebase/...';
```

**To:**
```typescript
import { ... } from '../../services/supabase/...';
```

### Step 5: Test the Migration

1. Start dev server: `npm run dev`
2. Test each page:
   - ✅ Production page (create a batch)
   - ✅ Settings page (save settings, upload logo)
   - ✅ Sales page (when connected)
   - ✅ Expenses page (when connected)
   - ✅ Inventory page (when connected)

### Step 6: Deploy to Vercel (Optional)

1. Push code to GitHub
2. Go to: https://vercel.com
3. Import your GitHub repository
4. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy!

## ⚠️ Important Notes

1. **Firebase services are still in the code** - They're kept as backup. Once Supabase is working, you can remove them.

2. **Real-time subscriptions** - Supabase real-time works differently. The current implementation fetches on changes. You may want to optimize later.

3. **Storage bucket** - Make sure the bucket name matches `company-assets` in `storageService.ts`, or update the constant.

4. **Date handling** - Supabase uses native dates, not timestamps like Firebase. The services handle this conversion automatically.

5. **Testing** - Test thoroughly before removing Firebase code!

## 📊 Migration Status

- ✅ Backend services migrated
- ⏳ Database tables need to be created
- ⏳ Page imports need to be updated
- ⏳ Storage bucket needs to be created
- ⏳ Testing required

## 🆘 Troubleshooting

**Error: "relation does not exist"**
- Run the SQL schema creation script

**Error: "Invalid API key"**
- Check `.env.local` has correct values
- Restart dev server after adding env vars

**Error: "storage bucket not found"**
- Create the `company-assets` bucket in Supabase
- Make it public

**Real-time not working**
- Ensure tables are added to `supabase_realtime` publication
- Check RLS policies allow reads

---

**Need help?** Check Supabase docs: https://supabase.com/docs
