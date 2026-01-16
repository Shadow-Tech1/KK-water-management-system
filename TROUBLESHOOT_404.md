# 🔧 Troubleshooting 404 Error

## ❌ Problem: Table `productionBatches` Not Found (404)

This means the table doesn't exist in your Supabase database yet.

## ✅ Solution Steps

### Step 1: Verify Tables Exist

1. **Go to Supabase Dashboard:**
   - https://supabase.com/dashboard/project/kvfvxhxxawhwvobnfgcn

2. **Click "Table Editor"** (left sidebar)
   - Do you see `productionBatches` table?
   - If NO → Go to Step 2
   - If YES → Go to Step 3

### Step 2: Create Tables (If they don't exist)

1. **Open SQL Editor:**
   - Click "SQL Editor" → "New query"

2. **Run this verification query first:**
   - Open `check-tables.sql`
   - Copy and run it
   - This shows what tables currently exist

3. **If `productionBatches` is NOT in the list:**
   - Open `supabase-schema.sql`
   - Copy ALL the SQL code
   - Paste into SQL Editor
   - Click "Run"
   - Wait for "Success"

4. **Verify again:**
   - Check Table Editor again
   - Should see all tables now

### Step 3: Check Table Name (If tables exist but with wrong name)

**If you see `productionbatches` (lowercase) instead of `productionBatches`:**

The table was created without quotes. We need to either:
- **Option A:** Drop and recreate with quotes
- **Option B:** Update code to use lowercase

**Quick Fix - Run this to check:**

```sql
-- Check exact table name
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND LOWER(table_name) = 'productionbatches';
```

### Step 4: Test Connection

After tables are created, refresh your app:
- The 404 error should disappear
- You should be able to create a batch

## 🆘 Still Not Working?

**Check these:**

1. **Are you in the correct Supabase project?**
   - URL should have: `kvfvxhxxawhwvobnfgcn`

2. **Is `.env.local` file correct?**
   - Should have your Supabase URL and key
   - Restart dev server after creating `.env.local`

3. **Check browser console:**
   - What's the exact error message?
   - Is it 404 or something else?

---

**After creating tables, everything should work!** ✅
