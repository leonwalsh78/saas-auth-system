-- Drop the conflicting trigger that auto-creates profiles
-- Our application code now handles profile/workspace creation

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Also ensure we don't have any leftover triggers from initial schema
DROP TRIGGER IF EXISTS handle_new_user ON auth.users;
