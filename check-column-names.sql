-- Check exact column names in productionBatches table
-- Run this to see what columns actually exist

SELECT 
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'productionBatches'
ORDER BY ordinal_position;

-- This will show if columns are camelCase ("batchNumber") or lowercase (batchnumber)
