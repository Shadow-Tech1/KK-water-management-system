# 🔍 Identify and Fix Duplicate Tables

## Problem: Two of Every Table

This happened because tables were created twice:
1. First time: Without quotes → Created as lowercase: `productionbatches`
2. Second time: With quotes → Created as camelCase: `productionBatches`

PostgreSQL treats these as **different tables**!

## ✅ Solution

### Step 1: Identify Which Tables You Have

Run this in SQL Editor:

```sql
SELECT 
  table_name,
  LENGTH(table_name) as name_length
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND (
    LOWER(table_name) = 'productionbatches' OR
    LOWER(table_name) = 'inventoryitems' OR
    LOWER(table_name) = 'salesrecords' OR
    LOWER(table_name) = 'stockmovements'
  )
ORDER BY table_name;
```

This shows you which versions exist.

### Step 2: Keep camelCase, Remove lowercase

**We want to keep:** `productionBatches` (with quotes/camelCase)  
**We want to remove:** `productionbatches` (lowercase)

**Option A: If camelCase tables exist (recommended)**
- Drop the lowercase versions
- Keep using camelCase (already in our code)

**Option B: If only lowercase tables exist**
- Drop them
- Recreate with quotes (run schema again)

### Step 3: Clean Up - Run This SQL

**⚠️ WARNING: This will DELETE data from lowercase tables!**

```sql
-- Check what exists first
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND LOWER(table_name) IN ('productionbatches', 'inventoryitems', 'salesrecords', 'stockmovements')
ORDER BY table_name;

-- If you see both versions, drop the lowercase ones:
DROP TABLE IF EXISTS productionbatches CASCADE;
DROP TABLE IF EXISTS inventoryitems CASCADE;
DROP TABLE IF EXISTS salesrecords CASCADE;
DROP TABLE IF EXISTS stockmovements CASCADE;

-- Note: expenses and settings should be fine (already lowercase in schema)
```

### Step 4: Verify

After cleanup, run:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Should see only ONE of each:
- ✅ `productionBatches` (camelCase)
- ✅ `inventoryItems` (camelCase)
- ✅ `salesRecords` (camelCase)
- ✅ `stockMovements` (camelCase)
- ✅ `expenses` (lowercase - this is fine)
- ✅ `settings` (lowercase - this is fine)

---

**After cleanup, refresh your app - it should work!** ✅
