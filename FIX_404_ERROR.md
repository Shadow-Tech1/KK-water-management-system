# 🔧 Fix 404 Error - Tables Don't Exist Yet

## ❌ Error You're Seeing

```
Failed to load resource: the server responded with a status of 404
Error fetching production batches
```

**Cause:** The database tables haven't been created in Supabase yet.

## ✅ Solution: Run the SQL Schema

### Step-by-Step Instructions:

1. **Open Supabase Dashboard**
   - Go to: https://supabase.com/dashboard/project/kvfvxhxxawhwvobnfgcn

2. **Open SQL Editor**
   - Click **"SQL Editor"** in the left sidebar
   - Click **"New query"** button

3. **Copy the SQL Schema**
   - Open the file `supabase-schema.sql` in this project
   - Select **ALL** the code (Ctrl+A)
   - Copy it (Ctrl+C)

4. **Paste into SQL Editor**
   - Click in the SQL Editor text area
   - Paste the code (Ctrl+V)

5. **Run the SQL**
   - Click the **"Run"** button (or press Ctrl+Enter)
   - Wait for it to complete

6. **Verify Success**
   - You should see: "Success. No rows returned"
   - Check the left sidebar → **Table Editor**
   - You should now see these tables:
     - ✅ productionBatches
     - ✅ inventoryItems
     - ✅ salesRecords
     - ✅ expenses
     - ✅ stockMovements
     - ✅ settings

7. **Refresh Your App**
   - Refresh the browser page
   - The 404 error should be gone!

## 🎯 Quick Link

**SQL Editor Direct Link:**
https://supabase.com/dashboard/project/kvfvxhxxawhwvobnfgcn/sql/new

## ⚠️ Common Issues

**Issue: "relation already exists"**
- This means tables were partially created
- You can ignore this error or drop tables first

**Issue: "permission denied"**
- Make sure you're logged into the correct Supabase project
- Check you have admin access

**Issue: Still getting 404 after running SQL**
- Refresh the browser page
- Clear browser cache (Ctrl+Shift+R)
- Check browser console for new errors

---

**Once you run the SQL, the app should work perfectly!** ✅
