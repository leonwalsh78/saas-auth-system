const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://psrwffktymytghdhpdmd.supabase.co';
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzcndmZmt0eW15dGdoZGhwZG1kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTY2Nzk5OCwiZXhwIjoyMDg3MjQzOTk4fQ.SFhxmVPl-4yVkO67sPqxLUBHcPHK9IWCBrP-1s5R9Co';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function fixProfileTrigger() {
  console.log('🔧 Fixing profile creation trigger issue...\n');

  // Step 1: Drop the conflicting trigger and function
  console.log('Step 1: Removing auto-profile trigger...');
  const { error: dropTriggerError } = await supabase.rpc('exec_sql', {
    sql: `
      DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
      DROP FUNCTION IF EXISTS handle_new_user();
    `
  });

  if (dropTriggerError) {
    // exec_sql might not exist, try direct query via pg.Functions might not work either
    console.log('   ⚠️ Could not use exec_sql, attempting alternative method...');
  } else {
    console.log('   ✅ Trigger removed successfully');
  }

  // Step 2: Check for orphaned profiles
  console.log('\nStep 2: Checking for orphaned profiles...');
  const { data: orphanedProfiles, error: orphanError } = await supabase
    .from('profiles')
    .select('id, email, created_at')
    .not('id', 'in', '(select id from auth.users)');

  if (orphanError) {
    console.log('   ⚠️ Could not check for orphans:', orphanError.message);
  } else if (orphanedProfiles && orphanedProfiles.length > 0) {
    console.log(`   ⚠️ Found ${orphanedProfiles.length} orphaned profiles:`);
    orphanedProfiles.forEach(p => console.log(`      - ${p.email} (${p.id})`));
  } else {
    console.log('   ✅ No orphaned profiles found');
  }

  // Step 3: Get current counts
  console.log('\nStep 3: Current status:');
  const { count: profileCount, error: countError } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true });

  const { count: userCount, error: userCountError } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true });

  if (!countError) console.log(`   - Profiles in database: ${profileCount || 0}`);
  if (!userCountError) console.log(`   - Auth users: ${userCount || 0}`);

  console.log('\n📋 Manual SQL to run in Supabase Dashboard:');
  console.log('===========================================');
  console.log(`
-- Copy and paste this into Supabase SQL Editor:

-- Remove the conflicting trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Verify the fix
SELECT 
  'Trigger removed' as status,
  (SELECT COUNT(*) FROM public.profiles) as profile_count,
  (SELECT COUNT(*) FROM auth.users) as auth_user_count;
`);
  console.log('===========================================\n');

  console.log('⚠️  Note: The SQL must be run via Supabase Dashboard SQL Editor');
  console.log('    Go to: https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/sql');
}

fixProfileTrigger().catch(console.error);
