# 🔍 Debug 400 Error When Creating Batch

## ✅ What I've Done

1. ✅ Added better error logging to see exact error details
2. ✅ Added default values for missing required fields
3. ✅ Improved error messages in the UI

## 🔧 Next Steps to Debug

### Step 1: Check Browser Console

When you try to create a batch, open browser console (F12) and look for:
- **"Error details:"** - This will show the exact Supabase error
- **"Error message:"** - Human-readable error
- **"Error code:"** - Error code from Supabase
- **"Data being inserted:"** - What data is being sent

### Step 2: Check Database Column Names

Run this in Supabase SQL Editor:

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'productionBatches'
ORDER BY ordinal_position;
```

This shows if columns are:
- `batchNumber` (camelCase - correct)
- `batchnumber` (lowercase - wrong)
- `batch_number` (snake_case - wrong)

### Step 3: Common Issues

**Issue: Column name mismatch**
- If columns are lowercase but code expects camelCase
- Fix: Update service to use correct column names

**Issue: Data type mismatch**
- If data type doesn't match (string vs number)
- Fix: Convert data types in service

**Issue: Missing required field**
- If a NOT NULL field is missing
- Fix: Already added defaults in service

### Step 4: Check Actual Error

**Please share:**
1. The exact error message from browser console
2. The "Data being inserted" object
3. The column names from the SQL query

This will help me fix it precisely!

---

**Try creating a batch again and share the console error details!** 🔍
