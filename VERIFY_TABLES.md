# 🔍 Verify Tables Exist

## Quick Check in Supabase

1. **Go to Supabase Dashboard:**
   - https://supabase.com/dashboard/project/kvfvxhxxawhwvobnfgcn

2. **Click "Table Editor" (left sidebar)**

3. **Look for these tables:**
   - ✅ `productionBatches` (or `productionbatches`)
   - ✅ `inventoryItems` (or `inventoryitems`)
   - ✅ `salesRecords` (or `salesrecords`)
   - ✅ `expenses`
   - ✅ `stockMovements` (or `stockmovements`)
   - ✅ `settings`

**If you DON'T see `productionBatches` table:**
- The SQL schema didn't run successfully
- You need to run it again

## Check What Tables Actually Exist

Run this in SQL Editor:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

This will show you ALL tables in your database.

## Common Issues

**Tables created with lowercase names:**
- If tables are `productionbatches` (lowercase) instead of `productionBatches`
- We need to update the service files OR recreate tables with quotes

**Tables not created at all:**
- Run the SQL schema again
- Check for errors in SQL Editor

---

**Let me know what tables you see!**
