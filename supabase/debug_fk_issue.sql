-- MUST RUN THIS IN SUPABASE SQL EDITOR
-- Go to: https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/sql

-- 1. Check all triggers on auth.users
SELECT 
  tgname as trigger_name,
  proname as function_name,
  tgrelid::regclass as table_name
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE tgrelid = 'auth.users'::regclass
AND NOT tgisinternal;

-- 2. Check if handle_new_user function still exists
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- 3. Show the FK constraint definition
SELECT
  tc.constraint_name,
  kcu.column_name,
  ccu.table_name AS foreign_table,
  ccu.column_name AS foreign_column
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name = tc.constraint_name
WHERE tc.table_name = 'profiles' AND tc.constraint_type = 'FOREIGN KEY';
