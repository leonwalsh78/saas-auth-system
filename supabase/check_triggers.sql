-- Run this in Supabase SQL Editor to verify the trigger is removed
-- https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/sql

-- Check for any triggers on auth.users
SELECT 
  tgname as trigger_name,
  tgrelid::regclass as table_name,
  CASE tgtype & 66
    WHEN 2 THEN 'BEFORE'
    WHEN 64 THEN 'INSTEAD OF'
    ELSE 'AFTER'
  END as timing,
  CASE tgtype & 28
    WHEN 16 THEN 'UPDATE'
    WHEN 8 THEN 'DELETE'
    WHEN 4 THEN 'INSERT'
    WHEN 20 THEN 'INSERT OR UPDATE'
    WHEN 24 THEN 'UPDATE OR DELETE'
    WHEN 28 THEN 'INSERT OR UPDATE OR DELETE'
    ELSE 'UNKNOWN'
  END as events,
  tgenabled as enabled
FROM pg_trigger
WHERE tgrelid = 'auth.users'::regclass
AND NOT tgisinternal;
