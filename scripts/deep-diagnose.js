const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://psrwffktymytghdhpdmd.supabase.co';
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzcndmZmt0eW15dGdoZGhwZG1kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTY2Nzk5OCwiZXhwIjoyMDg3MjQzOTk4fQ.SFhxmVPl-4yVkO67sPqxLUBHcPHK9IWCBrP-1s5R9Co';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function deepDiagnose() {
  console.log('=== DEEP DIAGNOSTIC ===\n');

  // 1. List all auth users
  console.log('1. AUTH USERS:');
  const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
  if (authError) {
    console.log('   ERROR:', authError.message);
  } else {
    console.log(`   Found ${authData.users.length} auth users:`);
    authData.users.forEach(u => {
      console.log(`   - ${u.email} (ID: ${u.id})`);
      console.log(`     Created: ${u.created_at}`);
      console.log(`     Confirmed: ${u.email_confirmed_at ? 'Yes' : 'No'}`);
    });
  }

  // 2. List all profiles  
  console.log('\n2. PROFILES:');
  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select('*');
  if (profileError) {
    console.log('   ERROR:', profileError.message);
  } else {
    console.log(`   Found ${profiles.length} profiles:`);
    profiles.forEach(p => {
      console.log(`   - ${p.email} (ID: ${p.id})`);
    });
  }

  // 3. Check for orphaned profiles
  if (profiles && authData?.users) {
    console.log('\n3. ORPHAN CHECK:');
    const authIds = new Set(authData.users.map(u => u.id));
    const orphaned = profiles.filter(p => !authIds.has(p.id));
    if (orphaned.length > 0) {
      console.log(`   WARNING: ${orphaned.length} orphaned profiles found!`);
      orphaned.forEach(p => console.log(`   - ${p.email}: ${p.id}`));
    } else {
      console.log('   OK: All profiles have matching auth users');
    }
  }

  // 4. Try to get FK constraint details via RPC
  console.log('\n4. FK CONSTRAINT INFO:');
  // Check if we can query pg_constraint
  const { data: fkInfo, error: fkError } = await supabase
    .from('pg_constraint')
    .select('conname, conrelid, confrelid')
    .eq('conname', 'profiles_id_fkey')
    .single();
  
  if (fkError) {
    console.log('   Cannot query pg_constraint:', fkError.message);
    console.log('   (Expected - system tables may not be accessible via REST)');
  } else {
    console.log('   Found constraint:', fkInfo);
  }

  console.log('\n=== SQL TO RUN IN SUPABASE DASHBOARD ===');
  console.log(`
-- Go to: https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/sql
-- Run this:

-- 1. Check for triggers on auth.users
SELECT 
  t.tgname as trigger_name,
  p.proname as function_name
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE t.tgrelid = 'auth.users'::regclass
AND NOT t.tgisinternal;

-- 2. Check FK constraint details
SELECT
  tc.constraint_name,
  kcu.column_name,
  ccu.table_name AS references_table,
  ccu.column_name AS references_column
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu 
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage ccu 
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_name = 'profiles';

-- 3. Check what handle_new_user function does (if exists)
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- 4. List all auth users with their confirmation status
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 10;
`);
}

deepDiagnose();
