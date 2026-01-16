-- Cleanup Duplicate Tables
-- This will DROP the lowercase versions and keep the camelCase ones
-- Our code uses camelCase table names, so we keep those

-- ⚠️ WARNING: This will DELETE data from lowercase tables!
-- Make sure you want to keep the camelCase versions

-- First, let's see what exists:
SELECT 
  'CURRENT TABLES:' as info,
  table_name
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND (
    LOWER(table_name) = 'productionbatches' OR
    LOWER(table_name) = 'inventoryitems' OR
    LOWER(table_name) = 'salesrecords' OR
    LOWER(table_name) = 'stockmovements'
  )
ORDER BY table_name;

-- Drop lowercase versions (if they exist):
-- Uncomment the lines for tables that have duplicates

-- DROP TABLE IF EXISTS productionbatches CASCADE;
-- DROP TABLE IF EXISTS inventoryitems CASCADE;
-- DROP TABLE IF EXISTS salesrecords CASCADE;
-- DROP TABLE IF EXISTS stockmovements CASCADE;

-- After cleanup, verify:
SELECT 
  'REMAINING TABLES:' as info,
  table_name
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
