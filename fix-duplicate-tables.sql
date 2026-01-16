-- Fix Duplicate Tables: Remove lowercase versions, keep camelCase versions
-- Run this in Supabase SQL Editor

-- First, let's see what tables we have
SELECT 
  table_name,
  table_schema
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Drop lowercase versions (keep the quoted camelCase ones)
-- Only run these if you have duplicates

-- DROP TABLE IF EXISTS productionbatches CASCADE;
-- DROP TABLE IF EXISTS inventoryitems CASCADE;
-- DROP TABLE IF EXISTS salesrecords CASCADE;
-- DROP TABLE IF EXISTS stockmovements CASCADE;

-- Or if the camelCase ones don't exist, drop the lowercase ones and recreate with quotes
-- Check first which ones you have, then uncomment the DROP commands above
