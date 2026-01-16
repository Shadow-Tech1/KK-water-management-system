-- Quick Check: See what tables exist
-- Run this in Supabase SQL Editor to see all your tables

SELECT 
  table_name,
  table_schema
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- If productionBatches doesn't exist, the main schema didn't run properly
-- Check for similar names (case-insensitive):
SELECT 
  table_name
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND LOWER(table_name) LIKE '%production%'
ORDER BY table_name;
