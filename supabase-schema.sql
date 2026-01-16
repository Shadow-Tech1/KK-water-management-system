-- Supabase Database Schema for Water Inventory Management System
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard → SQL Editor
-- IMPORTANT: Copy ALL of this code and paste into SQL Editor, then click "Run"

-- Production Batches Table
CREATE TABLE IF NOT EXISTS "productionBatches" (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  "batchNumber" TEXT NOT NULL,
  "productionDate" DATE NOT NULL,
  "productType" TEXT NOT NULL CHECK ("productType" IN ('500ml', '1L', '5L', '10L')),
  "targetQuantity" INTEGER NOT NULL,
  "actualQuantity" INTEGER NOT NULL,
  "productionLine" TEXT NOT NULL,
  shift TEXT NOT NULL CHECK (shift IN ('morning', 'afternoon', 'night')),
  status TEXT NOT NULL CHECK (status IN ('planning', 'in_progress', 'completed', 'approved', 'rejected')),
  "rawMaterials" JSONB NOT NULL,
  waste JSONB NOT NULL,
  notes TEXT,
  "createdBy" TEXT NOT NULL,
  "approvedBy" TEXT,
  "approvalDate" DATE,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inventory Items Table
CREATE TABLE IF NOT EXISTS "inventoryItems" (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  "productCode" TEXT NOT NULL,
  "productName" TEXT NOT NULL,
  "productType" TEXT NOT NULL CHECK ("productType" IN ('500ml', '1L', '5L', '10L')),
  "batchNumber" TEXT NOT NULL,
  location TEXT NOT NULL CHECK (location IN ('factory', 'warehouse', 'vehicle', 'retail')),
  "currentStock" INTEGER NOT NULL DEFAULT 0,
  "reservedStock" INTEGER NOT NULL DEFAULT 0,
  "availableStock" INTEGER NOT NULL DEFAULT 0,
  "minStockLevel" INTEGER NOT NULL DEFAULT 0,
  "maxStockLevel" INTEGER NOT NULL DEFAULT 0,
  "unitCost" DECIMAL(10, 2) NOT NULL DEFAULT 0,
  "sellingPrice" DECIMAL(10, 2) NOT NULL DEFAULT 0,
  "expiryDate" DATE,
  "productionDate" DATE,
  supplier TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'damaged', 'reserved')),
  "lastUpdated" DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sales Records Table
CREATE TABLE IF NOT EXISTS "salesRecords" (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  customer TEXT NOT NULL,
  product TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  "unitPrice" DECIMAL(10, 2) NOT NULL,
  "totalAmount" DECIMAL(10, 2) NOT NULL,
  "paymentMethod" TEXT NOT NULL CHECK ("paymentMethod" IN ('cash', 'card', 'bank_transfer')),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'cancelled')),
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  "paymentMethod" TEXT NOT NULL CHECK ("paymentMethod" IN ('cash', 'card', 'bank_transfer')),
  vendor TEXT,
  "invoiceNumber" TEXT,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'cancelled')),
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stock Movements Table
CREATE TABLE IF NOT EXISTS "stockMovements" (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  "movementType" TEXT NOT NULL CHECK ("movementType" IN ('inbound', 'outbound', 'transfer', 'adjustment')),
  "productId" TEXT NOT NULL,
  "productName" TEXT NOT NULL,
  "productType" TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  "fromLocation" TEXT,
  "toLocation" TEXT,
  reference TEXT,
  date DATE NOT NULL,
  notes TEXT,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Settings Table
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY DEFAULT 'app-settings',
  company JSONB NOT NULL,
  currency JSONB NOT NULL,
  notifications JSONB NOT NULL,
  security JSONB NOT NULL,
  "lastUpdated" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE "productionBatches" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "inventoryItems" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "salesRecords" ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE "stockMovements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations
DROP POLICY IF EXISTS "Allow all operations on productionBatches" ON "productionBatches";
CREATE POLICY "Allow all operations on productionBatches" ON "productionBatches" FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on inventoryItems" ON "inventoryItems";
CREATE POLICY "Allow all operations on inventoryItems" ON "inventoryItems" FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on salesRecords" ON "salesRecords";
CREATE POLICY "Allow all operations on salesRecords" ON "salesRecords" FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on expenses" ON expenses;
CREATE POLICY "Allow all operations on expenses" ON expenses FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on stockMovements" ON "stockMovements";
CREATE POLICY "Allow all operations on stockMovements" ON "stockMovements" FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on settings" ON settings;
CREATE POLICY "Allow all operations on settings" ON settings FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime for tables (only if not already added)
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE "productionBatches";
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE "inventoryItems";
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE "salesRecords";
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE expenses;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE "stockMovements";
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
END $$;
