-- ============================================================================
-- IMMEDIATE FIX: Profile Creation Foreign Key Error
-- Run this in Supabase SQL Editor to fix the current issue
-- ============================================================================

-- Step 1: Remove the conflicting trigger that's causing double profile creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Step 2: Check if there are any orphaned profiles (profiles without auth users)
-- This query shows any profiles that reference non-existent users
SELECT p.id, p.email, p.created_at
FROM public.profiles p
LEFT JOIN auth.users u ON p.id = u.id
WHERE u.id IS NULL;

-- Step 3: If the above returns rows, uncomment and run this to clean up:
-- DELETE FROM public.profiles p
-- WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.id);

-- Step 4: Ensure proper constraints exist
-- The profiles.id should reference auth.users.id
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_id_fkey,
  ADD CONSTRAINT profiles_id_fkey
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 5: Verify the fix
SELECT 
  'Trigger removed' as status,
  COUNT(*) as profile_count
FROM public.profiles;
